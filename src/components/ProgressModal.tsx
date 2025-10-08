import React from 'react';
import PhaseProgressIndicator, { ComponentProgressStatus, PhaseProgressState } from './PhaseProgressIndicator';

interface ProgressModalProps {
  isOpen: boolean;
  totalFiles: number;
  progressMessage: string;
  progressStatus: ComponentProgressStatus;
  phaseProgress: PhaseProgressState;
  currentPhase: 'merge' | 'upload' | 'prepare' | '';
  mergedFileSize: number | null;
  isDownloading: boolean;
  pdfError: string | null;
  onCancel: () => void;
  onDownload?: () => void;
}

const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  totalFiles,
  progressMessage,
  progressStatus,
  phaseProgress,
  currentPhase,
  mergedFileSize,
  isDownloading,
  pdfError,
  onCancel,
  onDownload
}) => {
  if (!isOpen) return null;

  const isLargeFile = mergedFileSize && mergedFileSize > 200 * 1024 * 1024;
  const showDownloadButton = progressStatus === "completed" && isLargeFile && onDownload;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Processing Your Files
            </h3>
            <p className="text-gray-600">
              {totalFiles > 0 ? `Merging ${totalFiles} files into one PDF` : 'Preparing your merged document'}
            </p>
          </div>

          {/* Three Phase Progress */}
          <PhaseProgressIndicator 
            phaseProgress={phaseProgress}
            currentPhase={currentPhase}
            mergedFileSize={mergedFileSize}
          />

          {/* Current Status */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
              progressStatus === "processing"
                ? "bg-blue-100 text-blue-800"
                : progressStatus === "completed"
                ? isLargeFile
                  ? "bg-red-100 text-red-800"
                  : "bg-green-100 text-green-800"
                : progressStatus === "error"
                ? "bg-red-100 text-red-800"
                : "bg-gray-100 text-gray-800"
            }`}>
              {progressStatus === "processing" && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {(progressStatus === "completed" && isLargeFile)
                ? "Preview is disabled for files above 200MB. Please download directly."
                : (progressMessage || "Processing...")}
            </div>
          </div>

          {/* Actions */}
          {progressStatus === "processing" && (
            <div className="text-center">
              <button
                onClick={onCancel}
                className="px-6 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Show Download button if merged file size > 200MB and merge is completed */}
          {showDownloadButton && (
            <div className="text-center mt-6">
              <button
                onClick={onDownload}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                disabled={isDownloading}
              >
                {isDownloading ? "Downloading..." : "Download Merged PDF"}
              </button>
            </div>
          )}

          {/* Error Display */}
          {progressStatus === "error" && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="text-sm text-red-600">
                  {pdfError || "An error occurred during the merge process"}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Download loader overlay */}
      {isDownloading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-3">
            <svg
              className="animate-spin h-10 w-10 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4l3.5-3.5L12 0v4a8 8 0 100 16v-4l-3.5 3.5L12 24v-4a8 8 0 01-8-8z"
              ></path>
            </svg>
            <p className="text-white text-lg font-medium">Downloading...</p>
          </div>
        </div>
      )}
    </>
  );
};

export default ProgressModal;
