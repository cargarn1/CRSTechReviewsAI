"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Shield,
  Plus,
  FileText,
  Building2,
  Calendar,
  ArrowRight,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  LayoutDashboard,
  TrendingUp,
  Activity,
  Loader2,
  RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate, getStatusColor } from '@/lib/utils'

interface Submission {
  id: string
  communityName: string
  state: string
  cycleYear: number
  status: string
  totalScore: number
  maxScore: number
  aiConfidence: number
  submittedAt: string
  documentsCount: number
  reviewId?: string
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  // Fetch submissions from API
  useEffect(() => {
    async function fetchSubmissions() {
      try {
        setLoading(true)
        const response = await fetch('/api/submissions')
        
        if (!response.ok) {
          throw new Error('Failed to fetch submissions')
        }
        
        const data = await response.json()
        
        // Transform API response to component format
        const transformed: Submission[] = data.map((sub: any) => {
          const review = sub.reviews?.[0]
          return {
            id: sub.id,
            communityName: sub.community?.name || 'Unknown',
            state: sub.community?.state || 'XX',
            cycleYear: sub.cycleYear,
            status: review?.status || sub.status,
            totalScore: review?.totalScore || 0,
            maxScore: review?.maxPossibleScore || 670,
            aiConfidence: review?.aiConfidence || 0,
            submittedAt: sub.createdAt,
            documentsCount: sub.documents?.length || 0,
            reviewId: review?.id
          }
        })
        
        setSubmissions(transformed)
      } catch (error) {
        console.error('Error fetching submissions:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchSubmissions()
  }, [])

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.communityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sub.state.toLowerCase().includes(searchQuery.toLowerCase())
    
    let matchesStatus = true
    if (statusFilter === 'PENDING') {
      matchesStatus = ['PENDING', 'AI_PROCESSING'].includes(sub.status)
    } else if (statusFilter === 'COMPLETED') {
      matchesStatus = ['AI_COMPLETE', 'HUMAN_REVIEW', 'APPROVED'].includes(sub.status)
    } else if (statusFilter) {
      matchesStatus = sub.status === statusFilter
    }
    
    return matchesSearch && matchesStatus
  })

  // Calculate stats from real data
  const stats = {
    totalReviews: submissions.length,
    pendingReviews: submissions.filter(s => ['PENDING', 'AI_PROCESSING'].includes(s.status)).length,
    completedReviews: submissions.filter(s => ['AI_COMPLETE', 'HUMAN_REVIEW', 'APPROVED'].includes(s.status)).length,
    averageScore: submissions.length > 0 
      ? Math.round(submissions.filter(s => s.totalScore > 0).reduce((sum, s) => sum + (s.totalScore / s.maxScore) * 100, 0) / Math.max(submissions.filter(s => s.totalScore > 0).length, 1))
      : 0,
    averageConfidence: submissions.length > 0
      ? submissions.filter(s => s.aiConfidence > 0).reduce((sum, s) => sum + s.aiConfidence, 0) / Math.max(submissions.filter(s => s.aiConfidence > 0).length, 1)
      : 0,
    averageReviewTime: '~5 min'
  }

  const statCards = [
    {
      title: 'Total Reviews',
      value: stats.totalReviews,
      icon: FileText,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      filter: 'all' as const,
      clickable: true
    },
    {
      title: 'Pending',
      value: stats.pendingReviews,
      icon: Clock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      filter: 'pending' as const,
      clickable: true
    },
    {
      title: 'Completed',
      value: stats.completedReviews,
      icon: CheckCircle,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      filter: 'completed' as const,
      clickable: true
    },
    {
      title: 'Avg. Score',
      value: `${stats.averageScore}%`,
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      filter: null,
      clickable: false
    }
  ]

  // Handle stat card click to filter submissions
  const handleStatCardClick = (filter: 'all' | 'pending' | 'completed' | null) => {
    if (filter === 'all') {
      setStatusFilter(null)
    } else if (filter === 'pending') {
      setStatusFilter('PENDING')
    } else if (filter === 'completed') {
      setStatusFilter('COMPLETED')
    }
    // Scroll to submissions list
    document.getElementById('submissions-list')?.scrollIntoView({ behavior: 'smooth' })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4 text-emerald-400" />
      case 'AI_COMPLETE':
      case 'HUMAN_REVIEW':
        return <AlertTriangle className="h-4 w-4 text-amber-400" />
      case 'AI_PROCESSING':
        return <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
      default:
        return <Clock className="h-4 w-4 text-slate-400" />
    }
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
            <div className="flex items-center gap-4">
              <Link href="/submissions/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  New Submission
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-12 px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                  <LayoutDashboard className="h-7 w-7 text-cyan-400" />
                </div>
                Review Dashboard
              </h1>
              <p className="text-slate-400 mt-2">
                Manage and track CRS Activity 510 technical reviews
              </p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className={cn(
                    "border-slate-700/50 bg-slate-800/50 transition-all",
                    stat.clickable && "cursor-pointer hover:border-slate-600 hover:bg-slate-800/70 hover:scale-[1.02]",
                    stat.filter === 'all' && !statusFilter && "ring-2 ring-cyan-500/50",
                    stat.filter === 'pending' && statusFilter === 'PENDING' && "ring-2 ring-amber-500/50",
                    stat.filter === 'completed' && statusFilter === 'COMPLETED' && "ring-2 ring-emerald-500/50"
                  )}
                  onClick={() => stat.clickable && handleStatCardClick(stat.filter)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">{stat.title}</p>
                        <p className="text-3xl font-bold text-slate-100 mt-1">
                          {stat.value}
                        </p>
                      </div>
                      <div className={cn("p-3 rounded-xl", stat.bgColor)}>
                        <stat.icon className={cn("h-6 w-6", stat.color)} />
                      </div>
                    </div>
                    {stat.clickable && (
                      <p className="text-slate-500 text-xs mt-3">Click to filter</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* AI Performance Card */}
          <Card className="border-slate-700/50 bg-gradient-to-br from-purple-900/20 to-slate-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-400" />
                AI Review Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="h-4 w-4 text-purple-400" />
                    <span className="text-slate-400 text-sm">Average Confidence</span>
                  </div>
                  <span className="text-3xl font-bold text-purple-400">
                    {Math.round(stats.averageConfidence * 100)}%
                  </span>
                  <Progress 
                    value={stats.averageConfidence * 100} 
                    className="h-2 mt-3"
                    indicatorClassName="from-purple-500 to-pink-500"
                  />
                </div>
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-cyan-400" />
                    <span className="text-slate-400 text-sm">Avg. Review Time</span>
                  </div>
                  <span className="text-3xl font-bold text-cyan-400">
                    {stats.averageReviewTime}
                  </span>
                  <p className="text-slate-500 text-sm mt-2">Per submission</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/30">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    <span className="text-slate-400 text-sm">Documents Processed</span>
                  </div>
                  <span className="text-3xl font-bold text-emerald-400">
                    {submissions.reduce((sum, s) => sum + s.documentsCount, 0)}
                  </span>
                  <p className="text-slate-500 text-sm mt-2">Total files analyzed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search and Filter */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Search communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: null, label: 'ALL' },
                { value: 'PENDING', label: 'PENDING' },
                { value: 'COMPLETED', label: 'COMPLETED' },
                { value: 'AI_PROCESSING', label: 'AI PROCESSING' },
                { value: 'AI_COMPLETE', label: 'AI COMPLETE' },
                { value: 'HUMAN_REVIEW', label: 'HUMAN REVIEW' },
                { value: 'APPROVED', label: 'APPROVED' }
              ].map(({ value, label }) => (
                <Button
                  key={label}
                  variant={statusFilter === value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Submissions List */}
          <Card id="submissions-list" className="border-slate-700/50 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-cyan-400" />
                {statusFilter === 'PENDING' ? 'Pending Submissions' : 
                 statusFilter === 'COMPLETED' ? 'Completed Submissions' : 
                 'Recent Submissions'}
                {statusFilter && (
                  <Badge variant="outline" className="ml-2">
                    {filteredSubmissions.length} result{filteredSubmissions.length !== 1 ? 's' : ''}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {statusFilter === 'PENDING' ? 'Submissions awaiting review or in progress' : 
                 statusFilter === 'COMPLETED' ? 'Submissions that have been reviewed' : 
                 'Activity 510 technical review submissions'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
                  <span className="ml-3 text-slate-400">Loading submissions...</span>
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-slate-300 font-medium mb-2">No submissions yet</h3>
                  <p className="text-slate-500 mb-6">
                    Create your first submission to get started with AI-assisted reviews.
                  </p>
                  <Link href="/submissions/new">
                    <Button>
                      <Plus className="h-4 w-4" />
                      New Submission
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSubmissions.map((submission, index) => (
                    <motion.div
                      key={submission.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link href={submission.reviewId ? `/reviews/${submission.reviewId}` : `/submissions/new`}>
                        <div className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/30 hover:border-slate-600/50 transition-all cursor-pointer group">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/30">
                                <Building2 className="h-5 w-5 text-slate-400" />
                              </div>
                              <div>
                                <h4 className="text-slate-100 font-medium group-hover:text-cyan-400 transition-colors">
                                  {submission.communityName}, {submission.state}
                                </h4>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-slate-500 text-sm flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {formatDate(submission.submittedAt)}
                                  </span>
                                  <span className="text-slate-500 text-sm flex items-center gap-1">
                                    <FileText className="h-3 w-3" />
                                    {submission.documentsCount} document{submission.documentsCount !== 1 ? 's' : ''}
                                  </span>
                                  <Badge className={cn("text-xs", getStatusColor(submission.status))}>
                                    {getStatusIcon(submission.status)}
                                    <span className="ml-1">{submission.status.replace('_', ' ')}</span>
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              {submission.totalScore > 0 && (
                                <>
                                  <div className="text-right">
                                    <div className="flex items-center gap-1">
                                      <span className="text-xl font-bold text-slate-100">
                                        {submission.totalScore}
                                      </span>
                                      <span className="text-slate-500">/{submission.maxScore}</span>
                                    </div>
                                    <span className="text-slate-500 text-xs">points</span>
                                  </div>
                                  <div className="text-right">
                                    <span className={cn(
                                      "text-lg font-semibold",
                                      submission.aiConfidence >= 0.85 ? "text-emerald-400" :
                                      submission.aiConfidence >= 0.7 ? "text-amber-400" :
                                      "text-red-400"
                                    )}>
                                      {Math.round(submission.aiConfidence * 100)}%
                                    </span>
                                    <p className="text-slate-500 text-xs">confidence</p>
                                  </div>
                                </>
                              )}
                              <ArrowRight className="h-5 w-5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
