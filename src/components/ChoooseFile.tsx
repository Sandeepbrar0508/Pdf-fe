import React, { useRef, useState } from 'react'
import { AddPage, DeletePdf, EditPdf, FillSignPdf, HtmlToPdfIcon, InvoiceIcon, JpgToPdf, MindmapIcon, PdfToExcelIcon, PdfToJpgIcon, PdfToPNG, PdfToPptIcon, PdfToTxtIcon, PdfToWord, RotatePdf, SummaryIcon, TalkToPdfIcon, Upload, WordToPdfIcon } from '../../public/assets/icons/Icons'
import { useSafeSideChatContext } from '../context/SideChatContext'
import { uploadDocument } from '../services/chatApi'

interface ChoooseFileProps {
    type: string;
    onFileSelect?: (file: File) => void; // Optional callback for single file processing
    onMultipleFilesSelect?: (files: File[]) => void; // Optional callback for multiple file processing
    accept?: string; // Optional custom accept attribute, if not provided, will be determined from type
    multiple?: boolean; // Optional support for multiple file selection
    icon?: React.ReactNode; // Optional icon prop
    title?: string; // Optional title prop
    desc?: string; // Optional description prop
}

// File types allowed by the backend for chat processing
const CHAT_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.rtf', '.txt', '.ppt', '.pptx'];

// Function to check if file type is supported by chat backend
const isChatSupportedFileType = (fileName: string): boolean => {
    const fileExtension = fileName.toLowerCase().match(/\.[^.]+$/)?.[0] || '';
    return CHAT_ALLOWED_EXTENSIONS.includes(fileExtension);
};

// Function to determine the accept attribute based on the component type
const getAcceptAttribute = (type: string): string => {
    switch (type) {
        case 'pdf-xl':
        case 'pdf-word':
        case 'pdf-jpg':
        case 'pdf-png':
        case 'pdf-txt':
        case 'pdf-ppt':
            return 'application/pdf';
        case 'jpg-pdf':
            return 'image/jpeg,image/jpg,image/png';
        case 'word-pdf':
            return '.doc,.docx';
        case 'html-pdf':
            return '.html,.htm';
        default:
            // Fallback to all supported types
            return '.pdf,.doc,.docx,.txt,.ppt,.pptx,.jpg,.jpeg,.png,.html,.htm';
    }
};

const displayIcon = (type: string) => {
    switch (type) {
        case 'pdf-xl':
            return <PdfToExcelIcon />;
        case 'add-pages':
            return <AddPage size={102} />;
        case 'pdf-word':
            return <PdfToWord size={102} />;
        case 'pdf-jpg':
            return <PdfToJpgIcon />;
        case 'pdf-png':
            return <PdfToPNG size={102} />;
        case 'png-pdf':
            return <PdfToPNG size={102} />;
        case 'pdf-txt':
            return <PdfToTxtIcon />;
        case 'pdf-ppt':
            return <PdfToPptIcon />;
        case 'jpg-pdf':
            return <JpgToPdf />;
        case 'word-pdf':
            return <WordToPdfIcon />;
        case 'html-pdf':
            return <HtmlToPdfIcon />;
        case 'fill-Sign':
            return <FillSignPdf size={102} />;
        case 'edit-pdf':
            return <EditPdf size={102} />;
        case 'delete-pdf':
            return <DeletePdf size={102} />;
        case 'rotate-pdf':
            return <RotatePdf size={102} />;
        case 'talk-to-pdf':
            return <TalkToPdfIcon size={102} />;
        case 'mindmap':
            return <MindmapIcon size={102} />;
        case 'summarize':
            return <SummaryIcon size={102} />;
        case 'invoice-creator':
            return <InvoiceIcon size={102} />;
        default:
            return <EditPdf size={102} />;
    }
}
export default function ChoooseFile({ desc, title, type, onFileSelect, onMultipleFilesSelect, accept, multiple = false }: ChoooseFileProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    // Safely get context if available
    const chatContext = useSafeSideChatContext();

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {

        const files = event.target.files;
        if (!files || files.length === 0) {
            console.log('❌ No files selected');
            return;
        }

        // For multiple files, we'll process the first one for chat and call onFileSelect for each
        const firstFile = files[0];

        try {
            // Check if we have a local file processing callback
            const hasLocalCallback = (multiple && onMultipleFilesSelect) || onFileSelect;

            if (hasLocalCallback) {
                // If there's a local callback, let it handle the upload to avoid duplicates
                console.log('📄 Using local file processing callback, skipping direct upload');
                if (multiple && onMultipleFilesSelect) {
                    const fileArray = Array.from(files);
                    onMultipleFilesSelect(fileArray);
                } else if (onFileSelect) {
                    onFileSelect(firstFile);
                }
                return; // Exit early to prevent duplicate upload
            }

            // Only upload and open chat if no local callback exists
            if (chatContext && isChatSupportedFileType(firstFile.name)) {
                console.log('📤 No local callback, proceeding with direct upload and chat');

                // Upload the document to backend
                const response = await uploadDocument(firstFile);

                // Open side chat with the uploaded document
                chatContext.openChatWithDocument(response, firstFile.name, type);
            } else {
                console.log(`⚠️ File type not supported for chat: ${firstFile.name}. Skipping chat integration.`);
            }

        } catch (error: any) {
            console.error('File upload failed:', error);
            alert(`File upload failed: ${error?.message || 'Unknown error'}`);
        }
    };

    const handleClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        } else {
            console.error('❌ FileInputRef is null!');
        }
    };

    // Drag and drop handlers
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            // Create a synthetic event to reuse the existing handleFileSelect logic
            const syntheticEvent = {
                target: { files }
            } as React.ChangeEvent<HTMLInputElement>;

            handleFileSelect(syntheticEvent);
        }
    };

    return (
        <div
            className={`cursor-pointer flex flex-col items-center space-y-5 w-full rounded-4xl transition-colors ${isDragOver
                ? 'border-[var(--danger)] bg-blue-50'
                : 'border-gray-200 hover:border-[var(--danger)]'
                }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {displayIcon(type)}
            <h2 className='title mb-1'>{title}</h2>
            <p className='subtitle xl:text-base text-[var(--text-light)]'>{desc}</p>
            <button
                onClick={handleClick}
                className='btn btn-danger px-8 !mb-0'
            >
                <Upload /> {isDragOver ? 'Drop files here' : 'Upload or Drag PDF File'}
            </button>
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept={accept || getAcceptAttribute(type)}
                multiple={multiple}
                className="hidden"
                id="fileInput"
            />
        </div>
    )
}