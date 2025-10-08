// Main component export
export { PdfEditorV2 as default } from './PdfEditorV2';
export { PdfEditorV2 } from './PdfEditorV2';

// Context and hooks
export { EditorProvider, useEditor } from './EditorContext';

// Types
export type {
  TextItem,
  ExtraItem,
  EditorState,
  EditorAction,
  StampData,
  SignatureData,
  ToolConfig,
  PageData,
  SelectionData,
} from './types';

// Store utilities
export { editorActions, EDITOR_ACTIONS } from './store';

// Individual components (for advanced usage)
export { EditorToolbar } from './components/EditorToolbar';
export { PdfViewer } from './components/PdfViewer';
export { InlineTextEditor, UserTextItem } from './components/InlineTextEditor';
export { TextFormattingToolbar } from './components/TextFormattingToolbar';
