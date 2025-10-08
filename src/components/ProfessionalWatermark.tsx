'use client';

import { useState } from 'react';

interface WatermarkState {
  text: string;
  font_family: string;
  font_size: number;
  font_weight: string;
  color: string;
  opacity: number;
  rotation: number;
  position: { x: number; y: number };
  pattern: string;
  activeTab: 'text' | 'image' | 'template';
}

export default function ProfessionalWatermark() {
    const [watermark, setWatermark] = useState<WatermarkState>({
        text: 'CONFIDENTIAL',
        font_family: 'Arial',
        font_size: 48,
        font_weight: 'normal',
        color: '#FF0000',
        opacity: 30,
        rotation: 315,
        position: { x: 50, y: 50 },
        pattern: 'diagonal',
        activeTab: 'text'
    });

    const handleTabClick = (tab: 'text' | 'image' | 'template') => {
        setWatermark(prev => ({ ...prev, activeTab: tab }));
    };
    
    return (
        <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">
                Add Watermark to PDF
            </h1>
            
            {/* Professional Tab Navigation */}
            <div className="flex justify-center mb-8">
                <div className="bg-gray-100 rounded-lg p-1 flex space-x-1">
                    <button
                        onClick={() => handleTabClick('text')}
                        className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                            watermark.activeTab === 'text'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-transparent text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        📝 Add Text
                    </button>
                    <button
                        onClick={() => handleTabClick('image')}
                        className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                            watermark.activeTab === 'image'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-transparent text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        🖼️ Add Image
                    </button>
                    <button
                        onClick={() => handleTabClick('template')}
                        className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                            watermark.activeTab === 'template'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-transparent text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        🎨 Templates
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Panel - Controls */}
                <div className="space-y-6">
                    {/* Text Tab Content */}
                    {watermark.activeTab === 'text' && (
                        <div className="space-y-6">
                            {/* Watermark Text */}
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <label className="block text-lg font-semibold text-blue-800 mb-3">
                                    Watermark Text
                                </label>
                                <input
                                    type="text"
                                    value={watermark.text}
                                    onChange={(e) => setWatermark(prev => ({ ...prev, text: e.target.value }))}
                                    className="w-full px-4 py-3 text-lg border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none"
                                    placeholder="Enter watermark text"
                                />
                            </div>

                            {/* Font Controls */}
                            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                <h3 className="text-lg font-semibold text-purple-800 mb-3">Font Settings</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                                        <select
                                            value={watermark.font_family}
                                            onChange={(e) => setWatermark(prev => ({ ...prev, font_family: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                                        >
                                            <option value="Arial">Arial</option>
                                            <option value="Helvetica">Helvetica</option>
                                            <option value="Times New Roman">Times New Roman</option>
                                            <option value="Georgia">Georgia</option>
                                            <option value="Verdana">Verdana</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Font Weight</label>
                                        <select
                                            value={watermark.font_weight}
                                            onChange={(e) => setWatermark(prev => ({ ...prev, font_weight: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                                        >
                                            <option value="normal">Normal</option>
                                            <option value="bold">Bold</option>
                                            <option value="lighter">Light</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Font Size Slider */}
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Font Size: {watermark.font_size}px
                                    </label>
                                    <input
                                        type="range"
                                        min="12"
                                        max="72"
                                        value={watermark.font_size}
                                        onChange={(e) => setWatermark(prev => ({ ...prev, font_size: parseInt(e.target.value) }))}
                                        className="w-full"
                                        style={{
                                            height: '8px',
                                            WebkitAppearance: 'none',
                                            appearance: 'none',
                                            background: `linear-gradient(to right, #ddd 0%, #8b5cf6 ${((watermark.font_size-12)/(72-12))*100}%, #ddd ${((watermark.font_size-12)/(72-12))*100}%, #ddd 100%)`,
                                            borderRadius: '4px',
                                            outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                    />
                                </div>

                                {/* Color Picker */}
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                                    <input
                                        type="color"
                                        value={watermark.color}
                                        onChange={(e) => setWatermark(prev => ({ ...prev, color: e.target.value }))}
                                        className="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Image Tab Content */}
                    {watermark.activeTab === 'image' && (
                        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                            <h3 className="text-lg font-semibold text-green-800 mb-4">Upload Image Watermark</h3>
                            <div className="border-2 border-dashed border-green-300 rounded-lg p-8 text-center">
                                <div className="text-4xl mb-4">📁</div>
                                <p className="text-gray-600 mb-4">Drag and drop an image or click to browse</p>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    id="image-upload"
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg cursor-pointer hover:bg-green-700 transition-colors"
                                >
                                    Choose Image
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Template Tab Content */}
                    {watermark.activeTab === 'template' && (
                        <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
                            <h3 className="text-lg font-semibold text-orange-800 mb-4">Watermark Templates</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {['CONFIDENTIAL', 'DRAFT', 'SAMPLE', 'COPY', 'INTERNAL USE', 'NOT FOR DISTRIBUTION'].map((template) => (
                                    <button
                                        key={template}
                                        onClick={() => setWatermark(prev => ({ ...prev, text: template }))}
                                        className="p-3 border-2 border-orange-300 rounded-lg text-sm font-semibold text-orange-800 hover:bg-orange-100 transition-colors"
                                    >
                                        {template}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Universal Controls - Opacity Slider */}
                    <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-200">
                        <label className="block text-xl font-bold text-blue-800 mb-4">
                            🔵 Opacity: {watermark.opacity}%
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={watermark.opacity}
                            onChange={(e) => setWatermark(prev => ({ ...prev, opacity: parseInt(e.target.value) }))}
                            className="w-full mb-4"
                            style={{
                                height: '40px',
                                WebkitAppearance: 'none',
                                appearance: 'none',
                                background: `linear-gradient(to right, #ddd 0%, #3b82f6 ${watermark.opacity}%, #ddd ${watermark.opacity}%, #ddd 100%)`,
                                borderRadius: '20px',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, opacity: 20 }))}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                20%
                            </button>
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, opacity: 50 }))}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                50%
                            </button>
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, opacity: 80 }))}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                80%
                            </button>
                        </div>
                    </div>

                    {/* Universal Controls - Rotation Slider */}
                    <div className="bg-green-50 p-6 rounded-lg border-2 border-green-200">
                        <label className="block text-xl font-bold text-green-800 mb-4">
                            🟢 Rotation: {watermark.rotation}°
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="360"
                            step="5"
                            value={watermark.rotation}
                            onChange={(e) => setWatermark(prev => ({ ...prev, rotation: parseInt(e.target.value) }))}
                            className="w-full mb-4"
                            style={{
                                height: '40px',
                                WebkitAppearance: 'none',
                                appearance: 'none',
                                background: `linear-gradient(to right, #ddd 0%, #10b981 ${(watermark.rotation/360)*100}%, #ddd ${(watermark.rotation/360)*100}%, #ddd 100%)`,
                                borderRadius: '20px',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, rotation: 0 }))}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                0°
                            </button>
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, rotation: 45 }))}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                45°
                            </button>
                            <button
                                onClick={() => setWatermark(prev => ({ ...prev, rotation: 315 }))}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                315°
                            </button>
                        </div>
                    </div>

                    {/* Pattern Selection */}
                    <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
                        <h3 className="text-lg font-semibold text-indigo-800 mb-3">Watermark Pattern</h3>
                        <div className="grid grid-cols-3 gap-3">
                            {['single', 'diagonal', 'grid'].map((pattern) => (
                                <button
                                    key={pattern}
                                    onClick={() => setWatermark(prev => ({ ...prev, pattern }))}
                                    className={`p-3 rounded-lg font-semibold transition-colors ${
                                        watermark.pattern === pattern
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-white text-indigo-600 border border-indigo-300 hover:bg-indigo-100'
                                    }`}
                                >
                                    {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Panel - Live Preview */}
                <div className="space-y-6">
                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-300">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">📄 Live Preview</h3>
                        <div className="relative h-96 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                            {/* Watermark Preview */}
                            {watermark.pattern === 'single' && (
                                <div
                                    style={{
                                        color: watermark.color,
                                        opacity: watermark.opacity / 100,
                                        fontSize: `${watermark.font_size}px`,
                                        fontFamily: watermark.font_family,
                                        fontWeight: watermark.font_weight,
                                        transformOrigin: 'center',
                                        userSelect: 'none',
                                        pointerEvents: 'none',
                                        position: 'absolute',
                                        left: `${watermark.position.x}%`,
                                        top: `${watermark.position.y}%`,
                                        transform: `translate(-50%, -50%) rotate(${watermark.rotation}deg)`
                                    }}
                                >
                                    {watermark.text}
                                </div>
                            )}
                            
                            {watermark.pattern === 'diagonal' && (
                                <>
                                    {[-1, 0, 1, 2].map((row) => 
                                        [-1, 0, 1].map((col) => (
                                            <div
                                                key={`${row}-${col}`}
                                                style={{
                                                    color: watermark.color,
                                                    opacity: watermark.opacity / 100,
                                                    fontSize: `${Math.max(watermark.font_size * 0.7, 16)}px`,
                                                    fontFamily: watermark.font_family,
                                                    fontWeight: watermark.font_weight,
                                                    transform: `rotate(${watermark.rotation}deg)`,
                                                    userSelect: 'none',
                                                    pointerEvents: 'none',
                                                    position: 'absolute',
                                                    left: `${25 + col * 40}%`,
                                                    top: `${25 + row * 30}%`
                                                }}
                                            >
                                                {watermark.text}
                                            </div>
                                        ))
                                    )}
                                </>
                            )}

                            {watermark.pattern === 'grid' && (
                                <>
                                    {[0, 1, 2].map((row) => 
                                        [0, 1, 2].map((col) => (
                                            <div
                                                key={`${row}-${col}`}
                                                style={{
                                                    color: watermark.color,
                                                    opacity: watermark.opacity / 100,
                                                    fontSize: `${Math.max(watermark.font_size * 0.6, 14)}px`,
                                                    fontFamily: watermark.font_family,
                                                    fontWeight: watermark.font_weight,
                                                    transform: `rotate(${watermark.rotation}deg)`,
                                                    userSelect: 'none',
                                                    pointerEvents: 'none',
                                                    position: 'absolute',
                                                    left: `${20 + col * 30}%`,
                                                    top: `${20 + row * 30}%`
                                                }}
                                            >
                                                {watermark.text}
                                            </div>
                                        ))
                                    )}
                                </>
                            )}

                            {/* PDF Page Background */}
                            <div className="absolute inset-4 bg-gray-50 border border-gray-200 rounded opacity-30 pointer-events-none"></div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-4">
                        <button className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors shadow-lg">
                            📄 Upload PDF File
                        </button>
                        <button className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-green-700 transition-colors shadow-lg">
                            ✨ Apply Watermark
                        </button>
                        <button className="w-full bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-700 transition-colors">
                            💾 Save Settings
                        </button>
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