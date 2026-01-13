"use client"

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { 
  Edit3, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Sparkles,
  History
} from 'lucide-react'
import { cn, getStatusColor } from '@/lib/utils'

interface ScoreEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  criterion: {
    id: string
    itemCode: string
    title: string
    description: string
    pointsAwarded: number
    pointsPossible: number
    status: string
    aiJustification: string
    humanJustification?: string
  }
  onSave: (data: {
    pointsAwarded: number
    status: string
    justification: string
  }) => void
}

export function ScoreEditDialog({
  open,
  onOpenChange,
  criterion,
  onSave
}: ScoreEditDialogProps) {
  const [points, setPoints] = useState(criterion.pointsAwarded)
  const [status, setStatus] = useState(criterion.status)
  const [justification, setJustification] = useState(criterion.humanJustification || '')

  const handleSave = () => {
    onSave({
      pointsAwarded: points,
      status,
      justification
    })
    onOpenChange(false)
  }

  const getStatusFromPoints = (pts: number): string => {
    if (pts === 0) return 'NO_CREDIT'
    if (pts === criterion.pointsPossible) return 'FULL_CREDIT'
    return 'PARTIAL_CREDIT'
  }

  const handlePointsChange = (value: string) => {
    const numValue = parseInt(value) || 0
    const clampedValue = Math.max(0, Math.min(numValue, criterion.pointsPossible))
    setPoints(clampedValue)
    setStatus(getStatusFromPoints(clampedValue))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="h-5 w-5 text-cyan-400" />
            Edit Score
          </DialogTitle>
          <DialogDescription>
            Override the AI-generated score for this criterion
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Criterion Info */}
          <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/30">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-cyan-400 font-mono text-sm">
                {criterion.itemCode}
              </span>
              <h4 className="text-slate-100 font-medium">
                {criterion.title}
              </h4>
            </div>
            <p className="text-slate-400 text-sm">
              {criterion.description}
            </p>
          </div>

          {/* AI Justification */}
          <div className="p-4 rounded-lg bg-purple-900/20 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="text-purple-400 text-sm font-medium">
                AI Recommendation
              </span>
              <Badge className={getStatusColor(criterion.status)}>
                {criterion.pointsAwarded}/{criterion.pointsPossible}
              </Badge>
            </div>
            <p className="text-slate-300 text-sm">
              {criterion.aiJustification}
            </p>
          </div>

          {/* Score Input */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 text-sm font-medium mb-2 block">
                Points Awarded
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={criterion.pointsPossible}
                  value={points}
                  onChange={(e) => handlePointsChange(e.target.value)}
                  className="w-24"
                />
                <span className="text-slate-500">/ {criterion.pointsPossible}</span>
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium mb-2 block">
                Credit Status
              </label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FULL_CREDIT">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      Full Credit
                    </div>
                  </SelectItem>
                  <SelectItem value="PARTIAL_CREDIT">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-400" />
                      Partial Credit
                    </div>
                  </SelectItem>
                  <SelectItem value="NO_CREDIT">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-red-400" />
                      No Credit
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Justification */}
          <div>
            <label className="text-slate-300 text-sm font-medium mb-2 block">
              Reviewer Justification
              <span className="text-red-400 ml-1">*</span>
            </label>
            <Textarea
              placeholder="Explain why you are overriding the AI score..."
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              rows={4}
            />
            <p className="text-slate-500 text-xs mt-2">
              Required when overriding AI recommendations. This will be included in the audit log.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPoints(criterion.pointsPossible)
                setStatus('FULL_CREDIT')
              }}
              className="text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
            >
              <CheckCircle className="h-3 w-3" />
              Full Credit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPoints(Math.floor(criterion.pointsPossible / 2))
                setStatus('PARTIAL_CREDIT')
              }}
              className="text-amber-400 border-amber-500/30 hover:bg-amber-500/10"
            >
              <AlertTriangle className="h-3 w-3" />
              Partial Credit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPoints(0)
                setStatus('NO_CREDIT')
              }}
              className="text-red-400 border-red-500/30 hover:bg-red-500/10"
            >
              <XCircle className="h-3 w-3" />
              No Credit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setPoints(criterion.pointsAwarded)
                setStatus(criterion.status)
                setJustification('')
              }}
            >
              <History className="h-3 w-3" />
              Reset to AI
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!justification.trim() && (points !== criterion.pointsAwarded || status !== criterion.status)}
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
