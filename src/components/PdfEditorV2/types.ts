// PDF Editor V2 Types
export interface TextItem {
  id: string;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
  fontWeight: string;
  fontStyle: string;
  color: string;
  backgroundColor?: string;
  pageIndex: number;
  isEditable: boolean;
  isNew: boolean;
  originalId?: string; // Reference to the original text item that was edited
  transform?: number[];
  rotation?: number;
}

export interface ExtraItem {
  id: string;
  type: 'image' | 'form' | 'stamp' | 'signature' | 'whiteout' | 'drawing';
  x: number;
  y: number;
  width?: number;
  height?: number;
  pageIndex: number;
  data?: any; // Type-specific data
  value?: string | boolean;
  options?: string[];
  rotation?: number;
}

export interface StampData {
  subject: string;
  author: string;
  datetime: Date;
  color: string;
}

export interface SignatureData {
  type: 'type' | 'draw' | 'upload' | 'camera';
  data: string; // Base64 or canvas data
  width: number;
  height: number;
}

export interface EditorState {
  pdf: any; // PDFDocumentProxy
  currentPage: number;
  totalPages: number;
  scale: number;
  toolMode: string | null;
  textItems: TextItem[];
  extraItems: ExtraItem[];
  selectedItemId: string | null;
  isLoading: boolean;
  error: string | null;
  undoStack: EditorAction[];
  redoStack: EditorAction[];
  uploadedImages: Record<string, string>;
  refreshCounter?: number;
}

export interface EditorAction {
  type: string;
  payload: any;
  timestamp: number;
  description: string;
}

export interface ToolConfig {
  id: string;
  label: string;
  icon?: string;
  hotkey?: string;
  category: 'text' | 'annotation' | 'form' | 'media';
}

export interface PageData {
  pageNumber: number;
  pageIndex: number;
  scale: number;
  viewport: any;
  textContent?: any;
  textItems: TextItem[];
  rendered: boolean;
  canvas?: HTMLCanvasElement;
  lastRendered: number;
}

export interface SelectionData {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  pageIndex: number;
  text?: string;
}
