'use client';
import CommonBanner from '@/components/CommonBanner';
import PdfToPng from '@/components/PdfToPng';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

// This is your ORIGINAL page - no changes needed!
// The enhanced version is in the other example file
GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

export default function PdfToPngPage() {
    return (
        <div>
            <CommonBanner 
                heading="PDF To PNG" 
                subHeading="Effortlessly convert PDF to PNG format online for free" 
            />
            <PdfToPng />
        </div>
    );
}

// This page will work with or without the chat system!
// If you wrap your app with SideChatProvider in layout.tsx, 
// the ChoooseFile component will automatically get chat functionality.
// If not, it will work exactly as before.
