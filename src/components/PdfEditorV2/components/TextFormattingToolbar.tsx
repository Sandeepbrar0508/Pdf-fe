import React, { useCallback } from 'react';
import { TextItem } from '../types';
import { useEditor } from '../EditorContext';

interface TextFormattingToolbarProps {
  textItem: TextItem;
  onClose: () => void;
}

const FONT_FAMILIES = [
  'Arial',
  'Helvetica',
  'Times New Roman',
  'Georgia',
  'Courier New',
  'Verdana',
  'Trebuchet MS',
  'Comic Sans MS',
  'Impact',
  'Lucida Console',
  'Tahoma',
  'Palatino Linotype',
  'Segoe UI',
  'Roboto',
  'Open Sans',
  'Lato',
  'Poppins',
  'Montserrat',
  'Noto Sans',
  'Ubuntu',
];

const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 44, 48, 54, 60, 66, 72];

const PRESET_COLORS = [
  '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  '#008000', '#FFC0CB', '#A52A2A', '#808080', '#000080',
];

export const TextFormattingToolbar: React.FC<TextFormattingToolbarProps> = ({
  textItem,
  onClose,
}) => {
  const { updateTextItem, deleteTextItem } = useEditor();

  // Update functions
  const updateProperty = useCallback((property: keyof TextItem, value: any) => {
    updateTextItem(textItem.id, { [property]: value });
  }, [textItem.id, updateTextItem]);

  const toggleBold = useCallback(() => {
    const newWeight = textItem.fontWeight === 'bold' ? 'normal' : 'bold';
    updateProperty('fontWeight', newWeight);
  }, [textItem.fontWeight, updateProperty]);

  const toggleItalic = useCallback(() => {
    const newStyle = textItem.fontStyle === 'italic' ? 'normal' : 'italic';
    updateProperty('fontStyle', newStyle);
  }, [textItem.fontStyle, updateProperty]);

  const increaseFontSize = useCallback(() => {
    const currentIndex = FONT_SIZES.findIndex(size => size >= textItem.fontSize);
    const nextIndex = Math.min(currentIndex + 1, FONT_SIZES.length - 1);
    updateProperty('fontSize', FONT_SIZES[nextIndex]);
  }, [textItem.fontSize, updateProperty]);

  const decreaseFontSize = useCallback(() => {
    const currentIndex = FONT_SIZES.findIndex(size => size >= textItem.fontSize);
    const prevIndex = Math.max(currentIndex - 1, 0);
    updateProperty('fontSize', FONT_SIZES[prevIndex]);
  }, [textItem.fontSize, updateProperty]);

  const handleDelete = useCallback(() => {
    deleteTextItem(textItem.id);
    onClose();
  }, [textItem.id, deleteTextItem, onClose]);

  // Position calculation
  const toolbarStyle: React.CSSProperties = {
    position: 'absolute',
    left: textItem.x,
    top: textItem.y - 50,
    transform: 'translateY(-100%)',
    backgroundColor: '#ffffff',
    border: '1px solid #e1e5e9',
    borderRadius: '8px',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    zIndex: 1001,
    fontSize: '14px',
    whiteSpace: 'nowrap',
  };

  return (
    <div style={toolbarStyle} className="text-formatting-toolbar">
      {/* Font Family */}
      <select
        value={textItem.fontName}
        onChange={(e) => updateProperty('fontName', e.target.value)}
        className="toolbar-select"
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          fontSize: '12px',
          minWidth: '120px',
        }}
      >
        {FONT_FAMILIES.map(font => (
          <option key={font} value={font} style={{ fontFamily: font }}>
            {font}
          </option>
        ))}
      </select>

      {/* Font Size */}
      <select
        value={textItem.fontSize}
        onChange={(e) => updateProperty('fontSize', parseInt(e.target.value))}
        className="toolbar-select"
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          fontSize: '12px',
          width: '60px',
        }}
      >
        {FONT_SIZES.map(size => (
          <option key={size} value={size}>{size}</option>
        ))}
      </select>

      {/* Font Size Controls */}
      <button
        onClick={decreaseFontSize}
        className="toolbar-button"
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: '#f8f9fa',
          cursor: 'pointer',
          fontSize: '12px',
        }}
        title="Decrease font size"
      >
        T-
      </button>
      
      <button
        onClick={increaseFontSize}
        className="toolbar-button"
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: '#f8f9fa',
          cursor: 'pointer',
          fontSize: '12px',
        }}
        title="Increase font size"
      >
        T+
      </button>

      {/* Bold */}
      <button
        onClick={toggleBold}
        className={`toolbar-button ${textItem.fontWeight === 'bold' ? 'active' : ''}`}
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: textItem.fontWeight === 'bold' ? '#007bff' : '#f8f9fa',
          color: textItem.fontWeight === 'bold' ? 'white' : 'black',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '12px',
        }}
        title="Bold"
      >
        B
      </button>

      {/* Italic */}
      <button
        onClick={toggleItalic}
        className={`toolbar-button ${textItem.fontStyle === 'italic' ? 'active' : ''}`}
        style={{
          border: '1px solid #ccc',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: textItem.fontStyle === 'italic' ? '#007bff' : '#f8f9fa',
          color: textItem.fontStyle === 'italic' ? 'white' : 'black',
          cursor: 'pointer',
          fontStyle: 'italic',
          fontSize: '12px',
        }}
        title="Italic"
      >
        I
      </button>

      {/* Color Picker */}
      <div style={{ position: 'relative' }}>
        <input
          type="color"
          value={textItem.color}
          onChange={(e) => updateProperty('color', e.target.value)}
          style={{
            width: '32px',
            height: '32px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '0',
          }}
          title="Text color"
        />
      </div>

      {/* Preset Colors */}
      <div style={{ display: 'flex', gap: '2px', marginLeft: '4px' }}>
        {PRESET_COLORS.slice(0, 5).map(color => (
          <button
            key={color}
            onClick={() => updateProperty('color', color)}
            style={{
              width: '20px',
              height: '20px',
              backgroundColor: color,
              border: textItem.color === color ? '2px solid #007bff' : '1px solid #ccc',
              borderRadius: '2px',
              cursor: 'pointer',
              padding: '0',
            }}
            title={`Set color to ${color}`}
          />
        ))}
      </div>

      {/* Background Color */}
      <div style={{ marginLeft: '8px' }}>
        <input
          type="color"
          value={textItem.backgroundColor || '#transparent'}
          onChange={(e) => updateProperty('backgroundColor', e.target.value)}
          style={{
            width: '32px',
            height: '32px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '0',
          }}
          title="Background color"
        />
      </div>

      {/* Separator */}
      <div
        style={{
          width: '1px',
          height: '24px',
          backgroundColor: '#ccc',
          margin: '0 8px',
        }}
      />

      {/* Delete Button */}
      <button
        onClick={handleDelete}
        className="toolbar-button delete"
        style={{
          border: '1px solid #dc3545',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: '#dc3545',
          color: 'white',
          cursor: 'pointer',
          fontSize: '12px',
        }}
        title="Delete text"
      >
        🗑️
      </button>

      {/* Close Button */}
      <button
        onClick={onClose}
        className="toolbar-button close"
        style={{
          border: '1px solid #6c757d',
          borderRadius: '4px',
          padding: '4px 8px',
          backgroundColor: '#6c757d',
          color: 'white',
          cursor: 'pointer',
          fontSize: '12px',
          marginLeft: '4px',
        }}
        title="Close toolbar"
      >
        ✕
      </button>
    </div>
  );
};
