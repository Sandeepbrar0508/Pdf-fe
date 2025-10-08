import React, { useEffect } from 'react';
import { EditorProvider, useEditor } from './EditorContext';
import { EditorToolbar } from './components/EditorToolbar';
import { PdfViewer } from './components/PdfViewer';
import { EditorState } from './types';
import './PdfEditor.css';

interface PdfEditorV2Props {
  /** Base64 encoded PDF data */
  base64Pdf: string;
  /** Optional initial state */
  initialState?: Partial<EditorState>;
  /** Callback when the editor state changes */
  onStateChange?: (state: EditorState) => void;
  /** Custom CSS classes */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Whether to show the toolbar */
  showToolbar?: boolean;
  /** Whether to enable keyboard shortcuts */
  enableKeyboardShortcuts?: boolean;
}

/**
 * PdfEditorV2 - Advanced PDF Editor with inline text editing
 * 
 * Features:
 * - Inline text editing with proper selection and formatting
 * - Industry-standard architecture with context and reducers
 * - Performance optimized with lazy loading and memoization
 * - Proper TypeScript support
 * - Extensible tool system
 * - Undo/Redo functionality
 * - Keyboard shortcuts
 * - Responsive design
 */
export const PdfEditorV2: React.FC<PdfEditorV2Props> = ({
  base64Pdf,
  initialState,
  onStateChange,
  className = '',
  style,
  showToolbar = true,
  enableKeyboardShortcuts = true,
}) => {
    console.log(initialState);
    
  // Keyboard shortcuts
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || 
          e.target instanceof HTMLTextAreaElement ||
          (e.target as HTMLElement)?.contentEditable === 'true') {
        return;
      }

      const isCtrl = e.ctrlKey || e.metaKey;
      
      if (isCtrl) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              // Redo
              document.dispatchEvent(new CustomEvent('editor:redo'));
            } else {
              // Undo
              document.dispatchEvent(new CustomEvent('editor:undo'));
            }
            break;
          case 'y':
            e.preventDefault();
            // Redo
            document.dispatchEvent(new CustomEvent('editor:redo'));
            break;
          default:
            break;
        }
      } else {
        // Tool shortcuts (without Ctrl)
        switch (e.key.toLowerCase()) {
          case 'v':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'select' }));
            break;
          case 't':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'text' }));
            break;
          case 'h':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'highlight' }));
            break;
          case 'd':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'draw' }));
            break;
          case 'f':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'form' }));
            break;
          case 'i':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'image' }));
            break;
          case 's':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'signature' }));
            break;
          case 'p':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'stamp' }));
            break;
          case 'w':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: 'whiteout' }));
            break;
          case 'escape':
            e.preventDefault();
            document.dispatchEvent(new CustomEvent('editor:tool', { detail: null }));
            break;
          default:
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcuts]);

  return (
    <EditorProvider base64Pdf={base64Pdf}>
      <EditorStateListener onStateChange={onStateChange} />
      <div 
        className={`pdf-editor-v2 flex flex-col h-full bg-gray-100 ${className}`}
        style={style}
      >
        {showToolbar && <EditorToolbar />}
        
        <div className="editor-content flex-1 overflow-auto p-4">
          <PdfViewer base64Pdf={base64Pdf} />
        </div>

        {/* Global styles */}
        <style jsx global>{`
          .pdf-editor-v2 {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
              'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          .pdf-editor-v2 * {
            box-sizing: border-box;
          }

          /* Inline text editor styles */
          .inline-text-editor {
            transition: all 0.2s ease;
          }

          .inline-text-editor.selected {
            z-index: 1000;
          }

          .inline-text-editor.editing {
            z-index: 1001;
          }

          .inline-text-editor [contenteditable="true"] {
            outline: none;
            caret-color: #007bff;
          }

          .inline-text-editor [contenteditable="true"]:focus {
            background-color: rgba(0, 123, 255, 0.1);
          }

          /* Text formatting toolbar styles */
          .text-formatting-toolbar {
            backdrop-filter: blur(10px);
            background-color: rgba(255, 255, 255, 0.95);
          }

          .text-formatting-toolbar select,
          .text-formatting-toolbar input,
          .text-formatting-toolbar button {
            transition: all 0.2s ease;
          }

          .text-formatting-toolbar select:hover,
          .text-formatting-toolbar button:hover {
            background-color: #f8f9fa;
            border-color: #007bff;
          }

          .text-formatting-toolbar button:active {
            transform: translateY(1px);
          }

          /* Editor toolbar styles */
          .editor-toolbar .toolbar-btn {
            transition: all 0.2s ease;
            position: relative;
          }

          .editor-toolbar .toolbar-btn:before {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 2px;
            background-color: #007bff;
            transition: width 0.2s ease;
          }

          .editor-toolbar .toolbar-btn.active:before {
            width: 80%;
          }

          /* Loading and error states */
          .loading-spinner {
            border: 2px solid #f3f3f3;
            border-top: 2px solid #007bff;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* Responsive design */
          @media (max-width: 768px) {
            .editor-toolbar {
              flex-wrap: wrap;
            }
            
            .editor-toolbar .toolbar-btn {
              min-width: 50px;
              height: 45px;
              font-size: 12px;
            }
            
            .text-formatting-toolbar {
              flex-wrap: wrap;
              max-width: 90vw;
            }
          }

          /* Print styles */
          @media print {
            .editor-toolbar,
            .text-formatting-toolbar {
              display: none !important;
            }
            
            .pdf-editor-v2 {
              background: white !important;
            }
          }
        `}</style>
      </div>
    </EditorProvider>
  );
};

// Helper component to listen to state changes
interface EditorStateListenerProps {
  onStateChange?: (state: EditorState) => void;
}

const EditorStateListener: React.FC<EditorStateListenerProps> = ({ onStateChange }) => {
  const { state } = useEditor();

  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  return null;
};



export default PdfEditorV2;
