'use client';
import PdfToPng from '@/components/PdfToPng';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

export default function PdfToPngPage() {

    return (
        <>
            <PdfToPng />
        </>
    );
}
