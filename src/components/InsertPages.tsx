'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { saveAs } from 'file-saver';
// import 'pdfjs-dist/legacy/build/pdf.worker.entry';
import ChoooseFile from './ChoooseFile';
import { IoAdd } from 'react-icons/io5';
import Image from "next/image";
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import { useSideChatContext } from '@/context/SideChatContext';
import { uploadAndOpenChat } from '@/services/chatUploadHelper';
import Loader from "./common/pageLoader";

GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export default function InsertPages() {
    const { openChatWithDocument } = useSideChatContext();
    const [mainDoc, setMainDoc] = useState<PDFDocument | null>(null);
    const [previews, setPreviews] = useState<string[]>([]);
    const [insertingAt, setInsertingAt] = useState<number | null>(null);
    const [showInsertModal, setShowInsertModal] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [fileName, setFileName] = useState('');

    const handleMainUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name.replace(/\.pdf$/i, ''));

        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pdfjsDoc = await getDocument({ data: arrayBuffer }).promise;

        const newPreviews: string[] = [];
        for (let i = 0; i < pdfjsDoc.numPages; i++) {
            const page = await pdfjsDoc.getPage(i + 1);
            const viewport = page.getViewport({ scale: 0.4 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const context = canvas.getContext('2d')!;
            await page.render({ canvasContext: context, viewport }).promise;
            newPreviews.push(canvas.toDataURL());
        }

        setMainDoc(pdfDoc);
        setPreviews(newPreviews);
    };

    const openInsertModal = (index: number) => {
        setInsertingAt(index);
        setShowInsertModal(true);
    };

    const handleInsertPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !mainDoc || insertingAt === null) return;

        const insertBytes = await file.arrayBuffer();
        const insertDoc = await PDFDocument.load(insertBytes);

        const newPdf = await PDFDocument.create();
        const mainPages = await newPdf.copyPages(mainDoc, mainDoc.getPageIndices());
        const insertPages = await newPdf.copyPages(insertDoc, insertDoc.getPageIndices());

        for (let i = 0; i < insertingAt; i++) newPdf.addPage(mainPages[i]);
        insertPages.forEach((p) => newPdf.addPage(p));
        for (let i = insertingAt; i < mainPages.length; i++) newPdf.addPage(mainPages[i]);

        const newPdfBytes = await newPdf.save();
        const updatedMainDoc = await PDFDocument.load(newPdfBytes);
        const updatedPdfjsDoc = await getDocument({ data: newPdfBytes }).promise;

        const updatedPreviews: string[] = [];
        for (let i = 0; i < updatedPdfjsDoc.numPages; i++) {
            const page = await updatedPdfjsDoc.getPage(i + 1);
            const viewport = page.getViewport({ scale: 0.4 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const context = canvas.getContext('2d')!;
            await page.render({ canvasContext: context, viewport }).promise;
            updatedPreviews.push(canvas.toDataURL());
        }

        setMainDoc(updatedMainDoc);
        setPreviews(updatedPreviews);
        setShowInsertModal(false);
        setInsertingAt(null);
    };

    const handleDownload = async () => {
        if (!mainDoc) return;
        setIsDownloading(true);
        const bytes = await mainDoc.save();
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
        const filename = `${fileName || 'output'}-inserted.pdf`;
        saveAs(blob, filename);

        // Upload to chat after successful download
        try {
            const insertFile = new File([blob], filename, { type: "application/pdf" });
            setIsDownloading(false);
            await uploadAndOpenChat(insertFile, "PDF with inserted pages for analysis", openChatWithDocument);
        } catch (chatError) {
            console.warn("Failed to upload to chat:", chatError);
            // Don't show error to user as download was successful
        } finally {
            setIsDownloading(false);
        }
    };

    if (previews.length === 0) {
        return (
            <section className='common-bg'>
                <div className="upload-pdf-container">
                    <div className="upload-pdf">
                        <div className="flex flex-col items-center">
                            <ChoooseFile type='add-pages' title='Add Page Numbers' desc='Page numbers that keep your documents in sequence' />
                            <input
                                placeholder="Choose PDF"
                                id="pdf-upload"
                                type="file"
                                multiple
                                accept="application/pdf"
                                onChange={handleMainUpload}
                            />
                        </div>
                    </div>
                </div>
            </section>
        )
    }

    return (
        <>
            <Loader
                isVisible={isDownloading}
                comment={isDownloading ? "Downloading PDF..." : ""}
            />
            <div className="px-4 sm:px-6 py-8 space-y-6 bg-[var(--primaryCard)]">
                <h1 className="text-2xl font-semibold mb-4 text-center">Insert Pages Into PDF</h1>

                {previews.length > 0 && (
                    <div className="flex overflow-auto mt-6 px-6 items-center space-x-4">

                        {previews.map((preview, index) => (
                            <div key={index} className="flex items-center space-x-4">
                                {
                                    index === 0 && (
                                        <InsertButton onClick={() => openInsertModal(0)} />
                                    )
                                }

                                <div className="flex flex-col pb-4">
                                    <div className="bg-white p-2 rounded-lg border border-[var(--border-color)] shadow-md">
                                        <Image
                                            src={preview}
                                            alt={`Page ${index + 1}`}
                                            width={200}
                                            height={200}
                                            className="w-[200px] min-w-[200px] rounded-lg object-contain"
                                        />
                                    </div>
                                    <div className="text-sm text-[var(--secondary)] mt-3 font-medium text-center">Page {index + 1}</div>
                                </div>

                                <InsertButton onClick={() => openInsertModal(index + 1)} />
                            </div>
                        ))}
                    </div>
                )}

                {showInsertModal && (
                    <div className="common-modal">
                        <div className="common-modal-body">
                            <h2 className="text-xl font-semibold mb-3">Insert PDF Pages</h2>
                            <p className="mb-4">Choose a PDF to insert at page {insertingAt! + 1}.</p>
                            <input title="Choose file" type="file" accept="application/pdf" className='border border-[var(--border-dark)] p-2 rounded-md w-full px-3 cursor-pointer' onChange={handleInsertPdfUpload} />
                            <div className="mt-4 text-right">
                                <button
                                    className="cancel-btn"
                                    onClick={() => {
                                        setShowInsertModal(false);
                                        setInsertingAt(null);
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {mainDoc && (
                    <div className="flex justify-center mt-6">
                        <button
                            onClick={handleDownload}
                            className="btn-sm"
                        >
                            Download PDF
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

function InsertButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="!w-8 !h-8 min-w-8 p-2 btn btn-primary rounded-full"
            title="Insert PDF Here"
        >
            <IoAdd className='' />
        </button>
    );
}
