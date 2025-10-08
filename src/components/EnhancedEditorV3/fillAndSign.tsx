import React, { useState, useRef, useEffect } from 'react';

interface FillAndSignProps {
    pagesData: any[];
    isSignatureMode: boolean;
    setIsSignatureMode: (mode: boolean) => void;
    isSignatureModeRef: React.MutableRefObject<boolean>;
}

export const FillAndSign: React.FC<FillAndSignProps> = ({
    pagesData,
    isSignatureMode,
    setIsSignatureMode,
    isSignatureModeRef
}) => {
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [activeSignatureTab, setActiveSignatureTab] = useState('type');
    const [typedSignature, setTypedSignature] = useState('');
    const [selectedFont, setSelectedFont] = useState('cursive');
    const [selectedColor, setSelectedColor] = useState('#000000');
    const [signatureImage, setSignatureImage] = useState('');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    // Load Google Fonts when component mounts
    useEffect(() => {
        const link = document.createElement('link');
        link.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Pacifico&family=Great+Vibes&family=Allura&display=swap';
        link.rel = 'stylesheet';
        if (!document.head.querySelector(`link[href="${link.href}"]`)) {
            document.head.appendChild(link);
        }
    }, []);

    const handleSignatureClick = (e: any) => {
        e.preventDefault();
        setShowSignatureModal(true);
    };

    const handleSignatureMode = (signatureData: string, type: 'typed' | 'drawn' | 'uploaded', font?: string, color?: string) => {
        const newMode = !isSignatureMode;
        setIsSignatureMode(newMode);
        isSignatureModeRef.current = newMode;

        const btn: any = document.getElementById("fillSignBtn");
        // btn.style.backgroundColor = newMode ? "" : "";
        btn.textContent = newMode ? "Click to Place Signature" : "Fill & Sign";

        // Store signature data for placement
        (window as any).currentSignature = {
            data: signatureData,
            type,
            font: font || selectedFont,
            color: color || selectedColor
        };

        // Update cursor for all iframes
        pagesData.forEach((page: any) => {
            const doc = page.iframe.contentDocument || page.iframe.contentWindow.document;
            doc.body.style.cursor = newMode ? "crosshair" : "default";
        });

        setShowSignatureModal(false);
    };

    // Canvas drawing functions
    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        setIsDrawing(true);
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.beginPath();
            ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
            ctx.stroke();
        }
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSignatureImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const applySignature = () => {
        let signatureData = '';
        let signatureType: 'typed' | 'drawn' | 'uploaded' = 'typed';

        if (activeSignatureTab === 'type' && typedSignature) {
            signatureData = typedSignature;
            signatureType = 'typed';
            handleSignatureMode(signatureData, signatureType, selectedFont, selectedColor);
        } else if (activeSignatureTab === 'draw') {
            signatureData = canvasRef.current?.toDataURL() || '';
            signatureType = 'drawn';
            if (signatureData) {
                handleSignatureMode(signatureData, signatureType);
            }
        } else if (activeSignatureTab === 'upload' && signatureImage) {
            signatureData = signatureImage;
            signatureType = 'uploaded';
            handleSignatureMode(signatureData, signatureType);
        }

        if (!signatureData) {
            alert('Please create a signature first');
        }
    };

    return (
        <>
            <div className="signature-tools flex items-center gap-2">
                <div className="flex gap-3 items-center w-full">
                    <button
                        type="button"
                        onClick={handleSignatureClick}
                        className="text-nowrap btn-primary w-full btn"
                        id="fillSignBtn"
                    >
                        Fill & Sign
                    </button>
                </div>
                {/* <p className="text-xs text-gray-600">
                    💡 After placing: Drag to move • Hover to see ✕ (top-right delete) and ◢ (bottom-right resize)
                </p> */}
            </div>

            {/* Signature Modal */}
            {showSignatureModal && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 sm:p-6 w-full sm:w-[500px] max-h-[600px] overflow-y-auto max-w-[94%]">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-medium">Create Signature</h2>
                            <button
                                onClick={() => setShowSignatureModal(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-200 mb-4">
                            <button
                                onClick={() => setActiveSignatureTab('type')}
                                className={`px-4 py-2 font-medium ${activeSignatureTab === 'type' ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]' : 'text-gray-500'}`}
                            >
                                Type
                            </button>
                            <button
                                onClick={() => setActiveSignatureTab('draw')}
                                className={`px-4 py-2 font-medium ${activeSignatureTab === 'draw' ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]' : 'text-gray-500'}`}
                            >
                                Draw
                            </button>
                            <button
                                onClick={() => setActiveSignatureTab('upload')}
                                className={`px-4 py-2 font-medium ${activeSignatureTab === 'upload' ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]' : 'text-gray-500'}`}
                            >
                                Upload
                            </button>
                        </div>

                        {/* Type Tab */}
                        {activeSignatureTab === 'type' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Type your signature:</label>
                                    <input
                                        type="text"
                                        value={typedSignature}
                                        onChange={(e) => setTypedSignature(e.target.value)}
                                        placeholder="Enter your signature"
                                        className="w-full border border-[var(--border-color)] focus:border-[var(--primary)] rounded outline-0  px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Font:</label>
                                    <select
                                        value={selectedFont}
                                        onChange={(e) => setSelectedFont(e.target.value)}
                                        className="w-full border border-[var(--border-color)] focus:border-[var(--primary)] rounded outline-0 px-3 py-2"
                                    >
                                        <option value="cursive">Cursive (Default)</option>
                                        <option value="'Dancing Script', cursive">Dancing Script</option>
                                        <option value="'Pacifico', cursive">Pacifico</option>
                                        <option value="'Great Vibes', cursive">Great Vibes</option>
                                        <option value="'Allura', cursive">Allura</option>
                                        <option value="'Brush Script MT', cursive">Brush Script MT</option>
                                        <option value="serif">Serif</option>
                                        <option value="sans-serif">Sans Serif</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Color:</label>
                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="color"
                                            value={selectedColor}
                                            onChange={(e) => setSelectedColor(e.target.value)}
                                            className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                                        />
                                        <span className="text-sm text-gray-600">{selectedColor}</span>
                                    </div>
                                </div>
                                {typedSignature && (
                                    <div className="border border-[var(--border-color)] rounded-md p-4 bg-gray-50 text-center">
                                        <div style={{
                                            fontFamily: selectedFont,
                                            fontSize: '24px',
                                            color: selectedColor,
                                            fontWeight: 'bold'
                                        }}>
                                            {typedSignature}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Draw Tab */}
                        {activeSignatureTab === 'draw' && (
                            <div className="space-y-4">
                                <p className="text-sm text-gray-600">Draw your signature below:</p>
                                <div className="border border-gray-300 rounded-md">
                                    <canvas
                                        ref={canvasRef}
                                        width={460}
                                        height={200}
                                        className="cursor-crosshair w-full"
                                        onMouseDown={startDrawing}
                                        onMouseMove={draw}
                                        onMouseUp={stopDrawing}
                                        onMouseLeave={stopDrawing}
                                    />
                                </div>
                                <button
                                    onClick={clearCanvas}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                                >
                                    Clear
                                </button>
                            </div>
                        )}

                        {/* Upload Tab */}
                        {activeSignatureTab === 'upload' && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Upload signature image:</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="w-full border border-gray-300 rounded px-3 py-2"
                                    />
                                </div>
                                {signatureImage && (
                                    <div className="border p-4 border-gray-300 bg-gray-50 rounded-md text-center">
                                        <img
                                            src={signatureImage}
                                            alt="Signature preview"
                                            className="max-w-full max-h-32 mx-auto"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={applySignature}
                                className="btn btn-danger"
                            >
                                Apply Signature
                            </button>
                            <button
                                onClick={() => setShowSignatureModal(false)}
                                className="btn cancel-btn px-8"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};