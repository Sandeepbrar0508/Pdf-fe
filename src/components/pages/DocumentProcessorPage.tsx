"use client";
import React from 'react';
import ChoooseFile from '../ChoooseFile';
import { useSideChatContext } from '../../context/SideChatContext';

interface DocumentProcessorPageProps {
  type: 'pdf-png' | 'pdf-txt' | 'pdf-jpg' | 'pdf-word' | 'pdf-xl' | 'pdf-ppt' | 'jpg-pdf' | 'word-pdf' | 'html-pdf';
  title?: string;
  description?: string;
}

const DocumentProcessorPage: React.FC<DocumentProcessorPageProps> = ({
  type,
  title,
  description
}) => {
  const { uploadedDocument, isChatOpen } = useSideChatContext();

  const getPageTitle = () => {
    if (title) return title;
    
    switch (type) {
      case 'pdf-png': return 'PDF to PNG Converter';
      case 'pdf-txt': return 'PDF Text Extractor';
      case 'pdf-jpg': return 'PDF to JPG Converter';
      case 'pdf-word': return 'PDF to Word Converter';
      case 'pdf-xl': return 'PDF to Excel Converter';
      case 'pdf-ppt': return 'PDF to PowerPoint Converter';
      case 'jpg-pdf': return 'JPG to PDF Converter';
      case 'word-pdf': return 'Word to PDF Converter';
      case 'html-pdf': return 'HTML to PDF Converter';
      default: return 'Document Processor';
    }
  };

  const getPageDescription = () => {
    if (description) return description;
    
    switch (type) {
      case 'pdf-png': return 'Convert your PDF documents to high-quality PNG images. Perfect for presentations, web use, or archiving.';
      case 'pdf-txt': return 'Extract text content from PDF documents. Maintain formatting and get clean, editable text output.';
      case 'pdf-jpg': return 'Transform PDF pages into JPG images with customizable quality settings.';
      case 'pdf-word': return 'Convert PDF documents to editable Word files while preserving layout and formatting.';
      case 'pdf-xl': return 'Extract tables and data from PDFs into Excel spreadsheets for easy analysis.';
      case 'pdf-ppt': return 'Convert PDF presentations to PowerPoint format for easy editing.';
      case 'jpg-pdf': return 'Combine multiple JPG images into a single PDF document.';
      case 'word-pdf': return 'Convert Word documents to PDF format with professional results.';
      case 'html-pdf': return 'Generate PDF documents from HTML content with precise formatting.';
      default: return 'Process and convert your documents with AI assistance.';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {getPageTitle()}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {getPageDescription()}
            </p>
          </div>

          {/* Status Banner */}
          {uploadedDocument && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-800">
                      Document uploaded successfully!
                    </p>
                    <p className="text-sm text-green-600">
                      {uploadedDocument.filename} uploaded successfully
                    </p>
                  </div>
                </div>
                <div className="text-sm text-green-600">
                  {isChatOpen ? 'Chat is open →' : 'Click the chat button to start →'}
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Original File Chooser */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Upload</h2>
              <ChoooseFile type={type} />
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              What happens after upload?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Document Analysis</h3>
                <p className="text-gray-600 text-sm">
                  Your document is processed and analyzed for optimal conversion quality.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-[#1c3b6a] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">AI Chat Opens</h3>
                <p className="text-gray-600 text-sm">
                  A smart chat assistant automatically opens to help with your conversion.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">3</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Get Results</h3>
                <p className="text-gray-600 text-sm">
                  Ask questions, request specific pages, or customize your conversion settings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentProcessorPage;
