import React from 'react';

/**
 * MarkdownRenderer component to render markdown text with proper formatting
 * Handles common markdown syntax like **bold**, *italic*, `code`, etc.
 */
interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = "" }) => {
  if (!content) return null;

  const renderMarkdown = (text: string): string => {
    let result = text;

    // Handle code blocks first (```)
    result = result.replace(/```([\s\S]*?)```/g, (match, code) => {
      return `<pre class="bg-gray-100 border rounded-md p-3 my-2 overflow-x-auto"><code class="text-sm font-mono text-gray-800">${code.trim()}</code></pre>`;
    });

    // Handle inline code (`)
    result = result.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono text-gray-800">$1</code>');

    // Handle bold text (**)
    result = result.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>');

    // Handle italic text (*)
    result = result.replace(/(?<!\*)\*(?!\*)([^*]+)(?<!\*)\*(?!\*)/g, '<em class="italic">$1</em>');

    // Handle links [text](url)
    result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">$1</a>');

    // Handle headers
    result = result.replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-4 mb-2 text-gray-800">$1</h3>');
    result = result.replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold mt-4 mb-2 text-gray-800">$1</h2>');
    result = result.replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-2 text-gray-900">$1</h1>');

    // Convert list items first
    result = result.replace(/^[*-] (.*)$/gm, 'LIST_ITEM:$1');
    result = result.replace(/^\d+\. (.*)$/gm, 'NUMBERED_ITEM:$1');

    // Split by double line breaks to handle paragraphs
    const sections = result.split(/\n\n+/);
    
    const processedSections = sections.map(section => {
      const lines = section.split('\n');
      
      // Check if this section contains list items
      const hasListItems = lines.some(line => line.startsWith('LIST_ITEM:'));
      const hasNumberedItems = lines.some(line => line.startsWith('NUMBERED_ITEM:'));
      
      if (hasListItems) {
        const listItems = lines
          .filter(line => line.startsWith('LIST_ITEM:'))
          .map(line => `<li class="mb-1">${line.replace('LIST_ITEM:', '')}</li>`)
          .join('');
        return `<ul class="list-disc ml-6 mb-4">${listItems}</ul>`;
      } else if (hasNumberedItems) {
        const listItems = lines
          .filter(line => line.startsWith('NUMBERED_ITEM:'))
          .map(line => `<li class="mb-1">${line.replace('NUMBERED_ITEM:', '')}</li>`)
          .join('');
        return `<ol class="list-decimal ml-6 mb-4">${listItems}</ol>`;
      } else {
        // Regular paragraph or header
        const processedLines = lines.join('<br>');
        if (processedLines.startsWith('<h') || processedLines.includes('<pre') || processedLines.includes('<code')) {
          return processedLines;
        } else if (processedLines.trim()) {
          return `<p class="mb-3">${processedLines}</p>`;
        }
        return '';
      }
    });

    result = processedSections.filter(section => section.trim()).join('');

    // Clean up any remaining markers
    result = result.replace(/LIST_ITEM:/g, '');
    result = result.replace(/NUMBERED_ITEM:/g, '');

    return result;
  };

  return (
    <div 
      className={`prose prose-sm max-w-none ${className}`}
      dangerouslySetInnerHTML={{ 
        __html: renderMarkdown(content) 
      }} 
    />
  );
};

export default MarkdownRenderer;
