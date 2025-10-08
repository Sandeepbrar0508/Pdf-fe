// "use client";

// import React, { useState, useEffect } from 'react';
// import { 
//   FaComments, 
//   FaFileAlt, 
//   FaTrash, 
//   FaEdit, 
//   FaSpinner,
//   FaPlus,
//   FaSearch,
//   FaArrowLeft,
//   FaPaperPlane,
//   FaRobot,
//   FaDownload
// } from 'react-icons/fa';
// import { 
//   getUserChatSessions, 
//   deleteChatSession, 
//   updateChatSessionTitle,
//   getChatSessionMessages,
//   ChatSession,
//   ChatMessage,
//   saveChatMessage
// } from '../services/chatSessionApi';
// import {chatWithAI } from '../services/chatApi';
// import { toast } from 'react-toastify';

// interface ChatSessionsPageProps {
//   onSelectSession?: (session: ChatSession) => void;
// }

// const ChatSessionsPage: React.FC<ChatSessionsPageProps> = ({ onSelectSession }) => {
//   const [sessions, setSessions] = useState<ChatSession[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [editingSession, setEditingSession] = useState<string | null>(null);
//   const [editTitle, setEditTitle] = useState('');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  
//   // Chat-related state
//   const [messages, setMessages] = useState<ChatMessage[]>([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const [loadingMessages, setLoadingMessages] = useState(false);

//   // Load chat sessions
//   const loadSessions = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const response = await getUserChatSessions(50);
//       setSessions(response.sessions);
//     } catch (err: any) {
//       setError(err.message);
//       toast.error('Failed to load chat sessions');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadSessions();
//   }, []);

//   // Handle session selection
//   const handleSelectSession = async (session: ChatSession) => {
//     setSelectedSession(session);
//     setLoadingMessages(true);
//     try {
//       const sessionData = await getChatSessionMessages(session.id);
//       setMessages(sessionData.messages);
//     } catch (err: any) {
//       console.error('Failed to load messages:', err);
//       toast.error('Failed to load messages');
//       setMessages([]);
//     } finally {
//       setLoadingMessages(false);
//     }
//     if (onSelectSession) {
//       onSelectSession(session);
//     }
//   };

//   // Handle going back to sessions list
//   const handleBackToSessions = () => {
//     setSelectedSession(null);
//     setMessages([]);
//     setNewMessage('');
//   };

//   // Handle sending new message
//   const handleSendMessage = async () => {
//     if (!newMessage.trim() || !selectedSession || isLoading) return;

//     const messageText = newMessage.trim();
//     setNewMessage('');
//     setIsLoading(true);

//     try {
//       // Use general AI chat instead of document-based chat
//       // since chat sessions are separate from document Q&A system
//       const response = await chatWithAI(messageText, 'gemini');

//       if (response.success) {
//         // Save the message to the database
//         try {
//           await saveChatMessage(
//             selectedSession.id,
//             messageText,
//             response.answer,
//             'gemini',
//             'google'
//           );
//         } catch (saveError) {
//           console.error('❌ Failed to save message:', saveError);
//           // Continue anyway - the user can still see the conversation
//         }

//         // Add the new message and response to the messages list
//         const newChatMessage: ChatMessage = {
//           id: Date.now().toString(), // Temporary ID
//           message: messageText,
//           response: response.answer,
//           aiModel: 'gemini',
//           aiProvider: 'google',
//           timestamp: new Date().toISOString()
//         };
        
//         setMessages(prev => [...prev, newChatMessage]);
//         toast.success('Message sent successfully');
//       } else {
//         throw new Error(response.error || 'Failed to get AI response');
//       }
//     } catch (err: any) {
//       console.error('❌ Error sending message:', err);
//       toast.error(err.message || 'Failed to send message');
//       setNewMessage(messageText); // Restore the message
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Handle session deletion
//   const handleDeleteSession = async (sessionId: string) => {
//     if (!confirm('Are you sure you want to delete this chat session? This action cannot be undone.')) {
//       return;
//     }

//     try {
//       await deleteChatSession(sessionId);
//       setSessions(sessions.filter(s => s.id !== sessionId));
//       toast.success('Chat session deleted');
//     } catch (err: any) {
//       console.error('Failed to delete session:', err);
//       toast.error('Failed to delete session');
//     }
//   };

//   // Handle title editing
//   const handleEditTitle = (session: ChatSession) => {
//     setEditingSession(session.id);
//     setEditTitle(session.title);
//   };

//   const handleSaveTitle = async (sessionId: string) => {
//     if (!editTitle.trim()) {
//       toast.error('Title cannot be empty');
//       return;
//     }

//     try {
//       await updateChatSessionTitle(sessionId, { title: editTitle.trim() });
//       setSessions(sessions.map(s => 
//         s.id === sessionId ? { ...s, title: editTitle.trim() } : s
//       ));
//       setEditingSession(null);
//       setEditTitle('');
//       toast.success('Title updated');
//     } catch (err: any) {
//       console.error('Failed to update title:', err);
//       toast.error('Failed to update title');
//     }
//   };

//   const handleCancelEdit = () => {
//     setEditingSession(null);
//     setEditTitle('');
//   };

//   // Filter sessions based on search term
//   const filteredSessions = sessions.filter(session =>
//     session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     session.documentFilename.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   // Format date for display
//   const formatDate = (dateString: string) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
//     if (diffInMinutes < 1) return 'Just now';
//     if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
//     if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
//     if (diffInMinutes < 7 * 1440) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    
//     return date.toLocaleDateString();
//   };

//   if (loading) {
//     return (
//       <div className="bg-gray-50 flex h-full items-center justify-center">
//         <div className="text-center">
//           <FaSpinner className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
//           <p className="text-gray-600">Loading your chat sessions...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="bg-gray-50 flex h-full items-center justify-center">
//         <div className="text-center max-w-md">
//           <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
//             <p className="font-medium">Error loading chat sessions</p>
//             <p className="text-sm">{error}</p>
//           </div>
//           <button
//             onClick={loadSessions}
//             className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
//           >
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-gray-50 flex h-full border border-gray-200">
//       {/* Left Sidebar - Sessions List */}
//       <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
//         {/* Header */}
//         <div className="px-6 py-4 border-b border-gray-200">
//           <div className="flex items-center space-x-3 mb-4">
//             <div className="w-8 h-8 bg-gradient-to-br from-[#1c3b6a] to-[#1c3b6a] rounded-lg flex items-center justify-center">
//               <FaComments className="text-white text-sm" />
//             </div>
//             <h1 className="text-xl font-bold text-gray-900">Chat History</h1>
//           </div>
          
//           {/* Search Bar */}
//           <div className="relative">
//             <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
//             <input
//               type="text"
//               placeholder="Search conversations..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#1c3b6a] focus:border-[#1c3b6a] bg-gray-50"
//             />
//           </div>
//         </div>

//         {/* Sessions List */}
//         <div className="flex-1 overflow-y-auto">
//           {filteredSessions.length === 0 ? (
//             <div className="p-4 text-center">
//               {sessions.length === 0 ? (
//                 <div className="py-8">
//                   <FaComments className="text-4xl text-gray-300 mx-auto mb-3" />
//                   <h3 className="font-medium text-gray-600 mb-2">No chat sessions</h3>
//                   <p className="text-sm text-gray-500 mb-4">
//                     Upload a document to start chatting
//                   </p>
//                   <button
//                     onClick={() => window.location.href = '/'}
//                     className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center mx-auto"
//                   >
//                     <FaPlus className="mr-2" />
//                     Start Chatting
//                   </button>
//                 </div>
//               ) : (
//                 <div className="py-8">
//                   <FaSearch className="text-4xl text-gray-300 mx-auto mb-3" />
//                   <p className="text-sm text-gray-500">No sessions found</p>
//                 </div>
//               )}
//             </div>
//           ) : (
//             <div className="px-4 py-2 space-y-2">
//               {filteredSessions.map((session) => (
//                 <div
//                   key={session.id}
//                   className={`group p-4 rounded-xl cursor-pointer transition-all duration-200 ${
//                     selectedSession?.id === session.id 
//                       ? 'bg-[#1c3b6a]-50 border-2 bg-[#1c3b6a]-200' 
//                       : 'hover:bg-gray-50 border-2 border-transparent'
//                   }`}
//                   onClick={() => handleSelectSession(session)}
//                 >
//                   {/* Session Item */}
//                   <div className="flex items-start space-x-3">
//                     {/* Document Icon */}
//                     <div className="flex-shrink-0">
//                       <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-lg flex items-center justify-center">
//                         <FaFileAlt className="text-white text-sm" />
//                       </div>
//                     </div>
                    
//                     {/* Session Info */}
//                     <div className="flex-1 min-w-0">
//                       {editingSession === session.id ? (
//                         <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
//                           <input
//                             type="text"
//                             value={editTitle}
//                             onChange={(e) => setEditTitle(e.target.value)}
//                             className="w-full px-3 py-2 text-sm border border-[#1c3b6a] rounded-lg focus:ring-2 focus:ring-[#1c3b6a] focus:border-[#1c3b6a]"
//                             autoFocus
//                             onKeyPress={(e) => {
//                               if (e.key === 'Enter') {
//                                 handleSaveTitle(session.id);
//                               } else if (e.key === 'Escape') {
//                                 handleCancelEdit();
//                               }
//                             }}
//                           />
//                           <div className="flex space-x-2">
//                             <button
//                               onClick={() => handleSaveTitle(session.id)}
//                               className="text-green-600 hover:text-green-700 text-xs font-medium"
//                             >
//                               Save
//                             </button>
//                             <button
//                               onClick={handleCancelEdit}
//                               className="text-gray-600 hover:text-gray-700 text-xs font-medium"
//                             >
//                               Cancel
//                             </button>
//                           </div>
//                         </div>
//                       ) : (
//                         <>
//                           <h3 className="font-semibold text-gray-900 text-sm truncate mb-1 leading-tight">
//                             {session.title}
//                           </h3>
//                           <p className="text-xs text-gray-500 truncate mb-2">
//                             {session.documentFilename}
//                           </p>
//                           <div className="flex items-center justify-between text-xs text-gray-400">
//                             <span className="flex items-center">
//                               <FaComments className="mr-1" />
//                               {session.messageCount}
//                             </span>
//                             <span>{formatDate(session.lastMessageAt)}</span>
//                           </div>
//                         </>
//                       )}
//                     </div>
                    
//                     {/* Action Buttons */}
//                     {editingSession !== session.id && (
//                       <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
//                         <div className="flex space-x-1" onClick={(e) => e.stopPropagation()}>
//                           <button
//                             onClick={() => handleEditTitle(session)}
//                             className="text-gray-400 hover:text-[#1c3b6a] p-1.5 rounded-md hover:bg-[#1c3b6a]-50 transition-colors"
//                             title="Edit title"
//                           >
//                             <FaEdit className="text-xs" />
//                           </button>
//                           <button
//                             onClick={() => handleDeleteSession(session.id)}
//                             className="text-gray-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
//                             title="Delete session"
//                           >
//                             <FaTrash className="text-xs" />
//                           </button>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Footer */}
//         <div className="p-4 border-t border-gray-200">
//           <button
//             onClick={() => window.location.href = '/'}
//             className="w-full bg-gradient-to-r from-[#1c3b6a] to-[#1c3b6a] hover:from-[#1c3b6a] hover:to-[#1c3b6a] text-white py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center space-x-2 transition-all duration-200"
//           >
//             <FaPlus className="text-sm" />
//             <span>New Chat</span>
//           </button>
//         </div>
//       </div>

//       {/* Right Content Area */}
//       <div className="flex-1 flex bg-gray-50">
//         {selectedSession ? (
//           <div className="w-full h-screen flex flex-col">
//             {/* Header */}
//             <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
//               <div className="flex items-center space-x-4">
//                 <button
//                   onClick={handleBackToSessions}
//                   className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   <FaArrowLeft className="text-lg" />
//                 </button>
//                 <div className="flex items-center space-x-3">
//                   <div className="w-10 h-10 bg-gradient-to-br from-[#1c3b6a] to-[#1c3b6a] rounded-lg flex items-center justify-center">
//                     <FaFileAlt className="text-white text-lg" />
//                   </div>
//                   <div>
//                     <h2 className="text-lg font-semibold text-gray-900">{selectedSession.title}</h2>
//                     <p className="text-sm text-gray-500">{selectedSession.documentFilename}</p>
//                   </div>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-3">
//                 <a
//                   href={`http://localhost:5000/api/docs/view/${selectedSession.savedFilename || selectedSession.documentFilename}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-gray-400 hover:text-[#1c3b6a] p-2 rounded-lg hover:bg-[#1c3b6a]-50 transition-colors"
//                   title="Download PDF"
//                 >
//                   <FaDownload className="text-lg" />
//                 </a>
//               </div>
//             </div>
            
//             {/* Main content area - Split between PDF and chat */}
//             <div className="flex-1 flex">
//               {/* PDF Viewer area - Left side */}
//               <div className="w-1/2 bg-gray-100 border-r border-gray-200">
//                 <div className="h-full flex flex-col">
//                   <div className="bg-white border-b border-gray-200 px-4 py-2">
//                     <p className="text-sm font-medium text-gray-700">{selectedSession.documentFilename}</p>
//                   </div>
//                   <div className="flex-1 flex items-center justify-center bg-gray-50">
//                     <iframe
//                       src={`http://localhost:5000/api/docs/view/${selectedSession.savedFilename || selectedSession.documentFilename}`}
//                       className="w-full h-full border-0"
//                       title="PDF Viewer"
//                     />
//                   </div>
//                 </div>
//               </div>
              
//               {/* Chat area - Right side */}
//               <div className="w-1/2 flex flex-col bg-white">
//                 {/* Chat header */}
//                 <div className="border-b border-gray-200 px-6 py-4">
//                   <div className="flex items-center space-x-3">
//                     <div className="w-8 h-8 bg-[#1c3b6a]-100 rounded-full flex items-center justify-center">
//                       <FaRobot className="text-[#1c3b6a] text-sm" />
//                     </div>
//                     <div>
//                       <h3 className="font-semibold text-gray-900">Docsy</h3>
//                       <p className="text-xs text-gray-500">Ask me anything about this document</p>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Messages area */}
//                 <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
//                   {loadingMessages ? (
//                     <div className="flex justify-center items-center h-32">
//                       <div className="text-center">
//                         <FaSpinner className="animate-spin text-2xl text-[#1c3b6a] mx-auto mb-2" />
//                         <p className="text-gray-500 text-sm">Loading conversation...</p>
//                       </div>
//                     </div>
//                   ) : messages.length === 0 ? (
//                     <div className="text-center text-gray-500 mt-12">
//                       <div className="w-16 h-16 bg-[#1c3b6a]-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <FaRobot className="text-2xl text-[#1c3b6a] " />
//                       </div>
//                       <h3 className="font-medium text-gray-700 mb-2">Ready to help!</h3>
//                       <p className="text-sm text-gray-500 max-w-xs mx-auto">
//                         I can answer questions, summarize content, and help you understand this document.
//                       </p>
//                     </div>
//                   ) : (
//                     messages.map((message, index) => (
//                       <div key={message.id || index} className="space-y-4">
//                         {/* User message */}
//                         <div className="flex justify-end">
//                           <div className="max-w-[80%] bg-[#1c3b6a] text-white px-4 py-3 rounded-2xl rounded-br-md">
//                             <p className="text-sm leading-relaxed">{message.message}</p>
//                           </div>
//                         </div>
                        
//                         {/* AI response */}
//                         <div className="flex justify-start">
//                           <div className="flex space-x-3 max-w-[85%]">
//                             <div className="w-7 h-7 bg-[#1c3b6a]-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
//                               <FaRobot className="text-[#1c3b6a] text-xs" />
//                             </div>
//                             <div className="bg-gray-50 px-4 py-3 rounded-2xl rounded-bl-md">
//                               <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
//                                 {message.response}
//                               </div>
//                               <div className="flex items-center mt-2 text-xs text-gray-500">
//                                 <span className="capitalize">{message.aiProvider}</span>
//                                 <span className="mx-1">•</span>
//                                 <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   )}
                  
//                   {/* Loading indicator for new messages */}
//                   {isLoading && (
//                     <div className="flex justify-start">
//                       <div className="flex space-x-3">
//                         <div className="w-7 h-7 bg-[#1c3b6a]-100 rounded-full flex items-center justify-center flex-shrink-0">
//                           <FaRobot className="text-[#1c3b6a] text-xs" />
//                         </div>
//                         <div className="bg-gray-50 px-4 py-3 rounded-2xl rounded-bl-md">
//                           <div className="flex items-center space-x-2">
//                             <FaSpinner className="animate-spin text-[#1c3b6a] text-sm" />
//                             <span className="text-sm text-gray-600">Thinking...</span>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
                
//                 {/* Message input */}
//                 <div className="border-t border-gray-200 px-6 py-4">
//                   <div className="flex space-x-3 items-end">
//                     <div className="flex-1 relative">
//                       <input
//                         type="text"
//                         value={newMessage}
//                         onChange={(e) => setNewMessage(e.target.value)}
//                         onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
//                         placeholder="Ask anything about this document..."
//                         className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#1c3b6a] focus:border-[#1c3b6a] resize-none text-sm"
//                         disabled={isLoading}
//                         style={{ minHeight: '44px' }}
//                       />
//                     </div>
//                     <button
//                       onClick={handleSendMessage}
//                       disabled={!newMessage.trim() || isLoading}
//                       className="w-11 h-11 bg-[#1c3b6a] hover:bg-[#1a2e4d] disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-colors"
//                     >
//                       <FaPaperPlane className="text-sm" />
//                     </button>
//                   </div>
//                   <p className="text-xs text-gray-400 mt-2 text-center">
//                     Press Enter to send • AI can make mistakes, verify important information
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         ) : (
//           <div className="flex-1 flex items-center justify-center">
//             <div className="text-center max-w-md px-8">
//               <div className="w-20 h-20 bg-gradient-to-br from-[#1c3b6a] to-[#1c3b6a] rounded-2xl flex items-center justify-center mx-auto mb-6">
//                 <FaComments className="text-3xl text-white" />
//               </div>
//               <h2 className="text-2xl font-bold text-gray-900 mb-3">
//                 Select a document to start chatting
//               </h2>
//               <p className="text-gray-600 mb-8 leading-relaxed">
//                 Choose a conversation from your chat history, or upload a new document to begin an AI-powered discussion.
//               </p>
//               <button
//                 onClick={() => window.location.href = '/'}
//                 className="bg-gradient-to-r from-[#1c3b6a] to-[#1c3b6a] hover:from-[#1c3b6a] hover:to-[#1c3b6a] text-white px-8 py-3 rounded-xl text-sm font-semibold inline-flex items-center space-x-2 transition-all duration-200"
//               >
//                 <FaPlus />
//                 <span>Upload New Document</span>
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ChatSessionsPage;
