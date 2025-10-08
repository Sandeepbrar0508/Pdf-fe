"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { getServicesStatus, ServicesStatus } from '../services/chatApi';

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  isDisabled?: boolean;
}

interface ModelOption {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  available: boolean;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ 
  selectedModel, 
  onModelChange, 
  isDisabled = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Default model configurations - Updated for Node.js backend
  const defaultModels: ModelOption[] = [
    {
      id: 'gemini',
      name: 'Google Gemini',
      description: 'Fast and intelligent responses',
      color: 'bg-blue-500',
      icon: '🧠',
      available: true
    },
    {
      id: 'mistral',
      name: 'Mistral AI',
      description: 'High-quality language understanding',
      color: 'bg-[#1c3b6a]',
      icon: '⚡',
      available: true
    }
  ];

  const fetchAvailableProviders = useCallback(async () => {
    try {
      const response: ServicesStatus = await getServicesStatus();
      
      // Update model availability based on API response
      const updatedModels = defaultModels.map(model => ({
        ...model,
        available: response.status?.includes(model.id) ?? false
      }));
      
      setModels(updatedModels);
    } catch (error) {
      console.error('Failed to fetch available providers:', error);
      // Use default models if API call fails
      setModels(defaultModels);
    }
  }, []);

  useEffect(() => {
    fetchAvailableProviders();
  }, [fetchAvailableProviders]);

  const handleModelSelect = async (modelId: string) => {
    if (modelId === selectedModel || isDisabled) return;

    setLoading(true);
    try {
      // In our Node.js backend, service switching is handled per request
      // So we just update the local state
      onModelChange(modelId);
      setIsOpen(false);
    } catch (error) {
      console.error('Error switching model:', error);
      // Still change the selection in UI
      onModelChange(modelId);
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const currentModel = models.find(model => model.id === selectedModel) || models[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && !(event.target as Element).closest('.model-selector')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (!currentModel) return null;

  return (
    <div className="model-selector relative">
      {/* Current Selection Button */}
      <button
        onClick={() => !isDisabled && setIsOpen(!isOpen)}
        disabled={isDisabled}
        className={`flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm transition-colors text-sm min-w-[180px] ${
          isDisabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
        }`}
      >
        <div className={`w-3 h-3 rounded-full ${currentModel.color}`}></div>
        <span className="text-sm font-medium text-gray-700">{currentModel.icon}</span>
        <span className="text-sm font-medium text-gray-900 truncate flex-1 text-left">
          {currentModel.name}
        </span>
        {loading ? (
          <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg
            className={`w-4 h-4 text-gray-500 transform transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && !isDisabled && (
        <div className="absolute top-full mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="py-2 max-h-64 overflow-y-auto">
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => handleModelSelect(model.id)}
                disabled={!model.available}
                className={`w-full flex items-center space-x-3 px-4 py-3 transition-colors text-left ${
                  model.id === selectedModel 
                    ? 'bg-blue-50 border-r-2 border-blue-500' 
                    : model.available 
                      ? 'hover:bg-gray-50' 
                      : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${model.color} flex-shrink-0`}></div>
                <div className="flex-1 text-left">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{model.icon}</span>
                    <span className="font-medium text-gray-900">{model.name}</span>
                    {model.id === selectedModel && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {!model.available && (
                      <span className="text-xs text-red-500">(Unavailable)</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{model.description}</p>
                </div>
              </button>
            ))}
          </div>
          
          {/* Footer */}
          <div className="border-t border-gray-100 px-4 py-3 bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Switch models anytime during conversation
              </span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-600 font-medium">Ready</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelSelector;
