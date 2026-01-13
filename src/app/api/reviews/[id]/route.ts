import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        submission: {
          include: {
            community: true,
            documents: true
          }
        },
        manualVersion: true,
        reviewer: true,
        scores: {
          include: {
            criterion: true,
            evidence: {
              include: {
                document: true
              }
            }
          },
          orderBy: [
            { criterion: { step: 'asc' } },
            { criterion: { subStep: 'asc' } }
          ]
        },
        auditLogs: {
          orderBy: { timestamp: 'desc' },
          take: 20
        }
      }
    })

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(review)
  } catch (error) {
    console.error('Error fetching review:', error)
    return NextResponse.json(
      { error: 'Failed to fetch review' },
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
    const { status, totalScore, notes } = body

    const review = await prisma.review.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(totalScore !== undefined && { totalScore }),
        ...(notes && { notes }),
        ...(status === 'APPROVED' && { approvedAt: new Date() }),
        ...(status === 'HUMAN_REVIEW' && { humanReviewedAt: new Date() })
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

    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        reviewId: id,
        action: status === 'APPROVED' ? 'APPROVED' : 'STATUS_CHANGED',
        entityType: 'REVIEW',
        entityId: id,
        newValue: JSON.stringify({ status, totalScore })
      }
    })

    return NextResponse.json(review)
  } catch (error) {
    console.error('Error updating review:', error)
    return NextResponse.json(
      { error: 'Failed to update review' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if review exists
    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        scores: true,
        auditLogs: true
      }
    })

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      )
    }

    // Delete in order due to foreign key constraints:
    // 1. Delete evidence for all scores
    for (const score of review.scores) {
      await prisma.evidence.deleteMany({
        where: { criterionScoreId: score.id }
      })
      
      // Delete score changes
      await prisma.scoreChange.deleteMany({
        where: { criterionScoreId: score.id }
      })
    }

    // 2. Delete all criterion scores
    await prisma.criterionScore.deleteMany({
      where: { reviewId: id }
    })

    // 3. Delete audit logs
    await prisma.auditLog.deleteMany({
      where: { reviewId: id }
    })

    // 4. Delete the review
    await prisma.review.delete({
      where: { id }
    })

    return NextResponse.json({ success: true, message: 'Review deleted successfully' })
  } catch (error) {
    console.error('Error deleting review:', error)
    return NextResponse.json(
      { error: 'Failed to delete review' },
      { status: 500 }
    )
  }
}
