'use client';
import { useState } from 'react';
import { saveAs } from 'file-saver';
import ChoooseFile from './ChoooseFile';
import ProgressBar from './common/ProgressBar';
import PdfPagePreview from './PdfPagePreview';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf';
import { useSideChatContext } from '../context/SideChatContext';
import { uploadAndOpenChat } from '../services/chatUploadHelper';
import Loader from "./common/pageLoader";
import { useAuth } from '@/hooks/useAuth';
import { useMessage } from '@/hooks/useUtilities';
import { checkPlanRestriction } from '@/utils/planRestriction';
import Message from './Message';


export default function PdfToTxt() {
    const [file, setFile] = useState<File | null>(null);
    const [textContent, setTextContent] = useState<string>('');
    const [progress, setProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const { data: auth } = useAuth();
    const { message, showMessage } = useMessage(false);
    // Side chat integration
    const { openChatWithDocument } = useSideChatContext();

    // Create a function to handle file selection (show preview)
    const handleChoooseFileSelect = (selectedFile: File) => {
        
        const plan = auth?.user?.subscription?.planId || { planType: "FREE" };
            // Check each file against the plan restrictions
            const restriction = checkPlanRestriction({
              file: selectedFile,
              featureType: "edit", // Using 'edit' since reordering is an edit feature
              plan,
            });
        
            if (!restriction.allowed) {
              console.log("Plan restriction reason:", restriction.reason);
              const message =
                restriction.reason ||
                `Your plan does not allow editing files like "${selectedFile.name}"`;
        
              showMessage(message, "error");
              return;
            }
            setFile(selectedFile);
        // Don't process immediately, wait for user to click process button
    };

    const handleFileProcessing = async (fileToProcess: File) => {

        setTextContent('');
        setProgress(0);
        setIsProcessing(true);

        // Upload to chat backend for analysis
        await uploadAndOpenChat(fileToProcess, 'PDF to text conversion', openChatWithDocument);

        const fileReader = new FileReader();

        fileReader.onprogress = function (event) {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 30); // 30% for file reading
                setProgress(percent);
            }
        };

        fileReader.onload = async function () {
            setProgress(35);
            if (this.result && typeof this.result !== 'string') {
                const typedarray = new Uint8Array(this.result);
                const pdf = await getDocument({ data: typedarray }).promise;

                setProgress(40);
                let fullText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    const strings = content.items.map(item => (item as any).str);
                    fullText += `${strings.join(' ')}\n`;

                    // Update progress for each page processed (40% to 95%)
                    const pageProgress = 40 + Math.round((i / pdf.numPages) * 55);
                    setProgress(pageProgress);
                }

                setTextContent(fullText);
                setProgress(100);
            }
            setIsProcessing(false);
        };

        fileReader.onerror = function () {
            setIsProcessing(false);
            setProgress(0);
        };

        fileReader.readAsArrayBuffer(fileToProcess);
    };



    const handleDownloadTxt = () => {
        if (!textContent) return;
        setIsDownloading(true);
        try {
            const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
            saveAs(blob, `${file?.name?.replace(/\.pdf$/i, '') || 'document'}.txt`);
            setIsDownloading(false);
        } catch (error) {
            console.error("Error downloading TXT:", error);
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
            <section className="upload-field common-bg h-full relative" data-aos="zoom-in">
                <Message message={message} />
                <div className="container">
                    <div className="upload-pdf-container">
                        <div className="upload-pdf">
                            <ChoooseFile
                                title='PDF to TEXT'
                                desc='Easy, Pleasant and Productive PDF Edit'
                                type='pdf-txt'
                                onFileSelect={handleChoooseFileSelect}
                            />
                        </div>
                        {isProcessing && (
                            <ProgressBar progress={progress} />
                        )}

                        {/* PDF Preview */}
                        {file && !isProcessing && (
                            <div className="mt-6">
                                <PdfPagePreview
                                    file={file}
                                    onProcessFile={handleFileProcessing}
                                    processButtonText="Convert to Text"
                                    className="max-w-4xl mx-auto"
                                />
                            </div>
                        )}

                        {file && textContent && (
                            <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
                                <span className="inline-block text-sm sm:text-xs font-medium text-[var(--primary)]">
                                    {file.name}
                                </span>
                                <p className="text-xs sm:text-sm font-medium text-gray-600">Text extraction completed!</p>

                                <button
                                    onClick={handleDownloadTxt}
                                    className="btn w-full btn-primary"
                                >
                                    Download as TXT
                                </button>
                            </div>
                        )}

                        {textContent && (
                            <div className="mt-6 p-4 border rounded bg-gray-50">
                                <pre className="whitespace-pre-wrap">{textContent}</pre>
                            </div>
                        )}
                    </div>

                    <p className="lg:max-w-[60%] text-sm text-center leading-6 mx-auto sm:leading-7 mt-6 text-[var(--text-light)]">
                        Turn PDFs into pure text instantly.
                    </p>
                </div>
            </section>
        </>
    );
}
