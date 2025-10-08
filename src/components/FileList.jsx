import React, { memo, useState } from 'react';
import FileIcon from './FileIcon';

const FileList = ({ files, onClear, onRemove, onReorder }) => {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  if (files.length === 0) return null;

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      console.log(`Reordering from ${draggedIndex} to ${dropIndex}`);
      onReorder(draggedIndex, dropIndex);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className='w-full'>
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <h2 className="font-medium text-[var(--primary)]">Selected Files ({files.length})</h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            <svg className="w-3 h-3 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>
            </svg>
            Drag to reorder
          </span>
        </div>
      </div>
      
      <div className="border border-gray-300 rounded-lg bg-white max-h-[300px] overflow-y-auto">
        {files.map((file, index) => (
          <div
            key={`file-${index}`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            className={`p-3 flex items-center justify-between border-b border-gray-200 last:border-b-0 transition-all duration-150
              ${draggedIndex === index ? 'opacity-50 bg-blue-100 transform scale-95' : ''}
              ${dragOverIndex === index && draggedIndex !== index ? 'bg-blue-50 border-blue-300 border-t-2' : ''}
              ${draggedIndex === null ? 'hover:bg-gray-50' : ''}
              cursor-move select-none
            `}
          >
            <div className="flex items-center min-w-0 flex-1">
              <div 
                className="mr-3 cursor-grab active:cursor-grabbing flex-shrink-0 p-1 hover:bg-gray-200 rounded"
                title="Drag to reorder"
              >
                <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>
                </svg>
              </div>
              <FileIcon extension={file.name.split('.').pop().toLowerCase()} />
              <span className="truncate ml-2 text-sm">{file.name}</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-gray-500 mr-3">
                {(file.size / 1024).toFixed(1)} KB
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(index);
                }}
                className="text-red-500 hover:text-red-700 p-1 z-10"
                aria-label="Remove file"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MemoizedFileList = memo(FileList);
export default MemoizedFileList;