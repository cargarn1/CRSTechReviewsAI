"use client"

import React, { useCallback, useState, useEffect, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  File
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatFileSize } from '@/lib/utils'

interface UploadedFile {
  id: string
  file: File
  documentType: string
  status: 'pending' | 'uploading' | 'processing' | 'complete' | 'error'
  progress: number
  error?: string
  serverId?: string
  filename?: string
  originalName?: string
}

export interface CompletedUpload {
  id: string
  filename: string
  originalName: string
  documentType: string
}

const DOCUMENT_TYPES = [
  { value: 'HMP', label: 'Hazard Mitigation Plan' },
  { value: 'PROGRESS_REPORT', label: 'Progress Report' },
  { value: 'ADOPTION_RESOLUTION', label: 'Adoption Resolution' },
  { value: 'MEETING_MINUTES', label: 'Meeting Minutes' },
  { value: 'APPENDIX', label: 'Appendix/Supporting Document' },
  { value: 'OTHER', label: 'Other' },
]

interface DocumentUploaderProps {
  submissionId?: string
  onUploadComplete?: (documents: CompletedUpload[]) => void
}

export function DocumentUploader({ submissionId, onUploadComplete }: DocumentUploaderProps) {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [completedUploads, setCompletedUploads] = useState<CompletedUpload[]>([])
  const lastNotifiedRef = useRef<string>('')

  // Notify parent when completed uploads change
  useEffect(() => {
    if (completedUploads.length > 0) {
      // Create a signature to avoid duplicate notifications
      const signature = completedUploads.map(u => u.id).sort().join(',')
      if (signature !== lastNotifiedRef.current) {
        lastNotifiedRef.current = signature
        onUploadComplete?.(completedUploads)
      }
    }
  }, [completedUploads, onUploadComplete])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      documentType: file.name.toLowerCase().includes('progress') ? 'PROGRESS_REPORT' :
                    file.name.toLowerCase().includes('resolution') ? 'ADOPTION_RESOLUTION' :
                    file.name.toLowerCase().includes('mitigation') || file.name.toLowerCase().includes('hmp') ? 'HMP' :
                    'OTHER',
      status: 'pending',
      progress: 0,
    }))
    setFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
  })

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
    setCompletedUploads(prev => prev.filter(u => {
      const file = files.find(f => f.id === id)
      return file?.serverId !== u.id
    }))
  }

  const updateFileType = (id: string, documentType: string) => {
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, documentType } : f
    ))
  }

  const uploadFiles = async () => {
    setIsUploading(true)
    const newCompletedUploads: CompletedUpload[] = [...completedUploads]
    
    for (const uploadFile of files) {
      if (uploadFile.status !== 'pending') continue
      
      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id ? { ...f, status: 'uploading', progress: 0 } : f
      ))

      try {
        // Simulate upload progress
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 100))
          setFiles(prev => prev.map(f => 
            f.id === uploadFile.id ? { ...f, progress } : f
          ))
        }

        // Create form data
        const formData = new FormData()
        formData.append('file', uploadFile.file)
        formData.append('documentType', uploadFile.documentType)
        if (submissionId) {
          formData.append('submissionId', submissionId)
        }

        // Upload to API
        const response = await fetch('/api/documents', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          throw new Error('Upload failed')
        }

        const result = await response.json()
        
        setFiles(prev => prev.map(f => 
          f.id === uploadFile.id ? { 
            ...f, 
            status: 'complete', 
            progress: 100,
            serverId: result.id,
            filename: result.filename,
            originalName: result.originalName
          } : f
        ))
        
        // Track completed upload
        newCompletedUploads.push({
          id: result.id,
          filename: result.filename,
          originalName: result.originalName,
          documentType: uploadFile.documentType
        })
      } catch (error) {
        setFiles(prev => prev.map(f => 
          f.id === uploadFile.id ? { 
            ...f, 
            status: 'error', 
            error: error instanceof Error ? error.message : 'Upload failed' 
          } : f
        ))
      }
    }

    setIsUploading(false)
    setCompletedUploads(newCompletedUploads)
  }

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="h-5 w-5 text-emerald-400" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-400" />
      case 'uploading':
      case 'processing':
        return <Loader2 className="h-5 w-5 text-cyan-400 animate-spin" />
      default:
        return <File className="h-5 w-5 text-slate-400" />
    }
  }

  const pendingCount = files.filter(f => f.status === 'pending').length
  const errorCount = files.filter(f => f.status === 'error').length
  const completeCount = files.filter(f => f.status === 'complete').length

  const clearAllFiles = () => {
    setFiles([])
    setCompletedUploads([])
  }

  const retryFailed = () => {
    setFiles(prev => prev.map(f => 
      f.status === 'error' ? { ...f, status: 'pending' as const, error: undefined, progress: 0 } : f
    ))
  }

  const removeCompleted = () => {
    setFiles(prev => prev.filter(f => f.status !== 'complete'))
  }

  return (
    <Card className="border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-cyan-400" />
          Document Upload
        </CardTitle>
        <CardDescription>
          Upload CRS Activity 510 documentation for AI-assisted review
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
            transition-all duration-300 ease-out
            ${isDragActive 
              ? 'border-cyan-400 bg-cyan-500/10 scale-[1.02]' 
              : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'
            }
          `}
        >
          <input {...getInputProps()} />
          <motion.div
            initial={false}
            animate={{ scale: isDragActive ? 1.1 : 1 }}
            className="flex flex-col items-center gap-3"
          >
            <div className={`
              p-4 rounded-full transition-colors duration-300
              ${isDragActive ? 'bg-cyan-500/20' : 'bg-slate-700/50'}
            `}>
              <Upload className={`h-8 w-8 ${isDragActive ? 'text-cyan-400' : 'text-slate-400'}`} />
            </div>
            <div>
              <p className="text-slate-200 font-medium">
                {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                or click to browse • PDF, DOC, DOCX, XLS, XLSX up to 100MB
              </p>
            </div>
          </motion.div>
        </div>

        {/* File List */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              {files.map((uploadFile) => (
                <motion.div
                  key={uploadFile.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700/50"
                >
                  {getStatusIcon(uploadFile.status)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-slate-200 text-sm font-medium truncate">
                        {uploadFile.file.name}
                      </span>
                      <Badge variant="outline" className="shrink-0">
                        {formatFileSize(uploadFile.file.size)}
                      </Badge>
                    </div>
                    
                    {uploadFile.status === 'uploading' && (
                      <Progress 
                        value={uploadFile.progress} 
                        className="h-1 mt-2"
                      />
                    )}
                    
                    {uploadFile.error && (
                      <p className="text-red-400 text-xs mt-1">{uploadFile.error}</p>
                    )}
                  </div>

                  <Select
                    value={uploadFile.documentType}
                    onValueChange={(value) => updateFileType(uploadFile.id, value)}
                    disabled={uploadFile.status === 'uploading' || uploadFile.status === 'processing'}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Allow removing files in any state except while uploading */}
                  {uploadFile.status !== 'uploading' && uploadFile.status !== 'processing' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(uploadFile.id)}
                      className="shrink-0 hover:bg-red-500/20 hover:text-red-400"
                      title="Remove file"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        {files.length > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {/* Clear All */}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFiles}
                disabled={isUploading}
                className="text-slate-400 hover:text-red-400"
              >
                <X className="h-4 w-4" />
                Clear All
              </Button>
              
              {/* Retry Failed */}
              {errorCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retryFailed}
                  disabled={isUploading}
                  className="text-amber-400 border-amber-500/30 hover:bg-amber-500/10"
                >
                  <AlertCircle className="h-4 w-4" />
                  Retry Failed ({errorCount})
                </Button>
              )}
              
              {/* Remove Completed */}
              {completeCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={removeCompleted}
                  disabled={isUploading}
                  className="text-emerald-400"
                >
                  <CheckCircle className="h-4 w-4" />
                  Clear Completed ({completeCount})
                </Button>
              )}
            </div>

            {/* Upload Button */}
            {pendingCount > 0 && (
              <Button
                onClick={uploadFiles}
                disabled={isUploading}
                className="min-w-[140px]"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload {pendingCount} {pendingCount === 1 ? 'File' : 'Files'}
                  </>
                )}
              </Button>
            )}
          </div>
        )}
        
        {/* Completed uploads summary */}
        {completedUploads.length > 0 && (
          <div className="pt-4 border-t border-slate-700/50">
            <p className="text-emerald-400 text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              {completedUploads.length} document{completedUploads.length !== 1 ? 's' : ''} ready for review
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
