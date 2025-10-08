import { EditorState, EditorAction, TextItem, ExtraItem } from './types';

// Action Types
export const EDITOR_ACTIONS = {
  SET_PDF: 'SET_PDF',
  SET_CURRENT_PAGE: 'SET_CURRENT_PAGE',
  SET_SCALE: 'SET_SCALE',
  SET_TOOL_MODE: 'SET_TOOL_MODE',
  ADD_TEXT_ITEM: 'ADD_TEXT_ITEM',
  UPDATE_TEXT_ITEM: 'UPDATE_TEXT_ITEM',
  DELETE_TEXT_ITEM: 'DELETE_TEXT_ITEM',
  ADD_EXTRA_ITEM: 'ADD_EXTRA_ITEM',
  UPDATE_EXTRA_ITEM: 'UPDATE_EXTRA_ITEM',
  DELETE_EXTRA_ITEM: 'DELETE_EXTRA_ITEM',
  SELECT_ITEM: 'SELECT_ITEM',
  CLEAR_SELECTION: 'CLEAR_SELECTION',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  UNDO: 'UNDO',
  REDO: 'REDO',
  ADD_UPLOADED_IMAGE: 'ADD_UPLOADED_IMAGE',
  REMOVE_UPLOADED_IMAGE: 'REMOVE_UPLOADED_IMAGE',
  SET_TEXT_ITEMS: 'SET_TEXT_ITEMS',
  REFRESH_VIEWER: 'REFRESH_VIEWER',
} as const;

// Initial State
export const initialEditorState: EditorState = {
  pdf: null,
  currentPage: 1,
  totalPages: 0,
  scale: 1.5,
  toolMode: null,
  textItems: [],
  extraItems: [],
  selectedItemId: null,
  isLoading: false,
  error: null,
  undoStack: [],
  redoStack: [],
  uploadedImages: {},
};

// Action Creators
export const editorActions = {
  setPdf: (pdf: any, totalPages: number): EditorAction => ({
    type: EDITOR_ACTIONS.SET_PDF,
    payload: { pdf, totalPages },
    timestamp: Date.now(),
    description: 'Load PDF document',
  }),

  setCurrentPage: (page: number): EditorAction => ({
    type: EDITOR_ACTIONS.SET_CURRENT_PAGE,
    payload: page,
    timestamp: Date.now(),
    description: `Navigate to page ${page}`,
  }),

  setScale: (scale: number): EditorAction => ({
    type: EDITOR_ACTIONS.SET_SCALE,
    payload: scale,
    timestamp: Date.now(),
    description: `Set zoom to ${Math.round(scale * 100)}%`,
  }),

  setToolMode: (mode: string | null): EditorAction => ({
    type: EDITOR_ACTIONS.SET_TOOL_MODE,
    payload: mode,
    timestamp: Date.now(),
    description: `Select ${mode || 'default'} tool`,
  }),

  addTextItem: (textItem: Omit<TextItem, 'id'>): EditorAction => ({
    type: EDITOR_ACTIONS.ADD_TEXT_ITEM,
    payload: { ...textItem, id: `text_${Date.now()}_${Math.random()}` },
    timestamp: Date.now(),
    description: 'Add text item',
  }),

  updateTextItem: (id: string, updates: Partial<TextItem>): EditorAction => ({
    type: EDITOR_ACTIONS.UPDATE_TEXT_ITEM,
    payload: { id, updates },
    timestamp: Date.now(),
    description: 'Update text item',
  }),

  deleteTextItem: (id: string): EditorAction => ({
    type: EDITOR_ACTIONS.DELETE_TEXT_ITEM,
    payload: id,
    timestamp: Date.now(),
    description: 'Delete text item',
  }),

  addExtraItem: (extraItem: Omit<ExtraItem, 'id'>): EditorAction => ({
    type: EDITOR_ACTIONS.ADD_EXTRA_ITEM,
    payload: { ...extraItem, id: `extra_${Date.now()}_${Math.random()}` },
    timestamp: Date.now(),
    description: `Add ${extraItem.type} item`,
  }),

  updateExtraItem: (id: string, updates: Partial<ExtraItem>): EditorAction => ({
    type: EDITOR_ACTIONS.UPDATE_EXTRA_ITEM,
    payload: { id, updates },
    timestamp: Date.now(),
    description: 'Update item',
  }),

  deleteExtraItem: (id: string): EditorAction => ({
    type: EDITOR_ACTIONS.DELETE_EXTRA_ITEM,
    payload: id,
    timestamp: Date.now(),
    description: 'Delete item',
  }),

  selectItem: (id: string | null): EditorAction => ({
    type: EDITOR_ACTIONS.SELECT_ITEM,
    payload: id,
    timestamp: Date.now(),
    description: id ? 'Select item' : 'Clear selection',
  }),

  setLoading: (loading: boolean): EditorAction => ({
    type: EDITOR_ACTIONS.SET_LOADING,
    payload: loading,
    timestamp: Date.now(),
    description: loading ? 'Start loading' : 'Stop loading',
  }),

  setError: (error: string | null): EditorAction => ({
    type: EDITOR_ACTIONS.SET_ERROR,
    payload: error,
    timestamp: Date.now(),
    description: error ? 'Set error' : 'Clear error',
  }),

  refreshViewer: (): EditorAction => ({
    type: EDITOR_ACTIONS.REFRESH_VIEWER,
    payload: null,
    timestamp: Date.now(),
    description: 'Refresh PDF viewer',
  }),
};

// Helper function to add action to undo stack
const addToUndoStack = (state: EditorState, action: EditorAction): EditorState => {
  const newUndoStack = [...state.undoStack, action].slice(-50); // Keep max 50 actions
  return {
    ...state,
    undoStack: newUndoStack,
    redoStack: [], // Clear redo stack when new action is performed
  };
};

// Main Reducer
export const editorReducer = (state: EditorState, action: EditorAction): EditorState => {
  switch (action.type) {
    case EDITOR_ACTIONS.SET_PDF:
      return {
        ...state,
        pdf: action.payload.pdf,
        totalPages: action.payload.totalPages,
        currentPage: 1,
        isLoading: false,
        error: null,
      };

    case EDITOR_ACTIONS.SET_CURRENT_PAGE:
      return {
        ...state,
        currentPage: Math.max(1, Math.min(action.payload, state.totalPages)),
      };

    case EDITOR_ACTIONS.SET_SCALE:
      return {
        ...state,
        scale: Math.max(0.5, Math.min(3, action.payload)),
      };

    case EDITOR_ACTIONS.SET_TOOL_MODE:
      return {
        ...state,
        toolMode: action.payload,
        selectedItemId: null, // Clear selection when changing tools
      };

    case EDITOR_ACTIONS.ADD_TEXT_ITEM:
      return addToUndoStack({
        ...state,
        textItems: [...state.textItems, action.payload],
        selectedItemId: action.payload.id,
      }, action);

    case EDITOR_ACTIONS.UPDATE_TEXT_ITEM:
      return addToUndoStack({
        ...state,
        textItems: state.textItems.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
      }, action);

    case EDITOR_ACTIONS.DELETE_TEXT_ITEM:
      return addToUndoStack({
        ...state,
        textItems: state.textItems.filter(item => item.id !== action.payload),
        selectedItemId: state.selectedItemId === action.payload ? null : state.selectedItemId,
      }, action);

    case EDITOR_ACTIONS.ADD_EXTRA_ITEM:
      return addToUndoStack({
        ...state,
        extraItems: [...state.extraItems, action.payload],
        selectedItemId: action.payload.id,
      }, action);

    case EDITOR_ACTIONS.UPDATE_EXTRA_ITEM:
      return addToUndoStack({
        ...state,
        extraItems: state.extraItems.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
      }, action);

    case EDITOR_ACTIONS.DELETE_EXTRA_ITEM:
      return addToUndoStack({
        ...state,
        extraItems: state.extraItems.filter(item => item.id !== action.payload),
        selectedItemId: state.selectedItemId === action.payload ? null : state.selectedItemId,
      }, action);

    case EDITOR_ACTIONS.SELECT_ITEM:
      return {
        ...state,
        selectedItemId: action.payload,
      };

    case EDITOR_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case EDITOR_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case EDITOR_ACTIONS.ADD_UPLOADED_IMAGE:
      return {
        ...state,
        uploadedImages: {
          ...state.uploadedImages,
          [action.payload.id]: action.payload.url,
        },
      };

    case EDITOR_ACTIONS.REMOVE_UPLOADED_IMAGE:
      const newImages = { ...state.uploadedImages };
      delete newImages[action.payload];
      return {
        ...state,
        uploadedImages: newImages,
      };

    case EDITOR_ACTIONS.UNDO:
      if (state.undoStack.length === 0) return state;
      // Implementation for undo would be more complex, involving state snapshots
      return state;

    case EDITOR_ACTIONS.REDO:
      if (state.redoStack.length === 0) return state;
      // Implementation for redo would be more complex, involving state snapshots
      return state;

    case EDITOR_ACTIONS.SET_TEXT_ITEMS:
      return {
        ...state,
        textItems: action.payload,
      };

    case EDITOR_ACTIONS.REFRESH_VIEWER:
      return {
        ...state,
        // Force re-render by incrementing a counter
        refreshCounter: (state.refreshCounter || 0) + 1,
      };

    default:
      return state;
  }
};
