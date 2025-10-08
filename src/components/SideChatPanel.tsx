"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { FaPaperPlane, FaTimes, FaRobot, FaFileAlt, FaExpandArrowsAlt, FaCompressArrowsAlt, } from "react-icons/fa";
import PlainTextRenderer from "./PlainTextRenderer";
import ReactD3TreeMindMap from "./ReactD3TreeMindMap";
import ChatLimitModal from "./ChatLimitModal";
import { useRouter } from "next/navigation";
import useAnonymousMessageTracker from "../hooks/useAnonymousMessageTracker";
import { 
  askQuestion, 
  getServicesStatus,
  UploadResponse,
  askQuestionStream,
  chatWithAIStream,
  summarizeDocumentStream,
  generateMindMapStream,
  StreamingMessage,
} from "../services/chatApi";
import { 
  createOrGetChatSession,
  ChatSession,
  saveChatMessage
} from "../services/chatSessionApi";

type ChatMessage = {
  text: string;
  self: boolean;
  error?: boolean;
  timestamp?: Date;
  showQuickActions?: boolean;
  isStreaming?: boolean;
  streamingStatus?: string;
  streamingText?: string; // For accumulating real-time streaming text
  modelInfo?: {
    provider: string;
    model?: string;
  };
  isTreeVisualization?: boolean; // New flag for tree visualization
};

interface SideChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  uploadedDocument: UploadResponse | null;
  documentTitle?: string;
  documentType?: string; // pdf-png, pdf-txt, etc.
  chatResetKey?: number; // Key to force chat reset
}

const SideChatPanel: React.FC<SideChatPanelProps> = ({
  isOpen,
  onClose,
  uploadedDocument,
  documentTitle,
  documentType,
  chatResetKey = 0
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState('gemini');
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  // const [backendHealth, setBackendHealth] = useState<'checking' | 'healthy' | 'error'>('checking');
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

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


  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastSessionId = useRef<string | null>(null);

  // Create or get chat session when document changes
  const setupChatSession = useCallback(async (document: UploadResponse) => {
    const docId = document.doc_id || (document as any).docId;
    
    // Prevent duplicate session creation for the same document
    if (lastSessionId.current === docId) {

      return;
    }
    
    try {

      const response = await createOrGetChatSession({
        document_id: docId,
        document_name: document.filename,
        document_filename: document.filename
      });
      
      if (response.success) {
        setCurrentSession(response.session);
        lastSessionId.current = docId;

      }
    } catch (error) {
      console.error('❌ Failed to create chat session:', error);
      // Continue without session - messages won't be saved but chat will still work
    }
  }, []);

  // Setup session when document is uploaded (with better duplicate prevention)
  useEffect(() => {
    if (uploadedDocument && isOpen) {
      const docId = uploadedDocument.doc_id || (uploadedDocument as any).docId;
      
      // Only setup session if it's a different document
      if (lastSessionId.current !== docId) {
        setupChatSession(uploadedDocument);
      }
    }
  }, [uploadedDocument?.doc_id, isOpen, setupChatSession]);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Reset messages when chatResetKey changes (new session)
  useEffect(() => {
    if (chatResetKey > 0) {
      setMessages([]);
      setInput("");
    }
  }, [chatResetKey]);

  // Handle quick actions (summarize, mindmap) with streaming
  const handleQuickAction = useCallback(async (action: string) => {
    if (!uploadedDocument) return;

    setLoading(true);
    
    let userMessage: ChatMessage;
    
    // Add user message showing what action was requested
    if (action === 'summarize') {
      userMessage = {
        text: "📋 Generate a summary of the document",
        self: true,
        timestamp: new Date()
      };
    } else {
      userMessage = {
        text: "🗺️ Create a mind map of the document",
        self: true,
        timestamp: new Date()
      };
    }
    setMessages(prev => [...prev, userMessage]);

    // Add initial streaming message
    const initialStreamingMessage: ChatMessage = {
      text: action === 'summarize' ? "📋 **Analyzing document for summary...**" : "🗺️ **Analyzing document structure...**",
      self: false,
      timestamp: new Date(),
      isStreaming: true,
      streamingStatus: 'processing',
      modelInfo: {
        provider: selectedModel,
        model: action === 'summarize' ? 'Document Summarization' : 'Mind Map Generator'
      }
    };
    setMessages(prev => [...prev, initialStreamingMessage]);

    try {
      const streamingFunction = action === 'summarize' ? summarizeDocumentStream : generateMindMapStream;
      
      // Handle both doc_id and docId for backward compatibility
      const docId = uploadedDocument.doc_id || (uploadedDocument as any).docId;
      
      
      if (!docId) {
        throw new Error(`Missing doc_id for ${action}. uploadedDocument: ${JSON.stringify(uploadedDocument)}`);
      }
      
      await streamingFunction(
        docId,
        // onMessage callback
        (streamingMsg: StreamingMessage) => {

          setMessages(prev => {
            const newMessages = [...prev];
            const lastIndex = newMessages.length - 1;
            
            if (newMessages[lastIndex] && newMessages[lastIndex].isStreaming) {
              let displayText = '';
              
              // Handle clean streaming format
              if (streamingMsg.status === 'streaming' && streamingMsg.content) {
                // Display the structured content directly from backend
                displayText = action === 'summarize' 
                  ? `📋 **Document Summary:**\n\n${streamingMsg.content}`
                  : `🗺️ **Document Mind Map:**\n\n${streamingMsg.content}`;
              } else {
                // Status updates (processing, searching, generating)
                displayText = action === 'summarize' 
                  ? `📋 **${streamingMsg.message || 'Generating summary...'}**`
                  : `🗺️ **${streamingMsg.message || 'Creating mind map...'}**`;
              }
              
              // Create completely new message object to trigger React re-render
              const updatedMessage = {
                ...newMessages[lastIndex],
                text: displayText,
                streamingStatus: streamingMsg.status,
                timestamp: new Date() // Force new timestamp to ensure re-render
              };
              newMessages[lastIndex] = updatedMessage;

            } else {
              console.log(`REACT: No streaming message found for ${action}`);
            }
            
            return newMessages;
          });
        },
        // onComplete callback
        (finalResponse: StreamingMessage) => {

          
          setMessages(prev => {

            const newMessages = [...prev];
            const lastIndex = newMessages.length - 1;
            
            if (newMessages[lastIndex] && newMessages[lastIndex].isStreaming) {
              // Replace streaming message with final result
              const resultText = action === 'summarize' 
                ? finalResponse.summary 
                : finalResponse.mindmap;

              
              // Handle case where result might be in different field
              let finalText = resultText;
              if (!finalText) {
                // Try alternative field names
                finalText = (finalResponse as any).result || 
                           (finalResponse as any).content || 
                           (finalResponse as any).text ||
                           JSON.stringify(finalResponse);

                          }
              
              const completedMessage = {
                ...newMessages[lastIndex],
                text: action === 'summarize' 
                  ? `📋 **Document Summary:**\n\n${finalText}`
                  : `🗺️ **Document Mind Map:**\n\n${finalText}`,
                isStreaming: false,
                streamingStatus: undefined,
                timestamp: new Date() // Force new timestamp
              };
              newMessages[lastIndex] = completedMessage;

            } else {
              console.log(`REACT: No streaming message found to complete for ${action}`);
            }
            
            return newMessages;
          });
          // Set loading to false only when streaming is complete
          setLoading(false);
        },
        // onError callback
        (error: string) => {
          console.error(`❌ Streaming error:`, error);
          setLoading(false); // Ensure loading is cleared on error
          setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            
            if (lastMessage && lastMessage.isStreaming) {
              // Replace streaming message with error
              const errorMessage = {
                ...lastMessage,
                text: `❌ Sorry, I encountered an error while ${action === 'summarize' ? 'summarizing the document' : 'generating the mind map'}. Please try again.`,
                error: true,
                isStreaming: false,
                streamingStatus: undefined
              };
              newMessages[newMessages.length - 1] = errorMessage;
            }
            
            return newMessages;
          });
          // Set loading to false on error
          setLoading(false);
        }
      );
            
    } catch (error) {
      console.error(`Error in ${action}:`, error);
      setLoading(false); // Ensure loading is cleared
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        
        if (lastMessage && lastMessage.isStreaming) {
          const errorMessage = {
            ...lastMessage,
            text: `❌ Sorry, I encountered an error while ${action === 'summarize' ? 'summarizing the document' : 'generating the mind map'}. Please try again.`,
            error: true,
            isStreaming: false,
            streamingStatus: undefined
          };
          newMessages[newMessages.length - 1] = errorMessage;
        }
        
        return newMessages;
      });
      setLoading(false);
    }
  }, [uploadedDocument, selectedModel]);

  const checkBackendHealth = useCallback(async () => {
    try {
      const status = await getServicesStatus();
      if (status.status === 'healthy') {
        // setBackendHealth('healthy');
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
    if (isOpen) {
      checkBackendHealth();
    }
  }, [isOpen, checkBackendHealth]);

  // Generate AI welcome message based on document content
  const generateAIWelcomeMessage = async (document: UploadResponse) => {
    try {
      const welcomeQuery = `Analyze this document briefly and create a personalized welcome message. Format it as a friendly AI assistant introduction. Include:
1. A brief description of what this document is about (2-3 sentences max)
2. What specific help you can provide based on the document's content
3. Keep it concise and engaging
4. Don't mention document ID or technical details
5. Focus on the document's main topic/purpose

Return only the welcome message, no extra formatting.`;
      
      const response = await askQuestion(welcomeQuery, document.doc_id || (document as any).docId, selectedModel);
      return response.answer.trim();
    } catch (error) {
      console.error('Failed to generate AI welcome message:', error);
      // Fallback to a simple message
      return `Hey there! 👋\n\nI've analyzed your document "${document.filename}" and I'm ready to help! This project covers some interesting topics and I'd love to explore them with you.\n\nI can help you understand the content, answer questions, and even create summaries or mind maps. Let's dive in!`;
    }
  };

  // Initialize welcome message or trigger direct action for specialized pages
  useEffect(() => {
    if (isOpen && uploadedDocument && messages.length === 0) {
      // For dedicated tool pages (summarize, mindmap), skip welcome and trigger action directly
      if (documentType === 'summarize') {
        handleQuickAction('summarize');
        return;
      }
      
      if (documentType === 'mindmap') {
        handleQuickAction('mindmap');
        return;
      }

      // For regular chat sessions, show AI welcome message
      const initializeWelcomeMessage = async () => {
        // Show a loading message first
        setMessages([{
          text: "Analyzing your document...",
          self: false,
          timestamp: new Date(),
        }]);
        
        setLoading(true);
        try {
          const aiWelcomeText = await generateAIWelcomeMessage(uploadedDocument);
          
          const isNewSession = chatResetKey > 0;
          const sessionInfo = isNewSession ? '\n\n🔄 **New Chat Session Started**' : '';
          
          const fullWelcomeMessage = `${aiWelcomeText}${sessionInfo}

            I went through the entire document, so let's get going!`;

          // Replace the loading message with the actual welcome message
          setMessages([{
            text: fullWelcomeMessage,
            self: false,
            timestamp: new Date(),
            showQuickActions: true, // Add flag to show action buttons
          }]);
        } catch (error) {
          console.error('Error initializing welcome message:', error);
          // Fallback message
          setMessages([{
            text: `Hey there! 👋\n\nI've processed your document "${uploadedDocument.filename}" and I'm ready to help! Ask me anything about the content or use the quick actions below.`,
            self: false,
            timestamp: new Date(),
            showQuickActions: true,
          }]);
        } finally {
          setLoading(false);
        }
      };

      initializeWelcomeMessage();
    }
  }, [isOpen, uploadedDocument, messages.length, documentTitle, documentType, chatResetKey, selectedModel, handleQuickAction]);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Check if user can send message (for anonymous users with limit)
    if (!canSendMessage()) {
      return; // Modal will be shown by the hook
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
          uploadedDocument.doc_id || (uploadedDocument as any).docId,
          // onMessage callback
          (streamingMsg: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) { 
                let displayText = '';
                
                // Handle clean streaming format
                if (streamingMsg.type === 'content') {
                  // Display content directly from backend (already clean)
                  displayText = streamingMsg.content || '';
                } else {
                  // Status updates (processing, searching, generating)
                  displayText = `💭 **${streamingMsg.message || 'Processing...'}**`;
                }
                
                // Update the streaming message
                lastMessage.text = displayText;
                lastMessage.streamingStatus = streamingMsg.status || streamingMsg.type;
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
                // Clean the answer text
                const cleanedAnswer = (finalResponse.answer || '')
                  .replace(/\[Page\s+\d+\]/gi, '')
                  .replace(/\([Page\s+\d+[^)]*\)/gi, '')
                  .replace(/,\s*Page\s+\d+[,:;\s]/gi, '')
                  .replace(/Page\s+\d+[,:;\s]/gi, '')
                  .replace(/\s+/g, ' ')
                  .trim();
                
                // Replace streaming message with final result
                lastMessage.text = cleanedAnswer;
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });

            // Save messages to session if available
            if (currentSession?.session_id && !currentSession.isAnonymous) {
              saveChatMessage(currentSession.session_id, 'user', question)
                .then(() => saveChatMessage(currentSession.session_id, 'bot', finalResponse.answer || '', selectedModel))
                .catch(error => console.error('Failed to save messages to session:', error));
            }
          },
          // onError callback
          (error: string) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                // Replace streaming message with error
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
        // Use general streaming chat without document context
        await chatWithAIStream(
          question,
          undefined,
          // onMessage callback
          (streamingMsg: StreamingMessage) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                let displayText = '';
                
                // Handle clean streaming format
                if (streamingMsg.type === 'content') {
                  // Display content directly from backend (already clean)
                  displayText = streamingMsg.content || '';
                } else {
                  // Status updates (processing, searching, generating)
                  displayText = `💭 **${streamingMsg.message || 'Processing...'}**`;
                }
                
                // Update the streaming message
                lastMessage.text = displayText;
                lastMessage.streamingStatus = streamingMsg.status || streamingMsg.type;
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
                // Replace streaming message with final result
                lastMessage.text = finalResponse.answer || '';
                lastMessage.isStreaming = false;
                lastMessage.streamingStatus = undefined;
              }
              
              return newMessages;
            });

            // Save messages to session if available
            if (currentSession?.session_id && !currentSession.isAnonymous) {
              saveChatMessage(currentSession.session_id, 'user', question)
                .then(() => saveChatMessage(currentSession.session_id, 'bot', finalResponse.answer || '', selectedModel))
                .catch(error => console.error('Failed to save messages to session:', error));
            }
          },
          // onError callback
          (error: string) => {
            setMessages(prev => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              
              if (lastMessage && lastMessage.isStreaming) {
                // Replace streaming message with error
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


  const formatTimestamp = (timestamp?: Date) => {
    if (!timestamp) return '';
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatResponseText = (text: string, isTreeVisualization?: boolean) => {
    // Handle tree visualization messages
    if (isTreeVisualization && uploadedDocument) {
      return (
        <div className="space-y-4">
          <div className="text-sm text-gray-600 mb-2">🌳 Interactive Tree Mind Map:</div>
          <ReactD3TreeMindMap
            docId={uploadedDocument.doc_id || (uploadedDocument as any).docId}
            useStreaming={false}
            className="border rounded-lg"
            onError={(error) => console.error('D3 Tree error:', error)}
            onSuccess={() => console.log('D3 Tree loaded successfully')}
          />
          <div className="text-xs text-gray-500 mt-2">
            💡 Click nodes to expand/collapse • Drag to pan • Scroll to zoom
          </div>
        </div>
      );
    }

    // Check if this is a mind map response - look for mind map structure
    // Only detect as mind map if it has explicit mind map prefix
    const isMindMapPrefix = text.includes('🗺️ **Document Mind Map:**');
    
    // Don't auto-detect summaries as mind maps - only use explicit prefix
    const isMindMap = isMindMapPrefix;
    
    
    if (isMindMap) {
      // Extract the mind map content (remove the prefix if present)            
      return (
        <div className="space-y-4">
          <div className="text-sm text-gray-600 mb-2">📊 Interactive Mind Map:</div>
          
          {/* React D3 Tree Visualization */}
          {uploadedDocument && (
            <div className="mb-4">
              <div className="text-xs text-gray-500 mb-2 font-medium">
                🌳 Hierarchical Tree View (React D3):
              </div>
              <ReactD3TreeMindMap
                docId={uploadedDocument.doc_id || (uploadedDocument as any).docId}
                useStreaming={false}
                className="border rounded-lg"
                onError={(error) => console.error('D3 Tree error:', error)}
                onSuccess={() => console.log('D3 Tree loaded successfully')}
              />
            </div>
          )}
          
          {/* ReactFlow Visualization (Existing) */}
          {/* <div>
            <div className="text-xs text-gray-500 mb-2 font-medium">
              🗺️ Network Flow View (ReactFlow):
            </div>
            <MindMapVisualization content={mindMapContent} className="border rounded-lg" />
          </div> */}
          
          <div className="text-xs text-gray-500 mt-2">
            💡 Tip: Both visualizations show the same data in different layouts. Use mouse controls to navigate.
          </div>
        </div>
      );
    }
        
    // Default markdown rendering for other content
    return <PlainTextRenderer content={text} className="text-sm leading-relaxed" />;
  };



  const getTypeIcon = (type?: string) => {
    switch (type) {
      case 'pdf-png': return '🖼️';
      case 'pdf-txt': return '📝';
      case 'pdf-jpg': return '📷';
      case 'pdf-word': return '📄';
      case 'pdf-xl': return '📊';
      case 'pdf-ppt': return '📊';
      default: return '📄';
    }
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

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed top-0 right-0 h-full bg-white border-l border-gray-300 shadow-xl z-50 transition-all duration-300 flex flex-col ${
        isExpanded ? 'w-[700px]' : 'w-full sm:w-[450px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-[#1c3b6a] to-[#1c3b6a] text-white">
        <div className="flex items-center gap-3 w-[calc(100%-90px)]">
          <FaRobot className="text-lg min-w-5" />
          <div className="w-[calc(100%-20px)]">
            <div className="font-semibold text-sm flex items-center justify-between">
              <span>Docsy</span>
              {!isAuthenticated && remainingMessages() !== null && (
                <span className="bg-white/20 px-2 py-0.5 rounded text-xs ml-2">
                  {remainingMessages()} msgs left
                </span>
              )}
            </div>
            {uploadedDocument && (
              <div className="text-xs opacity-90 truncate block">
                <span className="mr-1">{getTypeIcon(documentType)}</span>
                <FaFileAlt className="inline mr-1" />
                {documentTitle || uploadedDocument.filename}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {/* <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title="Settings"
          >
            <FaCog className={`text-sm transition-transform ${showSettings ? 'rotate-90' : ''}`} />
          </button> */}
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? <FaCompressArrowsAlt className="text-sm" /> : <FaExpandArrowsAlt className="text-sm" />}
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title="Close"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {/* {showSettings && (
        <div className="p-3 border-b bg-gray-50 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">
              AI Model
            </label>
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={handleModelChange}
              isDisabled={loading}
            />
          </div>
          
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Backend Status:</span>
              <span className={`font-medium ${getBackendStatusColor()}`}>
                {backendHealth === 'healthy' ? 'Connected' : backendHealth === 'error' ? 'Error' : 'Checking...'}
              </span>
            </div>
            
            {uploadedDocument && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Document:</span>
                  <span className="text-green-600 font-medium">Ready</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Chunks:</span>
                  <span className="text-blue-600 font-medium">{uploadedDocument.chunks}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Operation:</span>
                  <span className="text-[#1c3b6a]-600 font-medium">
                    {documentType?.toUpperCase().replace('-', ' → ') || 'Analysis'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )} */}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.self ? "justify-end" : "justify-start"}`}>
            <div className={`rounded-lg px-3 py-2 max-w-[90%] text-sm shadow-sm ${
              msg.self 
                ? "bg-blue-500 text-white" 
                : msg.error 
                  ? "bg-red-100 text-red-800 border border-red-200" 
                  : "bg-white text-gray-900 border border-gray-200"
            }`}>
              <div className="break-words">
                {formatResponseText(msg.text, msg.isTreeVisualization)}
              </div>
              
              {/* Quick Action Buttons */}
              {msg.showQuickActions && !msg.self && (
                <div className="mt-3 space-y-2">
                  <button
                    onClick={() => handleQuickAction('summarize')}
                    disabled={loading}
                    className="w-full text-left flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-500 text-white rounded-full text-xs font-bold">
                      📋
                    </div>
                    <span className="text-sm font-medium group-hover:text-purple-800">
                      Summarize this project for me
                    </span>
                  </button>
                  <button
                    onClick={() => handleQuickAction('mindmap')}
                    disabled={loading}
                    className="w-full text-left flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-500 text-white rounded-full text-xs font-bold">
                      🗺️
                    </div>
                    <span className="text-sm font-medium group-hover:text-purple-800">
                      Create Mind Map
                    </span>
                  </button>
                  
                  {/* New React D3 Tree Mind Map Button */}
                  {uploadedDocument && (
                    <div className="border-t pt-2 mt-2">
                      <div className="text-xs text-gray-500 mb-2 font-medium">Alternative Visualizations:</div>
                      <button
                        onClick={() => {
                          // Add a message showing the D3 Tree mind map
                          const treeMessage: ChatMessage = {
                            text: "🌳 **Interactive Tree Mind Map:**\n\nDisplaying document structure as hierarchical tree",
                            self: false,
                            timestamp: new Date(),
                            isTreeVisualization: true, // Flag to trigger tree rendering
                          };
                          setMessages(prev => [...prev, treeMessage]);
                        }}
                        disabled={loading}
                        className="w-full text-left flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg border border-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        <div className="flex items-center justify-center w-6 h-6 bg-green-500 text-white rounded-full text-xs font-bold">
                          🌳
                        </div>
                        <span className="text-sm font-medium group-hover:text-green-800">
                          View as Interactive Tree
                        </span>
                      </button>
                    </div>
                  )}
                  
                  <button
                    onClick={async () => {
                      const question = "How does the project improve data processing speed?";
                      setInput(question);
                      
                      // Add user message
                      const userMessage: ChatMessage = {
                        text: question,
                        self: true,
                        timestamp: new Date(),
                      };
                      setMessages(prev => [...prev, userMessage]);
                      setInput("");
                      setLoading(true);

                      try {
                        const response = await askQuestion(question, uploadedDocument!.doc_id, selectedModel);
                        const botMessage: ChatMessage = {
                          text: response.answer,
                          self: false,
                          timestamp: new Date(),
                          modelInfo: { provider: selectedModel, model: selectedModel }
                        };
                        setMessages(prev => [...prev, botMessage]);
                      } catch {
                        const errorMessage: ChatMessage = {
                          text: "❌ Sorry, I encountered an error. Please try again.",
                          self: false,
                          error: true,
                          timestamp: new Date(),
                        };
                        setMessages(prev => [...prev, errorMessage]);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="w-full text-left flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-500 text-white rounded-full text-xs font-bold">
                      🤔
                    </div>
                    <span className="text-sm font-medium group-hover:text-purple-800">
                      How does the project improve data processing speed?
                    </span>
                  </button>
                  <button
                    onClick={async () => {
                      const question = "What machine learning methods are used to make recommendations?";
                      setInput(question);
                      
                      // Add user message
                      const userMessage: ChatMessage = {
                        text: question,
                        self: true,
                        timestamp: new Date(),
                      };
                      setMessages(prev => [...prev, userMessage]);
                      setInput("");
                      setLoading(true);

                      try {
                        const response = await askQuestion(question, uploadedDocument!.doc_id, selectedModel);
                        const botMessage: ChatMessage = {
                          text: response.answer,
                          self: false,
                          timestamp: new Date(),
                          modelInfo: { provider: selectedModel, model: selectedModel }
                        };
                        setMessages(prev => [...prev, botMessage]);
                      } catch  {
                        const errorMessage: ChatMessage = {
                          text: "❌ Sorry, I encountered an error. Please try again.",
                          self: false,
                          error: true,
                          timestamp: new Date(),
                        };
                        setMessages(prev => [...prev, errorMessage]);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="w-full text-left flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-500 text-white rounded-full text-xs font-bold">
                      🤔
                    </div>
                    <span className="text-sm font-medium group-hover:text-purple-800">
                      What machine learning methods are used to make recommendations?
                    </span>
                  </button>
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
            <div className="bg-white rounded-lg px-3 py-2 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <span className="text-xs text-gray-600">Processing...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-300 bg-white">
        <div className="flex items-center gap-2">
          <input
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={uploadedDocument ? 
              `Ask about ${documentType?.replace('-', ' to ') || 'document'}...` : 
              "Ask me anything..."
            }
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
            disabled={loading}
          />
          <button 
            onClick={handleSend} 
            className="text-blue-500 hover:text-blue-700 p-2 hover:bg-blue-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !input.trim()}
          >
            <FaPaperPlane />
          </button>
        </div>
        
        {/* <div className="text-xs text-gray-500 mt-1 flex justify-between">
          <span>Press Enter to send</span>
          <span className="flex items-center">
            <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
              selectedModel === 'gemini' ? 'bg-blue-400' : 'bg-[#1c3b6a]'
            }`}></div>
          </span>
        </div> */}

        {/* Quick Action Buttons */}
        {/* {uploadedDocument && !loading && (
          <div className="flex gap-2 mt-3 border-t pt-3">
            <button
              onClick={() => handleQuickAction('summarize')}
              className="flex-1 px-3 py-2 text-sm bg-white hover:bg-gray-50 text-gray-700 rounded-lg border border-gray-200 transition-all hover:shadow-sm flex items-center justify-center gap-2"
              disabled={loading}
            >
              <span role="img" aria-label="clipboard">📋</span>
              <span>Summarize</span>
            </button>
            <button
              onClick={() => handleQuickAction('mindmap')}
              className="flex-1 px-3 py-2 text-sm bg-white hover:bg-gray-50 text-gray-700 rounded-lg border border-gray-200 transition-all hover:shadow-sm flex items-center justify-center gap-2"
              disabled={loading}
            >
              <span role="img" aria-label="map">🗺️</span>
              <span>Create Mind Map</span>
            </button>
          </div>
        )} */}
      </div>

      {/* Chat Limit Modal */}
      <ChatLimitModal
        isOpen={showLimitModal}
        onClose={closeLimitModal}
        onLogin={handleLogin}
        onSubscribe={handleSubscribe}
        messageCount={messageCount}
      />
    </div>
  );
};

export default SideChatPanel;
