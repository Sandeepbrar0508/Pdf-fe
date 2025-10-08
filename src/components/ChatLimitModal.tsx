"use client";
import React from 'react';
import { FaRobot, FaTimes, FaCrown, FaSignInAlt } from 'react-icons/fa';

interface ChatLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
  onSubscribe: () => void;
  messageCount: number;
}

const ChatLimitModal: React.FC<ChatLimitModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  onSubscribe,
  messageCount
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-[#1c3b6a] to-[#1c3b6a] text-white rounded-t-lg">
          <div className="flex items-center space-x-3">
            <FaRobot className="text-2xl" />
            <div>
              <h3 className="text-lg font-semibold">Chat Limit Reached</h3>
              <p className="text-sm opacity-90">Continue your conversation</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            aria-label="Close modal"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-xl font-bold">{messageCount}</span>
            </div>
            <p className="text-gray-700 mb-2">
              You&apos;ve sent <strong>{messageCount} messages</strong> in this session.
            </p>
            <p className="text-gray-600 text-sm">
              To continue chatting and save your conversation history, please log in or subscribe to a plan.
            </p>
          </div>

          {/* Benefits */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-gray-800 mb-3">✨ Benefits of Having an Account:</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Save and access your chat history
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Unlimited messaging with premium plans
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Enhanced document processing features
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Priority AI model access
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onLogin}
              className="w-full bg-[#1c3b6a] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#2a4a7a] transition-colors flex items-center justify-center"
            >
              <FaSignInAlt className="mr-2" />
              Login to Continue
            </button>
            
            <button
              onClick={onSubscribe}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-4 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-colors flex items-center justify-center"
            >
              <FaCrown className="mr-2" />
              Upgrade to Premium
            </button>
            
            <button
              onClick={onClose}
              className="w-full text-gray-600 py-2 px-4 text-sm hover:text-gray-800 transition-colors"
            >
              Close (messages won&apos;t be saved)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatLimitModal;