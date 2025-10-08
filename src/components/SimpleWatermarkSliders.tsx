'use client';

import { useState } from 'react';

export default function SimpleWatermarkSliders() {
    const [opacity, setOpacity] = useState(30);
    const [rotation, setRotation] = useState(315);
    const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
    
    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">✨ Watermark Settings</h2>
            
            {/* Watermark Text */}
            <div className="mb-6">
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                    Watermark Text
                </label>
                <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Enter watermark text"
                />
            </div>

            {/* Opacity Slider */}
            <div className="mb-8 p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
                <label className="block text-xl font-bold text-blue-800 mb-4">
                    🔵 Opacity: {opacity}%
                </label>
                <input
                    type="range"
                    min="1"
                    max="100"
                    value={opacity}
                    onChange={(e) => setOpacity(parseInt(e.target.value))}
                    className="w-full mb-4"
                    style={{
                        height: '40px',
                        WebkitAppearance: 'none',
                        appearance: 'none',
                        background: `linear-gradient(to right, #ddd 0%, #3b82f6 ${opacity}%, #ddd ${opacity}%, #ddd 100%)`,
                        borderRadius: '20px',
                        outline: 'none',
                        cursor: 'pointer'
                    }}
                />
                <div className="flex gap-3">
                    <button
                        onClick={() => setOpacity(20)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        20%
                    </button>
                    <button
                        onClick={() => setOpacity(50)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        50%
                    </button>
                    <button
                        onClick={() => setOpacity(80)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        80%
                    </button>
                </div>
            </div>

            {/* Rotation Slider */}
            <div className="mb-8 p-6 bg-green-50 rounded-lg border-2 border-green-200">
                <label className="block text-xl font-bold text-green-800 mb-4">
                    🟢 Rotation: {rotation}°
                </label>
                <input
                    type="range"
                    min="0"
                    max="360"
                    step="5"
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="w-full mb-4"
                    style={{
                        height: '40px',
                        WebkitAppearance: 'none',
                        appearance: 'none',
                        background: `linear-gradient(to right, #ddd 0%, #10b981 ${(rotation/360)*100}%, #ddd ${(rotation/360)*100}%, #ddd 100%)`,
                        borderRadius: '20px',
                        outline: 'none',
                        cursor: 'pointer'
                    }}
                />
                <div className="flex gap-3">
                    <button
                        onClick={() => setRotation(0)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        0°
                    </button>
                    <button
                        onClick={() => setRotation(45)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        45°
                    </button>
                    <button
                        onClick={() => setRotation(315)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        315°
                    </button>
                </div>
            </div>

            {/* Preview */}
            <div className="p-6 bg-gray-100 rounded-lg border-2 border-gray-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Live Preview</h3>
                <div className="relative h-64 bg-white border border-gray-300 rounded flex items-center justify-center overflow-hidden">
                    <div
                        style={{
                            color: '#dc2626',
                            opacity: opacity / 100,
                            fontSize: '24px',
                            fontWeight: 'bold',
                            transform: `rotate(${rotation}deg)`,
                            transformOrigin: 'center',
                            userSelect: 'none',
                            pointerEvents: 'none'
                        }}
                    >
                        {watermarkText}
                    </div>
                </div>
            </div>

            <style jsx>{`
                input[type="range"]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    background: #3b82f6;
                    cursor: pointer;
                    border: 4px solid white;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.3);
                }
                
                input[type="range"]::-moz-range-thumb {
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    background: #3b82f6;
                    cursor: pointer;
                    border: 4px solid white;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.3);
                }
            `}</style>
        </div>
    );
}