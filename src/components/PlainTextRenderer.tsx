import React from 'react';

/**
 * PlainTextRenderer component to render plain text with proper formatting.
 * Handles line breaks and applies beautiful CSS styling.
 */
interface PlainTextRendererProps {
  content: string;
  className?: string;
}

const PlainTextRenderer: React.FC<PlainTextRendererProps> = ({ content, className = "" }) => {
  if (!content) return null;

  // Helper function to process bold text and other inline formatting
  const processInlineFormatting = (text: string) => {
    const parts = [];
    let currentIndex = 0;
    
    // Combine both patterns to process them in order
    const combinedRegex = /(`[^`]+`|\*\*.*?\*\*)/g;
    let match;
    
    while ((match = combinedRegex.exec(text)) !== null) {
      // Add text before the formatting
      if (match.index > currentIndex) {
        parts.push(text.substring(currentIndex, match.index));
      }
      
      const matchedText = match[1];
      if (matchedText.startsWith('`') && matchedText.endsWith('`')) {
        // Inline code
        const codeText = matchedText.slice(1, -1);
        parts.push(
          <code key={`code-${match.index}`} className="bg-gray-100 text-red-600 px-1 py-0.5 rounded text-sm font-mono">
            {codeText}
          </code>
        );
      } else if (matchedText.startsWith('**') && matchedText.endsWith('**')) {
        // Bold text
        const boldText = matchedText.slice(2, -2);
        parts.push(
          <strong key={`bold-${match.index}`} className="font-bold text-gray-900">
            {boldText}
          </strong>
        );
      }
      
      currentIndex = match.index + match[0].length;
    }
    
    // Add remaining text after the last match
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }
    
    return parts.length > 0 ? parts : [text];
  };

  const formatContent = (text: string) => {
    const lines = text.split('\n');
    const result = [];
    let i = 0;
    
    while (i < lines.length) {
      const line = lines[i];
      const trimmedLine = line.trim();
      
      // Handle code blocks (```)
      if (trimmedLine.startsWith('```')) {
        // Extract language if specified
        const language = trimmedLine.substring(3).trim() || 'text';
        const codeLines = [];
        i++; // Move to next line after opening ```
        
        // Collect all lines until closing ```
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        
        // Add the code block
        result.push(
          <div key={`code-block-${i}`} className="my-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
              {language !== 'text' && (
                <div className="bg-gray-100 px-3 py-1 text-xs text-gray-600 font-mono border-b border-gray-200">
                  {language}
                </div>
              )}
              <pre className="bg-gray-50 p-4 overflow-x-auto">
                <code className="text-sm font-mono text-gray-800 leading-relaxed">
                  {codeLines.join('\n')}
                </code>
              </pre>
            </div>
          </div>
        );
        
        i++; // Skip the closing ```
        continue;
      }
      
      // Handle empty lines
      if (trimmedLine === '') {
        result.push(<br key={i} />);
        i++;
        continue;
      }
      
      // Handle markdown headers (## for h2, ### for h3)
      if (trimmedLine.startsWith('## ')) {
        const headerText = trimmedLine.substring(3);
        result.push(
          <div key={i} className="text-xl font-bold text-gray-900 mt-6 mb-3 border-b-2 border-blue-500 pb-2">
            {processInlineFormatting(headerText)}
          </div>
        );
        i++;
        continue;
      }
      
      if (trimmedLine.startsWith('### ')) {
        const headerText = trimmedLine.substring(4);
        result.push(
          <div key={i} className="text-lg font-semibold text-gray-800 mt-4 mb-2">
            {processInlineFormatting(headerText)}
          </div>
        );
        i++;
        continue;
      }
      
      // Section headers (all caps)
      if (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length > 5 && !trimmedLine.startsWith('-')) {
        result.push(
          <div key={i} className="text-lg font-bold text-gray-900 mt-4 mb-2 border-b border-gray-200 pb-1">
            {processInlineFormatting(trimmedLine)}
          </div>
        );
        i++;
        continue;
      }
      
      // Sub-headers (ending with colon)
      if (trimmedLine.endsWith(':') && !trimmedLine.startsWith('-')) {
        result.push(
          <div key={i} className="text-base font-semibold text-gray-800 mt-3 mb-1">
            {processInlineFormatting(trimmedLine)}
          </div>
        );
        i++;
        continue;
      }
      
      // Bullet points (- prefix)
      if (trimmedLine.startsWith('- ')) {
        const bulletText = trimmedLine.substring(2);
        result.push(
          <div key={i} className="flex items-start ml-4 mb-1">
            <span className="text-blue-500 mr-2 mt-1">•</span>
            <span className="text-gray-700 leading-relaxed">
              {processInlineFormatting(bulletText)}
            </span>
          </div>
        );
        i++;
        continue;
      }
      
      // Numbered lists (1. prefix)
      const numberedMatch = trimmedLine.match(/^(\d+)\.\s+(.+)/);
      if (numberedMatch) {
        const [, number, listText] = numberedMatch;
        result.push(
          <div key={i} className="flex items-start ml-4 mb-1">
            <span className="text-blue-600 mr-2 mt-1 font-semibold">{number}.</span>
            <span className="text-gray-700 leading-relaxed">
              {processInlineFormatting(listText)}
            </span>
          </div>
        );
        i++;
        continue;
      }
      
      // Regular paragraphs
      result.push(
        <div key={i} className="text-[var(--text-light)] leading-relaxed break-all">
          {processInlineFormatting(trimmedLine)}
        </div>
      );
      i++;
    }
    
    return result;
  };

  return (
    <div className={`max-w-none ${className}`}>
      {formatContent(content)}
    </div>
  );
};

export default PlainTextRenderer;

