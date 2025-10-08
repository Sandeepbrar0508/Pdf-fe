import React, { useState, useCallback } from 'react';
import PdfEditorV2, { EditorState } from '../index';

interface PdfEditorExampleProps {
  /** Base64 PDF data - replace with your PDF */
  base64Pdf: string;
}

/**
 * Example implementation of PdfEditorV2
 * This shows how to integrate the new PDF editor into your application
 */
export const PdfEditorExample: React.FC<PdfEditorExampleProps> = ({ base64Pdf }) => {
  const [editorState, setEditorState] = useState<EditorState | null>(null);
  const [savedStates, setSavedStates] = useState<EditorState[]>([]);

  // Handle state changes
  const handleStateChange = useCallback((state: EditorState) => {
    setEditorState(state);
    console.log('Editor state changed:', state);
  }, []);

  // Save current state
  const handleSave = useCallback(() => {
    if (editorState) {
      setSavedStates(prev => [...prev, editorState]);
      console.log('State saved:', editorState);
      // Here you would typically send the state to your backend
    }
  }, [editorState]);

  // Export PDF (placeholder - you'll need to implement actual PDF export)
  const handleExport = useCallback(async () => {
    if (editorState) {
      console.log('Exporting PDF with state:', editorState);
      // Implementation would involve:
      // 1. Rendering the PDF with all modifications
      // 2. Using pdf-lib to create a new PDF
      // 3. Downloading the result
    }
  }, [editorState]);

  // Load a saved state
  const handleLoadState = useCallback((state: EditorState) => {
    setEditorState(state);
  }, []);

  return (
    <div className="pdf-editor-example h-screen flex flex-col">
      {/* Header with actions */}
      <div className="flex items-center justify-between p-4 bg-white border-b shadow-sm">
        <h1 className="text-xl font-semibold">PDF Editor V2 - Advanced Example</h1>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={!editorState}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save State
          </button>
          
          <button
            onClick={handleExport}
            disabled={!editorState}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Export PDF
          </button>

          {savedStates.length > 0 && (
            <select
              onChange={(e) => {
                const index = parseInt(e.target.value);
                if (index >= 0) {
                  handleLoadState(savedStates[index]);
                }
              }}
              className="px-3 py-2 border rounded"
            >
              <option value="-1">Load Saved State...</option>
              {savedStates.map((state, index) => (
                <option key={index} value={index}>
                  State {index + 1} ({state.textItems.length + state.extraItems.length} items)
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* PDF Editor */}
      <div className="flex-1">
        <PdfEditorV2
          base64Pdf={base64Pdf}
          onStateChange={handleStateChange}
          enableKeyboardShortcuts={true}
          showToolbar={true}
          className="h-full"
        />
      </div>

      {/* Status bar */}
      <div className="p-2 bg-gray-100 border-t text-sm text-gray-600 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {editorState && (
            <>
              <span>Page {editorState.currentPage} of {editorState.totalPages}</span>
              <span>Zoom: {Math.round(editorState.scale * 100)}%</span>
              <span>Text Items: {editorState.textItems.length}</span>
              <span>Extra Items: {editorState.extraItems.length}</span>
              {editorState.toolMode && <span>Tool: {editorState.toolMode}</span>}
            </>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <span>Ready</span>
          {editorState?.isLoading && (
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Minimal usage example
 */
export const MinimalPdfEditor: React.FC<{ base64Pdf: string }> = ({ base64Pdf }) => {
  return (
    <div className="h-screen">
      <PdfEditorV2 base64Pdf={base64Pdf} />
    </div>
  );
};

/**
 * Custom toolbar example
 */
export const CustomToolbarPdfEditor: React.FC<{ base64Pdf: string }> = ({ base64Pdf }) => {
  const [editorState, setEditorState] = useState<EditorState | null>(null);

  return (
    <div className="h-screen flex flex-col">
      {/* Custom header */}
      <div className="p-4 bg-blue-600 text-white">
        <h1 className="text-lg font-semibold">Custom PDF Editor</h1>
        {editorState && (
          <p className="text-sm opacity-90">
            Editing page {editorState.currentPage} of {editorState.totalPages}
          </p>
        )}
      </div>

      {/* Editor without built-in toolbar */}
      <div className="flex-1">
        <PdfEditorV2
          base64Pdf={base64Pdf}
          showToolbar={false}  // Disable built-in toolbar
          onStateChange={setEditorState}
          className="h-full"
        />
      </div>
    </div>
  );
};

export default PdfEditorExample;
