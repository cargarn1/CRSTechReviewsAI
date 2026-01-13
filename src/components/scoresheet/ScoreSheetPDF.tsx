"use client"

import React from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer'

// Define styles for PDF
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 20,
    borderBottom: '2px solid #0891b2',
    paddingBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 10,
  },
  headerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  headerItem: {
    width: '24%',
  },
  headerLabel: {
    fontSize: 8,
    color: '#94a3b8',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerValue: {
    fontSize: 10,
    color: '#1e293b',
    fontWeight: 'bold',
  },
  summaryBox: {
    backgroundColor: '#f1f5f9',
    padding: 15,
    marginBottom: 20,
    borderRadius: 4,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0891b2',
  },
  scoreMax: {
    fontSize: 14,
    color: '#64748b',
  },
  confidenceText: {
    fontSize: 12,
    color: '#7c3aed',
  },
  stepSection: {
    marginBottom: 15,
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: 10,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 8,
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  stepScore: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0891b2',
  },
  criterionRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottom: '1px solid #f1f5f9',
  },
  criterionCode: {
    width: '12%',
    fontSize: 9,
    color: '#0891b2',
    fontFamily: 'Courier',
  },
  criterionTitle: {
    width: '48%',
    fontSize: 9,
    color: '#334155',
  },
  criterionStatus: {
    width: '20%',
    fontSize: 8,
    textAlign: 'center',
  },
  criterionScore: {
    width: '10%',
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'right',
    color: '#0f172a',
  },
  criterionConfidence: {
    width: '10%',
    fontSize: 8,
    textAlign: 'right',
    color: '#64748b',
  },
  statusFull: {
    color: '#059669',
    backgroundColor: '#d1fae5',
    padding: '2 4',
    borderRadius: 2,
  },
  statusPartial: {
    color: '#d97706',
    backgroundColor: '#fef3c7',
    padding: '2 4',
    borderRadius: 2,
  },
  statusNone: {
    color: '#dc2626',
    backgroundColor: '#fee2e2',
    padding: '2 4',
    borderRadius: 2,
  },
  evidenceSection: {
    marginTop: 20,
    pageBreakBefore: 'always' as const,
  },
  evidenceTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 15,
    borderBottom: '2px solid #0891b2',
    paddingBottom: 8,
  },
  evidenceItem: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 4,
    borderLeft: '3px solid #0891b2',
  },
  evidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  evidenceCriterion: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0891b2',
  },
  evidenceDoc: {
    fontSize: 9,
    color: '#64748b',
  },
  evidenceExcerpt: {
    fontSize: 9,
    color: '#475569',
    fontStyle: 'italic',
    paddingLeft: 10,
    borderLeft: '2px solid #cbd5e1',
    marginTop: 5,
  },
  evidenceDetails: {
    flexDirection: 'row',
    marginTop: 8,
    fontSize: 8,
    color: '#94a3b8',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#94a3b8',
    borderTop: '1px solid #e2e8f0',
    paddingTop: 10,
  },
  pageNumber: {
    textAlign: 'right',
  },
})

interface Evidence {
  id: string
  documentId?: string
  documentName: string
  documentType?: string
  sectionReference: string
  chapterTitle?: string
  pageStart: number
  pageEnd: number
  excerpt: string
  confidence: number
  matchedKeywords?: string[]
  crsManualReference?: string
}

interface CriterionScore {
  id: string
  criterionId: string
  itemCode: string
  title: string
  description: string
  pointsAwarded: number
  pointsPossible: number
  status: 'NO_CREDIT' | 'PARTIAL_CREDIT' | 'FULL_CREDIT' | 'PENDING'
  aiConfidence: number
  aiJustification: string
  humanJustification?: string
  isOverridden: boolean
  evidence: Evidence[]
}

interface StepScore {
  step: number
  title: string
  totalPoints: number
  maxPoints: number
  criteria: CriterionScore[]
}

interface ScoreSheetData {
  communityName: string
  state: string
  cycleYear: number
  manualVersion: string
  reviewDate: string
  reviewStatus: string
  totalScore: number
  maxScore: number
  aiConfidence: number
  steps: StepScore[]
}

// PDF Document Component
const ScoreSheetDocument = ({ data }: { data: ScoreSheetData }) => {
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'FULL_CREDIT':
        return styles.statusFull
      case 'PARTIAL_CREDIT':
        return styles.statusPartial
      default:
        return styles.statusNone
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'FULL_CREDIT':
        return 'Full Credit'
      case 'PARTIAL_CREDIT':
        return 'Partial'
      case 'NO_CREDIT':
        return 'No Credit'
      default:
        return 'Pending'
    }
  }

  // Collect all evidence for the evidence section
  const allEvidence: { criterion: CriterionScore; evidence: Evidence }[] = []
  data.steps.forEach(step => {
    step.criteria.forEach(criterion => {
      criterion.evidence.forEach(ev => {
        allEvidence.push({ criterion, evidence: ev })
      })
    })
  })

  return (
    <Document>
      {/* Main Score Sheet Page */}
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>CRS Activity 510 Score Sheet</Text>
          <Text style={styles.subtitle}>Floodplain Management Planning Technical Review</Text>
          
          <View style={styles.headerGrid}>
            <View style={styles.headerItem}>
              <Text style={styles.headerLabel}>Community</Text>
              <Text style={styles.headerValue}>{data.communityName}, {data.state}</Text>
            </View>
            <View style={styles.headerItem}>
              <Text style={styles.headerLabel}>Cycle Year</Text>
              <Text style={styles.headerValue}>{data.cycleYear}</Text>
            </View>
            <View style={styles.headerItem}>
              <Text style={styles.headerLabel}>Manual Version</Text>
              <Text style={styles.headerValue}>{data.manualVersion}</Text>
            </View>
            <View style={styles.headerItem}>
              <Text style={styles.headerLabel}>Review Date</Text>
              <Text style={styles.headerValue}>{data.reviewDate}</Text>
            </View>
          </View>
        </View>

        {/* Score Summary */}
        <View style={styles.summaryBox}>
          <Text style={styles.summaryTitle}>Score Summary</Text>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.scoreText}>
                {data.totalScore}
                <Text style={styles.scoreMax}> / {data.maxScore} points</Text>
              </Text>
            </View>
            <View>
              <Text style={styles.confidenceText}>
                AI Confidence: {Math.round(data.aiConfidence * 100)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Steps and Criteria */}
        {data.steps.map((step) => (
          <View key={step.step} style={styles.stepSection} wrap={false}>
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>
                Step {step.step}: {step.title}
              </Text>
              <Text style={styles.stepScore}>
                {step.totalPoints} / {step.maxPoints}
              </Text>
            </View>
            
            {step.criteria.map((criterion) => (
              <View key={criterion.id} style={styles.criterionRow}>
                <Text style={styles.criterionCode}>{criterion.itemCode}</Text>
                <Text style={styles.criterionTitle}>{criterion.title}</Text>
                <View style={[styles.criterionStatus, getStatusStyle(criterion.status)]}>
                  <Text>{getStatusText(criterion.status)}</Text>
                </View>
                <Text style={styles.criterionScore}>
                  {criterion.pointsAwarded}/{criterion.pointsPossible}
                </Text>
                <Text style={styles.criterionConfidence}>
                  {Math.round(criterion.aiConfidence * 100)}%
                </Text>
              </View>
            ))}
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>Generated by CRS Tech Reviews • AI-Assisted Activity 510 Platform</Text>
          <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
            `Page ${pageNumber} of ${totalPages}`
          )} />
        </View>
      </Page>

      {/* Evidence Pages */}
      {allEvidence.length > 0 && (
        <Page size="LETTER" style={styles.page}>
          <View style={styles.evidenceSection}>
            <Text style={styles.evidenceTitle}>Supporting Evidence Documentation</Text>
            
            {allEvidence.map((item, index) => (
              <View key={index} style={styles.evidenceItem} wrap={false}>
                <View style={styles.evidenceHeader}>
                  <Text style={styles.evidenceCriterion}>
                    {item.criterion.itemCode} - {item.criterion.title}
                  </Text>
                  <Text style={styles.evidenceDoc}>
                    {item.evidence.documentName}
                  </Text>
                </View>
                
                <Text style={styles.evidenceExcerpt}>
                  &quot;{item.evidence.excerpt}&quot;
                </Text>
                
                <View style={styles.evidenceDetails}>
                  <Text>
                    Section: {item.evidence.sectionReference} | 
                    Pages: {item.evidence.pageStart}-{item.evidence.pageEnd} | 
                    Confidence: {Math.round(item.evidence.confidence * 100)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.footer} fixed>
            <Text>Generated by CRS Tech Reviews • AI-Assisted Activity 510 Platform</Text>
            <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
              `Page ${pageNumber} of ${totalPages}`
            )} />
          </View>
        </Page>
      )}
    </Document>
  )
}

// Export function to generate and download PDF
export async function generateScoreSheetPDF(data: ScoreSheetData): Promise<void> {
  const blob = await pdf(<ScoreSheetDocument data={data} />).toBlob()
  
  // Create download link
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `CRS-510-ScoreSheet-${data.communityName}-${data.state}-${data.cycleYear}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export { ScoreSheetDocument }
export type { ScoreSheetData }
