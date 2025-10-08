'use client';
import PdfToTxt from '@/components/PdfToTxt';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
export default function PdfToTxtPage() {

    return (
        <>
          <PdfToTxt />
        </>
    );
}
