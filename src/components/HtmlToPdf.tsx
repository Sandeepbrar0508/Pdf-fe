'use client';

import { useRef, useState } from 'react';
import ChoooseFile from './ChoooseFile';
import Loader from "./common/pageLoader";
import { useSideChatContext } from '../context/SideChatContext';
import { uploadAndOpenChat } from '../services/chatUploadHelper';
export default function HtmlToPdf() {
    const { openChatWithDocument } = useSideChatContext();
    const [htmlContent, setHtmlContent] = useState<string>('');
    const [fileData, setFileData] = useState<File | null>(null);
    const previewRef = useRef<HTMLIFrameElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    // Create a function to handle file processing for ChoooseFile
    const handleChoooseFileSelect = async (selectedFile: File) => {
        
        // Create a mock event to reuse existing handleFileUpload logic
        const mockEvent = {
            target: { files: [selectedFile] }
        } as unknown as React.ChangeEvent<HTMLInputElement>;
        
        await handleFileUpload(mockEvent);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileData(file);

        const reader = new FileReader();
        reader.onload = async () => {
            if (typeof reader.result === 'string') {
                const wrappedHtml = `
                <html>
                    <head>
                    <meta charset="UTF-8" />
                    <style>
                        body {
                        margin: 0;
                        font-size: 16px;
                        font-family: Arial, sans-serif;
                        }
                        .pdf-wrapper {
                        min-width: 800px;
                        min-height: 1100px;
                        box-sizing: border-box;
                        }
                    </style>
                    </head>
                    <body>
                    <div class="pdf-wrapper">
                        ${reader.result}
                    </div>
                    </body>
                </html>
                `;
                setHtmlContent(wrappedHtml);
                // Open chat with uploaded document
                await uploadAndOpenChat(file, 'HTML document for PDF conversion', openChatWithDocument);
            }
        };
        reader.readAsText(file);
    };

    const handleDownloadPdf = async () => {
        const html2pdf = (await import('html2pdf.js')).default;
        const iframe = previewRef.current;
        if (!iframe) return;
        setIsDownloading(true);
        try {
            const iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
            if (!iframeDocument) return;

            html2pdf()
                .from(iframeDocument.documentElement) 
                .set({
                    margin: 0.5,
                    filename: fileData?.name?.replace(/\.(html|htm)$/i, '') + '.pdf' || 'converted.pdf',
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: { scale: 3 }, 
                    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
                })
                .save();
            setIsDownloading(false);
        } catch (error) {
            console.error("Error generating PDF:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <>
            <Loader
                isVisible={isDownloading}
                comment={isDownloading ? "Downloading PDF..." : ""}
            />
            <section className="upload-field common-bg h-full" data-aos="zoom-in">
                <div className="container">
                    <div className="upload-pdf-container">
                        <div className="upload-pdf">
                            <ChoooseFile 
                            title='HTML to PDF'
                            desc='Convert web pages to PDF documents with high accuracy'
                                type='html-pdf' 
                                onFileSelect={handleChoooseFileSelect}
                            />
                        </div>
                        {fileData && <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
                            <div className="space-y-2 w-full">
                                {fileData && (
                            <span className="mt-2 text-sm text-gray-700">{fileData.name}</span>
                        )}
                            </div>

                            <button
                        onClick={handleDownloadPdf}
                        disabled={!htmlContent}
                        className={`btn w-full btn-primary ${htmlContent
                                    ? ""
                                    : "opacity-25 hover:opacity-40 hover:bg-[var(--primary)] hover:border-[var(--primary)] cursor-not-allowed"
                                    }`}
                    >
                        Convert and Download PDF
                    </button>
                        </div>}
                        {htmlContent && (
                    <iframe
                        ref={previewRef}
                        srcDoc={htmlContent}
                        style={{ display: 'none' }}
                        title="html-preview"
                    />
                )}
                    </div>
                    {/* <p className="lg:max-w-[60%] text-sm sm:text-base text-center leading-6 mx-auto sm:leading-7 mt-4">
                        No installs, just instant conversion
                    </p> */}
                </div>
            </section>
        </>
    );
}
