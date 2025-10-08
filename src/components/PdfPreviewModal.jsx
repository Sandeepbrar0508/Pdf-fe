import React, { memo, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { pdfjs } from 'react-pdf';
import styles from '@/styles/Modal.module.css';
import { useRouter } from 'next/navigation';
import Image from "next/image";
import { getDocument } from 'pdfjs-dist/legacy/build/pdf';
import { useAuth } from "@/hooks/useAuth";

const PdfPreviewModal = ({
  isOpen,
  previewUrl,
  pageNumber,
  numPages,
  scale,
  pdfError,
  setPageNumber,
  setNumPages,
  setScale,
  onClose,
  onDownload,
  docId,
  onPreviewReady
}) => {
  const router = useRouter();
  const canvasRefs = useRef([]);
  const [numPagesLocal, setNumPagesLocal] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [renderedPages, setRenderedPages] = useState(new Set());
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [loaded,setLoaded] = useState(0);
  const { data: auth } = useAuth();
  const userId = auth?.user?.id;
  const token = auth?.token;
  // In PdfPreviewModal.js
  
  const handleUpload = async () => {
    if (!previewUrl) return;
    router.push(`/editor/${docId}`);
  };

  useEffect(() => {
    if (!isOpen || !previewUrl) return;

    const renderPdfProgressively = async () => {
      try {
        setIsLoadingPdf(true);
        setRenderedPages(new Set());
        console.log("Starting progressive PDF rendering from stream:", previewUrl);
        
        // Configure PDF.js for streaming
        const loadingTask = getDocument({
          url: previewUrl,
          disableStream: false, // Enable streaming
          disableAutoFetch: false, // Allow progressive loading
          disableRange: false // Enable range requests for partial loading
        });

        // Listen for progress events during PDF loading
        loadingTask.onProgress = (progressData) => {
          console.log("PDF stream progress:", progressData);
          setLoaded(progressData.loaded);
        };

        const pdf = await loadingTask.promise;
        console.log("PDF loaded, total pages:", pdf.numPages);
        
        setNumPagesLocal(pdf.numPages);
        setNumPages(pdf.numPages);

        // Create refs for each page
        canvasRefs.current = Array(pdf.numPages)
          .fill()
          .map((_, i) => canvasRefs.current[i] || React.createRef());

        // Render pages progressively as they become available
        const renderPage = async (pageNum) => {
          try {
            console.log(`Rendering page ${pageNum}...`);
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale });
            const canvas = canvasRefs.current[pageNum - 1]?.current;
            
            if (!canvas) {
              console.warn(`Canvas ref not found for page ${pageNum}`);
              return;
            }
            
            const context = canvas.getContext("2d");
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            await page.render({ canvasContext: context, viewport }).promise;
            console.log(`Page ${pageNum} rendered successfully`);
            
            // Mark page as rendered
            setRenderedPages(prev => new Set([...prev, pageNum]));
            
            // Call onPreviewReady after first 10 pages or when all pages are rendered
            if ((pageNum === 10 || pageNum === pdf.numPages) && typeof onPreviewReady === 'function') {
              console.log(`Calling onPreviewReady after page ${pageNum}`);
              onPreviewReady(pdf.numPages);
            }
          } catch (error) {
            console.error(`Error rendering page ${pageNum}:`, error);
          }
        };

        // Render pages in batches for better UX
        const batchSize = 3;
        for (let i = 0; i < pdf.numPages; i += batchSize) {
          const batch = [];
          for (let j = i; j < Math.min(i + batchSize, pdf.numPages); j++) {
            batch.push(renderPage(j + 1));
          }
          
          // Render batch of pages concurrently
          await Promise.all(batch);
          
          // Small delay between batches to allow UI updates
          if (i + batchSize < pdf.numPages) {
            await new Promise(resolve => setTimeout(resolve, 50));
          }
        }

        console.log("All pages rendered successfully");
        setIsLoadingPdf(false);
      } catch (error) {
        console.error("PDF progressive loading error:", error);
        // Fallback to regular loading if streaming fails
        try {
          console.log("Falling back to regular PDF loading...");
          const pdf = await getDocument(previewUrl).promise;
          setNumPagesLocal(pdf.numPages);
          setNumPages(pdf.numPages);
          
          canvasRefs.current = Array(pdf.numPages)
            .fill()
            .map((_, i) => canvasRefs.current[i] || React.createRef());

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale });
            const canvas = canvasRefs.current[i - 1].current;
            const context = canvas.getContext("2d");
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            await page.render({ canvasContext: context, viewport }).promise;
          }
          
          if (typeof onPreviewReady === 'function') {
            onPreviewReady(pdf.numPages);
          }
        } catch (fallbackError) {
          console.error("Fallback PDF loading also failed:", fallbackError);
        } finally {
          setIsLoadingPdf(false);
        }
      }
    };

    renderPdfProgressively();
  }, [isOpen, previewUrl, scale, setNumPages, onPreviewReady]);

  const changePage = (offset) => {
    setPageNumber((prev) => Math.max(1, Math.min(numPages, prev + offset)));
  };

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.25, 2.5));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.5));

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      {isDownloading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-3">
            <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3.5-3.5L12 0v4a8 8 0 100 16v-4l-3.5 3.5L12 24v-4a8 8 0 01-8-8z"></path>
            </svg>
            <p className="text-white text-lg font-medium">Downloading...</p>
          </div>
        </div>
      )}
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className="text-xl font-semibold">PDF Preview</h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.5}
              className="p-1 text-gray-600 hover:text-blue-600 disabled:text-gray-300"
              aria-label="Zoom out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
              </svg>
            </button>
            <span className="text-sm text-gray-600">{Math.round(scale * 100)}%</span>
            <button
              onClick={zoomIn}
              disabled={scale >= 2.5}
              className="p-1 text-gray-600 hover:text-blue-600 disabled:text-gray-300"
              aria-label="Zoom in"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-700"
            aria-label="Close preview"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className={styles.modalBody} style={{ alignItems: 'unset', display: 'block' }}>
          {pdfError ? (
            <div className="text-red-500 p-6 text-center max-w-md">
              <svg className="w-12 h-12 mx-auto mb-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-medium mb-2">Error Loading PDF</h3>
              <p className="text-sm">{pdfError}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {isLoadingPdf && numPagesLocal === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="text-gray-600">Loading PDF {loaded}KB </p>
                </div>
              ) : (
                Array.from({ length: numPagesLocal }).map((_, i) => {
                  const pageNum = i + 1;
                  const isRendered = renderedPages.has(pageNum);
                  
                  return (
                    <div key={i} className="relative mx-auto">
                      {!isRendered && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 border rounded min-h-[400px]">
                          <div className="flex flex-col items-center">
                            <svg className="animate-spin h-6 w-6 text-blue-500 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="text-sm text-gray-500">Loading page {pageNum}...</p>
                          </div>
                        </div>
                      )}
                      <canvas 
                        ref={canvasRefs.current[i]} 
                        className={`mx-auto border ${isRendered ? 'opacity-100' : 'opacity-0'}`}
                        style={{ transition: 'opacity 0.3s ease-in-out' }}
                      />
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          <div className='flex gap-2 ms-auto'>
            {/* <button onClick={() => { handleUpload() }} className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed">Edit</button> */}
            <button
              onClick={async () => {
                setIsDownloading(true);
                try {
                  await onDownload();
                } finally {
                  setIsDownloading(false);
                }
              }}
              disabled={!!pdfError || isDownloading}
              className="btn btn-danger disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(PdfPreviewModal);