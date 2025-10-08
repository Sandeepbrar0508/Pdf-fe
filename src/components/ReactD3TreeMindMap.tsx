'use client';

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import Tree from 'react-d3-tree';
import { useMindMapData } from '../hooks/useMindMapData';
import { 
  MindMapVisualizationProps, 
} from '../types/mindmap';
import '../styles/ReactD3TreeMindMap.css';

const ReactD3TreeMindMap: React.FC<MindMapVisualizationProps> = ({
  docId,
  className = '',
  useStreaming = false,
  onStatusChange
}) => {
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const treeContainer = useRef<HTMLDivElement>(null);
  const fullscreenContainer = useRef<HTMLDivElement>(null);

    // Use custom hook for data management
  const {
    data: treeData,
    isLoading: loading,
    error
  } = useMindMapData(docId, useStreaming);

  // Create refetch function to match expected interface
  const refetch = useCallback(() => {
    // Force re-render by changing a dependency or clearing cache
    window.location.reload();
  }, []);

  // Download mindmap as PNG - Fixed for security constraints
//   const downloadMindmap = useCallback(() => {
//     const container = isFullscreen ? fullscreenContainer.current : treeContainer.current;
//     if (!container) return;

//     const svgElement = container.querySelector('svg');
//     if (!svgElement) return;

//     try {
//       // Clone the SVG to avoid modifying the original
//       const svgClone = svgElement.cloneNode(true) as SVGElement;
      
//       // Get SVG dimensions
//       const svgRect = svgElement.getBoundingClientRect();
//       const width = svgRect.width || 1200;
//       const height = svgRect.height || 800;
      
//       // Set explicit dimensions on the clone
//       svgClone.setAttribute('width', width.toString());
//       svgClone.setAttribute('height', height.toString());
//       svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      
//       // Convert foreign objects to native SVG elements to avoid security issues
//       const foreignObjects = svgClone.querySelectorAll('foreignObject');
//       foreignObjects.forEach((foreignObj, index) => {
//         // Get the text content from the foreign object
//         const textContent = foreignObj.textContent || '';
//         const x = parseFloat(foreignObj.getAttribute('x') || '0');
//         const y = parseFloat(foreignObj.getAttribute('y') || '0');
        
//         // Create a text element to replace the foreign object
//         const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
//         textElement.setAttribute('x', (x + 120).toString()); // Center the text
//         textElement.setAttribute('y', (y + 20).toString());
//         textElement.setAttribute('text-anchor', 'middle');
//         textElement.setAttribute('font-family', 'Arial, sans-serif');
//         textElement.setAttribute('font-size', '14');
//         textElement.setAttribute('fill', '#2d3748');
        
//         // Split text into multiple lines if needed
//         const words = textContent.trim().split(' ');
//         if (words.length > 3) {
//           // Create multiple tspan elements for long text
//           const line1 = words.slice(0, 3).join(' ');
//           const line2 = words.slice(3, 6).join(' ');
          
//           const tspan1 = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
//           tspan1.setAttribute('x', (x + 120).toString());
//           tspan1.setAttribute('dy', '0');
//           tspan1.textContent = line1;
          
//           if (line2) {
//             const tspan2 = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
//             tspan2.setAttribute('x', (x + 120).toString());
//             tspan2.setAttribute('dy', '16');
//             tspan2.textContent = line2;
//             textElement.appendChild(tspan1);
//             textElement.appendChild(tspan2);
//           } else {
//             textElement.appendChild(tspan1);
//           }
//         } else {
//           textElement.textContent = textContent;
//         }
        
//         // Replace foreign object with text element
//         foreignObj.parentNode?.replaceChild(textElement, foreignObj);
//       });
      
//       // Serialize the cleaned SVG
//       const serializer = new XMLSerializer();
//       const svgString = serializer.serializeToString(svgClone);
      
//       // Create a blob and download it as SVG (fallback) or convert to PNG
//       const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      
//       // Try to convert to PNG using a clean approach
//       const canvas = document.createElement('canvas');
//       const ctx = canvas.getContext('2d');
//       canvas.width = width;
//       canvas.height = height;
      
//       // Set white background
//       if (ctx) {
//         ctx.fillStyle = 'white';
//         ctx.fillRect(0, 0, width, height);
//       }
      
//       const img = new Image();
//       const url = URL.createObjectURL(blob);
      
//       img.onload = () => {
//         try {
//           ctx?.drawImage(img, 0, 0);
          
//           // Try to export as PNG
//           canvas.toBlob((pngBlob) => {
//             if (pngBlob) {
//               const downloadLink = document.createElement('a');
//               downloadLink.download = `mindmap-${docId || 'document'}.png`;
//               downloadLink.href = URL.createObjectURL(pngBlob);
//               downloadLink.click();
//               URL.revokeObjectURL(downloadLink.href);
//             } else {
//               // Fallback to SVG download
//               downloadAsSVG(blob);
//             }
//           }, 'image/png', 1.0);
          
//         } catch (canvasError) {
//           console.warn('Canvas export failed, falling back to SVG:', canvasError);
//           downloadAsSVG(blob);
//         } finally {
//           URL.revokeObjectURL(url);
//         }
//       };
      
//       img.onerror = () => {
//         console.warn('Image load failed, falling back to SVG download');
//         downloadAsSVG(blob);
//         URL.revokeObjectURL(url);
//       };
      
//       // Function to download as SVG fallback
//       const downloadAsSVG = (svgBlob: Blob) => {
//         const downloadLink = document.createElement('a');
//         downloadLink.download = `mindmap-${docId || 'document'}.svg`;
//         downloadLink.href = URL.createObjectURL(svgBlob);
//         downloadLink.click();
//         URL.revokeObjectURL(downloadLink.href);
//       };
      
//       img.src = url;
      
//     } catch (error) {
//       console.error('Download failed:', error);
      
//       // Ultimate fallback: download the SVG source directly
//       try {
//         const svgData = new XMLSerializer().serializeToString(svgElement);
//         const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
//         const url = URL.createObjectURL(blob);
        
//         const downloadLink = document.createElement('a');
//         downloadLink.download = `mindmap-${docId || 'document'}.svg`;
//         downloadLink.href = url;
//         downloadLink.click();
        
//         URL.revokeObjectURL(url);
//       } catch (fallbackError) {
//         console.error('All download methods failed:', fallbackError);
//         alert('Download failed. Please try taking a screenshot instead.');
//       }
//     }
//   }, [isFullscreen, docId]);

  // Toggle fullscreen mode
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
    // Reset view when entering/exiting fullscreen
    setTimeout(() => {
      const container = !isFullscreen ? fullscreenContainer.current : treeContainer.current;
      if (container) {
        const dimensions = container.getBoundingClientRect();
        setTranslate({
          x: dimensions.width / 2,
          y: dimensions.height / 2
        });
        setZoom(0.8); // Start slightly zoomed out in fullscreen
      }
    }, 100);
  }, [isFullscreen]);

  // Handle escape key for fullscreen exit
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    
    if (isFullscreen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isFullscreen]);

  const status = loading ? 'Loading mind map...' : null;

  // Center the tree when data changes
  useEffect(() => {
    if (treeData && treeContainer.current) {
      const dimensions = treeContainer.current.getBoundingClientRect();
      setTranslate({
        x: dimensions.width / 2,
        y: dimensions.height / 2
      });
      setZoom(1);
    }
  }, [treeData]);

  // Update status change callback
  useEffect(() => {
    if (onStatusChange && status) {
      onStatusChange(status);
    }
  }, [status, onStatusChange]);

  const nodeSize = useMemo(() => ({
    x: orientation === 'horizontal' ? (isFullscreen ? 400 : 350) : (isFullscreen ? 320 : 280),
    y: orientation === 'horizontal' ? (isFullscreen ? 220 : 180) : (isFullscreen ? 240 : 200)
  }), [orientation, isFullscreen]);

  // Professional custom node renderer matching the MindmapViewer design
  const renderCustomNodeElement = useCallback((rd3tProps: any) => {
    const { nodeDatum, toggleNode } = rd3tProps;
    const isRoot = !nodeDatum.__rd3t?.parent;
    const hasChildren = nodeDatum.children && nodeDatum.children.length > 0;
    
    // Determine node size and color based on level
    // const level = nodeDatum.attributes?.level || (isRoot ? 1 : 2);
    const depth = nodeDatum.attributes?.depth || 0;
    
    // Dynamic sizing based on hierarchy level
    let circleRadius = 25;
    let fontSize = '1rem';
    let circleColor = '#2d3748';
    
    if (isRoot) {
      circleRadius = 35;
      fontSize = '1.1rem';
      circleColor = '#1a202c';
    } else if (depth === 1) {
      circleRadius = 30;
      fontSize = '1rem';
      circleColor = '#2d3748';
    } else if (depth === 2) {
      circleRadius = 26;
      fontSize = '0.95rem';
      circleColor = '#4a5568';
    } else if (depth === 3) {
      circleRadius = 22;
      fontSize = '0.9rem';
      circleColor = '#718096';
    } else if (depth >= 4) {
      circleRadius = 18;
      fontSize = '0.85rem';
      circleColor = '#a0aec0';
    }
    
    // Color coding for different types of nodes
    if (nodeDatum.attributes?.type === 'section') {
      circleColor = '#3182ce';
    } else if (nodeDatum.attributes?.type?.includes('subsection')) {
      circleColor = '#38a169';
    } else if (nodeDatum.attributes?.type === 'item') {
      circleColor = '#ed8936';
    } else if (nodeDatum.attributes?.type?.includes('nested-item')) {
      circleColor = '#9f7aea';
    }
    
    return (
      <g className="custom-node">
        {/* Main node circle with dynamic sizing */}
        <circle
          r={circleRadius}
          fill={circleColor}
          onClick={toggleNode}
          style={{ cursor: hasChildren ? 'pointer' : 'default' }}
          className="node-circle"
        />
        
        {/* Plus/minus icon for expandable nodes */}
        {hasChildren && (
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fill="white"
            fontSize="14"
            fontWeight="bold"
            onClick={toggleNode}
            style={{ cursor: 'pointer', pointerEvents: 'none' }}
          >
            {nodeDatum._children ? '+' : '−'}
          </text>
        )}
        
        {/* Node label positioned below the circle with dynamic sizing */}
        <foreignObject
          x={-120}
          y={circleRadius + 12}
          width={240}
          height={150}
        >
          <div className="node-label-container">
            <div 
              className="node-title"
              style={{ 
                fontSize: fontSize,
                fontWeight: depth <= 2 ? '600' : '500',
                color: depth <= 1 ? '#1a202c' : '#2d3748'
              }}
            >
              {nodeDatum.name}
            </div>
            
            {/* Additional details with hierarchy awareness */}
            {nodeDatum.attributes && (
              <div className="node-details">
                {nodeDatum.attributes.department && depth <= 3 && (
                  <div className="node-detail">
                    {nodeDatum.attributes.department}
                  </div>
                )}
                
                {nodeDatum.attributes.type && depth <= 2 && nodeDatum.attributes.type !== 'section' && nodeDatum.attributes.type !== 'subsection' && (
                  <div className="node-detail" style={{ fontSize: '0.75rem' }}>
                    {nodeDatum.attributes.type}
                  </div>
                )}
                
                {nodeDatum.attributes.description && (
                  <div 
                    className="node-detail description"
                    style={{ 
                      fontSize: depth <= 2 ? '0.8rem' : '0.75rem',
                      maxWidth: '220px',
                      wordWrap: 'break-word'
                    }}
                  >
                    {nodeDatum.attributes.description.length > 80 
                      ? nodeDatum.attributes.description.substring(0, 80) + '...'
                      : nodeDatum.attributes.description
                    }
                  </div>
                )}
              </div>
            )}
          </div>
        </foreignObject>
      </g>
    );
  }, []);

  if (loading) {
    return (
      <div className="mindmap-container loading">
        <div className="loading-spinner"></div>
        <p>Generating mindmap with AI...</p>
        <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#6b7280', textAlign: 'center' }}>
          <div>{status || 'Processing document...'}</div>
          {useStreaming && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
              Using real-time streaming for better progress tracking
            </div>
          )}
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
            ⏰ This may take 30-60 seconds for large documents
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    const isTimeoutError = error.includes('timeout') || error.includes('longer than expected');
    
    return (
      <div className="mindmap-container error">
        <div className="error-message">
          <h3>{isTimeoutError ? 'Generation Timeout' : 'Error generating mindmap'}</h3>
          <p>{error}</p>
          
          {isTimeoutError && (
            <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
              <p><strong>Solutions:</strong></p>
              <ul style={{ textAlign: 'left', marginTop: '0.5rem' }}>
                <li>Try the streaming mode for better progress tracking</li>
                <li>Ensure your document is properly uploaded and indexed</li>
                <li>For very large documents, consider breaking them into smaller sections</li>
                <li>Check your internet connection</li>
              </ul>
            </div>
          )}
          
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              onClick={() => refetch()}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              🔄 Retry
            </button>
            
            {!useStreaming && (
              <button
                onClick={() => {
                  // Switch to streaming mode and retry
                  window.location.reload(); // Simple way to switch mode
                }}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                📡 Try Streaming Mode
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!treeData) {
    return (
      <div className="mindmap-container empty">
        <div className="empty-state">
          <h3>No mindmap data</h3>
          <p>Document analysis in progress. Please wait or try refreshing.</p>
          <button
            onClick={refetch}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  // Render mindmap tree component
  const renderMindmapTree = () => (
    <div ref={isFullscreen ? fullscreenContainer : treeContainer} className="tree-container">
      <Tree
        data={treeData}
        translate={translate}
        zoom={zoom}
        nodeSize={nodeSize}
        renderCustomNodeElement={renderCustomNodeElement}
        orientation={orientation}
        pathFunc="step"
        separation={{ siblings: isFullscreen ? 2.2 : 1.8, nonSiblings: isFullscreen ? 3.0 : 2.5 }}
        pathClassFunc={() => 'custom-link'}
        transitionDuration={600}
        depthFactor={orientation === 'horizontal' ? (isFullscreen ? 380 : 320) : (isFullscreen ? 280 : 240)}
        enableLegacyTransitions={true}
        scaleExtent={{ min: 0.1, max: 3 }}
        collapsible={true}
      />
    </div>
  );

  // Render control buttons
  const renderControls = () => (
    <div className={`mindmap-controls ${isFullscreen ? 'fullscreen-controls' : ''}`}>
      <button
        onClick={() => {
          setOrientation(orientation === 'horizontal' ? 'vertical' : 'horizontal');
          // Re-center the tree after orientation change
          setTimeout(() => {
            const container = isFullscreen ? fullscreenContainer.current : treeContainer.current;
            if (container) {
              const dimensions = container.getBoundingClientRect();
              setTranslate({
                x: dimensions.width / 2,
                y: dimensions.height / 2
              });
            }
          }, 100);
        }}
        title={`Switch to ${orientation === 'horizontal' ? 'Vertical' : 'Horizontal'} Layout`}
      >
        {orientation === 'horizontal' ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8V4m0 0h4M3 4l4 4"/><path d="M21 16v4m0 0h-4m4 0-4-4"/><path d="M3 16v4m0 0h4M3 20l4-4"/><path d="M21 8V4m0 0h-4m4 0-4 4"/></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>
        )}
      </button>
      <button onClick={() => setZoom(zoom * 1.2)} title="Zoom In">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/></svg>
      </button>
      <button onClick={() => setZoom(zoom * 0.8)} title="Zoom Out">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/></svg>
      </button>
      <button onClick={() => setZoom(1)} title="Reset View">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
      </button>
      {/* <button
        onClick={() => {
          const container = isFullscreen ? fullscreenContainer.current : treeContainer.current;
          if (container) {
            const dimensions = container.getBoundingClientRect();
            setTranslate({
              x: dimensions.width / 2,
              y: dimensions.height / 2
            });
          }
        }}
        title="Center Tree"
      >
        📍
      </button> */}
      <button
        onClick={toggleFullscreen}
        title={isFullscreen ? "Exit Fullscreen" : "View Fullscreen"}
        className="fullscreen-btn"
      >
        {isFullscreen ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
        )}
      </button>
      {/* <button
        onClick={downloadMindmap}
        title="Download as PNG"
        className="download-btn"
      >
        💾
      </button> */}
      {/* <button
        onClick={refetch}
        disabled={loading}
        title="Refresh Mind Map"
      >
        🔄
      </button> */}
    </div>
  );

  // Fullscreen modal
  if (isFullscreen) {
    return (
      <div className="mindmap-fullscreen-overlay">
        <div className="mindmap-fullscreen-container">
          <div className="fullscreen-header">
            <h2>Mind Map - Full Screen View</h2>
            <button 
              className="close-fullscreen-btn"
              onClick={() => setIsFullscreen(false)}
              title="Close Fullscreen (ESC)"
            >
              ✕
            </button>
          </div>
          {renderControls()}
          {renderMindmapTree()}
        </div>
      </div>
    );
  }

  return (
    <div className={`mindmap-container ${className}`}>
      {renderControls()}
      {renderMindmapTree()}
    </div>
  );
};

export default ReactD3TreeMindMap;