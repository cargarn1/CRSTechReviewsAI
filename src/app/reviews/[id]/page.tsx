"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Shield,
  ArrowLeft,
  CheckCircle,
  History,
  Loader2,
  AlertCircle,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScoreSheet } from '@/components/scoresheet/ScoreSheet'
import { ScoreEditDialog } from '@/components/review/ScoreEditDialog'
import { generateScoreSheetPDF, type ScoreSheetData } from '@/components/scoresheet/ScoreSheetPDF'
import { CRS_510_STEPS } from '@/data/crs-510-criteria'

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

interface ReviewData {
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

// Transform API response to ScoreSheet format
function transformReviewData(review: any): ReviewData {
  const community = review.submission?.community || {}
  const scores = review.scores || []
  
  // Group scores by step
  const stepGroups: Record<number, CriterionScore[]> = {}
  
  scores.forEach((score: any) => {
    const criterion = score.criterion
    if (!criterion) return
    
    const step = criterion.step
    if (!stepGroups[step]) {
      stepGroups[step] = []
    }
    
    // Parse keywords from JSON string
    let keywords: string[] = []
    try {
      keywords = criterion.keywords ? JSON.parse(criterion.keywords) : []
    } catch {
      keywords = []
    }
    
    // Transform evidence
    const evidence: Evidence[] = (score.evidence || []).map((ev: any) => ({
      id: ev.id,
      documentId: ev.documentId,
      documentName: ev.document?.originalName || 'Document',
      documentType: ev.document?.documentType || 'OTHER',
      sectionReference: ev.sectionReference || 'Unknown Section',
      chapterTitle: `Chapter ${criterion.step}`,
      pageStart: ev.pageStart || 1,
      pageEnd: ev.pageEnd || 1,
      excerpt: ev.excerpt || '',
      confidence: ev.confidence || 0,
      matchedKeywords: keywords.slice(0, 3),
      crsManualReference: `CRS Coordinator's Manual 2025, Section 510, ${criterion.itemCode}`
    }))
    
    stepGroups[step].push({
      id: score.id,
      criterionId: criterion.id,
      itemCode: criterion.itemCode,
      title: criterion.title,
      description: criterion.description,
      pointsAwarded: score.pointsAwarded,
      pointsPossible: score.pointsPossible,
      status: score.status,
      aiConfidence: score.aiConfidence || 0,
      aiJustification: score.aiJustification || '',
      humanJustification: score.humanJustification,
      isOverridden: score.isOverridden,
      evidence
    })
  })
  
  // Build steps array
  const steps: StepScore[] = CRS_510_STEPS.map(stepDef => {
    const criteria = stepGroups[stepDef.step] || []
    return {
      step: stepDef.step,
      title: stepDef.title,
      totalPoints: criteria.reduce((sum, c) => sum + c.pointsAwarded, 0),
      maxPoints: criteria.reduce((sum, c) => sum + c.pointsPossible, 0),
      criteria
    }
  }).filter(step => step.criteria.length > 0)
  
  return {
    communityName: community.name || 'Unknown Community',
    state: community.state || 'XX',
    cycleYear: review.submission?.cycleYear || new Date().getFullYear(),
    manualVersion: review.manualVersion?.version || '2025',
    reviewDate: new Date(review.createdAt).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    reviewStatus: review.status,
    totalScore: review.totalScore,
    maxScore: review.maxPossibleScore,
    aiConfidence: review.aiConfidence || 0,
    steps
  }
}

export default function ReviewDetailPage() {
  const params = useParams()
  const router = useRouter()
  const reviewId = params.id as string
  
  const [reviewData, setReviewData] = useState<ReviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingCriterion, setEditingCriterion] = useState<string | null>(null)
  const [showAuditLog, setShowAuditLog] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Fetch review data from API
  useEffect(() => {
    async function fetchReview() {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/reviews/${reviewId}`)
        
        if (!response.ok) {
          throw new Error('Failed to fetch review')
        }
        
        const data = await response.json()
        const transformed = transformReviewData(data)
        setReviewData(transformed)
      } catch (err) {
        console.error('Error fetching review:', err)
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }
    
    if (reviewId) {
      fetchReview()
    }
  }, [reviewId])

  const handleEditScore = (criterionId: string) => {
    setEditingCriterion(criterionId)
  }

  const handleExportPDF = async () => {
    if (!reviewData) return
    
    setIsExporting(true)
    try {
      const pdfData: ScoreSheetData = {
        ...reviewData,
        steps: reviewData.steps.map(step => ({
          ...step,
          criteria: step.criteria.map(criterion => ({
            ...criterion
          }))
        }))
      }
      
      await generateScoreSheetPDF(pdfData)
    } catch (error) {
      console.error('Error generating PDF:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleSaveScore = async (data: { pointsAwarded: number; status: string; justification: string }) => {
    if (!reviewData || !editingCriterion) return
    
    try {
      // Update score via API
      const response = await fetch(`/api/scores/${editingCriterion}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pointsAwarded: data.pointsAwarded,
          status: data.status,
          humanJustification: data.justification,
          isOverridden: true
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to update score')
      }
      
      // Update local state
      setReviewData(prev => {
        if (!prev) return prev
        
        const newSteps = prev.steps.map(step => ({
          ...step,
          criteria: step.criteria.map(criterion => {
            if (criterion.id === editingCriterion) {
              return {
                ...criterion,
                pointsAwarded: data.pointsAwarded,
                status: data.status as 'NO_CREDIT' | 'PARTIAL_CREDIT' | 'FULL_CREDIT',
                humanJustification: data.justification,
                isOverridden: true
              }
            }
            return criterion
          }),
          totalPoints: step.criteria.reduce((sum, c) => 
            sum + (c.id === editingCriterion ? data.pointsAwarded : c.pointsAwarded), 0
          )
        }))

        return {
          ...prev,
          steps: newSteps,
          totalScore: newSteps.reduce((sum, s) => sum + s.totalPoints, 0),
          reviewStatus: 'HUMAN_REVIEW'
        }
      })
    } catch (err) {
      console.error('Error saving score:', err)
    }
    
    setEditingCriterion(null)
  }

  const handleApprove = async () => {
    try {
      const response = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId,
          status: 'APPROVED'
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to approve review')
      }
      
      setReviewData(prev => prev ? { ...prev, reviewStatus: 'APPROVED' } : prev)
    } catch (err) {
      console.error('Error approving review:', err)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete review')
      }
      
      // Redirect to submissions page after deletion
      router.push('/submissions')
    } catch (err) {
      console.error('Error deleting review:', err)
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const currentCriterion = editingCriterion && reviewData
    ? reviewData.steps.flatMap(s => s.criteria).find(c => c.id === editingCriterion)
    : null

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading review data...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !reviewData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-100 mb-2">Review Not Found</h2>
          <p className="text-slate-400 mb-6">
            {error || 'The review you are looking for does not exist or has been removed.'}
          </p>
          <Link href="/submissions">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Submissions
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                <Shield className="h-6 w-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-100">CRS Tech Reviews</h1>
                <p className="text-xs text-slate-500">Activity 510 Platform</p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/submissions">
                <Button variant="ghost">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setShowAuditLog(!showAuditLog)}>
                <History className="h-4 w-4" />
                Audit Log
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteConfirm(true)}
                className="text-red-400 border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              {reviewData.reviewStatus !== 'APPROVED' && (
                <Button variant="success" onClick={handleApprove}>
                  <CheckCircle className="h-4 w-4" />
                  Approve Review
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Status Banner */}
          {reviewData.reviewStatus === 'APPROVED' && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3"
            >
              <CheckCircle className="h-5 w-5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">
                This review has been approved and finalized.
              </span>
            </motion.div>
          )}

          {/* Score Sheet */}
          <ScoreSheet
            {...reviewData}
            onEditScore={handleEditScore}
            onViewEvidence={(evidence) => console.log('View evidence:', evidence)}
            onExport={handleExportPDF}
            isExporting={isExporting}
          />
        </div>
      </main>

      {/* Edit Dialog */}
      {currentCriterion && (
        <ScoreEditDialog
          open={!!editingCriterion}
          onOpenChange={(open) => !open && setEditingCriterion(null)}
          criterion={currentCriterion}
          onSave={handleSaveScore}
        />
      )}

      {/* Audit Log Sidebar */}
      {showAuditLog && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="fixed top-0 right-0 h-full w-96 bg-slate-900 border-l border-slate-700 z-50 overflow-y-auto"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <History className="h-5 w-5 text-cyan-400" />
                Audit Log
              </h3>
              <Button variant="ghost" size="sm" onClick={() => setShowAuditLog(false)}>
                ×
              </Button>
            </div>
            <div className="space-y-4">
              {[
                { action: 'Review Created', time: reviewData.reviewDate, user: 'System', type: 'info' },
                { action: 'AI Analysis Started', time: reviewData.reviewDate, user: 'System', type: 'info' },
                { action: 'AI Analysis Complete', time: reviewData.reviewDate, user: 'System', type: 'success' },
              ].map((log, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-100 text-sm font-medium">{log.action}</span>
                    <Badge variant={
                      log.type === 'success' ? 'success' :
                      log.type === 'warning' ? 'warning' : 'info'
                    } className="text-xs">
                      {log.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{log.user}</span>
                    <span>{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => !isDeleting && setShowDeleteConfirm(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-red-500/20">
                <Trash2 className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-100">Delete Review</h3>
                <p className="text-sm text-slate-400">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-slate-300 mb-6">
              Are you sure you want to delete this review for <strong>{reviewData.communityName}, {reviewData.state}</strong>? 
              All scores, evidence, and audit logs will be permanently removed.
            </p>
            
            <div className="flex gap-3 justify-end">
              <Button
                variant="ghost"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Review
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
