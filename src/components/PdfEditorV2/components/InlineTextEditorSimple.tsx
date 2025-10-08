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
  const { updateTextItem } = useEditor();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(textItem.str);
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle double-click to edit
  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  // Handle save
  const handleSave = () => {
    updateTextItem(textItem.id, { str: content });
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
    return (
      <div
        className="absolute"
        style={{
          left: textItem.x,
          top: textItem.y,
          fontSize: textItem.fontSize,
          color: textItem.color,
          fontFamily: textItem.fontName,
        }}
      >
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
          className="border border-blue-500 px-1"
          style={{
            fontSize: textItem.fontSize,
            color: textItem.color,
            fontFamily: textItem.fontName,
            minWidth: '50px',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`absolute cursor-pointer select-none ${
        isSelected ? 'bg-blue-100 border border-blue-500' : 'hover:bg-gray-100'
      }`}
      style={{
        left: textItem.x,
        top: textItem.y,
        fontSize: textItem.fontSize,
        color: textItem.color,
        fontFamily: textItem.fontName,
      }}
      onDoubleClick={handleDoubleClick}
    >
      {textItem.str}
    </div>
  );
};

// Simple user text item component (for backward compatibility)
export const UserTextItem = InlineTextEditor;
