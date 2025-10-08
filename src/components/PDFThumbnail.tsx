"use client";

import React from 'react';
import { FaFileAlt, FaFilePdf } from 'react-icons/fa';

interface PDFThumbnailProps {
  documentName: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const PDFThumbnail: React.FC<PDFThumbnailProps> = ({ 
  documentName, 
  className = "",
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-8 h-10',
    md: 'w-10 h-12',
    lg: 'w-16 h-20'
  };

  const iconSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg'
  };

  // Extract document type or use PDF as default
  const getDocumentIcon = () => {
    const extension = documentName.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return <FaFilePdf className={`${iconSizes[size]} text-red-500`} />;
      default:
        return <FaFileAlt className={`${iconSizes[size]} text-blue-500`} />;
    }
  };

  // Get document color based on type
  const getDocumentColor = () => {
    const extension = documentName.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return 'bg-red-50 border-red-200';
      case 'doc':
      case 'docx':
        return 'bg-blue-50 border-blue-200';
      case 'txt':
        return 'bg-gray-50 border-gray-200';
      default:
        return 'bg-red-50 border-red-200';
    }
  };

  return (
    <div className={`${sizeClasses[size]} ${getDocumentColor()} border-2 rounded-lg flex flex-col items-center justify-center relative ${className}`}>
      {/* Document Icon */}
      <div className="flex-1 flex items-center justify-center">
        {getDocumentIcon()}
      </div>
      
      {/* Document Type Label */}
      {size !== 'sm' && (
        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs text-center py-0.5 rounded-b-md">
          {documentName.split('.').pop()?.toUpperCase() || 'PDF'}
        </div>
      )}
      
      {/* Paper lines effect for larger sizes */}
      {size === 'lg' && (
        <div className="absolute inset-2 flex flex-col justify-center space-y-1">
          <div className="h-0.5 bg-gray-300 rounded"></div>
          <div className="h-0.5 bg-gray-300 rounded w-4/5"></div>
          <div className="h-0.5 bg-gray-300 rounded w-3/4"></div>
          <div className="h-0.5 bg-gray-300 rounded w-4/5"></div>
        </div>
      )}
    </div>
  );
};

export default PDFThumbnail;