'use client';
import React, { useEffect, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import { Download } from 'lucide-react';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

interface PdfPagePreviewProps {
  file: File | null;
  onProcessFile?: (file: File) => void;
  showProcessButton?: boolean;
  processButtonText?: string;
  className?: string;
}

const PdfPagePreview: React.FC<PdfPagePreviewProps> = ({
  file,
  onProcessFile,
  showProcessButton = true,
  // processButtonText = "Process PDF",
  className = ""
}) => {
  const [pages, setPages] = useState<number>(0);
  const [scale] = useState(1.2); // Higher scale for better visibility
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setPages(0);
      setPageImages([]);
      return;
    }

    const renderPdf = async () => {
      try {
        setIsLoading(true);
        const fileReader = new FileReader();

        fileReader.onload = async function () {
          if (this.result && typeof this.result !== 'string') {
            const typedarray = new Uint8Array(this.result);
            const pdf = await getDocument({ data: typedarray }).promise;
            setPages(pdf.numPages);

            const images: string[] = [];

            // Render each page to canvas and convert to image
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale });

              // Create a temporary canvas for this page
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');

              if (context) {
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                await page.render({ canvasContext: context, viewport }).promise;

                // Convert canvas to image data URL
                const imageDataUrl = canvas.toDataURL('image/png');
                images.push(imageDataUrl);
              }
            }

            setPageImages(images);
            setIsLoading(false);
          }
        };

        fileReader.readAsArrayBuffer(file);
      } catch (error) {
        console.error('PDF preview error:', error);
        setIsLoading(false);
      }
    };

    renderPdf();
  }, [file, scale]);

  if (!file) return null;

  return (
    <div className={`pdf-preview bg-white rounded-xl shadow-lg ${className}`}>
      <div className="p-4 border-b border-gray-200 flex text-center sm:text-start justify-center sm:justify-between flex-wrap sm:flex-nowrap gap-2">
        <div className="flex items-center justify-center sm:justify-between w-full gap-2 flex-wrap">
          <div>
            <h3 className='title text-lg'>Convet PDF to Text</h3>
            <div className='flex items-center gap-2 flex-wrap'>
              <p className="text-xs truncate w-[calc(100%-80px)] sm:text-sm text-[var(--text-light)]">
                PDF Preview - {file.name}
              </p>
              <span className="text-xs text-gray-600 bg-blue-100 px-2 py-1 rounded">
                {pages} {pages === 1 ? 'page' : 'pages'}
              </span>
            </div>
          </div>
        </div>

        {showProcessButton && onProcessFile && (
          <div className='text-center flex items-center gap-2 flex-wrap sm:flex-nowrap justify-center'>
            <button
              onClick={() => onProcessFile(file)}
              className="btn btn-danger"
              disabled={isLoading}
            >
              {isLoading ? 'Loading Preview...' : <><Download className='w-4 md:w-6'/> Download PDF</>}
            </button>
            <button className="btn cancel-btn px-8">Cancel</button>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-8">
          <div className="text-gray-600">Loading PDF preview...</div>
        </div>
      )}

      {pageImages.length > 0 && !isLoading && (
        <div className="max-h-[600px] overflow-y-auto p-4 mt-4">
          <div className="flex flex-col items-center space-y-4">
            {pageImages.map((imageUrl, i) => (
              <div key={i} className="flex flex-col items-center w-full max-w-lg">
                <div className="border border-gray-100 rounded-lg overflow-hidden shadow-lg bg-white hover:shadow-xl transition-shadow w-full">
                  <img
                    src={imageUrl}
                    alt={`Page ${i + 1}`}
                    className="w-full h-auto object-contain"
                  />
                </div>
                <span className="text-sm text-[var(--secondary)] mt-2 font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-[var(--border-color)]">
                  Page {i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfPagePreview;