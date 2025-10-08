'use client';
import React, { useEffect, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

interface UniversalDocumentPreviewProps {
  file: File | null;
  className?: string;
}

const UniversalDocumentPreview: React.FC<UniversalDocumentPreviewProps> = ({
  file,
  className = ""
}) => {
  const [pages, setPages] = useState<number>(0);
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');

  useEffect(() => {
    if (!file) {
      setPages(0);
      setPageImages([]);
      setFileContent('');
      setPreviewError('');
      return;
    }

    const generatePreview = async () => {
      try {
        setIsLoading(true);
        setPreviewError('');
        setPageImages([]);
        setFileContent('');

        const fileType = file.type.toLowerCase();
        const fileName = file.name.toLowerCase();

        // Handle PDF files
        if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
          await renderPdfPreview();
        }
        // Handle text files
        else if (fileType.includes('text') || fileName.endsWith('.txt')) {
          await renderTextPreview();
        }
        // Handle other document types
        else if (
          fileType.includes('word') || 
          fileName.endsWith('.doc') || 
          fileName.endsWith('.docx') ||
          fileType.includes('powerpoint') ||
          fileName.endsWith('.ppt') ||
          fileName.endsWith('.pptx') ||
          fileType.includes('document')
        ) {
          renderDocumentPlaceholder();
        }
        else {
          renderGenericPlaceholder();
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Preview generation error:', error);
        setPreviewError('Unable to generate preview for this file type');
        setIsLoading(false);
      }
    };

    const renderPdfPreview = async () => {
      const fileReader = new FileReader();
      
      fileReader.onload = async function () {
        if (this.result && typeof this.result !== 'string') {
          try {
            const typedarray = new Uint8Array(this.result);
            const pdf = await getDocument({ data: typedarray }).promise;
            setPages(pdf.numPages);

            const images: string[] = [];
            const maxPages = Math.min(pdf.numPages, 3); // Show first 3 pages

            for (let i = 1; i <= maxPages; i++) {
              const page = await pdf.getPage(i);
              const viewport = page.getViewport({ scale: 1.2 });

              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');

              if (context) {
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                await page.render({ canvasContext: context, viewport }).promise;
                const imageDataUrl = canvas.toDataURL('image/png');
                images.push(imageDataUrl);
              }
            }

            setPageImages(images);
          } catch (error) {
            console.error('PDF rendering error:', error);
            setPreviewError('Invalid PDF file or corrupted');
          }
        }
      };

      fileReader.readAsArrayBuffer(file);
    };

    const renderTextPreview = async () => {
      const fileReader = new FileReader();
      
      fileReader.onload = function () {
        if (typeof this.result === 'string') {
          // Show first 1000 characters
          const content = this.result.substring(0, 1000);
          setFileContent(content);
        }
      };

      fileReader.readAsText(file);
    };

    const renderDocumentPlaceholder = () => {
      // For Word, PowerPoint, etc. - show file info
      setPreviewError('');
    };

    const renderGenericPlaceholder = () => {
      setPreviewError('');
    };

    generatePreview();
  }, [file]);

  if (!file) return null;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = () => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    
    if (fileType.includes('pdf') || fileName.endsWith('.pdf')) return '📄';
    if (fileType.includes('word') || fileName.endsWith('.doc') || fileName.endsWith('.docx')) return '📝';
    if (fileType.includes('powerpoint') || fileName.endsWith('.ppt') || fileName.endsWith('.pptx')) return '📊';
    if (fileType.includes('text') || fileName.endsWith('.txt')) return '📃';
    return '📁';
  };

  const getFileTypeName = () => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    
    if (fileType.includes('pdf') || fileName.endsWith('.pdf')) return 'PDF Document';
    if (fileType.includes('word') || fileName.endsWith('.doc') || fileName.endsWith('.docx')) return 'Word Document';
    if (fileType.includes('powerpoint') || fileName.endsWith('.ppt') || fileName.endsWith('.pptx')) return 'PowerPoint Presentation';
    if (fileType.includes('text') || fileName.endsWith('.txt')) return 'Text Document';
    return 'Document';
  };

  return (
    <div className={`document-preview bg-white h-full flex flex-col gap-2 ${className}`}>
      {/* File Info Header */}
      <div className="py-2 px-3 sm:py-3 sm:px-4 border-b border-[var(--border-color)]">
        <div className="flex items-start gap-3">
          <div className="sm:text-3xl mt-1">{getFileIcon()}</div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[var(--primary)] truncate text-xs sm:text-sm" title={file.name}>
              {file.name}
            </h3>
            <div className="flex items-center gap-2 sm:gap-4 mt-1 flex-wrap">
              <span className="text-[10px] sm:text-xs text-gray-500">
                {formatFileSize(file.size)}
              </span>
              <span className="text-[10px] sm:text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                {getFileTypeName()}
              </span>
              {pages > 0 && (
                <span className="text-[10px] sm:text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  {pages} {pages === 1 ? 'page' : 'pages'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview Content */}
      <div className="px-4 flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <div className="text-sm text-gray-600">Generating preview...</div>
            </div>
          </div>
        ) : previewError ? (
          <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <div className="text-2xl mb-2">⚠️</div>
              <div className="text-sm text-gray-600">{previewError}</div>
            </div>
          </div>
        ) : pageImages.length > 0 ? (
          /* PDF Preview */
          <div className="space-y-4">
            {/* <h4 className="text-sm font-medium text-gray-700">Document Preview</h4> */}
            <div className="space-y-4 overflow-y-auto">
              {pageImages.map((imageUrl, index) => (
                <div key={index} className="rounded-lg overflow-hidden space-y-1">
                  <img
                    src={imageUrl}
                    alt={`Page ${index + 1}`}
                    className="w-full h-auto object-contain border border-[var(--border-color)] rounded-lg"
                  />
                  <div className="text-xs text-gray-500 text-center rounded-md py-2 bg-gray-100">
                    Page {index + 1} of {pages}
                  </div>
                </div>
              ))}
              {pages > 3 && (
                <div className="text-center text-sm text-gray-500 py-2">
                  ... and {pages - 3} more pages
                </div>
              )}
            </div>
          </div>
        ) : fileContent ? (
          /* Text File Preview */
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">Content Preview</h4>
            <div className="bg-gray-50 rounded-lg p-4 border overflow-y-auto">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                {fileContent}
              </pre>
              {file.size > 1000 && (
                <div className="text-xs text-gray-500 mt-2 border-t pt-2">
                  Showing first 1000 characters...
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Document Placeholder */
          <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <div className="text-4xl mb-2">{getFileIcon()}</div>
              <div className="text-sm text-gray-600 font-medium">{getFileTypeName()}</div>
              <div className="text-xs text-gray-500 mt-1">Document uploaded and ready for processing</div>
            </div>
          </div>
        )}
      </div>

      {/* Upload Status */}
      <div className="px-4 py-3 sm:py-3.5 border-t border-[var(--border-color)]">
        <div className="sm:bg-green-50 sm:border border-green-200 rounded-lg sm:p-3">
          <div className="flex items-center gap-2">
            <div className="text-green-600 text-xs sm:text:sm">✅</div>
            <div className="text-xs sm:text-sm text-green-800 font-medium">
              Document uploaded successfully
            </div>
          </div>
          <div className="text-[10px] sm:text-xs text-green-700 mt-1">
            Ready for AI processing
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalDocumentPreview;