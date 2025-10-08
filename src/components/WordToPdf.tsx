'use client';

import { useState } from 'react';
import * as mammoth from 'mammoth';
import ChoooseFile from './ChoooseFile';
import Loader from "./common/pageLoader";
import { useSideChatContext } from '../context/SideChatContext';
import { uploadAndOpenChat } from '../services/chatUploadHelper';
export default function WordToPdf() {
    const { openChatWithDocument } = useSideChatContext();
    type Html2PdfOptions = {
        margin?: number | number[];
        filename?: string;
        image?: {
            type?: string;
            quality?: number;
        };
        html2canvas?: {
            scale?: number;
        };
        jsPDF?: {
            unit?: string;
            format?: string | number[];
            orientation?: 'portrait' | 'landscape';
        };
    };
    const [htmlContent, setHtmlContent] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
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

        setFileName(file.name.replace(/\.[^/.]+$/, '')); // remove .docx extension

        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setHtmlContent(result.value);
        // Open chat with uploaded document
        await uploadAndOpenChat(file, 'Word document for PDF conversion', openChatWithDocument);
    };

    const handleDownloadPdf = async () => {
        if (!htmlContent) return;
        setIsDownloading(true);
        try {
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default as () => {
                from: (element: HTMLElement) => {
                    set: (options: Html2PdfOptions) => {
                        save: () => void;
                    };
                };
            };
            
            html2pdf()
                .from(document.getElementById('docx-content')!)
                .set({
                    margin: 10,
                    filename: `${fileName || 'converted'}.pdf`,
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: { scale: 2 },
                    jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' },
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
            <section className="upload-field common-bg">
                <div className="container">
                    <div className="upload-pdf-container">
                        <div className="upload-pdf">
                            <ChoooseFile
                                title='WORD to PDF'
                                desc='Make DOC and DOCX files easy to read by converting them to PDF.'
                                type='word-pdf'
                                onFileSelect={handleChoooseFileSelect}
                            />
                        </div>
                        <p className='text-center'>Save each PDF page as PNG image within seconds.</p>
                        {fileName && <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
                            <div className="space-y-2 w-full">
                                {fileName && (
                                    <span className="mt-2 text-sm text-gray-700">{fileName}</span>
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
                            <div className="hidden">
                                <div id="docx-content" dangerouslySetInnerHTML={{ __html: htmlContent }} />
                            </div>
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
