import React, { memo } from 'react';
import { ChooseFileIcon, EditPdf, MergePdf, Upload, UploadPdfIcon } from '../../public/assets/icons/Icons';
import { FaChevronDown } from 'react-icons/fa';

const FileDropZone = ({ isDragging, setIsDragging, onFilesSelected }) => {
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    onFilesSelected(e.dataTransfer.files);
  };

  const handleFileChange = (e) => {
    onFilesSelected(e.target.files);
  };

  return (
    <>
      <div
        className={`upload-pdf ${isDragging ? 'border-[var(--primary)] bg-blue-50 isDragging' : 'border-gray-300 '
          }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.rtf,.txt,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          className=""
          id="fileInput"
        />
        <div className="cursor-pointer flex flex-col items-center space-y-5">
          <MergePdf size={102} />
          <h2 className='title mb-2'>Merge PDF</h2>
          <p className="text-[var(--text-light)] text-sm sm:text-base">{isDragging ? 'Drop files here' : 'Easy, Pleasant and Productive PDF Edit'}</p>
          <label htmlFor="fileInput" className='btn btn-danger'><Upload /> Upload or Drag PDF File</label>
        </div>
      </div>
      <p className='text-sm text-[var(--text-light)] mt-4 sm:mt-6 text-center'>Combine multiple PDFs and images into one</p>
    </>
  );
};

export default memo(FileDropZone);