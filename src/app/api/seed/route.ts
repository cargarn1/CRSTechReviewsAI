import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'

export async function POST() {
  try {
    // Create manual version
    const manualVersion = await prisma.cRSManualVersion.upsert({
      where: { version: '2025' },
      update: {},
      create: {
        version: '2025',
        effectiveDate: new Date('2025-01-01'),
        isActive: true
      }
    })

    // Create criteria
    for (const criterion of CRS_510_CRITERIA_2025) {
      await prisma.cRSCriterion.upsert({
        where: {
          id: `${manualVersion.id}-${criterion.itemCode}`
        },
        update: {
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
        },
        create: {
          id: `${manualVersion.id}-${criterion.itemCode}`,
          manualVersionId: manualVersion.id,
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

    // Create demo user
    const user = await prisma.user.upsert({
      where: { email: 'reviewer@example.com' },
      update: {},
      create: {
        email: 'reviewer@example.com',
        name: 'Demo Reviewer',
        role: 'REVIEWER'
      }
    })

    // Create demo community
    const community = await prisma.community.upsert({
      where: { crsNumber: '250001' },
      update: {},
      create: {
        name: 'Scituate',
        state: 'MA',
        crsNumber: '250001',
        currentClass: 7
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        manualVersion: manualVersion.id,
        criteriaCount: CRS_510_CRITERIA_2025.length,
        userId: user.id,
        communityId: community.id
      }
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json(
      { error: 'Failed to seed database', details: String(error) },
      { status: 500 }
    )
  }
}
