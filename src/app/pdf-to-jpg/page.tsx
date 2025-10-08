'use client';
import PdfToJpg from '@/components/PdfToJpg';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

export default function PdfToJpgPage() {


    return (
        <>
            <PdfToJpg />
        </>
    );
}
