import React from 'react';
import PdfEditorV2 from './PdfEditorV2';

// Example of how to replace your existing PdfEditor with PdfEditorV2
interface Props {
  base64Pdf: string;
}

export const UpgradedPdfEditor: React.FC<Props> = ({ base64Pdf }) => {
  return (
    <div className="h-screen">
      {/* 
        This is a drop-in replacement for your existing PdfEditor component.
        The new version provides:
        
        ✅ Proper inline text editing (double-click to edit)
        ✅ Better performance with lazy loading
        ✅ Clean architecture with context/reducers
        ✅ TypeScript support
        ✅ Undo/Redo functionality
        ✅ Keyboard shortcuts
        ✅ Memory leak fixes
        ✅ Responsive design
      */}
      <PdfEditorV2 
        base64Pdf={base64Pdf}
        enableKeyboardShortcuts={true}
        showToolbar={true}
      />
    </div>
  );
};

export default UpgradedPdfEditor;
