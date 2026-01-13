"use client"

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronRight,
  Edit3,
  Eye,
  Download,
  Sparkles,
  Info,
  ExternalLink,
  Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn, getStatusColor, getConfidenceColor } from '@/lib/utils'
import { CRS_510_STEPS, CRS_510_CRITERIA_2025 } from '@/data/crs-510-criteria'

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

interface ScoreSheetProps {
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
  onEditScore?: (criterionId: string) => void
  onViewEvidence?: (evidence: Evidence[]) => void
  onExport?: () => void
  isExporting?: boolean
}

export function ScoreSheet({
  communityName,
  state,
  cycleYear,
  manualVersion,
  reviewDate,
  reviewStatus,
  totalScore,
  maxScore,
  aiConfidence,
  steps,
  onEditScore,
  onViewEvidence,
  onExport,
  isExporting = false
}: ScoreSheetProps) {
  const [expandedSteps, setExpandedSteps] = useState<number[]>([1])
  const [selectedCriterion, setSelectedCriterion] = useState<string | null>(null)

  const toggleStep = (step: number) => {
    setExpandedSteps(prev =>
      prev.includes(step)
        ? prev.filter(s => s !== step)
        : [...prev, step]
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'FULL_CREDIT':
        return <CheckCircle className="h-4 w-4 text-emerald-400" />
      case 'PARTIAL_CREDIT':
        return <AlertTriangle className="h-4 w-4 text-amber-400" />
      case 'NO_CREDIT':
        return <XCircle className="h-4 w-4 text-red-400" />
      default:
        return <Info className="h-4 w-4 text-slate-400" />
    }
  }

  const scorePercentage = Math.round((totalScore / maxScore) * 100)

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-slate-700/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-blue-500/5" />
        <CardHeader className="relative">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                  <FileText className="h-6 w-6 text-cyan-400" />
                </div>
                CRS Activity 510 Score Sheet
              </CardTitle>
              <CardDescription className="mt-2 text-base">
                Floodplain Management Planning Technical Review
              </CardDescription>
            </div>
            <Badge className={cn("text-sm px-3 py-1", getStatusColor(reviewStatus))}>
              {reviewStatus.replace('_', ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div>
              <p className="text-slate-500 text-sm">Community</p>
              <p className="text-slate-100 font-semibold">{communityName}, {state}</p>
            </div>
            <div>
              <p className="text-slate-500 text-sm">Cycle Year</p>
              <p className="text-slate-100 font-semibold">{cycleYear}</p>
            </div>
            <div>
              <p className="text-slate-500 text-sm">Manual Version</p>
              <p className="text-slate-100 font-semibold">{manualVersion}</p>
            </div>
            <div>
              <p className="text-slate-500 text-sm">Review Date</p>
              <p className="text-slate-100 font-semibold">{reviewDate}</p>
            </div>
          </div>

          {/* Score Summary */}
          <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                  {totalScore}
                </div>
                <div className="text-slate-500">
                  <span className="text-lg">/ {maxScore}</span>
                  <p className="text-sm">Total Points</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-4 w-4 text-purple-400" />
                  <span className="text-sm text-slate-400">AI Confidence</span>
                </div>
                <span className={cn("text-2xl font-bold", getConfidenceColor(aiConfidence))}>
                  {Math.round(aiConfidence * 100)}%
                </span>
              </div>
            </div>
            <Progress 
              value={scorePercentage} 
              className="h-3"
              indicatorClassName={
                scorePercentage >= 70 ? "from-emerald-500 to-green-500" :
                scorePercentage >= 50 ? "from-amber-500 to-yellow-500" :
                "from-red-500 to-rose-500"
              }
            />
            <p className="text-slate-400 text-sm mt-2">
              {scorePercentage}% of maximum possible credit
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={onExport} disabled={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Export PDF
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Steps Accordion */}
      <div className="space-y-3">
        {steps.map((step) => (
          <Card 
            key={step.step}
            className="border-slate-700/50 bg-slate-800/50 overflow-hidden"
          >
            <button
              onClick={() => toggleStep(step.step)}
              className="w-full p-4 flex items-center justify-between hover:bg-slate-700/30 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg",
                  step.totalPoints === step.maxPoints 
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : step.totalPoints > 0
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-slate-700/50 text-slate-400 border border-slate-600/50"
                )}>
                  {step.step}
                </div>
                <div className="text-left">
                  <h3 className="text-slate-100 font-semibold">
                    Step {step.step}: {step.title}
                  </h3>
                  <p className="text-slate-400 text-sm">
                    {step.criteria.length} criteria • {step.totalPoints}/{step.maxPoints} points
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-2xl font-bold text-slate-100">{step.totalPoints}</span>
                  <span className="text-slate-500 text-lg">/{step.maxPoints}</span>
                </div>
                {expandedSteps.includes(step.step) ? (
                  <ChevronDown className="h-5 w-5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                )}
              </div>
            </button>

            <AnimatePresence>
              {expandedSteps.includes(step.step) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="border-t border-slate-700/50 p-4 space-y-3">
                    {step.criteria.map((criterion) => (
                      <div
                        key={criterion.id}
                        className={cn(
                          "p-4 rounded-lg border transition-all cursor-pointer",
                          selectedCriterion === criterion.id
                            ? "bg-slate-700/50 border-cyan-500/50"
                            : "bg-slate-800/30 border-slate-700/30 hover:border-slate-600/50"
                        )}
                        onClick={() => setSelectedCriterion(
                          selectedCriterion === criterion.id ? null : criterion.id
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getStatusIcon(criterion.status)}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-cyan-400 font-mono text-sm">
                                  {criterion.itemCode}
                                </span>
                                <h4 className="text-slate-100 font-medium">
                                  {criterion.title}
                                </h4>
                                {criterion.isOverridden && (
                                  <Badge variant="warning" className="text-xs">
                                    Overridden
                                  </Badge>
                                )}
                              </div>
                              <p className="text-slate-400 text-sm mt-1">
                                {criterion.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <Badge className={getStatusColor(criterion.status)}>
                              {criterion.pointsAwarded}/{criterion.pointsPossible}
                            </Badge>
                            <span className={cn(
                              "text-sm font-medium",
                              getConfidenceColor(criterion.aiConfidence)
                            )}>
                              {Math.round(criterion.aiConfidence * 100)}%
                            </span>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {selectedCriterion === criterion.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-4 pt-4 border-t border-slate-700/50"
                            >
                              <Tabs defaultValue="justification" className="w-full">
                                <TabsList className="mb-4">
                                  <TabsTrigger value="justification">
                                    AI Justification
                                  </TabsTrigger>
                                  <TabsTrigger value="evidence">
                                    Evidence ({criterion.evidence.length})
                                  </TabsTrigger>
                                </TabsList>

                                <TabsContent value="justification">
                                  <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/30">
                                    <div className="flex items-start gap-2 mb-2">
                                      <Sparkles className="h-4 w-4 text-purple-400 mt-0.5" />
                                      <span className="text-purple-400 text-sm font-medium">
                                        AI Analysis
                                      </span>
                                    </div>
                                    <p className="text-slate-300 text-sm leading-relaxed">
                                      {criterion.aiJustification}
                                    </p>
                                    {criterion.humanJustification && (
                                      <div className="mt-4 pt-4 border-t border-slate-700/30">
                                        <div className="flex items-start gap-2 mb-2">
                                          <Edit3 className="h-4 w-4 text-cyan-400 mt-0.5" />
                                          <span className="text-cyan-400 text-sm font-medium">
                                            Reviewer Notes
                                          </span>
                                        </div>
                                        <p className="text-slate-300 text-sm leading-relaxed">
                                          {criterion.humanJustification}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </TabsContent>

                                <TabsContent value="evidence">
                                  <div className="space-y-4">
                                    {/* CRS Manual Reference */}
                                    <div className="p-3 rounded-lg bg-blue-900/20 border border-blue-500/20">
                                      <div className="flex items-center gap-2 mb-1">
                                        <Info className="h-4 w-4 text-blue-400" />
                                        <span className="text-blue-400 text-sm font-medium">
                                          CRS Manual Reference
                                        </span>
                                      </div>
                                      <p className="text-slate-300 text-sm">
                                        <span className="font-mono text-cyan-400">{criterion.itemCode}</span> — 
                                        CRS Coordinator&apos;s Manual ({manualVersion}), Section 510, Step {criterion.itemCode.split('.')[0].replace('510', '')}.
                                        Maximum {criterion.pointsPossible} points available.
                                      </p>
                                      <a 
                                        href="https://www.fema.gov/floodplain-management/community-rating-system" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 mt-2"
                                      >
                                        <ExternalLink className="h-3 w-3" />
                                        View CRS Manual on FEMA.gov
                                      </a>
                                    </div>

                                    {/* Evidence Items */}
                                    {criterion.evidence.map((ev, evIndex) => (
                                      <div
                                        key={ev.id}
                                        className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/30"
                                      >
                                        {/* Document Header */}
                                        <div className="flex items-start justify-between mb-3">
                                          <div className="flex items-start gap-3">
                                            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
                                              <FileText className="h-5 w-5 text-cyan-400" />
                                            </div>
                                            <div>
                                              <h5 className="text-slate-100 font-medium text-sm">
                                                {ev.documentName}
                                              </h5>
                                              <p className="text-slate-500 text-xs mt-0.5">
                                                {ev.documentType || 'Document'} • Evidence #{evIndex + 1}
                                              </p>
                                            </div>
                                          </div>
                                          <Badge 
                                            variant={ev.confidence >= 0.8 ? "success" : ev.confidence >= 0.6 ? "warning" : "outline"} 
                                            className="text-xs"
                                          >
                                            {Math.round(ev.confidence * 100)}% match
                                          </Badge>
                                        </div>

                                        {/* Location Details */}
                                        <div className="grid grid-cols-2 gap-3 mb-3 p-3 rounded-lg bg-slate-800/50">
                                          <div>
                                            <p className="text-slate-500 text-xs uppercase tracking-wide">Section</p>
                                            <p className="text-slate-200 text-sm font-medium">
                                              {ev.chapterTitle || ev.sectionReference}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-slate-500 text-xs uppercase tracking-wide">Page Reference</p>
                                            <p className="text-slate-200 text-sm font-medium">
                                              Pages {ev.pageStart}–{ev.pageEnd}
                                            </p>
                                          </div>
                                        </div>

                                        {/* Excerpt */}
                                        <div className="mb-3">
                                          <p className="text-slate-500 text-xs uppercase tracking-wide mb-2">Extracted Text</p>
                                          <blockquote className="pl-4 border-l-2 border-cyan-500/50 text-slate-300 text-sm leading-relaxed bg-slate-800/30 p-3 rounded-r-lg">
                                            &ldquo;{ev.excerpt}&rdquo;
                                          </blockquote>
                                        </div>

                                        {/* Matched Keywords */}
                                        {ev.matchedKeywords && ev.matchedKeywords.length > 0 && (
                                          <div className="mb-3">
                                            <p className="text-slate-500 text-xs uppercase tracking-wide mb-2">Matched Keywords</p>
                                            <div className="flex flex-wrap gap-1">
                                              {ev.matchedKeywords.map((kw, i) => (
                                                <Badge key={i} variant="outline" className="text-xs bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                                                  {kw}
                                                </Badge>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="flex items-center justify-between pt-3 border-t border-slate-700/30">
                                          <span className="text-slate-500 text-xs">
                                            Document ID: <code className="text-slate-400">{ev.documentId?.slice(0, 8) || ev.id.slice(0, 8)}...</code>
                                          </span>
                                          <div className="flex gap-2">
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="text-xs"
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                // In production, this would open the PDF viewer at the specific page
                                                window.open(`/api/documents/${ev.documentId || ev.id}/view?page=${ev.pageStart}`, '_blank')
                                              }}
                                            >
                                              <Eye className="h-3 w-3" />
                                              View Page {ev.pageStart}
                                            </Button>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="text-xs"
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                onViewEvidence?.([ev])
                                              }}
                                            >
                                              <ExternalLink className="h-3 w-3" />
                                              Open Document
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                    
                                    {criterion.evidence.length === 0 && (
                                      <div className="text-center py-8 text-slate-500 bg-slate-900/30 rounded-lg border border-slate-700/30">
                                        <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                        <p className="font-medium">No Supporting Evidence Found</p>
                                        <p className="text-xs mt-1 text-slate-600">
                                          The AI could not locate documentation matching this criterion.
                                          <br />Consider uploading additional documents or manually reviewing.
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </TabsContent>
                              </Tabs>

                              <div className="flex gap-2 mt-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onEditScore?.(criterion.id)
                                  }}
                                >
                                  <Edit3 className="h-3 w-3" />
                                  Edit Score
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onViewEvidence?.(criterion.evidence)
                                  }}
                                >
                                  <Eye className="h-3 w-3" />
                                  View All Evidence
                                </Button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        ))}
      </div>
    </div>
  )
}
