'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

interface WatermarkPosition {
  x: number;
  y: number;
}

interface BetterWatermarkPreviewProps {
  file: File | null;
  watermarkText: string;
  watermarkStyle: {
    color: string;
    opacity: number;
    fontSize: number;
    fontFamily: string;
    fontWeight: string;
    fontStyle: string;
    rotation: number;
  };
  pattern: string;
  showPreview: boolean;
  onWatermarkPositionChange?: (position: WatermarkPosition) => void;
}

const BetterWatermarkPreview: React.FC<BetterWatermarkPreviewProps> = ({
  file,
  watermarkText,
  watermarkStyle,
  showPreview = true,
  onWatermarkPositionChange
}) => {
  const [pageImage, setPageImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [watermarkPosition, setWatermarkPosition] = useState<WatermarkPosition>({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);

  // Load and render PDF
  useEffect(() => {
    if (!file) {
      setPageImage(null);
      return;
    }

    const renderPdfPage = async () => {
      try {
        setIsLoading(true);
        const fileReader = new FileReader();

        fileReader.onload = async function () {
          if (this.result && typeof this.result !== 'string') {
            const typedarray = new Uint8Array(this.result);
            const pdf = await getDocument({ data: typedarray }).promise;
            
            // Render first page
            const page = await pdf.getPage(1);
            const viewport = page.getViewport({ scale: 1.5 });

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (context) {
              canvas.height = viewport.height;
              canvas.width = viewport.width;

              await page.render({ canvasContext: context, viewport }).promise;
              const imageDataUrl = canvas.toDataURL('image/png');
              setPageImage(imageDataUrl);
              setIsLoading(false);
            }
          }
        };

        fileReader.readAsArrayBuffer(file);
      } catch (error) {
        console.error('PDF preview error:', error);
        setIsLoading(false);
      }
    };

    renderPdfPage();
  }, [file]);

  // Handle watermark dragging
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    
    if (containerRef.current && watermarkRef.current) {
      const watermarkRect = watermarkRef.current.getBoundingClientRect();
      
      const offsetX = e.clientX - (watermarkRect.left + watermarkRect.width / 2);
      const offsetY = e.clientY - (watermarkRect.top + watermarkRect.height / 2);
      
      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (containerRef.current) {
          // Find the PDF image element to calculate relative coordinates
          const pdfImage = containerRef.current.querySelector('img');
          if (pdfImage) {
            const pdfImageRect = pdfImage.getBoundingClientRect();
            
            // Calculate position relative to the PDF image, not the container
            const newX = ((moveEvent.clientX - offsetX - pdfImageRect.left) / pdfImageRect.width) * 100;
            const newY = ((moveEvent.clientY - offsetY - pdfImageRect.top) / pdfImageRect.height) * 100;
            
            const clampedX = Math.max(0, Math.min(100, newX));
            const clampedY = Math.max(0, Math.min(100, newY));
            
            const newPosition = { x: clampedX, y: clampedY };
            setWatermarkPosition(newPosition);
            
            if (onWatermarkPositionChange) {
              onWatermarkPositionChange(newPosition);
            }
          }
        }
      };
      
      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
      
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
  }, [onWatermarkPositionChange]);

  if (!file) {
    return (
      <div className="w-full h-96 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">📄</div>
          <div>Upload a PDF to see preview</div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-2"></div>
          <div className="text-gray-600">Loading PDF preview...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      {/* Preview Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="text-lg font-semibold text-gray-800">PDF Preview</div>
        <div className="text-sm text-gray-600">Page 1 of 1</div>
      </div>

      {/* PDF Preview Container */}
      <div 
        ref={containerRef}
        className="relative w-full bg-gray-50 flex items-center justify-center p-4 sm:p-8 min-h-[600px]"
        style={{ 
          background: 'linear-gradient(45deg, #f8f9fa 25%, transparent 25%), linear-gradient(-45deg, #f8f9fa 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f8f9fa 75%), linear-gradient(-45deg, transparent 75%, #f8f9fa 75%)',
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
        }}
      >
        {/* PDF Page Image */}
        {pageImage && (
          <div className="relative bg-white shadow-2xl rounded-lg overflow-hidden max-w-full max-h-full">
            <img
              src={pageImage}
              alt="PDF Preview"
              className="block max-w-full max-h-full"
              style={{ 
                width: 'auto', 
                height: 'auto',
                maxWidth: '100%',
                maxHeight: '500px'
              }}
              draggable={false}
            />
            
            {/* Watermark Overlay */}
            {showPreview && watermarkText && (
              <div
                ref={watermarkRef}
                className={`absolute cursor-move select-none ${
                  isDragging ? 'z-50' : 'z-40'
                }`}
                style={{
                  left: `${watermarkPosition.x}%`,
                  top: `${watermarkPosition.y}%`,
                  color: watermarkStyle.color,
                  opacity: watermarkStyle.opacity / 100,
                  fontSize: `${Math.max(12, watermarkStyle.fontSize / 2)}px`,
                  fontFamily: watermarkStyle.fontFamily,
                  fontWeight: watermarkStyle.fontWeight,
                  fontStyle: watermarkStyle.fontStyle,
                  transform: `translate(-50%, -50%) rotate(${watermarkStyle.rotation}deg)`,
                  transformOrigin: 'center',
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                  pointerEvents: 'auto',
                  padding: '4px 8px',
                  border: isDragging ? '2px dashed #3b82f6' : '2px dashed transparent',
                  borderRadius: '4px',
                  background: isDragging ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
                }}
                onMouseDown={handleMouseDown}
              >
                {watermarkText}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="p-4 bg-blue-50 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-blue-700">
          <span>💡</span>
          <span>
            {showPreview && watermarkText 
              ? "Drag the watermark text to reposition it on the page" 
              : "Enter watermark text to see live preview"
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default BetterWatermarkPreview;