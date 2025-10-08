import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { EditorState, EditorAction, TextItem } from './types';
import { editorReducer, initialEditorState, editorActions } from './store';

interface EditorContextType {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  // Basic methods
  addTextItem: (textItem: Omit<TextItem, 'id'>) => void;
  updateTextItem: (id: string, updates: Partial<TextItem>) => void;
  deleteTextItem: (id: string) => void;
  setCurrentPage: (page: number) => void;
  setScale: (scale: number) => void;
  setPdfFile: (file: File | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshViewer: () => void;
  // Export functionality
  exportPDF: () => Promise<void>;
}

const EditorContext = createContext<EditorContextType | null>(null);

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};

interface EditorProviderProps {
  children: React.ReactNode;
  base64Pdf?: string;
}

export const EditorProvider: React.FC<EditorProviderProps> = ({ children, base64Pdf }) => {
  const [state, dispatch] = useReducer(editorReducer, initialEditorState);

  // Basic methods
  const addTextItem = useCallback((textItem: Omit<TextItem, 'id'>) => {
    dispatch(editorActions.addTextItem(textItem));
  }, []);

  const updateTextItem = useCallback((id: string, updates: Partial<TextItem>) => {
    dispatch(editorActions.updateTextItem(id, updates));
  }, []);

  const deleteTextItem = useCallback((id: string) => {
    dispatch(editorActions.deleteTextItem(id));
  }, []);

  const setCurrentPage = useCallback((page: number) => {
    dispatch(editorActions.setCurrentPage(page));
  }, []);

  const setScale = useCallback((scale: number) => {
    dispatch(editorActions.setScale(scale));
  }, []);

  const setPdfFile = useCallback((file: File | null) => {
    if (file) {
      // We'll handle PDF loading in the component that uses this
      setLoading(true);
    } else {
      dispatch(editorActions.setPdf(null, 0));
    }
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch(editorActions.setLoading(loading));
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch(editorActions.setError(error));
  }, []);

  const refreshViewer = useCallback(() => {
    dispatch(editorActions.refreshViewer());
  }, []);

  // Export PDF functionality
  const exportPDF = useCallback(async () => {
    if (!base64Pdf) {
      throw new Error('No PDF data available for export');
    }

    try {
      setLoading(true);
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');

      // Convert base64 to Uint8Array (same logic as in PdfViewer)
      let pdfData;
      if (base64Pdf.startsWith('data:application/pdf;base64,')) {
        const base64String = base64Pdf.split(',')[1];
        pdfData = Uint8Array.from(atob(base64String), c => c.charCodeAt(0));
      } else if (typeof base64Pdf === 'string' && base64Pdf.length > 100) {
        try {
          pdfData = Uint8Array.from(atob(base64Pdf), c => c.charCodeAt(0));
        } catch {
          pdfData = base64Pdf;
        }
      } else {
        pdfData = base64Pdf;
      }

      // Create a completely separate PDF document for export
      const exportPdfDoc = await PDFDocument.load(pdfData);
      const exportPages = exportPdfDoc.getPages();

      // Get current state for text items and scale
      const currentTextItems = state.textItems;
      const currentScale = state.scale;

      // Process text items for each page
      for (let pageIndex = 0; pageIndex < exportPages.length; pageIndex++) {
        const exportPage = exportPages[pageIndex];
        const { height: pageHeight } = exportPage.getSize();

        // Get text items for this page that are new (edited)
        const pageTextItems = currentTextItems.filter(item =>
          item.pageIndex === pageIndex && item.isNew
        );

        // Process each text item
        for (const textItem of pageTextItems) {
          try {
            // Convert HTML coordinates to PDF coordinates
            // Account for coordinate system differences and scaling
            const pdfX = textItem.x / currentScale;
            const pdfY = pageHeight - (textItem.y / currentScale) - (textItem.fontSize / currentScale);

            // Parse color safely
            let color = rgb(0, 0, 0);
            if (textItem.color && textItem.color.startsWith('#')) {
              try {
                const hex = textItem.color.slice(1);
                if (hex.length === 6) {
                  const r = parseInt(hex.substr(0, 2), 16) / 255;
                  const g = parseInt(hex.substr(2, 2), 16) / 255;
                  const b = parseInt(hex.substr(4, 2), 16) / 255;
                  color = rgb(r, g, b);
                }
              } catch (colorError) {
                console.warn('Failed to parse color:', textItem.color, colorError);
              }
            }

            // Select appropriate font
            let font = await exportPdfDoc.embedFont(StandardFonts.Helvetica);
            if (textItem.fontName) {
              const fontName = textItem.fontName.toLowerCase();
              try {
                if (fontName.includes('times')) {
                  font = await exportPdfDoc.embedFont(StandardFonts.TimesRoman);
                } else if (fontName.includes('courier')) {
                  font = await exportPdfDoc.embedFont(StandardFonts.Courier);
                }
              } catch (fontError) {
                console.warn('Failed to embed font:', fontError);
              }
            }

            // Clean and prepare text
            const cleanText = (textItem.str || '').trim();
            if (!cleanText) continue;

            // Calculate font size
            const fontSize = Math.max(6, textItem.fontSize / currentScale);

            // Add text to the export PDF
            exportPage.drawText(cleanText, {
              x: Math.max(0, pdfX),
              y: Math.max(0, pdfY),
              size: fontSize,
              color,
              font,
            });

          } catch (itemError) {
            console.warn('Failed to add text item to export PDF:', itemError);
          }
        }
      }

      // Generate the export PDF bytes
      const exportPdfBytes = await exportPdfDoc.save();

      // Create download
      const blob = new Blob([new Uint8Array(exportPdfBytes)], { type: 'application/pdf' });
      const downloadUrl = URL.createObjectURL(blob);

      // Create and trigger download
      const downloadLink = document.createElement('a');
      downloadLink.href = downloadUrl;
      downloadLink.download = `edited-document-${Date.now()}.pdf`;
      downloadLink.style.display = 'none';

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Clean up resources
      URL.revokeObjectURL(downloadUrl);

    } catch (error) {
      console.error('Export error:', error);
      setError(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }, [base64Pdf, state.textItems, state.scale, setLoading, setError]);

  const contextValue: EditorContextType = {
    state,
    dispatch,
    addTextItem,
    updateTextItem,
    deleteTextItem,
    setCurrentPage,
    setScale,
    setPdfFile,
    setLoading,
    setError,
    refreshViewer,
    exportPDF,
  };

  return (
    <EditorContext.Provider value={contextValue}>
      {children}
    </EditorContext.Provider>
  );
};
