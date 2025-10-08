'use client';
import React, { useEffect, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

interface DocumentPreviewProps {
  file: File;
  uploadProgress: number;
  isUploading: boolean;
  className?: string;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  file,
  uploadProgress,
  isUploading,
  className = ""
}) => {
  const [pages, setPages] = useState<number>(0);
  const [firstPageImage, setFirstPageImage] = useState<string>('');
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string>('');

  useEffect(() => {
    if (!file) return;

    const generatePreview = async () => {
      try {
        setIsLoadingPreview(true);
        setPreviewError('');

        // Only generate preview for PDFs
        if (file.type === 'application/pdf') {
          const fileReader = new FileReader();

          fileReader.onload = async function () {
            if (this.result && typeof this.result !== 'string') {
              try {
                const typedarray = new Uint8Array(this.result);
                const pdf = await getDocument({ data: typedarray }).promise;
                setPages(pdf.numPages);

                // Render first page for preview
                const page = await pdf.getPage(1);
                const viewport = page.getViewport({ scale: 1.2 });

                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');

                if (context) {
                  canvas.height = viewport.height;
                  canvas.width = viewport.width;

                  await page.render({ canvasContext: context, viewport }).promise;
                  const imageDataUrl = canvas.toDataURL('image/png');
                  setFirstPageImage(imageDataUrl);
                }
              } catch (error) {
                console.error('PDF preview generation error:', error);
                setPreviewError('Unable to generate PDF preview');
              }
            }
          };

          fileReader.readAsArrayBuffer(file);
        }
        setIsLoadingPreview(false);
      } catch (error) {
        console.error('Preview generation error:', error);
        setPreviewError('Error generating preview');
        setIsLoadingPreview(false);
      }
    };

    generatePreview();
  }, [file]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = () => {
    const fileType = file.type;
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) return '📝';
    if (fileType.includes('powerpoint') || file.name.endsWith('.ppt') || file.name.endsWith('.pptx')) return '📊';
    if (fileType.includes('text')) return '📃';
    return '📁';
  };

  return (
    <div className={`document-preview bg-white rounded-xl shadow-lg ${className}`}>
      {/* Upload Progress */}
      {isUploading && (
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Uploading...</span>
            <span className="text-sm text-gray-600">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* File Info Header */}
      <div className="p-4 border-b">
        <div className="flex items-start gap-3">
          <div className="text-3xl">{getFileIcon()}</div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-800 truncate" title={file.name}>
              {file.name}
            </h3>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-sm text-gray-500">
                {formatFileSize(file.size)}
              </span>
              {pages > 0 && (
                <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {pages} {pages === 1 ? 'page' : 'pages'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview */}
      <div className="p-4">
        {isLoadingPreview ? (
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
        ) : firstPageImage ? (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">Document Preview</h4>
            <div className="border border-[var(--border-color)] rounded-lg overflow-hidden bg-gray-50">
              <img
                src={firstPageImage}
                alt="Document preview"
                className="w-full h-auto max-h-64 object-contain"
              />
            </div>
            {pages > 1 && (
              <div className="text-xs text-gray-500 text-center">
                Showing page 1 of {pages}
              </div>
            )}
          </div>
        ) : file.type === 'application/pdf' ? (
          <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <div className="text-2xl mb-2">📄</div>
              <div className="text-sm text-gray-600">PDF preview will appear here</div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <div className="text-2xl mb-2">{getFileIcon()}</div>
              <div className="text-sm text-gray-600">Preview not available for this file type</div>
              <div className="text-xs text-gray-500 mt-1">Document is ready for processing</div>
            </div>
          </div>
        )}
      </div>

      {/* Processing Status */}
      {!isUploading && (
        <div className="px-4 pb-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <div className="text-green-600">✅</div>
              <div className="text-xs sm:text-sm text-green-800 font-medium">
                Document uploaded successfully
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-green-700 mt-1">
              Ready for AI processing
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentPreview;