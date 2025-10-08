'use client';

import { useState, useRef, useEffect } from 'react';
import ChoooseFile from '@/components/ChoooseFile';
import UniversalDocumentPreview from '@/components/UniversalDocumentPreview';
import ProgressBar from '@/components/common/ProgressBar';
import ReactD3TreeMindMap from '@/components/ReactD3TreeMindMap';
import PlainTextRenderer from '@/components/PlainTextRenderer';
import { UploadResponse } from '@/services/chatApi';
import { Send, Upload } from 'lucide-react';
import { Dialog, DialogBackdrop, DialogPanel, TransitionChild, DialogTitle } from '@headlessui/react';
import Image from 'next/image';
import { IoClose } from 'react-icons/io5';
import { ExportImages } from '../../../public/assets/images/ExportImages';

export default function MindMapPage() {
    const [uploadedDocument, setUploadedDocument] = useState<UploadResponse | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [messages, setMessages] = useState<Array<{ id: string, text: string, sender: 'user' | 'ai', timestamp: Date, type?: string }>>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isSendingMessage, setIsSendingMessage] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);    // Format response text function - preserve formatting while cleaning page references
    const [open, setOpen] = useState(false)

    const formatResponseText = (text?: string) => {
        if (!text) return '';

        // Clean up text by removing page references but preserve formatting
        const cleanedText = text
            .replace(/\[Page\s+\d+\]/gi, '')
            .replace(/\([Page\s+\d+[^)]*\)/gi, '')
            .replace(/page\s+\d+[,:;\s]/gi, '')
            .replace(/\s*\n\s*\n\s*/g, '\n\n') // Normalize paragraph breaks
            .replace(/[ \t]+/g, ' ') // Only compress spaces and tabs, not newlines
            .trim();

        return <PlainTextRenderer content={cleanedText} className="text-sm leading-relaxed" />;
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Send message function with streaming
    const sendMessage = async () => {
        if (!inputMessage.trim() || !uploadedDocument || isSendingMessage) return;

        const userMessage = {
            id: Date.now().toString(),
            text: inputMessage.trim(),
            sender: 'user' as const,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsSendingMessage(true);

        // Create placeholder AI message for streaming updates
        const aiMessageId = (Date.now() + 1).toString();
        let streamingContent = '';

        try {
            // Import and use the streaming API
            const { askQuestionStream } = await import('@/services/chatApi');

            await askQuestionStream(
                userMessage.text,
                uploadedDocument.doc_id,
                // onMessage - for real-time content streaming
                (message) => {
                    if (message.type === 'content' && message.content) {
                        // Use the content directly from backend (already accumulated and cleaned)
                        streamingContent = message.content;
                        setMessages(prev => {
                            const newMessages = [...prev];
                            const existingIndex = newMessages.findIndex(msg => msg.id === aiMessageId);

                            if (existingIndex >= 0) {
                                // Update existing streaming message
                                newMessages[existingIndex] = {
                                    ...newMessages[existingIndex],
                                    text: streamingContent
                                };
                            } else {
                                // Add new streaming message
                                newMessages.push({
                                    id: aiMessageId,
                                    text: streamingContent,
                                    sender: 'ai',
                                    timestamp: new Date()
                                });
                            }
                            return newMessages;
                        });
                    } else if (message.status) {
                        // Handle status updates (processing, searching, generating)
                        const statusMessage = message.message || 'Processing...';
                        setMessages(prev => {
                            const newMessages = [...prev];
                            const existingIndex = newMessages.findIndex(msg => msg.id === aiMessageId);

                            if (existingIndex >= 0) {
                                newMessages[existingIndex] = {
                                    ...newMessages[existingIndex],
                                    text: `💭 **${statusMessage}**`
                                };
                            } else {
                                newMessages.push({
                                    id: aiMessageId,
                                    text: `💭 **${statusMessage}**`,
                                    sender: 'ai',
                                    timestamp: new Date()
                                });
                            }
                            return newMessages;
                        });
                    }
                },
                // onComplete - final response
                (finalResponse) => {
                    // Use the final content or fall back to accumulated content
                    const finalContent = finalResponse.content || finalResponse.answer || streamingContent;

                    setMessages(prev => {
                        const newMessages = [...prev];
                        const existingIndex = newMessages.findIndex(msg => msg.id === aiMessageId);

                        if (existingIndex >= 0) {
                            // Update final message
                            newMessages[existingIndex] = {
                                ...newMessages[existingIndex],
                                text: finalContent
                            };
                        } else {
                            // Add final message if not already present
                            newMessages.push({
                                id: aiMessageId,
                                text: finalContent,
                                sender: 'ai',
                                timestamp: new Date()
                            });
                        }
                        return newMessages;
                    });
                },
                // onError
                (error) => {
                    console.error('Streaming error:', error);
                    const errorMessage = {
                        id: aiMessageId,
                        text: 'Sorry, I encountered an error. Please try again.',
                        sender: 'ai' as const,
                        timestamp: new Date()
                    };
                    setMessages(prev => {
                        const newMessages = [...prev];
                        const existingIndex = newMessages.findIndex(msg => msg.id === aiMessageId);

                        if (existingIndex >= 0) {
                            newMessages[existingIndex] = errorMessage;
                        } else {
                            newMessages.push(errorMessage);
                        }
                        return newMessages;
                    });
                }
            );
        } catch (error) {
            console.error('Error sending message:', error);
            const errorMessage = {
                id: aiMessageId,
                text: 'Sorry, I encountered an error. Please try again.',
                sender: 'ai' as const,
                timestamp: new Date()
            };
            setMessages(prev => {
                const newMessages = [...prev];
                const existingIndex = newMessages.findIndex(msg => msg.id === aiMessageId);

                if (existingIndex >= 0) {
                    newMessages[existingIndex] = errorMessage;
                } else {
                    newMessages.push(errorMessage);
                }
                return newMessages;
            });
        } finally {
            setIsSendingMessage(false);
        }
    };

    // Handle new file upload
    const handleNewFileUpload = async (file: File) => {
        try {
            setIsUploading(true);
            setUploadProgress(0);

            // Upload the document with real-time streaming progress
            const { uploadDocument } = await import('@/services/chatApi');

            const uploadResponse = await uploadDocument(file, (progress: number, operation: string) => {
                setUploadProgress(progress);
                console.log(`Upload progress: ${progress}% - ${operation}`);
            });

            // Upload completed
            setIsUploading(false);
            setSelectedFile(file);
            setUploadedDocument(uploadResponse);

            // Clear previous messages and auto-generate new mindmap
            const mindmapMessage = {
                id: Date.now().toString(),
                text: 'Generating mind map for new document...',
                sender: 'ai' as const,
                timestamp: new Date(),
                type: 'mindmap'
            };
            setMessages([mindmapMessage]);

        } catch (error) {
            console.error('Error uploading new document:', error);
            alert('Failed to upload document. Please try again.');
            setIsUploading(false);
        }
    };

    // Handle file input change
    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleNewFileUpload(file);
        }
        // Reset input value to allow same file to be selected again
        e.target.value = '';
    };

    // Handle Enter key press
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleFileSelect = async (file: File) => {
        try {
            setSelectedFile(file);
            setIsUploading(true);
            setUploadProgress(0);

            // Upload the document with real-time streaming progress
            const { uploadDocument } = await import('@/services/chatApi');

            const uploadResponse = await uploadDocument(file, (progress: number, operation: string) => {
                setUploadProgress(progress);
                console.log(`Upload progress: ${progress}% - ${operation}`);
            });

            // Upload completed
            setIsUploading(false);
            setUploadedDocument(uploadResponse);
            setOpen(true)
            // Auto-generate mindmap in chat
            const mindmapMessage = {
                id: Date.now().toString(),
                text: 'Generating mind map...',
                sender: 'ai' as const,
                timestamp: new Date(),
                type: 'mindmap'
            };
            setMessages([mindmapMessage]);

        } catch (error) {
            console.error('Error uploading document:', error);
            alert('Failed to upload document. Please try again.');
            setSelectedFile(null);
            setIsUploading(false);
        }
    };

    return (
        <>
            <section className={`summerize-pdf-section common-bg ${selectedFile ? 'h-[94vh] sm:h-[92vh] md:h-[96vh] lg:h-[98vh] pt-[20px] md:pt-[40px]' : 'h-full'}`}>
                <div className="container h-full">
                    <>
                        {/* Top Header - Mindmap style */}
                        {!selectedFile ? (
                            /* Initial upload screen using ChoooseFile component */
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center">
                                    {/* Use ChoooseFile component with drag and drop */}
                                    <ChoooseFile
                                        type="mindmap"
                                        title="Generate Mind Maps"
                                        desc="Upload your document and generate visual mind maps instantly"
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                        onFileSelect={handleFileSelect}
                                    />

                                    <div className="mt-6 sm:mt-8 text-sm text-[var(--text-light)]">
                                        <ul className='flex items-center gap-6'><li>✓ Visual Mapping </li>• <li>✓ Topic Hierarchy</li> • <li>✓ Key Relationships</li></ul>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-2xl bg-white shadow-lg h-full flex flex-col">
                                {/* Progress Bar during upload */}
                                {isUploading && (
                                    <div className="flex-1 flex items-center justify-center">
                                        <div className="max-w-md mx-auto text-center p-8">
                                            <div className="w-16 h-16 bg-[#1C3B6A] rounded-full flex items-center justify-center mx-auto mb-4">
                                                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            </div>
                                            <h3 className="text-2xl font-semibold text-[var(--primary)] mb-2">Processing your Document</h3>
                                            <p className="text-gray-600 mb-4">Analyzing content for mind map generation...</p>
                                            <ProgressBar
                                                progress={uploadProgress}
                                                label={uploadProgress < 100 ? 'Uploading and analyzing...' : 'Almost ready!'}
                                                color="#1C3B6A"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Main Interface - Split Layout */}
                                {!isUploading && uploadedDocument && (
                                    <>
                                        <div className="bg-white border-b border-gray-100 px-4 py-3 flex-shrink-0 rounded-t-xl">
                                            <div className="flex items-center text-center sm:text-start justify-center sm:justify-between flex-wrap sm:flex-nowrap gap-3">
                                                <div className='sm:space-y-1 truncate'>
                                                    <h1 className="text-sm md:text-lg font-medium text-[var(--primary)]">Mind Map Generator</h1>
                                                    {uploadedDocument && (
                                                        <p className="text-[10px] md:text-xs text-[var(--text-light)] truncate">{uploadedDocument.filename}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-center">
                                                    <div className="flex items-center space-x-3">
                                                        {uploadedDocument && (
                                                            <>
                                                                <input
                                                                    type="file"
                                                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                                                                    onChange={handleFileInputChange}
                                                                    className="hidden"
                                                                    id="new-doc-upload"
                                                                />
                                                                <label
                                                                    htmlFor="new-doc-upload"
                                                                    className="btn btn-danger mb-0"
                                                                >
                                                                    <Upload className='w-4 md:w-6' />    Upload Document
                                                                </label>
                                                            </>
                                                        )}
                                                    </div>
                                                    <button onClick={() => setSelectedFile(null)} className='btn cancel-btn px-8'>Cancel</button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex-1 flex overflow-hidden h-[calc(100%-130px)] sm:h-[calc(100%-78px)]">
                                            {/* Left Side 60% - Document Preview */}
                                            <div className="w-full lg:w-3/5 bg-gray-100 border-r border-gray-100 h-full">
                                                <div className="h-full">
                                                    <UniversalDocumentPreview file={selectedFile} />
                                                </div>
                                            </div>

                                            {/* Chat Interface - Right Side 40% */}
                                            <div className="w-2/5 hidden lg:flex flex-col bg-white h-full">
                                                {/* Chat Messages Area */}
                                                <div className="flex-1 overflow-y-auto p-4 min-h-0">
                                                    {messages.length === 0 ? (
                                                        /* Welcome screen with quick starters */
                                                        <div className="text-center py-8">
                                                            <div className="w-12 h-12 bg-[#1C3B6A] rounded-full flex items-center justify-center mx-auto mb-4">
                                                                <span className="text-white text-xl">🗺️</span>
                                                            </div>
                                                            <h2 className="text-lg font-semibold text-gray-900 mb-2">Mind Map Ready!</h2>
                                                            <p className="text-gray-600 mb-6 text-sm">Your mind map will appear here. Ask questions about the document structure.</p>

                                                            {/* Quick starter questions */}
                                                            <div className="space-y-2">
                                                                <button
                                                                    onClick={() => setInputMessage("What are the main topics in this document?")}
                                                                    className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                                >
                                                                    What are the main topics?
                                                                </button>
                                                                <button
                                                                    onClick={() => setInputMessage("Show me the key relationships between concepts")}
                                                                    className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                                >
                                                                    Show key relationships
                                                                </button>
                                                                <button
                                                                    onClick={() => setInputMessage("Create a hierarchical structure of the content")}
                                                                    className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                                >
                                                                    Create hierarchical structure
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        /* Chat messages */
                                                        <div className="space-y-4">
                                                            {messages.map((message) => (
                                                                <div key={message.id} className={`flex gap-2 `}>
                                                                    {message.sender === 'user' ? (
                                                                        <div className={`flex gap-2 w-fit ${message.sender === 'user' ? 'ms-auto' : 'justify-start'}`}>
                                                                            <div className="flex-1">
                                                                                <div className="bg-[#e4efff] rounded-[12px_0px_12px_12px] py-3 px-4">
                                                                                    <div className="text-gray-900 text-sm">{message.text}</div>
                                                                                </div>
                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                                </div>
                                                                            </div>
                                                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                                                <span className="text-white text-xs">👤</span>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className='max-w-[94%] w-full flex gap-2'>
                                                                            <div className="w-6 h-6 bg-[#d6e6fd] rounded-full flex items-center justify-center flex-shrink-0">
                                                                                <span className="text-white text-xs">🗺️</span>
                                                                            </div>
                                                                            <div className="flex-1">
                                                                                <div className="bg-[#f2f7ff] rounded-[0px_12px_12px_12px] py-3 px-4">
                                                                                    <div className="text-gray-900 text-sm">
                                                                                        {message.type === 'mindmap' ? (
                                                                                            <div className="w-full bg-white border-1 border-[var(--border-color)] rounded-lg p-2" style={{ height: '1000px' }}>
                                                                                                <ReactD3TreeMindMap
                                                                                                    docId={uploadedDocument.doc_id}
                                                                                                    useStreaming={true}
                                                                                                    className="h-full w-full"
                                                                                                    onStatusChange={(status) => {
                                                                                                        console.log('Mind map status:', status);
                                                                                                    }}
                                                                                                    onSuccess={(data) => {
                                                                                                        console.log('Mind map generated successfully:', data);
                                                                                                    }}
                                                                                                    onError={(error) => {
                                                                                                        console.error('Mind map generation failed:', error);
                                                                                                    }}
                                                                                                />
                                                                                            </div>
                                                                                        ) : (
                                                                                            formatResponseText(message.text)
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                    AI • {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}

                                                            {/* Loading message */}
                                                            {isSendingMessage && (
                                                                <div className="flex gap-2">
                                                                    <div className="w-6 h-6 bg-[#1C3B6A] rounded-full flex items-center justify-center flex-shrink-0">
                                                                        <span className="text-white text-xs">🗺️</span>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="bg-gray-50 rounded-lg p-3">
                                                                            <div className="flex items-center space-x-2">
                                                                                <div className="flex space-x-1">
                                                                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                                                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                                                </div>
                                                                                <span className="text-gray-600 text-xs">Thinking...</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div ref={messagesEndRef} />
                                                </div>

                                                {/* Input Area - Always visible */}
                                                <div className="border-t border-[var(--border-color)] bg-white p-4 flex-shrink-0">
                                                    <div className="flex gap-2">
                                                        <div className="flex-1 flex items-center gap-2 border border-[var(--border-color)] rounded-lg px-3 py-2">
                                                            <textarea
                                                                value={inputMessage}
                                                                onChange={(e) => setInputMessage(e.target.value)}
                                                                onKeyPress={handleKeyPress}
                                                                placeholder="Ask about the document or mind map..."
                                                                className="w-full resize-none border-0 outline-0"
                                                                rows={2}
                                                                disabled={isSendingMessage}
                                                                style={{ maxHeight: '100px' }}
                                                            />
                                                            <button
                                                                onClick={sendMessage}
                                                                disabled={!inputMessage.trim() || isSendingMessage}
                                                                className="btn btn-primary w-10"
                                                            >
                                                                {isSendingMessage ? (
                                                                    <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin"></div>
                                                                ) : (
                                                                    <span className="text-sm"><Send /></span>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>

                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </>
                </div>
            </section>
            {selectedFile && <>
                <button
                    onClick={() => setOpen(true)}
                    className="fixed bottom-6 right-2 z-10 h-12 w-12 items-center justify-center p-2 shadow-lg rounded-full bg-white flex lg:hidden"
                >
                    <Image src={ExportImages.ChatBot} height={40} width={40} alt='chatbot' />
                </button>
                <Dialog open={open} onClose={setOpen} className="relative z-[100] block lg:hidden">
                    <DialogBackdrop
                        transition
                        className="fixed inset-0 bg-gray-900/20 transition-opacity duration-500 ease-in-out data-closed:opacity-0"
                    />

                    <div className="fixed inset-0 overflow-hidden">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full">
                                <DialogPanel
                                    transition
                                    className="pointer-events-auto relative w-screen max-w-lg transform transition duration-500 ease-in-out data-closed:translate-x-full sm:duration-700"
                                >
                                    <TransitionChild>
                                        <div className="absolute top-0 end-0 z-10 -ml-8 flex pt-4 pr-2 duration-500 ease-in-out data-closed:opacity-0 sm:-ml-10 sm:pr-4">
                                            <button
                                                type="button"
                                                onClick={() => setOpen(false)}
                                                className="relative rounded-md text-gray-400 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                                            >
                                                <span className="absolute -inset-2.5" />
                                                <span className="sr-only">Close panel</span>
                                                <IoClose aria-hidden="true" className="size-6 text-[var(--primary)]" />
                                            </button>
                                        </div>
                                    </TransitionChild>
                                    <div className="relative flex h-full flex-col overflow-y-auto bg-white shadow-xl after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-white/10">
                                        <div className="p-4 border-b border-[var(--border-color)]">
                                            <DialogTitle className="text-base font-semibold text-[var(--primary)]">Summerize PDF</DialogTitle>
                                        </div>
                                        {/* Chat Interface - Right Side 40% */}
                                        {/* Chat Messages Area */}
                                        <div className="flex-1 overflow-y-auto p-4 min-h-0">
                                            {messages.length === 0 ? (
                                                /* Welcome screen with quick starters */
                                                <div className="text-center py-8">
                                                    <div className="w-12 h-12 bg-[#1C3B6A] rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <span className="text-white text-xl">🗺️</span>
                                                    </div>
                                                    <h2 className="text-lg font-semibold text-gray-900 mb-2">Mind Map Ready!</h2>
                                                    <p className="text-gray-600 mb-6 text-sm">Your mind map will appear here. Ask questions about the document structure.</p>

                                                    {/* Quick starter questions */}
                                                    <div className="space-y-2">
                                                        <button
                                                            onClick={() => setInputMessage("What are the main topics in this document?")}
                                                            className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                        >
                                                            What are the main topics?
                                                        </button>
                                                        <button
                                                            onClick={() => setInputMessage("Show me the key relationships between concepts")}
                                                            className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                        >
                                                            Show key relationships
                                                        </button>
                                                        <button
                                                            onClick={() => setInputMessage("Create a hierarchical structure of the content")}
                                                            className="w-full p-2 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-sm"
                                                        >
                                                            Create hierarchical structure
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Chat messages */
                                                <div className="space-y-4">
                                                    {messages.map((message) => (
                                                        <div key={message.id} className={`flex gap-2 `}>
                                                            {message.sender === 'user' ? (
                                                                <div className={`flex gap-2 w-fit ${message.sender === 'user' ? 'ms-auto' : 'justify-start'}`}>
                                                                    <div className="flex-1">
                                                                        <div className="bg-[#e4efff] rounded-[12px_0px_12px_12px] py-3 px-4">
                                                                            <div className="text-gray-900 text-sm">{message.text}</div>
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 mt-1">
                                                                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                        </div>
                                                                    </div>
                                                                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                                        <span className="text-white text-xs">👤</span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className='max-w-[94%] w-full flex gap-2'>
                                                                    <div className="w-6 h-6 bg-[#d6e6fd] rounded-full flex items-center justify-center flex-shrink-0">
                                                                        <span className="text-white text-xs">🗺️</span>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="bg-[#f2f7ff] rounded-[0px_12px_12px_12px] py-3 px-4">
                                                                            <div className="text-gray-900 text-sm">
                                                                                {message.type === 'mindmap' ? (
                                                                                    <div className="w-full bg-white border-1 border-[var(--border-color)] rounded-lg p-2" style={{ height: '1000px' }}>
                                                                                        {uploadedDocument && (
                                                                                            <ReactD3TreeMindMap
                                                                                                docId={uploadedDocument?.doc_id}
                                                                                                useStreaming={true}
                                                                                                className="h-full w-full"
                                                                                                onStatusChange={(status) => {
                                                                                                    console.log('Mind map status:', status);
                                                                                                }}
                                                                                                onSuccess={(data) => {
                                                                                                    console.log('Mind map generated successfully:', data);
                                                                                                }}
                                                                                                onError={(error) => {
                                                                                                    console.error('Mind map generation failed:', error);
                                                                                                }}
                                                                                            />
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    formatResponseText(message.text)
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 mt-1">
                                                                            AI • {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}

                                                    {/* Loading message */}
                                                    {isSendingMessage && (
                                                        <div className="flex gap-2">
                                                            <div className="w-6 h-6 bg-[#1C3B6A] rounded-full flex items-center justify-center flex-shrink-0">
                                                                <span className="text-white text-xs">🗺️</span>
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="bg-gray-50 rounded-lg p-3">
                                                                    <div className="flex items-center space-x-2">
                                                                        <div className="flex space-x-1">
                                                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                                        </div>
                                                                        <span className="text-gray-600 text-xs">Thinking...</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            <div ref={messagesEndRef} />
                                        </div>

                                        {/* Input Area - Always visible */}
                                        <div className="border-t border-[var(--border-color)] bg-white p-4 flex-shrink-0">
                                            <div className="flex gap-2">
                                                <div className="flex-1 flex items-center gap-2 border border-[var(--border-color)] rounded-lg px-3 py-2">
                                                    <textarea
                                                        value={inputMessage}
                                                        onChange={(e) => setInputMessage(e.target.value)}
                                                        onKeyPress={handleKeyPress}
                                                        placeholder="Ask about the document or mind map..."
                                                        className="w-full resize-none border-0 outline-0"
                                                        rows={2}
                                                        disabled={isSendingMessage}
                                                        style={{ maxHeight: '100px' }}
                                                    />
                                                    <button
                                                        onClick={sendMessage}
                                                        disabled={!inputMessage.trim() || isSendingMessage}
                                                        className="btn btn-primary w-10"
                                                    >
                                                        {isSendingMessage ? (
                                                            <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin"></div>
                                                        ) : (
                                                            <span className="text-sm"><Send /></span>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </DialogPanel>
                            </div>
                        </div>
                    </div>
                </Dialog>
            </>}
        </>
    );
}