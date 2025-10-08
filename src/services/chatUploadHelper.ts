import { uploadDocument } from './chatApi';

export interface ChatUploadResult {
  success: boolean;
  docId?: string;
  message?: string;
  error?: string;
}

/**
 * Upload a document to the chat backend for AI analysis
 */
export async function uploadDocumentForChat(
  file: File,
  description: string = 'Document upload',
  onProgress?: (progress: number, operation: string) => void
): Promise<ChatUploadResult> {
  try {
    const response = await uploadDocument(file, onProgress);
    
    return {
      success: true,
      docId: response.doc_id,
      message: `Document uploaded successfully for ${description}`
    };
  } catch (error) {
    console.error('Error uploading document for chat:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload document to chat backend'
    };
  }
}

/**
 * Upload document to chat backend and open side chat
 */
export async function uploadAndOpenChat(
  file: File,
  description: string = 'Document upload',
  openSideChat: (doc: any) => void,
  onProgress?: (progress: number, operation: string) => void
): Promise<ChatUploadResult> {
  try {
    const result = await uploadDocumentForChat(file, description, onProgress);
    
    if (result.success && result.docId) {
      console.log('✅ Chat upload successful, opening side chat with doc ID:', result.docId);
      // Open the side chat with the uploaded document
      openSideChat({
        doc_id: result.docId,
        filename: file.name,
        uploadedAt: new Date(),
      });
    } else {
      console.warn('Failed to upload document to chat:', result.error);
    }
    
    return result;
  } catch (error) {
    console.error('Error in uploadAndOpenChat:', error);
    return {
      success: false,
      error: 'Failed to upload and open chat'
    };
  }
}

/**
 * Get a user-friendly description of the document type
 */
export function getDocumentTypeDescription(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  
  switch (extension) {
    case 'pdf':
      return 'PDF Document';
    case 'doc':
    case 'docx':
      return 'Word Document';
    case 'xls':
    case 'xlsx':
      return 'Excel Spreadsheet';
    case 'ppt':
    case 'pptx':
      return 'PowerPoint Presentation';
    case 'txt':
      return 'Text Document';
    case 'jpg':
    case 'jpeg':
      return 'JPEG Image';
    case 'png':
      return 'PNG Image';
    case 'html':
      return 'HTML Document';
    default:
      return 'Document';
  }
}
