"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { FaPaperclip, FaPaperPlane, FaTimes, FaRobot } from "react-icons/fa";

import PlainTextRenderer from "./PlainTextRenderer";
import ChatLimitModal from "./ChatLimitModal";
import { useRouter } from "next/navigation";
import useAnonymousMessageTracker from "../hooks/useAnonymousMessageTracker";
import { 
  uploadDocument, 
  getServicesStatus,
  UploadResponse,
  // Streaming functions
  chatWithAIStream,
  askQuestionStream,
  StreamingMessage,
} from "../services/chatApi";
import { 
  createOrGetChatSession,
  ChatSession,
  saveChatMessage
} from "../services/chatSessionApi";
import styles from "../styles/ChatWidget.module.css";

type ChatMessage = {
  text: string;
  file?: File | null;
  self: boolean;
  error?: boolean;
  timestamp?: Date;
  isStreaming?: boolean;
  streamingStatus?: string;
  modelInfo?: {
    provider: string;
    model?: string;
  };
};

const ChatWidget = () => {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [selectedModel, setSelectedModel] = useState('gemini');
  const [loading, setLoading] = useState(false);
  // const [modelSwitching, setModelSwitching] = useState(false);
  const [uploadedDocument, setUploadedDocument] = useState<UploadResponse | null>(null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  // const [showSettings, setShowSettings] = useState(false);
  // const [backendHealth, setBackendHealth] = useState<'checking' | 'healthy' | 'error'>('checking');
  
  const router = useRouter();
  const {
    messageCount,
    showLimitModal,
    isAuthenticated,
    incrementMessageCount,
    closeLimitModal,
    canSendMessage,
    remainingMessages
  } = useAnonymousMessageTracker();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Create or get chat session when document changes
  const setupChatSession = async (document: UploadResponse) => {
    try {
      const response = await createOrGetChatSession({
        document_id: document.doc_id,
        document_name: document.filename,
        document_filename: document.filename
      });
      
      if (response.success) {
        setCurrentSession(response.session);
      }
    } catch (error) {
      console.error('Failed to create chat session:', error);
      // Continue without session - messages won't be saved but chat will still work
    }
  };

  // Fix hydration issues by ensuring client-side only rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const checkBackendHealth = useCallback(async () => {
    try {
      const status = await getServicesStatus();
      if (status.status === 'healthy') {
        // setBackendHealth('healthy');
        // Set available model if needed
        if (status.llm_provider && selectedModel === 'gemini') {
          setSelectedModel(status.llm_provider);
        }
      } else {
        // setBackendHealth('error');
      }
    } catch (error) {
      console.error('Backend health check failed:', error);
      // setBackendHealth('error');
    }
  }, [selectedModel]);

  // Check backend health on mount
  useEffect(() => {
    if (mounted) {
      checkBackendHealth();
    }
  }, [mounted, checkBackendHealth]);

  // Use ref to prevent multiple session setups
  const sessionSetup = useRef(false);

  // Setup general chat session for conversations without documents
  const setupGeneralChatSession = useCallback(async () => {
    try {
      const response = await createOrGetChatSession({
        document_id: 'general-chat-' + Date.now(),
        document_name: 'General Chat',
        document_filename: 'General Chat'
      });
      
      if (response.success) {
        setCurrentSession(response.session);
      }
    } catch (error) {
      console.error('Failed to create general chat session:', error);
    }
  }, []);

  // Add welcome message when opening
  useEffect(() => {
    if (mounted && open && messages.length === 0) {
      setMessages([{
        text: "👋 Hi! I'm your Docsy AI assistant. Upload a document to get started, or ask me anything!",
        self: false,
        timestamp: new Date(),
      }]);

      // Create a general chat session for authenticated users (only once)
      if (isAuthenticated && !sessionSetup.current) {
        setupGeneralChatSession();
        sessionSetup.current = true;
      }
    }
  }, [mounted, open, messages.length, isAuthenticated, setupGeneralChatSession]);

  const handleFileUpload = async (file: File) => {
    try {
      setLoading(true);
      
      // Add user message about file upload
      const uploadMessage: ChatMessage = {
        text: `📎 Uploading: ${file.name}`,
        file: file,
        self: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, uploadMessage]);

      // Upload document to backend
      const uploadResponse = await uploadDocument(file);
      setUploadedDocument(uploadResponse);

      // Setup chat session
      await setupChatSession(uploadResponse);

      // Add success message
      const successMessage: ChatMessage = {
        text: `✅ Document "${uploadResponse.filename}" uploaded successfully! (${uploadResponse.num_chunks} chunks processed)\n\nNow you can ask questions about your document.`,
        self: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, successMessage]);

    } catch (error: any) {
      console.error('File upload error:', error);
      const errorMessage: ChatMessage = {
        text: `❌ Failed to upload document: ${error.response?.data?.error || error.message || 'Unknown error'}`,
        self: false,
        error: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setAttachment(null);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !attachment) return;

    // Check if user can send message (for anonymous users with limit)
    if (!canSendMessage()) {
      return; // Modal will be shown by the hook
    }

    // Handle file upload
    if (attachment) {
      await handleFileUpload(attachment);
      return;
    }

    // Increment message count for anonymous users
    if (!incrementMessageCount()) {
      return; // Limit reached, modal will be shown
    }

    // Add user message
    const userMessage: ChatMessage = {
      text: input,
      self: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    const question = input.trim();
    setInput("");
    setLoading(true);

    // Add initial streaming message
    const initialStreamingMessage: ChatMessage = {
      text: "💭 **Thinking...**",
      self: false,
      timestamp: new Date(),
      isStreaming: true,
      streamingStatus: 'processing',
      modelInfo: {
        provider: selectedModel,
        model: selectedModel
      }
    };
    setMessages(prev => [...prev, initialStreamingMessage]);

    try {
      if (uploadedDocument) {
        // Use document-based streaming chat
        await askQuestionStream(
          question,
          uploadedDocument.doc_id,
          // onMessage callback
          (streamingMsg: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = `💭 **${streamingMsg.message || 'Processing...'}**`;
                lastMessage.streamingStatus = streamingMsg.status;
              }
              
              return newMessages;
            });
          },
          // onComplete callback
          (finalResponse: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = finalResponse.answer || '';
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });

            // Save messages to session
            if (currentSession?.session_id && !currentSession.isAnonymous) {
              saveChatMessage(currentSession.session_id, 'user', question)
                .then(() => saveChatMessage(currentSession.session_id, 'bot', finalResponse.answer || '', selectedModel, []))
                .catch(error => console.error('Failed to save message to session:', error));
            }
          },
          // onError callback
          (error: string) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = `❌ Sorry, I encountered an error: ${error}`;
                lastMessage.error = true;
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });
          }
        );
      } else {
        // Use general streaming chat
        await chatWithAIStream(
          question,
          undefined,
          // onMessage callback
          (streamingMsg: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = `💭 **${streamingMsg.message || 'Processing...'}**`;
                lastMessage.streamingStatus = streamingMsg.status;
              }
              
              return newMessages;
            });
          },
          // onComplete callback
          (finalResponse: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = finalResponse.answer || '';
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });

            // Save messages to session
            if (currentSession?.session_id && !currentSession.isAnonymous) {
              saveChatMessage(currentSession.session_id, 'user', question)
                .then(() => saveChatMessage(currentSession.session_id, 'bot', finalResponse.answer || '', selectedModel, []))
                .catch(error => console.error('Failed to save message to session:', error));
            }
          },
          // onError callback
          (error: string) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                lastMessage.text = `❌ Sorry, I encountered an error: ${error}`;
                lastMessage.error = true;
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });
          }
        );
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        
        if (lastMessage && lastMessage.isStreaming) {
          lastMessage.text = `❌ Sorry, I encountered an error: ${error.message || 'Please try again.'}`;
          lastMessage.error = true;
          lastMessage.isStreaming = false;
          lastMessage.streamingStatus = undefined;
        }
        
        return newMessages;
      });
    } finally {
      setLoading(false);
    }
  };

  // const handleModelChange = async (modelId: string) => {
  //   if (modelId === selectedModel) return;

  //   setModelSwitching(true);
  //   try {
  //     setSelectedModel(modelId);
      
  //     // Add system message about model switch
  //     const systemMessage: ChatMessage = {
  //       text: `🔄 Switched to ${modelId.charAt(0).toUpperCase() + modelId.slice(1)} model. You can continue the conversation with the new model.`,
  //       self: false,
  //       timestamp: new Date(),
  //     };
  //     setMessages(prev => [...prev, systemMessage]);
  //   } catch (error) {
  //     console.error('Error switching model:', error);
  //   } finally {
  //     setModelSwitching(false);
  //   }
  // };

  const formatTimestamp = (timestamp?: Date) => {
    if (!timestamp || !mounted) return '';
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatResponseText = (text?: string) => {
    if (!text) return '';
    
    // Clean up text by removing page references
    const cleanedText = text
      .replace(/\[Page\s+\d+\]/gi, '')
      .replace(/\([Page\s+\d+[^)]*\)/gi, '')
      .replace(/page\s+\d+[,:;\s]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    return <PlainTextRenderer content={cleanedText} className="text-sm leading-relaxed" />;
  };

  // Handle modal actions
  const handleLogin = () => {
    closeLimitModal();
    router.push('/login');
  };

  const handleSubscribe = () => {
    closeLimitModal();
    router.push('/pricing');
  };

  return (
    <>
      {!mounted ? null : (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1000,
          }}
        >
        {open ? (
          <div className={`chat-widget shadow-lg rounded-lg bg-white w-96 h-[600px] flex flex-col border border-gray-200 ${styles['chat-widget']}`}> 
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-[#1c3b6a] to-[#1c3b6a] text-white rounded-t-lg">
              <div className="flex items-center space-x-2">
                <FaRobot className="text-xl" />
                <div>
                  <span className="font-semibold">Docsy</span>
                  <div className="text-xs opacity-90 flex items-center justify-between">
                    <span>
                      {uploadedDocument ? `Doc: ${uploadedDocument.filename}` : 'Ready to help'}
                    </span>
                    {!isAuthenticated && remainingMessages() !== null && (
                      <span className="ml-2 bg-white/20 px-2 py-0.5 rounded text-xs">
                        {remainingMessages()} msgs left
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {/* <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                  title="Settings"
                >
                  <FaCog className={`text-sm transition-transform ${showSettings ? 'rotate-90' : ''}`} />
                </button> */}
                <button 
                  onClick={() => setOpen(false)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Settings Panel */}
            {/* {showSettings && (
              <div className="border-b p-3 bg-gray-50">
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1 block">
                      AI Model
                    </label>
                    <ModelSelector
                      selectedModel={selectedModel}
                      onModelChange={handleModelChange}
                      isDisabled={modelSwitching}
                    />
                  </div>
                  
                  {modelSwitching && (
                    <div className="flex items-center space-x-2 text-xs text-blue-600">
                      <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <span>Switching model...</span>
                    </div>
                  )}
                </div>
              </div>
            )} */}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages?.map((msg, i) => (
                <div key={i} className={`flex ${msg.self ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-lg px-4 py-3 max-w-[92%] text-sm shadow-sm ${
                    msg?.self 
                      ? "bg-blue-500 text-white" 
                      : msg?.error 
                        ? "bg-red-100 text-red-800 border border-red-200" 
                        : "bg-white text-gray-900 border border-gray-200"
                  }`}>
                    <div className={`break-words ${msg?.self ? 'text-white' : 'text-gray-900'}`} style={{ fontWeight: 'normal' }}>
                      {formatResponseText(msg?.text)}
                    </div>
                    
                    {/* Streaming indicator */}
                    {msg?.isStreaming && (
                      <div className="flex items-center space-x-2 mt-2 text-xs opacity-70">
                        <div className="flex space-x-1">
                          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <span>Streaming...</span>
                      </div>
                    )}
                    
                    {/* Model info for AI responses */}
                    {!msg?.self && msg?.modelInfo && (
                      <div className="text-xs opacity-70 mt-1">
                        {msg?.modelInfo?.provider?.toUpperCase()}
                        {msg?.modelInfo?.model && ` (${msg?.modelInfo?.model})`}
                      </div>
                    )}
                    
                    {/* File attachment indicator */}
                    {msg.file && (
                      <div className="mt-1 text-xs opacity-80">
                        📎 {msg?.file.name}
                      </div>
                    )}
                    
                    {/* Timestamp */}
                    {msg.timestamp && (
                      <div className="text-xs opacity-60 mt-1">
                        {formatTimestamp(msg.timestamp)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Loading indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <span className="text-sm text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t bg-white rounded-b-lg">
              <div className="flex items-center gap-2 mb-2">
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="text-gray-500 hover:text-blue-500 p-2 hover:bg-gray-100 rounded transition-colors"
                  title="Upload document"
                  disabled={loading}
                >
                  <FaPaperclip />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={e => {
                    if (e.target.files && e.target.files[0]) setAttachment(e.target.files[0]);
                  }}
                  accept=".pdf,.doc,.docx,.rtf,.txt,.ppt,.pptx"
                />
                {attachment && (
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded truncate max-w-[120px]">
                    {attachment.name}
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={attachment ? "Click send to upload..." : "Ask me anything..."}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                  disabled={loading}
                />
                <button 
                  onClick={handleSend} 
                  className="text-blue-500 hover:text-blue-700 p-2 hover:bg-blue-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading || (!input.trim() && !attachment)}
                >
                  <FaPaperPlane />
                </button>
              </div>
              
              <div className="text-xs text-gray-500 mt-1 flex justify-between">
                <span>Press Enter to send</span>
                <span className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-1 ${
                    selectedModel === 'gemini' ? 'bg-blue-400' : 'bg-[#1c3b6a]-400'
                  }`}></div>
                </span>
              </div>
            </div>
          </div>
        ) : null}
        </div>
      )}

      {/* Chat Limit Modal */}
      <ChatLimitModal
        isOpen={showLimitModal}
        onClose={closeLimitModal}
        onLogin={handleLogin}
        onSubscribe={handleSubscribe}
        messageCount={messageCount}
      />
    </>
  );
};

export default ChatWidget;
