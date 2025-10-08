import { useState, useRef, useCallback } from 'react';
import { UploadResponse } from '../services/chatApi';

export const useSideChat = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [uploadedDocument, setUploadedDocument] = useState<UploadResponse | null>(null);
  const [documentTitle, setDocumentTitle] = useState<string>('');
  const [documentType, setDocumentType] = useState<string>('');
  const [chatResetKey, setChatResetKey] = useState(0); // Key to force chat reset
  
  const currentTypeRef = useRef<string>('');

  const resetChatSession = useCallback(() => {

    setChatResetKey(prev => prev + 1);
    // Note: The actual message clearing will be handled in the chat component
  }, []);

  const openChatWithDocument = useCallback((
    document: UploadResponse, 
    title?: string, 
    type?: string
  ) => {
    const newType = type || '';
    
    // Prevent duplicate opens for the same document
    if (uploadedDocument?.doc_id === document.doc_id && 
        documentTitle === (title || document.filename) && 
        isChatOpen) {

        return;
    }
    
    // Check if we're switching to a different tool type or uploading a new document
    const isDifferentType = currentTypeRef.current && currentTypeRef.current !== newType;
    const isDifferentDocument = uploadedDocument && uploadedDocument.doc_id !== document.doc_id;
    
    if (isDifferentType || isDifferentDocument) {
      resetChatSession();
    }
    
    currentTypeRef.current = newType;
    setUploadedDocument(document);
    setDocumentTitle(title || document.filename);
    setDocumentType(newType);
    setIsChatOpen(true);

  }, [uploadedDocument, documentTitle, isChatOpen, resetChatSession]);

  const closeChat = useCallback(() => {
    setIsChatOpen(false);
  }, []);

  const clearDocument = useCallback(() => {
    setUploadedDocument(null);
    setDocumentTitle('');
    setDocumentType('');
    currentTypeRef.current = '';
  }, []);

  const toggleChat = useCallback(() => {
    setIsChatOpen(!isChatOpen);
  }, [isChatOpen]);

  return {
    isChatOpen,
    uploadedDocument,
    documentTitle,
    documentType,
    chatResetKey,
    openChatWithDocument,
    closeChat,
    clearDocument,
    toggleChat,
    resetChatSession,
    setIsChatOpen
  };
};
