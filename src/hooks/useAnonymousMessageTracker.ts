import { useState, useCallback, useEffect } from 'react';
import { useAuth } from './useAuth';

const ANONYMOUS_MESSAGE_LIMIT = 5;
const STORAGE_KEY = 'anonymous_message_count';

export const useAnonymousMessageTracker = () => {
  const { data: authData } = useAuth();
  const [messageCount, setMessageCount] = useState(0);
  const [showLimitModal, setShowLimitModal] = useState(false);
  
  // Check if user is authenticated - look for either token or auth data
  const isAuthenticated = !!(authData?.token || authData?.accessToken || authData?.authToken || authData);
  
  // Load message count from localStorage on mount (only for unauthenticated users)
  useEffect(() => {
    if (!isAuthenticated && typeof window !== 'undefined') {
      const storedCount = localStorage.getItem(STORAGE_KEY);
      if (storedCount) {
        setMessageCount(parseInt(storedCount, 10));
      }
    } else if (isAuthenticated) {
      // Clear count if user is authenticated
      setMessageCount(0);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [isAuthenticated]);

  // Save count to localStorage whenever it changes
  useEffect(() => {
    if (!isAuthenticated && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, messageCount.toString());
    }
  }, [messageCount, isAuthenticated]);

  const incrementMessageCount = useCallback(() => {
    if (isAuthenticated) {
      return true; // Allow sending message for authenticated users
    }

    const newCount = messageCount + 1;
    setMessageCount(newCount);

    if (newCount >= ANONYMOUS_MESSAGE_LIMIT) {
      setShowLimitModal(true);
      return false; // Block sending message
    }

    return true; // Allow sending message
  }, [messageCount, isAuthenticated]);

  const resetMessageCount = useCallback(() => {
    setMessageCount(0);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const closeLimitModal = useCallback(() => {
    setShowLimitModal(false);
  }, []);

  const canSendMessage = useCallback(() => {
    if (isAuthenticated) return true;
    return messageCount < ANONYMOUS_MESSAGE_LIMIT;
  }, [isAuthenticated, messageCount]);

  const remainingMessages = useCallback(() => {
    if (isAuthenticated) return null;
    return Math.max(0, ANONYMOUS_MESSAGE_LIMIT - messageCount);
  }, [isAuthenticated, messageCount]);

  return {
    messageCount,
    showLimitModal,
    isAuthenticated,
    incrementMessageCount,
    resetMessageCount,
    closeLimitModal,
    canSendMessage,
    remainingMessages,
    ANONYMOUS_MESSAGE_LIMIT
  };
};

export default useAnonymousMessageTracker;