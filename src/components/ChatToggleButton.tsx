"use client";
import React from 'react';
import { FaComments, FaFileAlt } from 'react-icons/fa';
import { usePathname } from 'next/navigation';
import { useSafeSideChatContext } from '../context/SideChatContext';

interface ChatToggleButtonProps {
  className?: string;
  position?: 'fixed' | 'relative';
  size?: 'sm' | 'md' | 'lg';
}

const ChatToggleButton: React.FC<ChatToggleButtonProps> = ({
  className = '',
  position = 'fixed',
  size = 'md'
}) => {
  const pathname = usePathname();
  // Safely get context if available
  const chatContext = useSafeSideChatContext();
  
  // Don't show on chat sessions page
  if (pathname === '/chat-sessions') return null;
  
  // Don't render if context is not available
  if (!chatContext) return null;

  const { 
    isChatOpen, 
    uploadedDocument, 
    documentType,
    toggleChat 
  } = chatContext;

  const sizeClasses = {
    sm: 'h-16 w-8 text-xs',
    md: 'h-20 w-10 text-sm',
    lg: 'h-24 w-12 text-base'
  };

  const positionClasses = position === 'fixed' 
    ? 'fixed right-0 top-1/2 transform -translate-y-1/2 z-40' 
    : 'relative';

  const getTypeIcon = (type?: string) => {
    switch (type) {
      case 'pdf-png': return '🖼️';
      case 'pdf-txt': return '📝';
      case 'pdf-jpg': return '📷';
      case 'pdf-word': return '📄';
      case 'pdf-xl': return '📊';
      case 'pdf-ppt': return '📊';
      default: return '💬';
    }
  };

  // Don't show the button if chat is open (since there's a close button in the panel)
  if (isChatOpen) return null;

  // Only show if there's an uploaded document
  if (!uploadedDocument) return null;

  return (
    <div className={`${positionClasses} ${className}`}>
      <button
        onClick={toggleChat}
        className={`
          ${sizeClasses[size]}
          bg-gradient-to-l from-[#1c3b6a] to-blue-600
          text-white shadow-lg 
          hover:from-blue-600 hover:to-[#1c3b6a] 
          focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50
          transform transition-all duration-200 hover:translate-x-[-4px]
          flex flex-col items-center justify-center
          group
          rounded-l-lg border-l-4 border-blue-300
          writing-mode-vertical
        `}
        style={{
          writingMode: 'vertical-lr',
          textOrientation: 'mixed'
        }}
        title={`Chat about ${uploadedDocument.filename} (${documentType?.replace('-', ' to ')})`}
      >
        <div className="flex flex-col items-center justify-center space-y-1">
          <span className="text-lg">{getTypeIcon(documentType)}</span>
          <FaComments className="text-sm" />
          <span className="text-xs font-medium rotate-0" style={{ writingMode: 'horizontal-tb' }}>CHAT</span>
        </div>
        {/* Tooltip */}
        <div className="absolute top-1/2 right-full transform -translate-y-1/2 mr-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          <div className="flex items-center space-x-2">
            <FaFileAlt />
            <span>Chat: {uploadedDocument.filename}</span>
          </div>
          <div className="text-xs opacity-75 mt-1">
            {documentType?.toUpperCase().replace('-', ' → ')}
          </div>
          {/* Arrow pointing to the button */}
          <div className="absolute top-1/2 left-full transform -translate-y-1/2 w-0 h-0 border-l-4 border-l-gray-900 border-t-2 border-t-transparent border-b-2 border-b-transparent"></div>
        </div>
      </button>
    </div>
  );
};

export default ChatToggleButton;
