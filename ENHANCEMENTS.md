# CRS Tech Reviews - AI Enhancements

This document outlines the AI enhancements implemented in the CRS Activity 510 Technical Review Platform.

> **✅ IMPLEMENTED**: Real AI/LLM integration using OpenAI is now available in this version.
> Set your `OPENAI_API_KEY` environment variable to enable AI-powered analysis.

---

## Table of Contents

1. [Current System Limitations](#current-system-limitations)
2. [Enhancement Options](#enhancement-options)
3. [Real AI/LLM Integration (Recommended)](#real-aillm-integration-recommended)
4. [Implementation Guide](#implementation-guide)
5. [Cost Considerations](#cost-considerations)
6. [Alternative Approaches](#alternative-approaches)

---

## Current System Limitations

The current AI confidence score is calculated based on **simple keyword matching**:

```typescript
// Current logic in ai-review route
const keywordMatches = criterion.keywords.filter(kw => 
  fullText.includes(kw.toLowerCase())
)
const matchRatio = keywordMatches.length / criterion.keywords.length

// Confidence calculation
if (matchRatio >= 0.7) {
  confidence = 0.85 + (matchRatio * 0.1)  // 85-95%
} else if (matchRatio >= 0.3) {
  confidence = 0.65 + (matchRatio * 0.15) // 65-80%
} else {
  confidence = 0.50 + (matchRatio * 0.2)  // 50-56%
}
```

### Limitations:
- No semantic understanding of content
- Exact keyword matches only (no synonyms or variations)
- Cannot assess quality or completeness of documentation
- Cannot understand context or relationships between sections
- May miss relevant content that uses different terminology

---

## Enhancement Options

### 1. Improve Document Quality (User Action)
- Ensure PDFs are **text-based**, not scanned images (OCR quality matters)
- Use clear, explicit language that matches CRS terminology
- Include specific phrases like:
  - "planning committee" / "steering committee"
  - "public meeting" / "public participation"
  - "hazard assessment" / "risk assessment"
  - "mitigation actions" / "action plan"
  - "adoption resolution"

### 2. Expand the Keyword Dictionary (Code Change)
Add more synonyms and variations to the criteria keywords in `src/data/crs-510-criteria.ts`:

```typescript
// Example: Add more keyword variations
{
  itemCode: 'FMP1',
  title: 'Planning Committee Established',
  keywords: [
    'planning committee', 'steering committee', 'planning team',
    'task force', 'working group', 'advisory committee',  // Add these
    'stakeholder group', 'planning body', 'committee members',
    'committee established', 'formed a committee'
  ],
  // ...
}
```

### 3. Implement Fuzzy Matching (Code Change)
Instead of exact keyword matches, use fuzzy/semantic matching:

```typescript
// Use a library like fuse.js for fuzzy matching
import Fuse from 'fuse.js'

const fuse = new Fuse(textChunks, {
  threshold: 0.3,  // Allow 30% variation
  includeScore: true
})
```

### 4. Add Real AI/LLM Integration (Major Enhancement) ⭐
Replace keyword matching with actual AI analysis using OpenAI, Anthropic, or similar. **See detailed implementation below.**

### 5. Improve Text Extraction (Code Change)
Better PDF parsing could capture more content:
- Handle tables and structured data
- Extract text from images using OCR (Tesseract)
- Parse headers and sections more intelligently

---

## Real AI/LLM Integration (Recommended)

This is the most impactful enhancement, providing true semantic understanding of documents.

### Benefits:
- **Semantic Understanding**: AI understands meaning, not just keywords
- **Context Awareness**: Can assess if content actually satisfies requirements
- **Quality Assessment**: Can evaluate completeness and adequacy
- **Natural Language Justifications**: Provides human-readable explanations
- **Evidence Extraction**: Identifies and quotes relevant passages

---

## Implementation Guide

### Step 1: Install OpenAI SDK

```bash
npm install openai
```

### Step 2: Add Environment Variable

Add to your `.env` file:

```
OPENAI_API_KEY=sk-your-api-key-here
```

### Step 3: Create AI Analysis Service

Create a new file `src/lib/ai-analysis.ts`:

```typescript
import OpenAI from 'openai'
import { CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface CriterionAnalysis {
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
  }[]
}

export async function analyzeDocumentWithAI(
  documentText: string,
  criterion: typeof CRS_510_CRITERIA_2025[0]
): Promise<CriterionAnalysis> {
  const systemPrompt = `You are an expert FEMA CRS (Community Rating System) Activity 510 technical reviewer. 
Your job is to evaluate community floodplain management planning documentation against specific CRS criteria.

You must be thorough, fair, and follow the CRS Coordinator's Manual guidelines exactly.
Base your assessment ONLY on evidence found in the provided document text.
If evidence is unclear or missing, do not assume it exists.`

  const userPrompt = `Analyze the following document text for CRS Activity 510 criterion:

**Criterion Code:** ${criterion.itemCode}
**Criterion Title:** ${criterion.title}
**Description:** ${criterion.description}
**Maximum Points:** ${criterion.maxPoints}
**Step:** ${criterion.step}

**What to look for:**
${criterion.keywords.join(', ')}

**Document Text:**
${documentText.slice(0, 15000)} ${documentText.length > 15000 ? '... [truncated]' : ''}

**Instructions:**
1. Search for evidence that this criterion is met
2. Quote specific passages that support your assessment
3. Determine if FULL_CREDIT, PARTIAL_CREDIT, or NO_CREDIT should be awarded
4. Provide a confidence score (0.0 to 1.0) based on how clear the evidence is

Respond in this exact JSON format:
{
  "status": "FULL_CREDIT" | "PARTIAL_CREDIT" | "NO_CREDIT",
  "pointsAwarded": <number between 0 and ${criterion.maxPoints}>,
  "confidence": <number between 0.0 and 1.0>,
  "justification": "<2-3 sentence explanation of your assessment>",
  "evidence": [
    {
      "excerpt": "<direct quote from document, max 200 chars>",
      "pageEstimate": <estimated page number>,
      "relevance": "<why this excerpt is relevant>"
    }
  ]
}`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview', // or 'gpt-4o' for latest
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2, // Low temperature for consistency
      max_tokens: 1000
    })

    const result = JSON.parse(response.choices[0].message.content || '{}')

    return {
      criterionCode: criterion.itemCode,
      pointsPossible: criterion.maxPoints,
      pointsAwarded: Math.min(result.pointsAwarded || 0, criterion.maxPoints),
      status: result.status || 'NO_CREDIT',
      confidence: Math.min(Math.max(result.confidence || 0.5, 0), 1),
      justification: result.justification || 'Unable to analyze this criterion.',
      evidence: result.evidence || []
    }
  } catch (error) {
    console.error(`AI analysis failed for ${criterion.itemCode}:`, error)
    // Fallback to no credit if AI fails
    return {
      criterionCode: criterion.itemCode,
      pointsPossible: criterion.maxPoints,
      pointsAwarded: 0,
      status: 'NO_CREDIT',
      confidence: 0,
      justification: 'AI analysis failed. Manual review required.',
      evidence: []
    }
  }
}

// Analyze all criteria for a submission
export async function performFullAIAnalysis(
  documents: { id: string; extractedText: string | null; documentType: string }[]
): Promise<CriterionAnalysis[]> {
  const fullText = documents
    .map(d => d.extractedText || '')
    .join('\n\n--- DOCUMENT BREAK ---\n\n')

  const results: CriterionAnalysis[] = []

  // Process criteria in batches to avoid rate limits
  for (const criterion of CRS_510_CRITERIA_2025) {
    console.log(`Analyzing criterion: ${criterion.itemCode} - ${criterion.title}`)
    
    const analysis = await analyzeDocumentWithAI(fullText, criterion)
    results.push(analysis)

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  return results
}
```

### Step 4: Update the AI Review API Route

Replace the keyword-matching logic in `src/app/api/ai-review/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { performFullAIAnalysis } from '@/lib/ai-analysis'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reviewId } = body

    // Get review with documents
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        submission: {
          include: {
            documents: true
          }
        },
        manualVersion: true
      }
    })

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 })
    }

    // Update status to processing
    await prisma.review.update({
      where: { id: reviewId },
      data: { status: 'AI_PROCESSING' }
    })

    // Get criteria from database
    const criteria = await prisma.cRSCriterion.findMany({
      where: { manualVersionId: review.manualVersionId }
    })

    // Perform REAL AI analysis
    const aiResults = await performFullAIAnalysis(
      review.submission.documents.map(d => ({
        id: d.id,
        extractedText: d.extractedText,
        documentType: d.documentType
      }))
    )

    // Store results in database
    let totalScore = 0
    let maxScore = 0

    for (const result of aiResults) {
      const criterion = criteria.find(c => c.itemCode === result.criterionCode)
      if (!criterion) continue

      const score = await prisma.criterionScore.create({
        data: {
          reviewId,
          criterionId: criterion.id,
          pointsAwarded: result.pointsAwarded,
          pointsPossible: result.pointsPossible,
          status: result.status,
          aiConfidence: result.confidence,
          aiJustification: result.justification,
          isOverridden: false
        }
      })

      // Create evidence records from AI findings
      for (const ev of result.evidence) {
        await prisma.evidence.create({
          data: {
            criterionScoreId: score.id,
            documentId: review.submission.documents[0]?.id, // Link to first doc
            sectionReference: ev.relevance,
            pageStart: ev.pageEstimate,
            pageEnd: ev.pageEstimate,
            excerpt: ev.excerpt,
            confidence: result.confidence,
            matchType: 'AI_SEMANTIC'
          }
        })
      }

      totalScore += result.pointsAwarded
      maxScore += result.pointsPossible
    }

    // Calculate average confidence
    const avgConfidence = aiResults.reduce((sum, r) => sum + r.confidence, 0) / aiResults.length

    // Update review with final results
    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: {
        status: 'AI_COMPLETE',
        totalScore,
        maxPossibleScore: maxScore,
        aiConfidence: avgConfidence,
        aiProcessedAt: new Date()
      }
    })

    return NextResponse.json(updatedReview)
  } catch (error) {
    console.error('Error in AI review:', error)
    return NextResponse.json(
      { error: 'Failed to perform AI review' },
      { status: 500 }
    )
  }
}
```

---

## Cost Considerations

### Per-Token Pricing (as of 2024)

| Model | Input (per 1K tokens) | Output (per 1K tokens) | Est. per Review |
|-------|----------------------|------------------------|-----------------|
| GPT-4 Turbo | ~$0.01 | ~$0.03 | ~$0.50-2.00 |
| GPT-4o | ~$0.005 | ~$0.015 | ~$0.25-1.00 |
| GPT-4o-mini | ~$0.00015 | ~$0.0006 | ~$0.02-0.10 |
| Claude 3.5 Sonnet | ~$0.003 | ~$0.015 | ~$0.20-0.80 |
| Claude 3 Haiku | ~$0.00025 | ~$0.00125 | ~$0.03-0.15 |

### Estimated Costs per Review

For a typical review with:
- 6 documents (~500KB total text)
- 20+ criteria to evaluate
- ~15,000 tokens input per criterion
- ~500 tokens output per criterion

**Expected costs:**
- **GPT-4 class models**: $0.50-$2.00 per review
- **GPT-4o-mini / Claude Haiku**: $0.05-$0.20 per review

### Cost Optimization Strategies

1. **Use GPT-4o-mini for initial screening**, GPT-4 for complex criteria
2. **Batch similar criteria** to reduce API calls
3. **Cache results** for identical document submissions
4. **Implement token limits** per review to cap costs
5. **Use streaming** for better UX during long analyses

---

## Alternative Approaches

### Using Anthropic Claude Instead of OpenAI

```typescript
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const response = await anthropic.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 1000,
  messages: [
    { role: 'user', content: userPrompt }
  ],
  system: systemPrompt
})
```

### Using Local LLMs (Ollama)

For organizations that cannot use cloud APIs:

```typescript
// Using Ollama with llama3 or similar
const response = await fetch('http://localhost:11434/api/generate', {
  method: 'POST',
  body: JSON.stringify({
    model: 'llama3',
    prompt: userPrompt,
    system: systemPrompt,
    stream: false
  })
})
```

### Hybrid Approach

Combine keyword matching with AI for cost efficiency:

1. **First pass**: Keyword matching (free)
2. **Second pass**: AI analysis only for criteria with low confidence
3. **Human review**: Flag items where AI and keywords disagree

---

## Next Steps

1. **Decide on AI provider** (OpenAI, Anthropic, or local)
2. **Set up API keys** and billing
3. **Implement the AI analysis service**
4. **Add progress indicators** for longer AI processing times
5. **Test with sample documents** before production use
6. **Monitor costs** and adjust model selection as needed

---

*Document created: January 2026*
*Last updated: January 2026*
