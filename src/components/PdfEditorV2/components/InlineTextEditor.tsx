import React, { useState, useRef, useEffect } from 'react';
import { TextItem } from '../types';
import { useEditor } from '../EditorContext';

interface InlineTextEditorProps {
  textItem: TextItem;
  isSelected?: boolean;
}

export const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  textItem,
  isSelected = false,
}) => {
  const { updateTextItem, addTextItem } = useEditor();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(textItem.str);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  // Update content when textItem changes
  useEffect(() => {
    setContent(textItem.str);
  }, [textItem.str]);

  // Handle double-click to edit
  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  // Handle save
  const handleSave = () => {
    if (content.trim() !== textItem.str) {
      if (textItem.isNew) {
        // If it's already a new item, just update it
        updateTextItem(textItem.id, { str: content });
      } else {
        // If it's an extracted text item, create a new editable item
        const newTextItem = {
          ...textItem,
          str: content,
          isNew: true,
          isEditable: true,
        };
        // Remove the id property to let addTextItem generate a new one
        const { id, ...itemWithoutId } = newTextItem;
        console.log(id);
        
        addTextItem(itemWithoutId);
      }
    }
    setIsEditing(false);
  };

  // Handle cancel
  const handleCancel = () => {
    setContent(textItem.str);
    setIsEditing(false);
  };

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  if (isEditing) {
    // Calculate dynamic width based on actual text measurement
    const getInputWidth = () => {
      if (measureRef.current) {
        const textWidth = measureRef.current.offsetWidth;
        return Math.max(50, textWidth + 20); // Add padding
      }
      // Fallback calculation
      const minWidth = 50;
      const charWidth = textItem.fontSize * 0.6;
      const contentWidth = content.length * charWidth;
      return Math.max(minWidth, contentWidth + 20);
    };

    return (
      <div className="relative">
        {/* Hidden span for measuring text width */}
        <span
          ref={measureRef}
          className="absolute invisible whitespace-nowrap"
          style={{
            fontSize: textItem.fontSize,
            fontFamily: textItem.fontName,
            fontWeight: textItem.fontWeight,
            fontStyle: textItem.fontStyle,
          }}
        >
          {content || 'W'} {/* Use 'W' as minimum width reference */}
        </span>
        
        <input
          ref={inputRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSave();
            } else if (e.key === 'Escape') {
              handleCancel();
            }
          }}
          className="absolute border border-blue-500 px-1 bg-white z-10"
          style={{
            fontSize: textItem.fontSize,
            color: textItem.color,
            fontFamily: textItem.fontName,
            fontWeight: textItem.fontWeight,
            fontStyle: textItem.fontStyle,
            width: `${getInputWidth()}px`,
            minWidth: '50px',
            left: 0,
            top: 0,
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`cursor-pointer select-none transition-all duration-200 ${
        isSelected ? 'bg-blue-100 border border-blue-500' : 'hover:bg-yellow-100 hover:shadow-sm'
      }`}
      style={{
        fontSize: textItem.fontSize,
        color: textItem.color,
        fontFamily: textItem.fontName,
        fontWeight: textItem.fontWeight,
        fontStyle: textItem.fontStyle,
        padding: '2px',
        borderRadius: '2px',
        minWidth: '20px',
        minHeight: '20px',
        whiteSpace: 'nowrap',
      }}
      onDoubleClick={handleDoubleClick}
      title="Double-click to edit"
    >
      {textItem.str}
    </div>
  );
};

// Alias for backward compatibility
export const UserTextItem = InlineTextEditor;
