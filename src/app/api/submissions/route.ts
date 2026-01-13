import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const submissions = await prisma.submission.findMany({
      include: {
        community: true,
        documents: true,
        reviews: {
          include: {
            manualVersion: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(submissions)
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { communityName, state, crsNumber, cycleYear, notes, documentIds } = body

    // Find or create community
    let community = await prisma.community.findFirst({
      where: crsNumber ? { crsNumber } : { name: communityName, state }
    })

    if (!community) {
      community = await prisma.community.create({
        data: {
          name: communityName,
          state,
          crsNumber: crsNumber || null
        }
      })
    }

    // Create submission
    const submission = await prisma.submission.create({
      data: {
        communityId: community.id,
        cycleYear: cycleYear || new Date().getFullYear(),
        notes,
        status: 'PENDING'
      },
      include: {
        community: true
      }
    })

    // Link uploaded documents to this submission
    if (documentIds && documentIds.length > 0) {
      await prisma.document.updateMany({
        where: {
          id: { in: documentIds }
        },
        data: {
          submissionId: submission.id
        }
      })
    }

    // Fetch the updated submission with documents
    const updatedSubmission = await prisma.submission.findUnique({
      where: { id: submission.id },
      include: {
        community: true,
        documents: true
      }
    })

    return NextResponse.json(updatedSubmission, { status: 201 })
  } catch (error) {
    console.error('Error creating submission:', error)
    return NextResponse.json(
      { error: 'Failed to create submission' },
      { status: 500 }
    )
  }
}
