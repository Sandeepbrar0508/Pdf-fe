"use client";
import React, { createContext, useContext, ReactNode } from 'react';
import { useSideChat } from '../hooks/useSideChat';
import { UploadResponse } from '../services/chatApi';

interface SideChatContextType {
  isChatOpen: boolean;
  uploadedDocument: UploadResponse | null;
  documentTitle: string;
  documentType: string;
  chatResetKey: number;
  openChatWithDocument: (document: UploadResponse, title?: string, type?: string) => void;
  closeChat: () => void;
  clearDocument: () => void;
  toggleChat: () => void;
  resetChatSession: () => void;
  setIsChatOpen: (open: boolean) => void;
}

const SideChatContext = createContext<SideChatContextType | undefined>(undefined);

export const SideChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const sideChatState = useSideChat();

  return (
    <SideChatContext.Provider value={sideChatState}>
      {children}
    </SideChatContext.Provider>
  );
};

export const useSideChatContext = () => {
  const context = useContext(SideChatContext);
  if (context === undefined) {
    throw new Error('useSideChatContext must be used within a SideChatProvider');
  }
  return context;
};

// Safe version that returns null if context is not available
export const useSafeSideChatContext = () => {
  const context = useContext(SideChatContext);
  return context || null;
};
