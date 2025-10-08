import React from 'react';

export type ComponentProgressStatus = "idle" | "processing" | "completed" | "error";

export interface PhaseProgressData {
  completed: boolean;
  progress: number;
  label: string;
}

export interface PhaseProgressState {
  merge: PhaseProgressData;
  upload: PhaseProgressData;
  prepare: PhaseProgressData;
}

interface PhaseProgressIndicatorProps {
  phaseProgress: PhaseProgressState;
  currentPhase: 'merge' | 'upload' | 'prepare' | '';
  mergedFileSize: number | null;
}

const PhaseProgressIndicator: React.FC<PhaseProgressIndicatorProps> = ({
  phaseProgress,
  currentPhase,
  mergedFileSize
}) => {
  return (
    <div className="space-y-6 mb-8">
      {(['merge', 'upload', 'prepare'] as const).map((phase, index) => {
        const phaseData = phaseProgress[phase];
        const isActive = currentPhase === phase;
        const isCompleted = phaseData.completed;
        const displayProgress = Math.round(phaseData.progress);
        const isLargeFile = mergedFileSize && mergedFileSize > 200 * 1024 * 1024;
        const isRedPhase = phase === 'prepare' && isLargeFile;
        
        return (
          <div key={phase} className="flex items-center space-x-4">
            {/* Phase Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
              isRedPhase && isCompleted
                ? 'bg-red-500 border-red-500 text-white'
                : isCompleted 
                ? 'bg-green-500 border-green-500 text-white' 
                : isActive 
                ? 'bg-blue-500 border-blue-500 text-white animate-pulse' 
                : 'bg-gray-100 border-gray-300 text-gray-400'
            }`}>
              {isCompleted ? (
                isRedPhase ? (
                  // Red cross icon
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 8.586l2.293-2.293a1 1 0 111.414 1.414L11.414 10l2.293 2.293a1 1 0 01-1.414 1.414L10 11.414l-2.293 2.293a1 1 0 01-1.414-1.414L8.586 10l-2.293-2.293a1 1 0 011.414-1.414L10 8.586z" clipRule="evenodd" />
                  </svg>
                ) : (
                  // Green check icon
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )
              ) : (
                <span className="text-sm font-semibold">{index + 1}</span>
              )}
            </div>
            {/* Phase Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <h4 className={`text-sm font-semibold ${
                  isRedPhase && isCompleted
                    ? 'text-red-600'
                    : isCompleted ? 'text-green-600' : isActive ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {phaseData.label}
                </h4>
                <span className={`text-sm font-bold ${
                  isRedPhase && isCompleted
                    ? 'text-red-600'
                    : isCompleted ? 'text-green-600' : isActive ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  {isCompleted ? 'Complete' : isActive ? `${displayProgress}%` : 'Pending'}
                </span>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ease-out ${
                    phase === 'prepare' && mergedFileSize && mergedFileSize > 200 * 1024 * 1024
                      ? 'bg-red-500'
                      : isCompleted
                      ? 'bg-green-500'
                      : isActive
                      ? 'bg-blue-500'
                      : 'bg-gray-200'
                  }`}
                  style={{ 
                    width: `${isCompleted ? 100 : isActive ? displayProgress : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PhaseProgressIndicator;
