import OpenAI from 'openai'
import { CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'

// Initialize OpenAI client - will use OPENAI_API_KEY from environment
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface CriterionAnalysis {
  criterionCode: string
  pointsAwarded: number
  pointsPossible: number
  status: 'NO_CREDIT' | 'PARTIAL_CREDIT' | 'FULL_CREDIT'
  confidence: number
  justification: string
  evidence: {
    excerpt: string
    pageEstimate: number
    relevance: string
    documentId?: string
  }[]
}

/**
 * Analyze a single criterion using OpenAI
 */
export async function analyzeDocumentWithAI(
  documentText: string,
  criterion: typeof CRS_510_CRITERIA_2025[0],
  documentId?: string
): Promise<CriterionAnalysis> {
  const systemPrompt = `You are an expert FEMA CRS (Community Rating System) Activity 510 technical reviewer. 
Your job is to evaluate community floodplain management planning documentation against specific CRS criteria.

You must be thorough, fair, and follow the CRS Coordinator's Manual guidelines exactly.
Base your assessment ONLY on evidence found in the provided document text.
If evidence is unclear or missing, do not assume it exists.

Key principles:
1. Look for explicit documentation of the required elements
2. Partial credit should be given when some but not all requirements are met
3. Full credit requires comprehensive documentation of all required elements
4. Be specific about what was found and what is missing
5. Quote directly from the document when possible`

  const userPrompt = `Analyze the following document text for CRS Activity 510 criterion:

**Criterion Code:** ${criterion.itemCode}
**Criterion Title:** ${criterion.title}
**Description:** ${criterion.description}
**Maximum Points:** ${criterion.maxPoints}
**Step:** ${criterion.step}

**What to look for (keywords and concepts):**
${criterion.keywords.join(', ')}

**Document Text:**
${documentText.slice(0, 30000)} ${documentText.length > 30000 ? '\n\n... [document truncated for length] ...' : ''}

**Instructions:**
1. Carefully search for evidence that this criterion is met
2. Quote specific passages (up to 200 characters each) that support your assessment
3. Determine the appropriate credit level:
   - FULL_CREDIT: All required elements are clearly documented
   - PARTIAL_CREDIT: Some required elements are present but documentation is incomplete
   - NO_CREDIT: Required elements are not documented or cannot be verified
4. Assign points proportional to how well the criterion is met (0 to ${criterion.maxPoints})
5. Provide a confidence score (0.0 to 1.0) based on how clear and unambiguous the evidence is

Respond in this exact JSON format:
{
  "status": "FULL_CREDIT" | "PARTIAL_CREDIT" | "NO_CREDIT",
  "pointsAwarded": <number between 0 and ${criterion.maxPoints}>,
  "confidence": <number between 0.0 and 1.0>,
  "justification": "<2-3 sentence explanation of your assessment, citing specific findings>",
  "evidence": [
    {
      "excerpt": "<direct quote from document, max 200 chars>",
      "pageEstimate": <estimated page number based on position in document>,
      "relevance": "<brief explanation of why this excerpt is relevant>"
    }
  ]
}

Important: Return ONLY valid JSON, no additional text.`

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini', // Default to cost-effective model
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // Low temperature for consistency and determinism
      max_tokens: 1500
    })

    const content = response.choices[0].message.content || '{}'
    const result = JSON.parse(content)

    // Validate and sanitize the response
    const validStatus = ['FULL_CREDIT', 'PARTIAL_CREDIT', 'NO_CREDIT'].includes(result.status) 
      ? result.status 
      : 'NO_CREDIT'
    
    const pointsAwarded = Math.min(
      Math.max(0, Math.round(result.pointsAwarded || 0)),
      criterion.maxPoints
    )
    
    const confidence = Math.min(
      Math.max(0, result.confidence || 0.5),
      1
    )

    // Add documentId to evidence if provided
    const evidence = (result.evidence || []).map((ev: any) => ({
      excerpt: String(ev.excerpt || '').slice(0, 500),
      pageEstimate: Math.max(1, Math.round(ev.pageEstimate || 1)),
      relevance: String(ev.relevance || ''),
      documentId
    }))

    return {
      criterionCode: criterion.itemCode,
      pointsPossible: criterion.maxPoints,
      pointsAwarded,
      status: validStatus,
      confidence: Math.round(confidence * 100) / 100,
      justification: result.justification || 'Analysis completed.',
      evidence
    }
  } catch (error) {
    console.error(`AI analysis failed for ${criterion.itemCode}:`, error)
    
    // Return a fallback response indicating manual review is needed
    return {
      criterionCode: criterion.itemCode,
      pointsPossible: criterion.maxPoints,
      pointsAwarded: 0,
      status: 'NO_CREDIT',
      confidence: 0,
      justification: `AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}. Manual review required.`,
      evidence: []
    }
  }
}

/**
 * Perform full AI analysis on all criteria for a submission
 */
export async function performFullAIAnalysis(
  documents: { id: string; extractedText: string | null; documentType: string; originalName: string }[],
  onProgress?: (current: number, total: number, criterionName: string) => void
): Promise<CriterionAnalysis[]> {
  // Combine all document text with clear separators
  const fullText = documents
    .filter(d => d.extractedText)
    .map(d => `\n\n=== DOCUMENT: ${d.originalName} (${d.documentType}) ===\n\n${d.extractedText}`)
    .join('\n\n')

  if (!fullText.trim()) {
    console.warn('No document text available for AI analysis')
    return CRS_510_CRITERIA_2025.map(criterion => ({
      criterionCode: criterion.itemCode,
      pointsPossible: criterion.maxPoints,
      pointsAwarded: 0,
      status: 'NO_CREDIT' as const,
      confidence: 0,
      justification: 'No document text available for analysis. Please ensure PDFs contain extractable text.',
      evidence: []
    }))
  }

  const results: CriterionAnalysis[] = []
  const total = CRS_510_CRITERIA_2025.length

  // Process criteria sequentially to avoid rate limits
  for (let i = 0; i < CRS_510_CRITERIA_2025.length; i++) {
    const criterion = CRS_510_CRITERIA_2025[i]
    
    console.log(`[${i + 1}/${total}] Analyzing: ${criterion.itemCode} - ${criterion.title}`)
    
    if (onProgress) {
      onProgress(i + 1, total, criterion.title)
    }
    
    // Find the most relevant document for this criterion
    const relevantDocId = documents.find(d => {
      const docType = d.documentType.toLowerCase()
      const criterionStep = criterion.step
      
      // Match document types to criterion steps
      if (criterionStep <= 3 && docType.includes('hmp')) return true
      if (criterionStep === 4 && docType.includes('progress')) return true
      if (criterionStep === 5 && (docType.includes('resolution') || docType.includes('adoption'))) return true
      return false
    })?.id || documents[0]?.id

    const analysis = await analyzeDocumentWithAI(fullText, criterion, relevantDocId)
    results.push(analysis)

    // Add a small delay between API calls to avoid rate limits
    if (i < CRS_510_CRITERIA_2025.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 300))
    }
  }

  return results
}

/**
 * Check if OpenAI API is configured and working
 */
export async function checkAIAvailability(): Promise<{ available: boolean; error?: string }> {
  if (!process.env.OPENAI_API_KEY) {
    return { 
      available: false, 
      error: 'OPENAI_API_KEY environment variable is not set' 
    }
  }

  try {
    // Make a minimal API call to verify the key works
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 5
    })
    
    return { available: true }
  } catch (error) {
    return { 
      available: false, 
      error: error instanceof Error ? error.message : 'Unknown error connecting to OpenAI' 
    }
  }
}
