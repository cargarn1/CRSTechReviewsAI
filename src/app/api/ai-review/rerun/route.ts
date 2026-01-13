import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'

// Helper function to create a deterministic hash from a string
function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

// Simulated AI review function - DETERMINISTIC VERSION
async function performAIReview(documents: { id: string; extractedText: string | null; documentType: string }[]) {
  const results: {
    criterionCode: string
    pointsAwarded: number
    pointsPossible: number
    status: 'NO_CREDIT' | 'PARTIAL_CREDIT' | 'FULL_CREDIT'
    confidence: number
    justification: string
    evidence: {
      documentId: string
      sectionReference: string
      pageStart: number
      pageEnd: number
      excerpt: string
      confidence: number
    }[]
  }[] = []

  // Combine all document text for analysis
  const fullText = documents
    .map(d => d.extractedText || '')
    .join('\n\n')
    .toLowerCase()

  // Create a hash of the full text for deterministic seeding
  const textHash = hashString(fullText || 'empty')

  for (const criterion of CRS_510_CRITERIA_2025) {
    // Create a unique seed for this criterion based on text and criterion code
    const criterionSeed = hashString(criterion.itemCode + textHash.toString())
    
    // Simple keyword matching for demonstration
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

    const justification = generateJustification(criterion, keywordMatches, status)
    const evidence = findEvidence(documents, criterion, keywordMatches, criterionSeed)

    results.push({
      criterionCode: criterion.itemCode,
      pointsAwarded,
      pointsPossible: criterion.maxPoints,
      status,
      confidence,
      justification,
      evidence
    })
  }

  return results
}

function generateJustification(
  criterion: typeof CRS_510_CRITERIA_2025[0],
  matches: string[],
  status: string
): string {
  if (status === 'FULL_CREDIT') {
    const matchList = matches.slice(0, 3).join(', ') || 'required elements'
    return `The submitted documentation adequately addresses ${criterion.title}. Key elements found include references to: ${matchList}. The plan meets the requirements outlined in the CRS Coordinator's Manual for this criterion.`
  } else if (status === 'PARTIAL_CREDIT') {
    const foundList = matches.slice(0, 2).join(', ') || 'some elements'
    const missingList = criterion.keywords.filter(k => !matches.includes(k)).slice(0, 2).join(', ') || 'additional documentation'
    return `The documentation partially addresses ${criterion.title}. Some required elements were found (${foundList}), but the following areas need strengthening: ${missingList}. Partial credit is recommended.`
  } else {
    const neededList = criterion.keywords.slice(0, 3).join(', ')
    return `Insufficient documentation found for ${criterion.title}. The plan should include clear evidence of: ${neededList}. No credit is recommended until additional documentation is provided.`
  }
}

function findEvidence(
  documents: { id: string; extractedText: string | null; documentType: string }[],
  criterion: typeof CRS_510_CRITERIA_2025[0],
  matches: string[],
  seed: number
): {
  documentId: string
  sectionReference: string
  pageStart: number
  pageEnd: number
  excerpt: string
  confidence: number
}[] {
  const evidence: {
    documentId: string
    sectionReference: string
    pageStart: number
    pageEnd: number
    excerpt: string
    confidence: number
  }[] = []

  for (const doc of documents) {
    if (!doc.extractedText) continue
    
    const text = doc.extractedText.toLowerCase()
    
    for (const match of matches.slice(0, 2)) {
      const index = text.indexOf(match.toLowerCase())
      if (index !== -1) {
        const start = Math.max(0, index - 100)
        const end = Math.min(text.length, index + match.length + 100)
        const excerpt = doc.extractedText.substring(start, end)
        
        const docLength = doc.extractedText.length
        const positionRatio = index / docLength
        const basePage = Math.floor(positionRatio * 100) + 1
        
        const pageStart = Math.max(1, basePage + criterion.step)
        const pageEnd = pageStart + 1
        
        const matchConfidence = 0.70 + (match.length / 50) * 0.25
        const roundedConfidence = Math.round(Math.min(0.95, matchConfidence) * 100) / 100
        
        evidence.push({
          documentId: doc.id,
          sectionReference: doc.documentType === 'HMP' ? 'Hazard Mitigation Plan' : 
                          doc.documentType === 'PROGRESS_REPORT' ? 'Progress Report' :
                          doc.documentType,
          pageStart,
          pageEnd,
          excerpt: `...${excerpt}...`,
          confidence: roundedConfidence
        })
      }
    }
  }

  return evidence.slice(0, 3)
}

// Re-run AI review on an existing review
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
        manualVersion: true,
        scores: true
      }
    })

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      )
    }

    // Delete existing scores and evidence
    for (const score of review.scores) {
      await prisma.evidence.deleteMany({
        where: { criterionScoreId: score.id }
      })
    }
    
    await prisma.criterionScore.deleteMany({
      where: { reviewId }
    })

    // Update status to processing
    await prisma.review.update({
      where: { id: reviewId },
      data: { status: 'AI_PROCESSING' }
    })

    // Get criteria
    const criteria = await prisma.cRSCriterion.findMany({
      where: { manualVersionId: review.manualVersionId }
    })

    // Perform AI review with actual extracted text
    const aiResults = await performAIReview(
      review.submission.documents.map(d => ({
        id: d.id,
        extractedText: d.extractedText,
        documentType: d.documentType
      }))
    )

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
            documentId: ev.documentId,
            sectionReference: ev.sectionReference,
            pageStart: ev.pageStart,
            pageEnd: ev.pageEnd,
            excerpt: ev.excerpt,
            confidence: ev.confidence,
            matchType: 'KEYWORD'
          }
        })
      }

      totalScore += result.pointsAwarded
      maxScore += result.pointsPossible
    }

    const avgConfidence = Math.round((aiResults.reduce((sum, r) => sum + r.confidence, 0) / aiResults.length) * 100) / 100

    // Update review with results
    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: {
        status: 'AI_COMPLETE',
        totalScore,
        maxPossibleScore: maxScore,
        aiConfidence: avgConfidence,
        aiProcessedAt: new Date()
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

    return NextResponse.json(updatedReview)
  } catch (error) {
    console.error('Error re-running AI review:', error)
    return NextResponse.json(
      { error: 'Failed to re-run AI review' },
      { status: 500 }
    )
  }
}
