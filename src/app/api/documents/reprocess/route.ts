import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { readFile } from 'fs/promises'
import { extractPdfText, getPdfPageCount } from '@/lib/pdf-extract'

// Reprocess all documents that don't have extracted text
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const submissionId = searchParams.get('submissionId')

    // Find documents without extracted text
    const documents = await prisma.document.findMany({
      where: {
        ...(submissionId && { submissionId }),
        fileType: 'PDF',
        OR: [
          { extractedText: null },
          { extractedText: '' }
        ]
      }
    })

    console.log(`Found ${documents.length} documents to reprocess`)

    const results = []

    for (const doc of documents) {
      try {
        console.log(`Processing: ${doc.originalName}`)
        const buffer = await readFile(doc.filePath)
        const extractedText = await extractPdfText(buffer)
        const pageCount = await getPdfPageCount(buffer)
        
        console.log(`Extracted ${extractedText.length} characters, ${pageCount} pages from ${doc.originalName}`)

        await prisma.document.update({
          where: { id: doc.id },
          data: {
            extractedText,
            ocrProcessed: true,
            pageCount
          }
        })

        results.push({
          id: doc.id,
          name: doc.originalName,
          success: true,
          textLength: extractedText.length,
          pageCount
        })
      } catch (error) {
        console.error(`Error processing ${doc.originalName}:`, error)
        results.push({
          id: doc.id,
          name: doc.originalName,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      processed: results.length,
      results
    })
  } catch (error) {
    console.error('Error reprocessing documents:', error)
    return NextResponse.json(
      { error: 'Failed to reprocess documents' },
      { status: 500 }
    )
  }
}
