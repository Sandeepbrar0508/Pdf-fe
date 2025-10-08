// TypeScript interfaces for React D3 Tree Mind Map integration

export interface MindMapNode {
  name: string;
  attributes?: {
    type?: 'root' | 'section' | 'item';
    description?: string;
    department?: string;
    [key: string]: any;
  };
  children?: MindMapNode[];
}

export interface HierarchicalMindMapResponse {
  doc_id: string;
  mindmap_tree: MindMapNode;
  document_info: {
    source_count?: number;
    search_successful?: boolean;
    status?: string;
    error?: string;
  };
}

export interface StreamingMindMapEvent {
  status: 'processing' | 'searching' | 'generating' | 'structuring' | 'complete' | 'error';
  message?: string;
  doc_id: string;
  mindmap_tree?: MindMapNode;
  source_count?: number;
  error?: string;
}

export interface MindMapApiConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

export interface ReactD3TreeConfig {
  orientation?: 'vertical' | 'horizontal';
  translate?: { x: number; y: number };
  separation?: { siblings: number; nonSiblings: number };
  zoom?: number;
  scaleExtent?: { min: number; max: number };
  nodeSize?: { x: number; y: number };
  collapsible?: boolean;
  shouldCollapseNeighborNodes?: boolean;
}

export interface CustomNodeProps {
  nodeDatum: {
    name: string;
    attributes?: {
      type?: string;
      description?: string;
      department?: string;
      [key: string]: any;
    };
    children?: any[];
    __rd3t?: {
      id: string;
      depth: number;
      collapsed?: boolean;
    };
  };
  toggleNode: () => void;
  hierarchyPointNode: any;
}

export interface MindMapVisualizationProps {
  docId: string;
  className?: string;
  useStreaming?: boolean;
  apiBaseUrl?: string;
  config?: ReactD3TreeConfig;
  onError?: (error: string) => void;
  onSuccess?: (data: HierarchicalMindMapResponse) => void;
  onStatusChange?: (status: string) => void;
}

export interface MindMapHookOptions {
  docId: string;
  useStreaming?: boolean;
  apiBaseUrl?: string;
  autoFetch?: boolean;
  onError?: (error: string) => void;
  onSuccess?: (data: HierarchicalMindMapResponse) => void;
}

export interface MindMapHookReturn {
  treeData: MindMapNode | null;
  loading: boolean;
  error: string | null;
  status: string;
  refetch: () => Promise<void>;
  reset: () => void;
}

// Utility type for converting between different mind map formats
export interface MarkdownMindMapData {
  content: string;
  title?: string;
  sections: {
    title: string;
    items: {
      title: string;
      description?: string;
    }[];
  }[];
}

// Error types for better error handling
export class MindMapApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'MindMapApiError';
  }
}

export class MindMapStreamingError extends Error {
  constructor(
    message: string,
    public eventData?: any
  ) {
    super(message);
    this.name = 'MindMapStreamingError';
  }
}

// Default configurations
export const DEFAULT_TREE_CONFIG: ReactD3TreeConfig = {
  orientation: 'vertical',
  translate: { x: 400, y: 100 },
  separation: { siblings: 2, nonSiblings: 2.5 },
  zoom: 0.8,
  scaleExtent: { min: 0.3, max: 2 },
  nodeSize: { x: 200, y: 150 },
  collapsible: true,
  shouldCollapseNeighborNodes: false,
};
