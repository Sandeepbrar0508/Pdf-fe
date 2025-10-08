"use client";

import React, { useState, useEffect } from 'react';
import { FaSpinner, FaExclamationTriangle, FaExpand, FaCompress, FaDownload } from 'react-icons/fa';

interface PDFViewerProps {
  documentUrl: string;
  documentName: string;
  className?: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ 
  documentUrl, 
  documentName, 
  className = "" 
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    
    // Test if the PDF URL is accessible
    fetch(documentUrl, { method: 'HEAD' })
      .then(response => {
        if (!response.ok) {
          throw new Error(`Failed to load PDF: ${response.status}`);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [documentUrl]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = documentUrl;
    link.download = documentName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center">
          <FaSpinner className="animate-spin text-3xl text-blue-500 mx-auto mb-2" />
          <p className="text-gray-600 text-sm">Loading PDF...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center p-6">
          <FaExclamationTriangle className="text-4xl text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to load PDF</h3>
          <p className="text-gray-600 text-sm mb-4">{error}</p>
          <div className="space-x-2">
            <button
              onClick={() => window.open(documentUrl, '_blank')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm"
            >
              Open in New Tab
            </button>
            <button
              onClick={handleDownload}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm"
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`relative bg-white ${className}`}>
        {/* PDF Controls */}
        <div className="absolute top-4 right-4 z-10 flex space-x-2">
          <button
            onClick={toggleFullscreen}
            className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </button>
          <button
            onClick={handleDownload}
            className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded"
            title="Download PDF"
          >
            <FaDownload />
          </button>
        </div>

        {/* PDF Embed */}
        <embed
          src={`${documentUrl}#toolbar=1&navpanes=1&scrollbar=1&page=1&view=FitH`}
          type="application/pdf"
          width="100%"
          height="100%"
          className="border-0"
          title={documentName}
        />
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
          <div className="relative w-full h-full max-w-7xl max-h-full p-4">
            <button
              onClick={toggleFullscreen}
              className="absolute top-4 right-4 z-10 bg-white hover:bg-gray-100 text-black p-3 rounded-full"
              title="Exit fullscreen"
            >
              <FaCompress />
            </button>
            <embed
              src={`${documentUrl}#toolbar=1&navpanes=1&scrollbar=1&page=1&view=FitH`}
              type="application/pdf"
              width="100%"
              height="100%"
              className="border-0 rounded"
              title={documentName}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default PDFViewer;