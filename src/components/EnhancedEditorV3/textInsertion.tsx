import React, { useState } from "react";
import { BgColorIcon, TextColorIcon } from "../../../public/assets/icons/Icons";

interface InsertNewTextProps {
    pagesData: any[];
    isTextInsertMode: boolean;
    setIsTextInsertMode: (mode: boolean) => void;
    isTextInsertModeRef: React.MutableRefObject<boolean>;
    textStyleRef: any;
}

export const InsertNewText: React.FC<InsertNewTextProps> = ({
    pagesData,
    isTextInsertMode,
    setIsTextInsertMode,
    isTextInsertModeRef,
    textStyleRef,
}) => {
    // 🔹 Local UI states for toolbar
    const [isBold, setIsBold] = useState(false);
    const [bgColor, setBgColor] = useState("");
    const [textColor, setTextColor] = useState("");

    const handleTextInsertClick = (e: any) => {
        e.preventDefault();
        const newMode = !isTextInsertMode;

        setIsTextInsertMode(newMode);
        isTextInsertModeRef.current = newMode;

        const btn: any = document.getElementById("insertTextBtn");
        btn.style.backgroundColor = newMode ? "#4CAF50" : "";
        btn.textContent = newMode ? "Click to Place Text" : "Insert Text";

        pagesData.forEach((page: any) => {
            const doc =
                page.iframe.contentDocument || page.iframe.contentWindow.document;
            doc.body.style.cursor = newMode ? "crosshair" : "default";
        });
    };

    const toggleBold = () => {
        const newBold = !isBold;
        setIsBold(newBold);
        textStyleRef.current.isBold = newBold;
    };

    const pickBgColor = (color: any) => {

        if (color) {
            setBgColor(color);
            textStyleRef.current.bgColor = color;
        }
    };

    const pickTextColor = (color: any) => {
        console.log(color,":--- color");
        
        if (color) {
            setTextColor(color);
            textStyleRef.current.textColor = color;
        }
    };


    return (
        <div className="flex flex-wrap md:flex-nowrap items-center gap-2 justify-center">
            <div className="flex items-center gap-2 lg:border-r border-gray-200 lg:pe-4 w-full lg:w-auto">
                {/* Text input */}
                <input
                    type="text"
                    id="textToInsert"
                    // className="border border-[var(--border-color)] focus:border-[var(--primary)] bg-white outline-0 px-3 py-1 rounded"
                    placeholder="Enter text to insert"
                    className="border outline-0 border-gray-300 rounded px-2 py-2 focus:border-[var(--primary)] flex-1 w-full md:min-w-[200px]"
                />
                {/* Insert toggle button */}
                <button
                    type="button"
                    onClick={handleTextInsertClick}
                    id="insertTextBtn"
                    className="btn btn-danger text-sm h-auto py-2.5 rounded-md text-nowrap"
                >
                    Insert Text
                </button>
            </div>
            <div className="flex items-center gap-3 p-1 rounded-md border border-gray-200 lg:ms-2">
                {/* Font size */}
                <select
                    id="textSize"
                    className="border-0 cursor-pointer outline-0 px-2 py-1"
                    defaultValue="16px"
                >
                    <option value="12px">12px</option>
                    <option value="14px">14px</option>
                    <option value="16px">16px</option>
                    <option value="18px">18px</option>
                    <option value="24px">24px</option>
                </select>

                {/* Bold button */}
                <button
                    type="button"
                    onClick={toggleBold}
                    className={`px-3 py-1 text-lg rounded-md transition hover:bg-gray-200 ${isBold ? "font-semibold bg-blue-50" : ""
                        }`}

                >
                    B
                </button>

                {/* Background color button */}
                <div className="relative w-8 h-8">
                    <BgColorIcon size={28} color={bgColor} />
                    <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => pickBgColor(e.target.value)}
                        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>

                {/* Text color button */}
                <div className="relative w-8 h-8">
                    <TextColorIcon size={22} color={textColor} />
                    <input
                        type="color"
                        value={textColor}
                        onChange={(e) => pickTextColor(e.target.value)}
                        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>


            </div>
        </div>
    );
};
