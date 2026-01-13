import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const score = await prisma.criterionScore.findUnique({
      where: { id },
      include: {
        criterion: true,
        evidence: {
          include: {
            document: true
          }
        },
        review: {
          include: {
            submission: {
              include: {
                community: true
              }
            }
          }
        }
      }
    })

    if (!score) {
      return NextResponse.json(
        { error: 'Score not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(score)
  } catch (error) {
    console.error('Error fetching score:', error)
    return NextResponse.json(
      { error: 'Failed to fetch score' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { pointsAwarded, status, humanJustification, isOverridden } = body

    // Get current score for audit trail
    const currentScore = await prisma.criterionScore.findUnique({
      where: { id },
      include: { review: true }
    })

    if (!currentScore) {
      return NextResponse.json(
        { error: 'Score not found' },
        { status: 404 }
      )
    }

    // Update the score
    const updatedScore = await prisma.criterionScore.update({
      where: { id },
      data: {
        pointsAwarded,
        status,
        humanJustification,
        isOverridden: isOverridden ?? true,
        originalAiScore: currentScore.isOverridden 
          ? currentScore.originalAiScore 
          : currentScore.pointsAwarded
      },
      include: {
        criterion: true,
        evidence: {
          include: {
            document: true
          }
        }
      }
    })

    // Create score change record
    await prisma.scoreChange.create({
      data: {
        criterionScoreId: id,
        userId: 'system', // In production, get from authenticated user
        previousScore: currentScore.pointsAwarded,
        newScore: pointsAwarded,
        previousStatus: currentScore.status,
        newStatus: status,
        reason: humanJustification || 'Manual score adjustment'
      }
    })

    // Update review total score
    const allScores = await prisma.criterionScore.findMany({
      where: { reviewId: currentScore.reviewId }
    })

    const newTotalScore = allScores.reduce((sum, s) => 
      sum + (s.id === id ? pointsAwarded : s.pointsAwarded), 0
    )

    await prisma.review.update({
      where: { id: currentScore.reviewId },
      data: {
        totalScore: newTotalScore,
        status: 'HUMAN_REVIEW',
        humanReviewedAt: new Date()
      }
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        reviewId: currentScore.reviewId,
        action: 'SCORE_CHANGED',
        entityType: 'CRITERION_SCORE',
        entityId: id,
        oldValue: JSON.stringify({
          pointsAwarded: currentScore.pointsAwarded,
          status: currentScore.status
        }),
        newValue: JSON.stringify({
          pointsAwarded,
          status,
          humanJustification
        })
      }
    })

    return NextResponse.json(updatedScore)
  } catch (error) {
    console.error('Error updating score:', error)
    return NextResponse.json(
      { error: 'Failed to update score' },
      { status: 500 }
    )
  }
}
