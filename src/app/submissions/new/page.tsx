"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Shield,
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  Upload,
  Sparkles,
  ChevronRight,
  CheckCircle,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { DocumentUploader, type CompletedUpload } from '@/components/upload/DocumentUploader'

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
]


export default function NewSubmissionPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    communityName: '',
    state: '',
    crsNumber: '',
    cycleYear: new Date().getFullYear(),
    notes: ''
  })
  const [uploadedFiles, setUploadedFiles] = useState<CompletedUpload[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmissionError(null)
    
    try {
      // Step 1: Create submission
      const submissionResponse = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          communityName: formData.communityName,
          state: formData.state,
          crsNumber: formData.crsNumber || null,
          cycleYear: formData.cycleYear,
          notes: formData.notes || null,
          documentIds: uploadedFiles.map(f => f.id)
        })
      })

      if (!submissionResponse.ok) {
        throw new Error('Failed to create submission')
      }

      const submission = await submissionResponse.json()

      // Step 2: Create review and run AI analysis
      const reviewResponse = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: submission.id
        })
      })

      if (!reviewResponse.ok) {
        throw new Error('Failed to create review')
      }

      const review = await reviewResponse.json()

      // Step 3: Run AI review
      const aiResponse = await fetch('/api/ai-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: review.id,
          submissionId: submission.id
        })
      })

      if (!aiResponse.ok) {
        throw new Error('Failed to run AI analysis')
      }

      // Redirect to the review page
      router.push(`/reviews/${review.id}`)
    } catch (error) {
      console.error('Submission error:', error)
      setSubmissionError(error instanceof Error ? error.message : 'An error occurred')
      setIsSubmitting(false)
    }
  }

  const isStep1Valid = formData.communityName && formData.state
  const isStep2Valid = uploadedFiles.length > 0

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
            <Link href="/submissions">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                <FileText className="h-7 w-7 text-cyan-400" />
              </div>
              New Activity 510 Submission
            </h1>
            <p className="text-slate-400 mt-2">
              Submit documentation for AI-assisted technical review
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-4 mb-8">
            {[
              { num: 1, label: 'Community Info' },
              { num: 2, label: 'Upload Documents' },
              { num: 3, label: 'Review & Submit' }
            ].map((s, index) => (
              <React.Fragment key={s.num}>
                <div className="flex items-center gap-2">
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
                    ${step >= s.num 
                      ? 'bg-cyan-500 text-white' 
                      : 'bg-slate-700 text-slate-400'
                    }
                  `}>
                    {step > s.num ? <CheckCircle className="h-4 w-4" /> : s.num}
                  </div>
                  <span className={step >= s.num ? 'text-slate-100' : 'text-slate-500'}>
                    {s.label}
                  </span>
                </div>
                {index < 2 && (
                  <ChevronRight className="h-4 w-4 text-slate-600" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step 1: Community Information */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="border-slate-700/50 bg-slate-800/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-cyan-400" />
                    Community Information
                  </CardTitle>
                  <CardDescription>
                    Enter details about the community being reviewed
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-2 block">
                        Community Name <span className="text-red-400">*</span>
                      </label>
                      <Input
                        placeholder="e.g., Scituate"
                        value={formData.communityName}
                        onChange={(e) => handleInputChange('communityName', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-2 block">
                        State <span className="text-red-400">*</span>
                      </label>
                      <Select
                        value={formData.state}
                        onValueChange={(value) => handleInputChange('state', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          {US_STATES.map(state => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-2 block">
                        CRS Number
                      </label>
                      <Input
                        placeholder="e.g., 250XXX"
                        value={formData.crsNumber}
                        onChange={(e) => handleInputChange('crsNumber', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 text-sm font-medium mb-2 block">
                        Cycle Year
                      </label>
                      <Select
                        value={formData.cycleYear.toString()}
                        onValueChange={(value) => handleInputChange('cycleYear', parseInt(value))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[2024, 2025, 2026].map(year => (
                            <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-300 text-sm font-medium mb-2 block">
                      Notes (Optional)
                    </label>
                    <Textarea
                      placeholder="Any additional notes about this submission..."
                      value={formData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button
                      onClick={() => setStep(2)}
                      disabled={!isStep1Valid}
                    >
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Upload Documents */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <DocumentUploader
                onUploadComplete={(files) => setUploadedFiles(files)}
              />

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button onClick={() => setStep(3)} disabled={!isStep2Valid}>
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="border-slate-700/50 bg-slate-800/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-400" />
                    Review & Submit
                  </CardTitle>
                  <CardDescription>
                    Confirm submission details before starting AI review
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Summary */}
                  <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-700/30">
                    <h3 className="text-slate-100 font-semibold mb-4">Submission Summary</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-slate-500 text-sm">Community</p>
                        <p className="text-slate-100 font-medium">
                          {formData.communityName}, {formData.state}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">CRS Number</p>
                        <p className="text-slate-100 font-medium">
                          {formData.crsNumber || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Cycle Year</p>
                        <p className="text-slate-100 font-medium">{formData.cycleYear}</p>
                      </div>
                      <div>
                        <p className="text-slate-500 text-sm">Documents</p>
                        <p className="text-slate-100 font-medium">
                          {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    
                    {/* Document list */}
                    {uploadedFiles.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-700/30">
                        <p className="text-slate-500 text-sm mb-2">Uploaded Documents</p>
                        <div className="space-y-2">
                          {uploadedFiles.map(file => (
                            <div key={file.id} className="flex items-center gap-2 text-sm">
                              <FileText className="h-4 w-4 text-cyan-400" />
                              <span className="text-slate-300">{file.originalName}</span>
                              <Badge variant="outline" className="text-xs">
                                {file.documentType}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {formData.notes && (
                      <div className="mt-4 pt-4 border-t border-slate-700/30">
                        <p className="text-slate-500 text-sm">Notes</p>
                        <p className="text-slate-300 text-sm mt-1">{formData.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* What happens next */}
                  <div className="p-6 rounded-xl bg-purple-900/20 border border-purple-500/20">
                    <div className="flex items-start gap-3">
                      <Sparkles className="h-5 w-5 text-purple-400 mt-0.5" />
                      <div>
                        <h4 className="text-purple-400 font-medium mb-2">What happens next?</h4>
                        <ul className="text-slate-300 text-sm space-y-2">
                          <li>• AI will analyze all uploaded documents against CRS Activity 510 criteria</li>
                          <li>• Evidence will be extracted and matched to specific requirements</li>
                          <li>• A preliminary score sheet will be generated with confidence levels</li>
                          <li>• You can review, adjust, and approve the final scores</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Error message */}
                  {submissionError && (
                    <div className="p-4 rounded-xl bg-red-900/20 border border-red-500/20 text-red-400">
                      Error: {submissionError}
                    </div>
                  )}

                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting || !isStep2Valid}
                      className="min-w-[180px]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Start AI Review
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}
