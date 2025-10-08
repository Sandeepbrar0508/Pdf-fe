/**
 * Chat Session API Service - Updated for Python FastAPI backend
 */
import axios from 'axios';

// Get the backend URL from environment or use default for Python FastAPI
const BACKEND_URL = process.env.NEXT_PUBLIC_PYTHON_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${BACKEND_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available (optional for testing)
api.interceptors.request.use((config) => {
  // First try to get from 'authToken', then fall back to 'auth' object
  let token = localStorage.getItem('authToken');
  
  if (!token) {
    const authData = localStorage.getItem('auth');
    if (authData) {
      try {
        const parsed = JSON.parse(authData);
        token = parsed.token || parsed.accessToken || parsed.authToken;
      } catch (e) {
        console.error('Error parsing auth data:', e);
      }
    }
  }

  // Note: Temporarily disabled authentication for testing
  // if (token) {
  //   config.headers.Authorization = `Bearer ${token}`;
  // }
  return config;
});

// Updated interfaces to match Python FastAPI backend
export interface ChatSession {
  id:any
  session_id: string;
  document_id: string;
  document_name: string;
  document_filename: string;
  model_provider: string;
  created_at: string;
  updated_at: string;
  isAnonymous?: boolean; // For frontend compatibility
}

export interface ChatMessage {
  message_id: string;
  session_id: string;
  message_type: 'user' | 'bot';
  content: string;
  model_used?: string;
  context_sources?: Array<{
    content: string;
    metadata: Record<string, any>;
  }>;
  created_at: string;
}

export interface ChatSessionDetails {
  session: ChatSession;
  messages: ChatMessage[];
}

export interface CreateSessionRequest {
  document_id: string;
  document_name: string;
  document_filename: string;
}

export interface SaveMessageRequest {
  session_id: string;
  message_type: 'user' | 'bot';
  content: string;
  model_used?: string;
  context_sources?: Array<{
    content: string;
    metadata: Record<string, any>;
  }>;
}

export interface SessionListResponse {
  sessions: ChatSession[];
  total: number;
  limit: number;
  offset: number;
}

// Create or get a chat session for a document - Updated for Python FastAPI
export const createOrGetChatSession = async (data: CreateSessionRequest): Promise<{ success: boolean; session: ChatSession }> => {
  try {
    console.log('📝 Creating session with data:', data);
    
    const response = await api.post('/sessions', {
      document_id: data.document_id,
      document_name: data.document_name || `Document ${data.document_id}`,
      document_filename: data.document_filename || `document_${data.document_id}.pdf`
    });
    
    console.log('✅ Session created:', response.data);
    return { success: true, session: response.data };
  } catch (error: any) {
    console.error('❌ Error creating chat session:', error);
    console.error('❌ Error details:', error.response?.data);
    throw new Error(error.response?.data?.detail || 'Failed to create chat session');
  }
};

// Get all chat sessions for the user - Updated for Python FastAPI
export const getUserChatSessions = async (limit: number = 50, offset: number = 0): Promise<SessionListResponse> => {
  try {
    const response = await api.get('/sessions', { 
      params: { limit, offset }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error getting user chat sessions:', error);
    throw new Error(error.response?.data?.detail || 'Failed to get chat sessions');
  }
};

// Get messages for a specific chat session - Updated for Python FastAPI
export const getChatSessionMessages = async (sessionId: string, limit: number = 100, offset: number = 0): Promise<{ messages: ChatMessage[]; count: number }> => {
  try {
    const response = await api.get(`/sessions/${sessionId}/messages`, { 
      params: { limit, offset }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error getting session messages:', error);
    throw new Error(error.response?.data?.detail || 'Failed to get session messages');
  }
};

// Get session details - Updated for Python FastAPI
export const getChatSessionDetails = async (sessionId: string): Promise<ChatSessionDetails> => {
  try {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error getting session details:', error);
    throw new Error(error.response?.data?.detail || 'Failed to get session details');
  }
};

// Delete a chat session - Updated for Python FastAPI
export const deleteChatSession = async (sessionId: string): Promise<{ message: string }> => {
  try {
    const response = await api.delete(`/sessions/${sessionId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error deleting chat session:', error);
    throw new Error(error.response?.data?.detail || 'Failed to delete chat session');
  }
};

// Save a message to a chat session - Updated for Python FastAPI
export const saveChatMessage = async (
  sessionId: string, 
  messageType: 'user' | 'bot',
  content: string, 
  modelUsed?: string,
  contextSources?: Array<{ content: string; metadata: Record<string, any> }>
): Promise<ChatMessage> => {
  try {
    const response = await api.post(`/sessions/${sessionId}/messages`, {
      session_id: sessionId,
      message_type: messageType,
      content: content,
      model_used: modelUsed,
      context_sources: contextSources
    });
    return response.data;
  } catch (error: any) {
    console.error('Error saving chat message:', error);
    throw new Error(error.response?.data?.detail || 'Failed to save chat message');
  }
};

// Get sessions by document - Updated for Python FastAPI
export const getSessionsByDocument = async (documentId: string): Promise<{ sessions: ChatSession[]; count: number }> => {
  try {
    const response = await api.get(`/sessions/document/${documentId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error getting sessions by document:', error);
    throw new Error(error.response?.data?.detail || 'Failed to get sessions by document');
  }
};

// Update session model - Updated for Python FastAPI
export const updateSessionModel = async (sessionId: string, modelProvider: string): Promise<{ message: string }> => {
  try {
    const response = await api.put(`/sessions/${sessionId}/model`, null, {
      params: { model_provider: modelProvider }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error updating session model:', error);
    throw new Error(error.response?.data?.detail || 'Failed to update session model');
  }
};

// Legacy compatibility functions for backward compatibility
export const updateChatSessionTitle = async (): Promise<{ success: boolean; message: string }> => {
  // Note: Python backend doesn't have title update endpoint, would need to add it
  console.warn('Title update not implemented in Python backend');
  return { success: false, message: 'Title update not implemented' };
};



// Watermark removal API
export const removeWatermarkFromPdf = async (docId: string, s3Key: string, mode: string = 'auto', token?: string) => {
  const response = await fetch(`${BACKEND_URL}/api/v1/pdf/remove-watermark`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ docId, s3Key, mode }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to process watermark removal');
  }

  return response.json();
};

// Watermark addition API
export const addWatermarkToPdf = async (docId: string, s3Key: string, options: any, token?: string) => {
  const response = await fetch(`${BACKEND_URL}/api/v1/pdf/add-watermark`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ docId, s3Key, options }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to process watermark addition');
  }

  return response.json();
};