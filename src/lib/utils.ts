import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    IN_REVIEW: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    AI_PROCESSING: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    AI_COMPLETE: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    HUMAN_REVIEW: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    APPROVED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    REJECTED: 'bg-red-500/20 text-red-300 border-red-500/30',
    NO_CREDIT: 'bg-red-500/20 text-red-300 border-red-500/30',
    PARTIAL_CREDIT: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    FULL_CREDIT: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  }
  return colors[status] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.85) return 'text-emerald-400'
  if (confidence >= 0.7) return 'text-amber-400'
  return 'text-red-400'
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
