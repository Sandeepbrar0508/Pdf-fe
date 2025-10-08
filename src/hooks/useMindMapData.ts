import { useState, useEffect } from 'react';

interface TreeNode {
  name: string;
  children?: TreeNode[];
}

interface MindMapData {
  data: TreeNode | null;
  isLoading: boolean;
  error: string | null;
}

export function useMindMapData(docId: string, useStreaming: boolean = false): MindMapData {
  const [data, setData] = useState<TreeNode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const API_BASE_URL = process.env.NEXT_PUBLIC_PYTHON_API_URL ;

  useEffect(() => {
    console.log(useStreaming);
    
    if (!docId) {
      return;
    }

    const fetchMindMap = async () => {
      setIsLoading(true);
      setError(null);

      try {

        
        const response = await fetch(`${API_BASE_URL}/api/v1/mindmap/tree`, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ doc_id: docId }),
        });


        if (!response.ok) {
          throw new Error(`Failed to fetch mind map: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        console.log('🔍 API Response:', result);
        
        // Extract the tree data from the response
        const treeData = result.mindmap_tree || result;
        console.log('🌳 Tree data:', treeData);
        
        setData(treeData);
      } catch (error: any) {
        console.error('❌ Error fetching mind map:', error);
        setError(error.message || 'Failed to fetch mind map data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMindMap();
  }, [docId]);

  return { data, isLoading, error };
}