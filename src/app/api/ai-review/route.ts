import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'
import { performFullAIAnalysis, checkAIAvailability, CriterionAnalysis } from '@/lib/ai-analysis'

// Fallback keyword-based analysis when OpenAI is not available
async function performKeywordAnalysis(
  documents: { id: string; extractedText: string | null; documentType: string }[]
): Promise<CriterionAnalysis[]> {
  const results: CriterionAnalysis[] = []

  // Combine all document text for analysis
  const fullText = documents
    .map(d => d.extractedText || '')
    .join('\n\n')
    .toLowerCase()

  for (const criterion of CRS_510_CRITERIA_2025) {
    // Simple keyword matching
    const keywordMatches = criterion.keywords.filter(kw => 
      fullText.includes(kw.toLowerCase())
    )
    
    const matchRatio = keywordMatches.length / criterion.keywords.length
    let status: 'NO_CREDIT' | 'PARTIAL_CREDIT' | 'FULL_CREDIT'
    let pointsAwarded: number
    let confidence: number

    if (matchRatio >= 0.7) {
      status = 'FULL_CREDIT'
      pointsAwarded = criterion.maxPoints
      confidence = 0.85 + (matchRatio * 0.1)
    } else if (matchRatio >= 0.3) {
      status = 'PARTIAL_CREDIT'
      pointsAwarded = Math.round((criterion.maxPoints * matchRatio) / 5) * 5
      if (pointsAwarded === 0 && matchRatio > 0) {
        pointsAwarded = Math.ceil(criterion.maxPoints * matchRatio)
      }
      confidence = 0.65 + (matchRatio * 0.15)
    } else {
      status = 'NO_CREDIT'
      pointsAwarded = 0
      confidence = 0.50 + (matchRatio * 0.2)
    }

    confidence = Math.round(confidence * 100) / 100

    // Generate justification
    let justification: string
    if (status === 'FULL_CREDIT') {
      const matchList = keywordMatches.slice(0, 3).join(', ') || 'required elements'
      justification = `The submitted documentation adequately addresses ${criterion.title}. Key elements found include references to: ${matchList}. The plan meets the requirements outlined in the CRS Coordinator's Manual for this criterion.`
    } else if (status === 'PARTIAL_CREDIT') {
      const foundList = keywordMatches.slice(0, 2).join(', ') || 'some elements'
      const missingList = criterion.keywords.filter(k => !keywordMatches.includes(k)).slice(0, 2).join(', ') || 'additional documentation'
      justification = `The documentation partially addresses ${criterion.title}. Some required elements were found (${foundList}), but the following areas need strengthening: ${missingList}. Partial credit is recommended.`
    } else {
      const neededList = criterion.keywords.slice(0, 3).join(', ')
      justification = `Insufficient documentation found for ${criterion.title}. The plan should include clear evidence of: ${neededList}. No credit is recommended until additional documentation is provided.`
    }

    // Find evidence
    const evidence: CriterionAnalysis['evidence'] = []
    for (const doc of documents) {
      if (!doc.extractedText) continue
      const text = doc.extractedText.toLowerCase()
      
      for (const match of keywordMatches.slice(0, 2)) {
        const index = text.indexOf(match.toLowerCase())
        if (index !== -1) {
          const start = Math.max(0, index - 100)
          const end = Math.min(text.length, index + match.length + 100)
          const excerpt = doc.extractedText.substring(start, end)
          
          const docLength = doc.extractedText.length
          const positionRatio = index / docLength
          const pageEstimate = Math.floor(positionRatio * 100) + 1
          
          evidence.push({
            excerpt: `...${excerpt}...`,
            pageEstimate,
            relevance: `Contains keyword: "${match}"`,
            documentId: doc.id
          })
        }
      }
    }

    results.push({
      criterionCode: criterion.itemCode,
      pointsAwarded,
      pointsPossible: criterion.maxPoints,
      status,
      confidence,
      justification,
      evidence: evidence.slice(0, 3)
    })
  }

  return results
}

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
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      )
    }

    // Update status to processing
    await prisma.review.update({
      where: { id: reviewId },
      data: { status: 'AI_PROCESSING' }
    })

    // Get or create criteria in database
    const existingCriteria = await prisma.cRSCriterion.findMany({
      where: { manualVersionId: review.manualVersionId }
    })

    if (existingCriteria.length === 0) {
      // Create criteria from our data
      for (const criterion of CRS_510_CRITERIA_2025) {
        await prisma.cRSCriterion.create({
          data: {
            manualVersionId: review.manualVersionId,
            activity: 510,
            step: criterion.step,
            subStep: criterion.subStep,
            itemCode: criterion.itemCode,
            title: criterion.title,
            description: criterion.description,
            maxPoints: criterion.maxPoints,
            isRequired: criterion.isRequired,
            partialCreditAllowed: criterion.partialCreditAllowed,
            scoringCap: criterion.scoringCap,
            dependencies: criterion.dependencies ? JSON.stringify(criterion.dependencies) : null,
            evaluationGuidance: criterion.evaluationGuidance,
            documentationRequired: criterion.documentationRequired,
            keywords: JSON.stringify(criterion.keywords)
          }
        })
      }
    }

    // Get all criteria
    const criteria = await prisma.cRSCriterion.findMany({
      where: { manualVersionId: review.manualVersionId }
    })

    // Check if OpenAI is available
    const aiStatus = await checkAIAvailability()
    
    let aiResults: CriterionAnalysis[]
    let analysisMethod: string

    if (aiStatus.available) {
      console.log('Using OpenAI for analysis...')
      analysisMethod = 'AI_SEMANTIC'
      
      // Perform real AI analysis with OpenAI
      aiResults = await performFullAIAnalysis(
        review.submission.documents.map(d => ({
          id: d.id,
          extractedText: d.extractedText,
          documentType: d.documentType,
          originalName: d.originalName
        }))
      )
    } else {
      console.log(`OpenAI not available (${aiStatus.error}), falling back to keyword analysis...`)
      analysisMethod = 'KEYWORD'
      
      // Fallback to keyword-based analysis
      aiResults = await performKeywordAnalysis(
        review.submission.documents.map(d => ({
          id: d.id,
          extractedText: d.extractedText,
          documentType: d.documentType
        }))
      )
    }

    // Create criterion scores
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

      // Create evidence records
      for (const ev of result.evidence) {
        await prisma.evidence.create({
          data: {
            criterionScoreId: score.id,
            documentId: ev.documentId || review.submission.documents[0]?.id,
            sectionReference: ev.relevance,
            pageStart: ev.pageEstimate,
            pageEnd: ev.pageEstimate + 1,
            excerpt: ev.excerpt,
            confidence: result.confidence,
            matchType: analysisMethod
          }
        })
      }

      totalScore += result.pointsAwarded
      maxScore += result.pointsPossible
    }

    // Calculate overall confidence
    const avgConfidence = Math.round((aiResults.reduce((sum, r) => sum + r.confidence, 0) / aiResults.length) * 100) / 100

    // Update review with results
    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: {
        status: 'AI_COMPLETE',
        totalScore,
        maxPossibleScore: maxScore,
        aiConfidence: avgConfidence,
        aiProcessedAt: new Date(),
        notes: aiStatus.available 
          ? 'Analysis performed using OpenAI GPT-4' 
          : `Analysis performed using keyword matching (${aiStatus.error})`
      },
      include: {
        submission: {
          include: {
            community: true
          }
        },
        scores: {
          include: {
            criterion: true,
            evidence: {
              include: {
                document: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({
      ...updatedReview,
      analysisMethod: aiStatus.available ? 'openai' : 'keyword',
      aiAvailable: aiStatus.available
    })
  } catch (error) {
    console.error('Error performing AI review:', error)
    return NextResponse.json(
      { error: 'Failed to perform AI review' },
      { status: 500 }
    )
  }
}
