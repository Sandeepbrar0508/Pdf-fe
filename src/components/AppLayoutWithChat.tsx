"use client";
import React from 'react';
import { usePathname } from 'next/navigation';
import SideChatPanel from './SideChatPanel';
import { useSideChatContext } from '../context/SideChatContext';

interface AppLayoutWithChatProps {
  children: React.ReactNode;
}

const AppLayoutWithChat: React.FC<AppLayoutWithChatProps> = ({ children }) => {
  const pathname = usePathname();
  const { 
    isChatOpen, 
    uploadedDocument, 
    documentTitle, 
    documentType,
    chatResetKey,
    closeChat 
  } = useSideChatContext();

  // Don't show side chat on chat sessions page
  const shouldShowChat = pathname !== '/chat-sessions';

  return (
    <div className="relative min-h-screen">
      {/* Main content with conditional margin to accommodate side chat */}
      <div 
        className={`transition-all duration-300 `}
      >
        {children}
      </div>

      {/* Side Chat Panel - only show if not on chat sessions page */}
      {shouldShowChat && (
        <SideChatPanel
          isOpen={isChatOpen}
          onClose={closeChat}
          uploadedDocument={uploadedDocument}
          documentTitle={documentTitle}
          documentType={documentType}
          chatResetKey={chatResetKey}
        />
      )}
    </div>
  );
};

export default AppLayoutWithChat;
