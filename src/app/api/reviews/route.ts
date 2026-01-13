import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const submissionId = searchParams.get('submissionId')
    const status = searchParams.get('status')

    const reviews = await prisma.review.findMany({
      where: {
        ...(submissionId && { submissionId }),
        ...(status && { status })
      },
      include: {
        submission: {
          include: {
            community: true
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
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(reviews)
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { submissionId, manualVersionId, reviewerId } = body

    // Get or create manual version
    let manualVersion = await prisma.cRSManualVersion.findFirst({
      where: { version: '2025', isActive: true }
    })

    if (!manualVersion) {
      manualVersion = await prisma.cRSManualVersion.create({
        data: {
          version: '2025',
          effectiveDate: new Date('2025-01-01'),
          isActive: true
        }
      })
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        submissionId,
        manualVersionId: manualVersionId || manualVersion.id,
        reviewerId,
        status: 'AI_PROCESSING',
        totalScore: 0,
        maxPossibleScore: 0
      },
      include: {
        submission: {
          include: {
            community: true
          }
        },
        manualVersion: true
      }
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { reviewId, status, totalScore, notes } = body

    const review = await prisma.review.update({
      where: { id: reviewId },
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
        scores: true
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
