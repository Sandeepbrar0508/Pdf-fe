// floatingToolbar.tsx
import React, { useState } from "react";

const fonts = ["Arial", "Times New Roman", "Courier New", "Georgia", "Verdana", "Dancing Script", "Pacifico", "Great Vibes", "Allura"];

const SelectionToolbar = ({ iframeRef, selectionInfo, onClose }: any) => {
    const [selectedColor, setSelectedColor] = useState("#FFFF00");
    const [selectedFont, setSelectedFont] = useState("Arial");

    if (!selectionInfo) return null;
    const { selection, rect } = selectionInfo;

    const format = (command: string, value?: string) => {
        if (!selection || selection.isCollapsed) return;
        const range = selection.getRangeAt(0);
        const doc = range.commonAncestorContainer.ownerDocument;

        // Preserve selection
        const sel = doc.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);

        doc.execCommand(command, false, value);
    };

    return (
        <div
            className="absolute bg-gray-800 text-white p-2 rounded shadow flex gap-2 items-center border border-gray-600"
            style={{
                left: rect.x + iframeRef.getBoundingClientRect().left, // add iframe's left offset
                top: rect.y + iframeRef.getBoundingClientRect().top, // add iframe's top offset
                transform: "translate(-50%, -100%)",
                position: "fixed",
                zIndex: 1000,
            }}
        >
            {/* Close button */}
            <button
                onClick={onClose}
                className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white hover:bg-gray-400 font-bold"
                title="Close"
            >
                ×
            </button>

            {/* Undo */}
            <button
                onClick={() => format("undo")}
                className="px-2 hover:bg-gray-700 rounded"
                title="Undo"
            >
                ⎌
            </button>

            <button
                onClick={() => format("bold")}
                className="px-2 font-bold hover:bg-gray-700 rounded"
            >
                B
            </button>
            <button
                onClick={() => format("underline")}
                className="px-2 underline hover:bg-gray-700 rounded"
            >
                U
            </button>

            {/* Highlight color picker */}
            <input
                type="color"
                value={selectedColor}
                onChange={(e) => {
                    setSelectedColor(e.target.value);
                    format("hiliteColor", e.target.value);
                }}
                className="w-8 h-8 p-0 border border-gray-500 rounded cursor-pointer"
                title="Highlight Color"
            />

            {/* Font selector */}
            <select
                value={selectedFont}
                onChange={(e) => {
                    setSelectedFont(e.target.value);
                    format("fontName", e.target.value);
                }}
                className="bg-gray-700 text-white text-sm outline-none border border-gray-500 rounded px-1 py-0.5"
                title="Font"
            >
                {fonts.map((font) => (
                    <option key={font} value={font} style={{ fontFamily: font }}>
                        {font}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default SelectionToolbar;
