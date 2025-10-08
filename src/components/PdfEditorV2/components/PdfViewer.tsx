import React, { useRef, useEffect, useCallback, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEditor } from '../EditorContext';
import { InlineTextEditor } from './InlineTextEditor';
import { TextItem } from '../types';

// Set up PDF.js worker
GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

interface PdfViewerProps {
  base64Pdf: string;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({ base64Pdf }) => {
  const { state, setLoading, setError, dispatch } = useEditor();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [extractedTextItems, setExtractedTextItems] = useState<TextItem[]>([]);
  const [lastRenderedPage, setLastRenderedPage] = useState<{ page: number; scale: number } | null>(null);

  // Load PDF
  const loadPdf = useCallback(async () => {
    if (!base64Pdf) return;

    try {
      setLoading(true);
      
      // Convert base64 to Uint8Array
      let pdfData;
      if (base64Pdf.startsWith('data:application/pdf;base64,')) {
        const base64String = base64Pdf.split(',')[1];
        pdfData = Uint8Array.from(atob(base64String), c => c.charCodeAt(0));
      } else if (typeof base64Pdf === 'string' && base64Pdf.length > 100) {
        try {
          pdfData = Uint8Array.from(atob(base64Pdf), c => c.charCodeAt(0));
        } catch {
          pdfData = base64Pdf;
        }
      } else {
        pdfData = base64Pdf;
      }

      const pdf = await getDocument({ data: pdfData }).promise;
      setPdfDoc(pdf);
      
      // Set total pages in the editor state
      dispatch({
        type: 'SET_PDF',
        payload: { pdf, totalPages: pdf.numPages },
        timestamp: Date.now(),
        description: 'Load PDF document',
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Failed to load PDF:', error);
      setError(`Failed to load PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setLoading(false);
    }
  }, [base64Pdf, setLoading, setError, dispatch]);

  // Extract text from current page
  const extractTextFromPage = useCallback(async () => {
    if (!pdfDoc) return [];

    try {
      const page = await pdfDoc.getPage(state.currentPage);
      const textContent = await page.getTextContent();
      const viewport = page.getViewport({ scale: state.scale });

      const textItems: TextItem[] = [];

      textContent.items.forEach((item: any, index: number) => {
        if ('str' in item && 'transform' in item && item.str.trim()) {
          const [a, b, c, d, x, y] = item.transform;
          console.log(c,d);
          
          const fontSize = Math.sqrt(a * a + b * b);
          
          // Convert PDF coordinates to HTML coordinates
          const htmlX = x * state.scale;
          const htmlY = (viewport.height / state.scale - y - fontSize) * state.scale;

          const textItem: TextItem = {
            id: `extracted_${state.currentPage}_${index}`,
            str: item.str,
            x: htmlX,
            y: htmlY,
            width: item.width * state.scale,
            height: fontSize * state.scale,
            fontSize: fontSize * state.scale,
            fontName: item.fontName || 'Arial',
            fontWeight: 'normal',
            fontStyle: 'normal',
            color: '#000000',
            pageIndex: state.currentPage - 1,
            isEditable: true,
            isNew: false,
          };

          textItems.push(textItem);
        }
      });

      return textItems;
    } catch (error) {
      console.error('Failed to extract text:', error);
      return [];
    }
  }, [pdfDoc, state.currentPage, state.scale]);

  // Render current page
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    // Check if we need to re-render
    const currentPageState = { page: state.currentPage, scale: state.scale };
    if (lastRenderedPage && 
        lastRenderedPage.page === currentPageState.page && 
        lastRenderedPage.scale === currentPageState.scale) {
      return; // Already rendered
    }

    try {
      const page = await pdfDoc.getPage(state.currentPage);
      const viewport = page.getViewport({ scale: state.scale });
      
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (!context) return;

      // Set canvas size
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Clear canvas
      context.clearRect(0, 0, canvas.width, canvas.height);

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      // Render the page
      await page.render(renderContext).promise;
      
      // Extract text items
      const textItems = await extractTextFromPage();
      setExtractedTextItems(textItems);
      
      // Only clear text areas for items that are editable/new to avoid interfering with original content
      textItems.forEach((textItem) => {
        if (textItem.isNew || textItem.isEditable) {
          context.fillStyle = 'white';
          context.fillRect(
            textItem.x - 1,
            textItem.y - 1,
            textItem.width + 2,
            textItem.height + 2
          );
        }
      });
      
      // Update last rendered state
      setLastRenderedPage(currentPageState);
      
    } catch (error) {
      console.error('Failed to render page:', error);
      setError(`Failed to render page: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [pdfDoc, state.currentPage, state.scale, lastRenderedPage, setError, extractTextFromPage]);

  // Load PDF when base64 changes
  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // Render page when PDF or page changes, but with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      renderPage();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [renderPage]);


  if (state.error) {
    return (
      <div className="pdf-viewer-container">
        <div
          className="relative flex items-center justify-center"
          style={{ display: 'inline-block', minHeight: '400px', minWidth: '300px' }}
        >
          <div className="text-red-500">{state.error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pdf-viewer-container">
      <div 
        ref={containerRef}
        className="relative"
        style={{ display: 'inline-block' }}
      >
        <canvas
          ref={canvasRef}
          className="border border-gray-300 shadow-lg max-w-full h-auto"
          style={{ display: 'block' }}
        />
        
        {/* Text Overlay for Inline Editing */}
        <div className="text-overlay absolute inset-0 pointer-events-none">
          {/* Show extracted text items (original) */}
          {extractedTextItems
            .filter(textItem => textItem.pageIndex === state.currentPage - 1)
            .map((textItem) => (
              <div
                key={textItem.id}
                className="pointer-events-auto absolute"
                style={{
                  left: textItem.x,
                  top: textItem.y,
                }}
              >
                <InlineTextEditor
                  textItem={textItem}
                  isSelected={false}
                />
              </div>
            ))}
          
          {/* Show new/edited text items */}
          {state.textItems
            .filter(textItem => textItem.pageIndex === state.currentPage - 1)
            .map((textItem) => (
              <div
                key={textItem.id}
                className="pointer-events-auto absolute"
                style={{
                  left: textItem.x,
                  top: textItem.y,
                }}
              >
                <InlineTextEditor
                  textItem={textItem}
                  isSelected={false}
                />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
