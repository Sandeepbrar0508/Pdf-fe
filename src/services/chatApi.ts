import axios from 'axios';

// API base URL configuration - Updated to use Python FastAPI backend
const API_BASE_URL = process.env.NEXT_PUBLIC_PYTHON_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types for API responses - Updated for Python FastAPI backend
export interface UploadResponse {
  message?: string;
  filename: string;
  doc_id: string;
  num_chunks?: number;
  uploadedAt?: Date;
}

export interface ContextItem {
  chunk_index: number;
  content: string;
  metadata: Record<string, any>;
}

export interface AskResponse {
  answer: string;
  context: ContextItem[];
  session_id?: string;
}

export interface ChatResponse {
  answer: string;
  context?: ContextItem[];
  session_id?: string;
}

export interface SearchResult {
  content: string;
  metadata: Record<string, any>;
  rank: number;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total_found: number;
  error?: string;
}

export interface ServicesStatus {
  status: string;
  langchain_status?: string;
  total_chunks: number;
  documents: Record<string, number>;
  llm_provider: string;
  mistral_available: boolean;
  available_providers: string[];
}

export interface DocumentInfo {
  doc_id: string;
  content: string;
  preview_content: string;
  total_chunks: number;
  metadata: Record<string, any>;
}

export interface SummarizeResponse {
  doc_id: string;
  summary: string;
  document_info: Record<string, any>;
}

export interface LLMProvidersResponse {
  current_provider: string;
  providers: Record<string, {
    available: boolean;
    description: string;
    models: string[];
    requires: string;
  }>;
}

// Document upload - Updated for streaming upload with Server-Sent Events
export const uploadDocument = async (
  file: File, 
  onProgress?: (progress: number, operation: string) => void
): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  return new Promise(async (resolve, reject) => {
    try {
      // Use fetch for streaming response instead of axios
      const response = await fetch(`${API_BASE_URL}/api/v1/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body reader available');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');

        // Keep the last incomplete line in buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonString = line.substring(6).trim();
              if (jsonString) {
                const data = JSON.parse(jsonString);
                
                // Handle progress updates
                if (data.progress !== undefined && onProgress) {
                  onProgress(data.progress, data.operation || '');
                }
                
                // Handle success
                if (data.success) {
                  resolve({
                    message: data.message,
                    filename: data.filename,
                    doc_id: data.doc_id,
                    num_chunks: data.num_chunks
                  });
                  return;
                }
                
                // Handle error
                if (data.error) {
                  reject(new Error(data.error));
                  return;
                }
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', line.substring(0, 100), parseError);
            }
          }
        }
      }

      reject(new Error('Upload stream ended without success or error'));
      
    } catch (error) {
      console.error('Upload error:', error);
      reject(error);
    }
  });
};

// Ask question about document - Updated for Python FastAPI backend
export const askQuestion = async (query: string, docId?: string, service?: string, sessionId?: string): Promise<AskResponse> => {
  const payload: any = { query };
  if (docId) {
    payload.doc_id = docId;
  }
  
  // If session ID is provided, use session-based endpoint
  if (sessionId) {
    const response = await api.post(`/sessions/${sessionId}/ask`, payload);
    return response.data;
  }
  
  const response = await api.post('/ask', payload);
  return response.data;
};

// Basic AI Chat - Updated for Python FastAPI backend
export const chatWithAI = async (message: string): Promise<ChatResponse> => {
  // Use the general ask endpoint for chat functionality
  const response = await askQuestion(message);
  return {
    answer: response.answer,
    context: response.context,
    session_id: response.session_id
  };
};

// Get AI services status - Updated for Python FastAPI backend
export const getServicesStatus = async (): Promise<ServicesStatus> => {
  const response = await api.get('/health');
  return response.data;
};

// Test AI services - Updated for Python FastAPI backend
export const testAIServices = async (): Promise<any> => {
  const response = await api.get('/health');
  return response.data;
};

// Get all documents - Updated for Python FastAPI backend
export const getDocuments = async (): Promise<any> => {
  const response = await api.get('/debug/collections');
  return response.data;
};

// Search documents - Updated for Python FastAPI backend
export const searchDocuments = async (query: string, docId?: string): Promise<SearchResponse> => {
  const payload: any = { query };
  if (docId) {
    payload.doc_id = docId;
  }
  
  const response = await api.post('/search', payload);
  return response.data;
};

// Delete document - Updated for Python FastAPI backend
export const deleteDocument = async (): Promise<any> => {
  // Note: Your Python backend doesn't seem to have a delete endpoint, 
  // but has a clear all endpoint
  const response = await api.delete('/clear');
  return response.data;
};

// Get document content - New function for Python FastAPI backend
export const getDocumentContent = async (docId: string): Promise<DocumentInfo> => {
  const response = await api.get(`/document/${docId}/content`);
  return response.data;
};

// Note: Summarize document function is moved to the bottom of the file

// Get LLM providers - New function for Python FastAPI backend
export const getLLMProviders = async (): Promise<LLMProvidersResponse> => {
  const response = await api.get('/llm/providers');
  return response.data;
};

// Switch LLM provider - New function for Python FastAPI backend
export const switchLLMProvider = async (provider: string, modelName?: string): Promise<any> => {
  const response = await api.post('/llm/switch', null, {
    params: { provider, model_name: modelName }
  });
  return response.data;
};

// Get supported formats - New function for Python FastAPI backend
export const getSupportedFormats = async (): Promise<any> => {
  const response = await api.get('/supported-formats');
  return response.data;
};

// Health check - Updated for Python FastAPI backend
export const checkHealth = async (): Promise<ServicesStatus> => {
  const response = await api.get('/health');
  return response.data;
};

// Legacy compatibility functions (for backward compatibility)
export const getAvailableProviders = async (): Promise<LLMProvidersResponse> => {
  return getLLMProviders();
};

// Document summarization and mind map functions
export const summarizeDocument = async (docId: string): Promise<SummarizeResponse> => {
  const response = await api.post('/summarize', { doc_id: docId });
  return response.data;
};

export const generateMindMap = async (docId: string): Promise<SummarizeResponse> => {
  const response = await api.post('/mindmap', { doc_id: docId });
  return response.data;
};

// Clean streaming message interface for professional display
export interface StreamingMessage {
  type?: 'status' | 'content' | 'done'; // Clean message types
  status?: string; // Legacy support
  content?: string; // Clean content without technical data
  message?: string;
  delta?: string; // For ChatGPT-style word-by-word streaming
  summary?: string;
  partial_summary?: string; // For real-time streaming text
  mindmap?: string;
  answer?: string;
  partial_answer?: string; // For real-time chat streaming
  context?: any[]; // For chat context
  error?: string;
  doc_id?: string;
}

// Streaming Functions
export const summarizeDocumentStream = async (
  docId: string,
  onMessage?: (message: StreamingMessage) => void,
  onComplete?: (finalResponse: StreamingMessage) => void,
  onError?: (error: string) => void
): Promise<void> => {

  
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/summarize/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ doc_id: docId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body reader available');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonString = line.substring(6).trim();
              if (jsonString) {
                const data: StreamingMessage = JSON.parse(jsonString);
                    
                    // Handle clean streaming format
                    if (data.type === 'content') {
                      // Real-time content streaming
                      if (onMessage) {
                        onMessage(data);
                      }
                    } else if (data.type === 'done') {
                      // Final completion
                      if (onComplete) {
                        onComplete({
                          status: 'complete',
                          summary: data.content,
                          doc_id: docId
                        });
                      }
                      resolve();
                      return;
                    } else {
                      // Legacy format support for status updates
                      if (data.status === 'processing' || data.status === 'searching' || data.status === 'generating' || data.status === 'streaming') {
                        if (onMessage) {
                          onMessage(data);
                        }
                      }
                      
                      if (data.status === 'complete') {
                        if (onComplete) {
                          onComplete(data);
                        }
                        resolve();
                        return;
                      }
                      
                      if (data.status === 'error') {
                        if (onError) {
                          onError(data.error || 'Unknown error');
                        }
                        reject(new Error(data.error || 'Unknown error'));
                        return;
                      }
                    }
              }
            } catch (parseError) {
              console.warn('❌ STREAMING: Failed to parse SSE data:', line.substring(0, 100), parseError);
            }
          } else if (line.trim()) {
            
            // WORKAROUND: If we get a large chunk that's not SSE format, 
            // treat it as the complete response
            if (line.trim().length > 100 && !line.includes('data:')) {
              if (onComplete) {
                onComplete({
                  status: 'complete',
                  summary: line.trim(),
                  doc_id: docId
                });
              }
              resolve();
              return;
            }
          }
        }
      }

      resolve();
      
    } catch (error) {
      if (onError) {
        onError(error instanceof Error ? error.message : 'Unknown error');
      }
      reject(error);
    }
  });
};

export const generateMindMapStream = async (
  docId: string,
  onMessage?: (message: StreamingMessage) => void,
  onComplete?: (finalResponse: StreamingMessage) => void,
  onError?: (error: string) => void
): Promise<void> => {

  
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/mindmap/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ doc_id: docId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body reader available');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonString = line.substring(6).trim();
              if (jsonString) {
                const data: StreamingMessage = JSON.parse(jsonString);
                
                // Call onMessage for all updates including content streaming
                if (data.status === 'processing' || data.status === 'searching' || data.status === 'generating' || data.status === 'streaming') {
                  if (onMessage) {
                    onMessage(data);
                  }
                }
                
                // Call onComplete for final result
                if (data.status === 'complete') {
                  if (onComplete) {
                    onComplete(data);
                  }
                  resolve();
                  return;
                }
                
                if (data.status === 'error') {
                  if (onError) {
                    onError(data.error || 'Unknown error');
                  }
                  reject(new Error(data.error || 'Unknown error'));
                  return;
                }
              }
            } catch (parseError) {
              console.warn('Failed to parse MINDMAP SSE data:', parseError);
            }
          }
        }
      }

      resolve();
      
    } catch (error) {
      if (onError) {
        onError(error instanceof Error ? error.message : 'Unknown error');
      }
      reject(error);
    }
  });
};

export const askQuestionStream = async (
  query: string,
  docId?: string,
  onMessage?: (message: StreamingMessage) => void,
  onComplete?: (finalResponse: StreamingMessage) => void,
  onError?: (error: string) => void
): Promise<void> => {
  const payload: any = { query };
  if (docId) {
    payload.doc_id = docId;
  }
  
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/ask/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body reader available');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonString = line.substring(6).trim();
              if (jsonString) {
                const data: StreamingMessage = JSON.parse(jsonString);
                
                // Handle clean streaming format
                if (data.type === 'content') {
                  // Real-time content streaming
                  if (onMessage) {
                    onMessage(data);
                  }
                } else if (data.type === 'done') {
                  // Final completion
                  if (onComplete) {
                    onComplete({
                      status: 'complete',
                      answer: data.content,
                      context: data.context
                    });
                  }
                  resolve();
                  return;
                } else {
                  // Legacy format support for status updates
                  if (data.status === 'processing' || data.status === 'searching' || data.status === 'generating') {
                    if (onMessage) {
                      onMessage(data);
                    }
                  }
                  
                  if (data.status === 'complete') {
                    if (onComplete) {
                      onComplete(data);
                    }
                    resolve();
                    return;
                  }
                  
                  if (data.status === 'error') {
                    if (onError) {
                      onError(data.error || 'Unknown error');
                    }
                    reject(new Error(data.error || 'Unknown error'));
                    return;
                  }
                }
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', parseError);
            }
          }
        }
      }

      resolve();
      
    } catch (error) {
      if (onError) {
        onError(error instanceof Error ? error.message : 'Unknown error');
      }
      reject(error);
    }
  });
};

export const chatWithAIStream = async (
  message: string,
  docId?: string,
  onMessage?: (message: StreamingMessage) => void,
  onComplete?: (finalResponse: StreamingMessage) => void,
  onError?: (error: string) => void
): Promise<void> => {
  const payload: any = { query: message };
  if (docId) {
    payload.doc_id = docId;
  }
  
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body reader available');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data: ')) {
            try {
              const jsonString = line.substring(6).trim();
              if (jsonString) {
                const data: StreamingMessage = JSON.parse(jsonString);
                
                // Handle clean streaming format
                if (data.type === 'content') {
                  // Real-time content streaming
                  if (onMessage) {
                    onMessage(data);
                  }
                } else if (data.type === 'done') {
                  // Final completion
                  if (onComplete) {
                    onComplete({
                      status: 'complete',
                      answer: data.content,
                      context: data.context
                    });
                  }
                  resolve();
                  return;
                } else {
                  // Legacy format support for status updates
                  if (data.status === 'processing' || data.status === 'searching' || data.status === 'generating') {
                    if (onMessage) {
                      onMessage(data);
                    }
                  }
                  
                  if (data.status === 'complete') {
                    if (onComplete) {
                      onComplete(data);
                    }
                    resolve();
                    return;
                  }
                  
                  if (data.status === 'error') {
                    if (onError) {
                      onError(data.error || 'Unknown error');
                    }
                    reject(new Error(data.error || 'Unknown error'));
                    return;
                  }
                }
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', parseError);
            }
          }
        }
      }

      resolve();
      
    } catch (error) {
      if (onError) {
        onError(error instanceof Error ? error.message : 'Unknown error');
      }
      reject(error);
    }
  });
};

export default api;
