import React from 'react';
import { useEditor } from '../EditorContext';

export const EditorToolbar: React.FC = () => {
  const {
    state,
    setCurrentPage,
    // setScale,
    exportPDF,
  } = useEditor();

  const handlePrevPage = () => {
    if (state.currentPage > 1) {
      setCurrentPage(state.currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (state.currentPage < state.totalPages) {
      setCurrentPage(state.currentPage + 1);
    }
  };

  // const handleZoomIn = () => {
  //   setScale(Math.min(state.scale * 1.2, 3));
  // };

  // const handleZoomOut = () => {
  //   setScale(Math.max(state.scale / 1.2, 0.5));
  // };

  // const handleZoomReset = () => {
  //   setScale(1);
  // };

  const handleExport = async (e:any) => {
    e.preventDefault()
    try {
      await exportPDF();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="editor-toolbar bg-white border-b border-gray-200 p-4 flex items-center justify-between">
      {/* Page Navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={handlePrevPage}
          disabled={state.currentPage <= 1}
          className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          ← Previous
        </button>
        <span className="text-sm">
          Page {state.currentPage} of {state.totalPages}
        </span>
        <button
          onClick={handleNextPage}
          disabled={state.currentPage >= state.totalPages}
          className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          Next →
        </button>
      </div>

      {/* Zoom Controls */}
      {/* <div className="flex items-center gap-2">
        <button
          onClick={handleZoomOut}
          className="px-3 py-1 bg-gray-500 text-white rounded"
        >
          -
        </button>
        <span className="text-sm min-w-16 text-center">
          {Math.round(state.scale * 100)}%
        </span>
        <button
          onClick={handleZoomIn}
          className="px-3 py-1 bg-gray-500 text-white rounded"
        >
          +
        </button>
        <button
          onClick={handleZoomReset}
          className="px-3 py-1 bg-gray-500 text-white rounded text-sm"
        >
          Reset
        </button>
      </div> */}

      {/* Export Button */}
      <div className="flex items-center">
        <button
          onClick={handleExport}
          disabled={state.isLoading}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {state.isLoading ? 'Exporting...' : 'Export PDF'}
        </button>
      </div>
    </div>
  );
};
