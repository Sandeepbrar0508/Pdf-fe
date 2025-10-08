import React, { useState, useEffect, useRef, useCallback } from 'react';
// Simple magnifier SVG icon
import { Trash2, ZoomIn } from 'lucide-react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

// Set the workerSrc to the local file we downloaded
GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

interface PdfViewerProps {
  fileUrl: string;
  visiblePages?: number[];
  onDeletePage?: (pageNum: number) => void;
  onPagesLoaded?: (pages: number[]) => void;
}

// Scrollable, lazy-loading PDF preview with per-page selection
const PdfScrollPreview: React.FC<PdfViewerProps> = ({ fileUrl, visiblePages, onDeletePage, onPagesLoaded }) => {
  // Zoom scale state for zoom modal
  const [zoomScale, setZoomScale] = useState(1);
  const [pdf, setPdf] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageThumbs, setPageThumbs] = useState<(string | null)[]>([]);

  // Modal state for zoomed page
  const [zoomModal, setZoomModal] = useState<{ pageNum: number, loading: boolean, dataUrl: string | null } | null>(null);

  // Render a zoomed-in page for modal
  const renderZoomedPage = useCallback(async (pageNum: number) => {
    if (!pdf) return null;
    try {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return null;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: context, viewport }).promise;
      return canvas.toDataURL();
    } catch {
      return null;
    }
  }, [pdf]);

  // When zoomModal is opened, render the zoomed page
  useEffect(() => {
    if (zoomModal && zoomModal.loading) {
      renderZoomedPage(zoomModal.pageNum).then(dataUrl => {
        setZoomModal(z => z ? { ...z, loading: false, dataUrl } : null);
      });
    }
    // Reset zoom scale when opening a new modal
    if (zoomModal && !zoomModal.loading) {
      setZoomScale(1);
    }
  }, [zoomModal, renderZoomedPage]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setPageThumbs([]);
    getDocument({
      url: fileUrl,
      disableAutoFetch: true,
      disableStream: false,
      disableRange: false,
      isEvalSupported: false,
      disableFontFace: true,
      useSystemFonts: true,
      httpHeaders: {
        'Accept': 'application/pdf',
        'Cache-Control': 'no-cache',
      },
    }).promise.then(pdfDoc => {
      if (!isMounted) return;
      setPdf(pdfDoc);
      setNumPages(pdfDoc.numPages);
      setPageThumbs(Array(pdfDoc.numPages).fill(null));
      setLoading(false);
      if (onPagesLoaded) {
        onPagesLoaded(Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1));
      }
    }).catch(e => {
      console.error('Error loading PDF:', e);
      if (!isMounted) return;
      setLoading(false);
      setPdf(null);
      setNumPages(0);
      setPageThumbs([]);
      setError(e.message || 'Failed to load PDF');
    });
    return () => { isMounted = false; };
  }, [fileUrl, onPagesLoaded]);

  // Lazy render page thumbnail
  const renderPageThumb = useCallback(async (pageNum: number) => {
    if (!pdf) {
      console.warn(`Cannot render page ${pageNum}: PDF not loaded`);
      return null;
    }

    try {
      console.log(`Starting to render page ${pageNum}`);
      const page = await pdf.getPage(pageNum);
      console.log(`Got page ${pageNum}, creating viewport`);

      const viewport = page.getViewport({ scale: 0.3 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        console.error(`Could not get canvas context for page ${pageNum}`);
        return null;
      }

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      console.log(`Rendering page ${pageNum} with dimensions ${canvas.width}x${canvas.height}`);
      await page.render({ canvasContext: context, viewport }).promise;

      const dataUrl = canvas.toDataURL();
      console.log(`Successfully rendered page ${pageNum}`);
      return dataUrl;
    } catch (error) {
      console.error(`Error rendering page ${pageNum} thumbnail:`, error);
      return null;
    }
  }, [pdf]);

  // Render all thumbnails when PDF loads
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pdf || numPages === 0) return;

    const renderAllThumbs = async () => {
      console.log(`Starting to render ${numPages} thumbnails`);

      // Render thumbnails sequentially to avoid overwhelming the browser
      for (let i = 0; i < numPages; i++) {
        if (!pageThumbs[i]) {
          try {
            const dataUrl = await renderPageThumb(i + 1);
            if (dataUrl) {
              setPageThumbs(prev => {
                const next = [...prev];
                next[i] = dataUrl;
                return next;
              });
              console.log(`Rendered thumbnail for page ${i + 1}`);
            } else {
              console.warn(`Failed to render thumbnail for page ${i + 1}`);
              // Set a placeholder for failed renders
              setPageThumbs(prev => {
                const next = [...prev];
                next[i] = 'error';
                return next;
              });
            }
          } catch (err) {
            console.error(`Error rendering page ${i + 1}:`, err);
            setPageThumbs(prev => {
              const next = [...prev];
              next[i] = 'error';
              return next;
            });
          }

          // Small delay to prevent browser freeze
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
    };

    renderAllThumbs();
  }, [pdf, numPages, renderPageThumb]);

  if (loading) return <div className="text-center p-8 text-gray-500">Loading PDF...</div>;
  if (error) return <div className="text-center p-8 text-red-500">Error: {error}</div>;
  if (!pdf) return <div className="text-center p-8 text-red-500">Failed to load PDF.</div>;

  return (
    <div className='bg-white p-4 sm:p-6 rounded-xl shadow-md w-full'>
      <div ref={containerRef} style={{ maxHeight: 600, overflowY: 'auto' }} className="pdf-scroll-preview grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-6 w-full">
        {(visiblePages || Array.from({ length: numPages }, (_, i) => i + 1)).map((pageNum) => (
          <div
            key={pageNum}
            className="bg-white border-2 w-full rounded-lg overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer relative border-gray-200 hover:border-blue-300"
            style={{ minHeight: 180 }}
          >
            {/* Delete icon overlay (top left) */}
            <button
              type="button"
              className="absolute top-2 left-2 bg-[var(--danger)] bg-opacity-80 rounded-full p-1.5 shadow z-10"
              title="Delete page"
              style={{ width: 28, height: 28, minWidth: 28, minHeight: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={e => {
                e.stopPropagation();
                if (onDeletePage) onDeletePage(pageNum);
              }}
            >
              <Trash2 className='text-white' />
            </button>
            {/* Magnifier icon overlay (top right) */}
            <button
              type="button"
              className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-1.5 shadow hover:bg-blue-100 z-10"
              title="Zoom page"
              style={{ width: 28, height: 28, minWidth: 28, minHeight: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={e => {
                e.stopPropagation();
                setZoomModal({ pageNum, loading: true, dataUrl: null });
              }}
            >
              <ZoomIn className='text-[#71889A]' />
            </button>
            {pageThumbs[pageNum - 1] ? (
              pageThumbs[pageNum - 1] === 'error' ? (
                <div className="flex items-center justify-center h-44 text-red-400">
                  <div className="text-center">
                    <p className="text-sm">Error loading page</p>
                    <p className="text-xs mt-1">Page {pageNum}</p>
                  </div>
                </div>
              ) : (
                <img src={pageThumbs[pageNum - 1]!} alt={`Page ${pageNum}`} className="w-full h-auto object-contain" />
              )
            ) : (
              <div className="flex items-center justify-center h-44 text-gray-400">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400 mx-auto mb-2"></div>
                  <p className="text-sm">Loading...</p>
                </div>
              </div>
            )}
            <div className="p-3 text-center">
              <p className="text-sm font-medium text-gray-700">Page {pageNum}</p>
            </div>
          </div>
        ))}
        {/* Zoom Modal */}
        {zoomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.1)' }} onClick={() => setZoomModal(null)}>
            <div className="relative max-w-[94%] mx-auto" style={{ background: 'transparent', boxShadow: 'none', padding: 0, borderRadius: 0, maxHeight: 'unset' }} onClick={e => e.stopPropagation()}>
              <button
                className="absolute top-1 right-1 text-gray-600 hover:text-gray-900 text-lg"
                style={{ background: 'rgba(255,255,255,0.7)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
                onClick={() => setZoomModal(null)}
                aria-label="Close zoom modal"
              >
                &times;
              </button>
              {/* Zoom controls */}
              {/* <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 20, display: 'flex', gap: 8 }}>
              <button
                aria-label="Zoom in"
                style={{ background: 'rgba(255,255,255,0.8)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', fontSize: 20, marginRight: 4, cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); setZoomScale(z => Math.min(z + 0.2, 3)); }}
              >
                <span style={{ fontWeight: 700, fontSize: 22, lineHeight: 1 }}>+</span>
              </button>
              <button
                aria-label="Zoom out"
                style={{ background: 'rgba(255,255,255,0.8)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', fontSize: 20, cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); setZoomScale(z => Math.max(z - 0.2, 0.4)); }}
              >
                <span style={{ fontWeight: 700, fontSize: 22, lineHeight: 1 }}>-</span>
              </button>
            </div> */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {zoomModal.loading ? (
                  <div className="flex flex-col items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
                    <p className="text-blue-600">Loading high-res page...</p>
                  </div>
                ) : zoomModal.dataUrl ? (
                  <img src={zoomModal.dataUrl} alt={`Zoomed page ${zoomModal.pageNum}`} style={{ maxHeight: '80vh', width: 'auto', borderRadius: 8, boxShadow: '0 2px 12px rgba(0,0,0,0.12)', transform: `scale(${zoomScale})`, transition: 'transform 0.2s' }} />
                ) : (
                  <div className="text-red-500">Failed to load page.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfScrollPreview;
