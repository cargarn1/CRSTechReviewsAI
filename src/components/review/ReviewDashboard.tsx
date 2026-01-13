"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Users,
  Building2,
  Calendar,
  ArrowRight,
  Sparkles,
  Activity
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate, getStatusColor } from '@/lib/utils'

interface ReviewSummary {
  id: string
  communityName: string
  state: string
  status: string
  totalScore: number
  maxScore: number
  aiConfidence: number
  submittedAt: string
  lastUpdated: string
}

interface DashboardStats {
  totalReviews: number
  pendingReviews: number
  completedReviews: number
  averageScore: number
  averageConfidence: number
  averageReviewTime: string
}

interface ReviewDashboardProps {
  stats: DashboardStats
  recentReviews: ReviewSummary[]
  onViewReview: (id: string) => void
  onStartNewReview: () => void
}

export function ReviewDashboard({
  stats,
  recentReviews,
  onViewReview,
  onStartNewReview
}: ReviewDashboardProps) {
  const statCards = [
    {
      title: 'Total Reviews',
      value: stats.totalReviews,
      icon: FileText,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20'
    },
    {
      title: 'Pending Review',
      value: stats.pendingReviews,
      icon: Clock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20'
    },
    {
      title: 'Completed',
      value: stats.completedReviews,
      icon: CheckCircle,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20'
    },
    {
      title: 'Avg. Score',
      value: `${stats.averageScore}%`,
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20'
    }
  ]

  return (
    <div className="space-y-8">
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
            CRS Activity 510 Technical Review Management
          </p>
        </div>
        <Button onClick={onStartNewReview} size="lg">
          <Sparkles className="h-4 w-4" />
          Start New Review
        </Button>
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
            <Card className={cn(
              "border-slate-700/50 bg-slate-800/50 hover:bg-slate-800/70 transition-colors",
              stat.borderColor
            )}>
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
          <CardDescription>
            System accuracy and efficiency metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-purple-400" />
                <span className="text-slate-400 text-sm">Average Confidence</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-purple-400">
                  {Math.round(stats.averageConfidence * 100)}%
                </span>
              </div>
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
              <p className="text-slate-500 text-sm mt-2">
                Per submission
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <span className="text-slate-400 text-sm">Accuracy Rate</span>
              </div>
              <span className="text-3xl font-bold text-emerald-400">
                87%
              </span>
              <p className="text-slate-500 text-sm mt-2">
                vs. human reviewers
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Reviews */}
      <Card className="border-slate-700/50 bg-slate-800/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-cyan-400" />
                Recent Reviews
              </CardTitle>
              <CardDescription>
                Latest Activity 510 technical reviews
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentReviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-lg bg-slate-900/30 border border-slate-700/30 hover:border-slate-600/50 transition-all cursor-pointer group"
                onClick={() => onViewReview(review.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/30">
                      <Building2 className="h-5 w-5 text-slate-400" />
                    </div>
                    <div>
                      <h4 className="text-slate-100 font-medium group-hover:text-cyan-400 transition-colors">
                        {review.communityName}, {review.state}
                      </h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-slate-500 text-sm flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(review.submittedAt)}
                        </span>
                        <Badge className={cn("text-xs", getStatusColor(review.status))}>
                          {review.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <span className="text-xl font-bold text-slate-100">
                          {review.totalScore}
                        </span>
                        <span className="text-slate-500">/{review.maxScore}</span>
                      </div>
                      <span className="text-slate-500 text-xs">points</span>
                    </div>
                    <div className="text-right">
                      <span className={cn(
                        "text-lg font-semibold",
                        review.aiConfidence >= 0.85 ? "text-emerald-400" :
                        review.aiConfidence >= 0.7 ? "text-amber-400" :
                        "text-red-400"
                      )}>
                        {Math.round(review.aiConfidence * 100)}%
                      </span>
                      <p className="text-slate-500 text-xs">confidence</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
