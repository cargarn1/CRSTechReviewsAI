// PDF text extraction utility using unpdf
// This runs in Node.js environment without worker issues

export async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    const { extractText } = await import('unpdf')
    
    // Convert buffer to ArrayBuffer
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    )
    
    const result = await extractText(arrayBuffer)
    
    // Handle both array and string return types
    if (Array.isArray(result.text)) {
      return result.text.join('\n\n')
    }
    return result.text || ''
  } catch (error) {
    console.error('Error extracting PDF text:', error)
    return ''
  }
}

export async function getPdfPageCount(buffer: Buffer): Promise<number> {
  try {
    const { getDocumentInfo } = await import('unpdf')
    
    // Convert buffer to ArrayBuffer
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    )
    
    const info = await getDocumentInfo(arrayBuffer)
    return info.numPages || 0
  } catch (error) {
    console.error('Error getting PDF page count:', error)
    return 0
  }
}
