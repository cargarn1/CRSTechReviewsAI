import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir, readFile } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'
import { extractPdfText, getPdfPageCount } from '@/lib/pdf-extract'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string
    const submissionId = formData.get('submissionId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const fileId = uuidv4()
    const extension = file.name.split('.').pop()?.toLowerCase()
    const filename = `${fileId}.${extension}`

    // Ensure uploads directory exists
    const uploadsDir = join(process.cwd(), 'uploads')
    await mkdir(uploadsDir, { recursive: true })

    // Save file
    const filePath = join(uploadsDir, filename)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Extract text from PDF
    let extractedText = ''
    let pageCount: number | null = null
    
    if (extension === 'pdf') {
      console.log(`Extracting text from PDF: ${file.name}`)
      extractedText = await extractPdfText(buffer)
      pageCount = await getPdfPageCount(buffer)
      console.log(`Extracted ${extractedText.length} characters, ${pageCount} pages from ${file.name}`)
    }

    // Create document record with extracted text
    const document = await prisma.document.create({
      data: {
        submissionId: submissionId || null,
        filename,
        originalName: file.name,
        fileType: extension?.toUpperCase() || 'UNKNOWN',
        fileSize: file.size,
        filePath,
        documentType: documentType || 'OTHER',
        ocrProcessed: extension === 'pdf',
        extractedText: extractedText || null,
        pageCount
      }
    })

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    console.error('Error uploading document:', error)
    return NextResponse.json(
      { error: 'Failed to upload document' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const submissionId = searchParams.get('submissionId')

    const documents = await prisma.document.findMany({
      where: submissionId ? { submissionId } : undefined,
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(documents)
  } catch (error) {
    console.error('Error fetching documents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}

// API to re-extract text from existing documents
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { documentId } = body

    const document = await prisma.document.findUnique({
      where: { id: documentId }
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      )
    }

    // Re-extract text
    const buffer = await readFile(document.filePath)
    const extractedText = await extractPdfText(buffer)
    const pageCount = await getPdfPageCount(buffer)

    const updated = await prisma.document.update({
      where: { id: documentId },
      data: {
        extractedText,
        ocrProcessed: true,
        pageCount
      }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error re-extracting text:', error)
    return NextResponse.json(
      { error: 'Failed to re-extract text' },
      { status: 500 }
    )
  }
}
