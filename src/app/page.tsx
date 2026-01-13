"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  Shield,
  FileSearch,
  Sparkles,
  Clock,
  CheckCircle,
  ArrowRight,
  Building2,
  FileText,
  BarChart3,
  Users,
  Zap,
  Target,
  BookOpen,
  Award
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function HomePage() {
  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Analysis',
      description: 'Advanced NLP analyzes submitted plans against CRS criteria, extracting evidence and generating preliminary scores.',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20'
    },
    {
      icon: FileSearch,
      title: 'Evidence Extraction',
      description: 'Automatically identifies and cites relevant sections, page numbers, and excerpts from submitted documentation.',
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20'
    },
    {
      icon: Target,
      title: 'CRS-Compliant Scoring',
      description: 'Scoring engine aligned with the 2025 CRS Coordinator\'s Manual, including caps, dependencies, and partial credit rules.',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20'
    },
    {
      icon: Users,
      title: 'Human-in-the-Loop',
      description: 'Reviewers can override AI recommendations with full justification tracking and audit logging.',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20'
    },
    {
      icon: BookOpen,
      title: 'Full Explainability',
      description: 'Every score includes AI reasoning, evidence citations, and confidence levels for complete transparency.',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    {
      icon: BarChart3,
      title: 'Audit Trail',
      description: 'Comprehensive logging of all actions, changes, and decisions for FEMA compliance and appeals.',
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10',
      borderColor: 'border-rose-500/20'
    }
  ]

  const stats = [
    { value: '85%', label: 'Time Reduction', icon: Clock },
    { value: '90%', label: 'Accuracy Rate', icon: Target },
    { value: '100%', label: 'Audit Compliant', icon: Shield },
    { value: '24/7', label: 'Availability', icon: Zap }
  ]

  const steps = [
    {
      number: '01',
      title: 'Upload Documents',
      description: 'Submit hazard mitigation plans, progress reports, and supporting documentation.'
    },
    {
      number: '02',
      title: 'AI Analysis',
      description: 'Our AI reviews documents against all Activity 510 criteria in minutes.'
    },
    {
      number: '03',
      title: 'Review & Adjust',
      description: 'Technical reviewers validate AI findings and make adjustments as needed.'
    },
    {
      number: '04',
      title: 'Generate Score Sheet',
      description: 'Export CRS-compliant score sheets ready for submission.'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                <Shield className="h-6 w-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-100">CRS Tech Reviews</h1>
                <p className="text-xs text-slate-500">Activity 510 Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/submissions">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link href="/submissions/new">
                <Button>
                  <Sparkles className="h-4 w-4" />
                  Start Review
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge className="mb-6 bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-4 py-1">
              <Sparkles className="h-3 w-3 mr-2" />
              AI-Assisted Technical Reviews
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              <span className="text-slate-100">Streamline </span>
              <span className="gradient-text">CRS Activity 510</span>
              <br />
              <span className="text-slate-100">Technical Reviews</span>
            </h1>
            <p className="text-xl text-slate-400 mb-8 leading-relaxed">
              AI-powered platform for reviewing Floodplain Management Planning documentation. 
              Reduce review time by 85% while maintaining CRS compliance and audit defensibility.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/submissions/new">
                <Button size="lg" className="text-lg px-8">
                  <Sparkles className="h-5 w-5" />
                  Start New Review
                </Button>
              </Link>
              <Link href="/submissions">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  View Dashboard
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center p-6 rounded-xl bg-slate-800/30 border border-slate-700/30"
              >
                <stat.icon className="h-6 w-6 text-cyan-400 mx-auto mb-3" />
                <div className="text-3xl font-bold text-slate-100 mb-1">{stat.value}</div>
                <div className="text-slate-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/20">
              Features
            </Badge>
            <h2 className="text-4xl font-bold text-slate-100 mb-4">
              Built for CRS Technical Reviewers
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Every feature designed to support ISO/Verisk contractors in performing 
              accurate, consistent, and defensible Activity 510 reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`h-full border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/50 transition-all hover:scale-[1.02] ${feature.borderColor}`}>
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4`}>
                      <feature.icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-slate-100">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-400">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
              Process
            </Badge>
            <h2 className="text-4xl font-bold text-slate-100 mb-4">
              How It Works
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From document upload to final score sheet in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-cyan-500/50 to-transparent" />
                )}
                <div className="text-6xl font-bold text-cyan-500/20 mb-4">{step.number}</div>
                <h3 className="text-xl font-semibold text-slate-100 mb-2">{step.title}</h3>
                <p className="text-slate-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <Card className="border-slate-700/50 bg-gradient-to-br from-cyan-900/20 via-slate-800/50 to-blue-900/20 overflow-hidden">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <CardContent className="relative p-12 text-center">
              <div className="inline-flex p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 mb-6">
                <Award className="h-10 w-10 text-cyan-400" />
              </div>
              <h2 className="text-3xl font-bold text-slate-100 mb-4">
                Ready to Transform Your Review Process?
              </h2>
              <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
                Join the future of CRS technical reviews. Reduce time, increase consistency, 
                and maintain full FEMA compliance with AI-assisted analysis.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link href="/submissions/new">
                  <Button size="lg" className="text-lg px-8">
                    <Sparkles className="h-5 w-5" />
                    Start Your First Review
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
                <Shield className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">CRS Tech Reviews</p>
                <p className="text-slate-600 text-xs">AI-Assisted Activity 510 Platform</p>
              </div>
            </div>
            <p className="text-slate-600 text-sm">
              Built for FEMA CRS Technical Reviewers • ISO/Verisk Compatible
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
