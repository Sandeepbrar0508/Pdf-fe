'use client';

import { useState, useCallback } from 'react';
import { saveAs } from 'file-saver';
import ChoooseFile from './ChoooseFile';
import ProgressBar from './common/ProgressBar';
import PdfPagePreview from './PdfPagePreview';
import { removeWatermarkFromPdf } from '@/services/chatSessionApi';
import { useAuth } from '@/hooks/useAuth';
import S3DirectUploader from '@/services/S3DirectUploader';
import { useSideChatContext } from '@/context/SideChatContext';
import { uploadAndOpenChat } from '@/services/chatUploadHelper';
import { checkPlanRestriction } from '@/utils/planRestriction';
import { useMessage } from '@/hooks/useUtilities';
import Message from './Message';

export default function RemoveWatermark() {
    const [file, setFile] = useState<File | null>(null);
    const [progress, setProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progressMessage, setProgressMessage] = useState('');
    const [mode, setMode] = useState('auto'); // Default to fast mode for better performance
    const [processedFile, setProcessedFile] = useState<{ url: string; filename: string } | null>(null);
    const {message, showMessage } = useMessage(false);

    // Auth and context
    const { data: auth } = useAuth();
    const { openChatWithDocument } = useSideChatContext();

    const handleChoooseFileSelect = async (selectedFile: File) => {

        const plan = auth?.user?.subscription?.planId || { planType: "FREE" };
              const restriction = checkPlanRestriction({
                file:selectedFile,
                featureType: "edit", // Using 'edit' since reordering is an edit feature
                plan,
              });
        
              if (!restriction.allowed) {
                console.log("Plan restriction reason:", restriction.reason);
                const message =
                  restriction.reason ||
                  `Your plan does not allow rotate pages of files like "${selectedFile.name}"`;
        
                showMessage(message, "error");
                return;
              }
        setFile(selectedFile);
        setProgress(0);
        setProgressMessage('');
        
        // Upload to chat backend for analysis
        await uploadAndOpenChat(selectedFile, 'PDF watermark removal', openChatWithDocument);
    };


    const handleWatermarkRemoval = async (fileToProcess: File) => {
        if (!fileToProcess) return;

        setIsProcessing(true);
        setProgress(10);
        setProgressMessage('Starting process...');

        try {
            // Upload file to S3
            const uploader = new S3DirectUploader(process.env.NEXT_PUBLIC_BACKEND_API_URL, auth?.token);

            setProgressMessage('Uploading file...');
            setProgress(20);

            uploader.onProgress = (progressPercent: number) => {
                const uploadProgress = Math.round(progressPercent * 0.4); // Scale to 40%
                setProgress(20 + uploadProgress);
                setProgressMessage(`Uploading... ${Math.round(progressPercent)}%`);
            };

            const uploadResult = await uploader.uploadFile(fileToProcess);

            if (!uploadResult.fileId || !uploadResult.s3Key) {
                throw new Error('Failed to upload file to S3');
            }

            setProgress(60);
            setProgressMessage('Removing watermarks...');

            // Call watermark removal API with S3 key
            console.log('📝 Processing document:', { docId: uploadResult.fileId, s3Key: uploadResult.s3Key, mode });
            const response = await removeWatermarkFromPdf(uploadResult.fileId, uploadResult.s3Key, mode, auth?.token);

            if (response.status === 'error' || response.detail) {
                throw new Error(response.message || response.detail || 'Processing failed');
            }

            setProgress(80);
            setProgressMessage('Preparing download...');

            // Download using S3 presigned URL
            const downloadUrl = response.output_path;
            if (!downloadUrl) {
                throw new Error('No download URL received');
            }

            const filename = response.filename || `${fileToProcess.name.replace('.pdf', '')}_cleaned.pdf`;
            const fileResponse = await fetch(downloadUrl);
            if (!fileResponse.ok) {
                throw new Error('Failed to download cleaned file');
            }

            // Store the download info instead of downloading immediately
            setProcessedFile({
                url: downloadUrl,
                filename: filename
            });

            setProgress(100);
            setProgressMessage('✅ Watermarks removed successfully!');
            setIsProcessing(false);


        } catch (error) {
            console.error('❌ Error:', error);
            setProgressMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`);
            setIsProcessing(false);
        }
    };

    // Clear preview and reset state
    const clearPreview = useCallback(() => {
        setFile(null);
        setProgress(0);
        setProgressMessage('');
        setIsProcessing(false);
        setProcessedFile(null);
    }, []);

    if (!file) {
        return (
            <section className='common-bg relative'>
                 <Message message={message} />
                <div className="upload-pdf-container">
                    <div className="upload-pdf">
                        <div className="flex flex-col items-center">
                            <ChoooseFile
                                type='watermark-removal'
                                title='Remove Watermark from PDF'
                                desc='Upload your PDF to automatically remove watermarks while preserving document quality'
                                onFileSelect={handleChoooseFileSelect}
                            />
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className='common-bg pt-[40px]'>
            <div className="container">
                <div className="flex flex-wrap lg:flex-nowrap justify-center gap-6">
                    {/* File Preview */}
                    <div className="w-full lg:w-[calc(100%-380px)]">
                        <div className="flex bg-white rounded-xl shadow-md p-3 md:p-6 flex-wrap md:flex-nowrap text-start items-center justify-between mb-4 gap-6">
                            <h3 className="sm:text-lg font-medium text-[var(--text-light)] truncate">
                                {file.name}
                            </h3>
                            <div className="flex items-center flex-wrap md:flex-nowrap gap-3">
                                {!processedFile ? (
                                    <>
                                        <button
                                            onClick={() => handleWatermarkRemoval(file)}
                                            disabled={isProcessing || !file}
                                            className='btn btn-danger'
                                        >
                                            {isProcessing ? (
                                                <span className="flex items-center justify-center">
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Processing...
                                                </span>
                                            ) : 'Remove Watermarks'}
                                        </button>
                                        <button
                                            onClick={clearPreview}
                                            className="btn cancel-btn px-8"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => {
                                                if (processedFile) {
                                                    fetch(processedFile.url)
                                                        .then(response => response.blob())
                                                        .then(blob => {
                                                            saveAs(blob, processedFile.filename);
                                                        })
                                                        .catch(error => {
                                                            console.error('Download failed:', error);
                                                            setProgressMessage('❌ Download failed. Please try again.');
                                                        });
                                                }
                                            }}
                                            className="btn btn-primary"
                                        >
                                            ⬇️ Download PDF
                                        </button>
                                        <button
                                            onClick={clearPreview}
                                            className="btn cancel-btn"
                                        >
                                            Process Another File
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <PdfPagePreview file={file} />
                    </div>

                    <div className='right-content lg:min-w-[350px] bg-white p-6 rounded-xl'>
                        {/* Mode Selector */}
                        <div className="w-full mb-6">
                            <h4 className="text-sm font-semibold mb-4 text-gray-700">Select Processing Mode:</h4>
                            <div className="grid sm:grid-cols-1 gap-4">
                                <button
                                    onClick={() => setMode('fast')}
                                    className={`p-3 rounded-lg text-sm transition-all ${mode === 'fast'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'bg-blue-50 shadow-md text-gray-600 hover:bg-blue-100'
                                        }`}
                                >
                                    <div className="font-medium">Fast</div>
                                    <div className="text-xs mt-1 opacity-80 leading-5">Quick processing, good for simple watermarks</div>
                                </button>
                                <button
                                    onClick={() => setMode('deep')}
                                    className={`p-3 rounded-lg text-sm transition-all ${mode === 'deep'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'bg-blue-50 shadow-md text-gray-600 hover:bg-blue-100'
                                        }`}
                                >
                                    <div className="font-medium">Deep</div>
                                    <div className="text-xs mt-1 opacity-80 leading-5">Thorough removal, best for complex watermarks</div>
                                </button>
                                <button
                                    onClick={() => setMode('auto')}
                                    className={`p-3 rounded-lg text-sm transition-all ${mode === 'auto'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'bg-blue-50 shadow-md text-gray-600 hover:bg-blue-100'
                                        }`}
                                >
                                    <div className="font-medium">Auto</div>
                                    <div className="text-xs mt-1 opacity-80 leading-5">Automatically choose best method</div>
                                </button>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        {isProcessing && (
                            <div className="w-full mb-6">
                                <ProgressBar progress={progress} label={progressMessage} />
                            </div>
                        )}

                        {/* Processing Tips */}
                        <div className="w-full mt-8 text-sm text-left text-gray-600">
                            <h5 className="font-medium text-lg text-[var(--primary)] mb-4">Tips:</h5>
                            <ul className="space-y-3">
                                <li>• Fast mode: Quick processing, best for simple watermarks (5-10 seconds)</li>
                                <li>• Deep mode: Thorough removal, handles complex watermarks (15-30 seconds)</li>
                                <li>• Auto mode: Analyzes and chooses the best method</li>
                                <li>• Your original file is always preserved</li>
                                <li>• Click the download button to save your processed file</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}