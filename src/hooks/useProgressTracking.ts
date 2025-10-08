import { useState, useCallback, useRef, useEffect } from 'react';
import { PDFMergeWithProgress, ProgressData } from '@/services/pdfMergeService';
import { ComponentProgressStatus, PhaseProgressState } from '@/components/PhaseProgressIndicator';
import { exceedsPreviewLimit } from '@/utils/fileValidation';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

interface UseProgressTrackingProps {
  showMessage: (text: string, type?: string) => void;
  setPreviewUrl: (url: string | null) => void;
  setIsPreviewOpen: (open: boolean) => void;
  setDocId: (id: string | null) => void;
  setDownloadUrl: (url: string | null) => void;
  setPdfError: (error: string | null) => void;
}

export const useProgressTracking = ({
  showMessage,
  setPreviewUrl,
  setIsPreviewOpen,
  setDocId,
  setDownloadUrl,
  setPdfError
}: UseProgressTrackingProps) => {
  // Progress tracking state
  const [progressMessage, setProgressMessage] = useState("");
  const [totalFiles, setTotalFiles] = useState(0);
  const [progressStatus, setProgressStatus] = useState<ComponentProgressStatus>("idle");
  const [mergedFileSize, setMergedFileSize] = useState<number | null>(null);

  // Three-phase progress tracking
  const [currentPhase, setCurrentPhase] = useState<'merge' | 'upload' | 'prepare' | ''>('');
  const [phaseProgress, setPhaseProgress] = useState<PhaseProgressState>({
    merge: { completed: false, progress: 0, label: 'Merging Files' },
    upload: { completed: false, progress: 0, label: 'Uploading to Cloud' },
    prepare: { completed: false, progress: 0, label: 'Preparing Preview' }
  });

  // Progress merger instance
  const mergerRef = useRef<PDFMergeWithProgress | null>(null);
  
  // Debounce ref for performance optimization
  const lastProgressUpdate = useRef<number>(0);

  const resetPhaseProgress = useCallback(() => {
    setCurrentPhase('');
    setPhaseProgress({
      merge: { completed: false, progress: 0, label: 'Merging Files' },
      upload: { completed: false, progress: 0, label: 'Uploading to Cloud' },
      prepare: { completed: false, progress: 0, label: 'Preparing Preview' }
    });
  }, []);

  const getPreviewUrl = useCallback((data: ProgressData): string | null => {
    // First priority: Use file ID to construct preview stream URL
    console.log("Extracting preview URL from completion data:", data);
    if (data.file?.file?._id) {
      const previewUrl = `${BACKEND_API_URL}/api/merged/${data.file?.file._id}/preview`;
      console.log("Using file ID for preview stream URL:", previewUrl);
      return previewUrl;
    }

    console.warn("No file ID or preview URL available in completion data:", data);
    return null;
  }, []);

  // Optimized progress callback with useCallback to prevent recreating on every render
  const onProgressCallback = useCallback((data: ProgressData) => {
    // Debounce rapid updates (allow max 10 updates per second)
    const now = Date.now();
    const isImportantUpdate = data.status === 'completed' || data.status === 'error';
    if (!isImportantUpdate && now - lastProgressUpdate.current < 100) {
      return; // Skip this update
    }
    lastProgressUpdate.current = now;

    const progressValue = Math.max(data.percentage || (data as any).progress || 0, 0);
    let phase = data.phase as 'merge' | 'upload' | 'prepare';

    // Optimized phase detection
    if (!phase && data.message) {
      const msg = data.message.toLowerCase();
      if (msg.includes('merge') || msg.includes('merging') || msg.includes('convert') || msg.includes('reading')) {
        phase = 'merge';
      } else if (msg.includes('upload') || msg.includes('s3') || (msg.includes('validating') && !msg.includes('pdf'))) {
        phase = 'upload';
      } else if (msg.includes('prepare') || msg.includes('preview') || msg.includes('ready') || (msg.includes('validating') && msg.includes('pdf'))) {
        phase = 'prepare';
      }
    }

    // Final phase detection for completion
    if (!phase && data.status === 'completed' && progressValue === 100) {
      phase = data.message && data.message.toLowerCase().includes('merge') ? 'merge' : 
             data.message && data.message.toLowerCase().includes('upload') ? 'upload' : 'prepare';
    }

    // Batch state updates for better performance
    if (!phase && progressValue > 0) {
      setProgressMessage(data.message || '');
      setTotalFiles(data.totalFiles || 0);
      setProgressStatus("processing");
      return;
    }

    // Update all general progress states
    setProgressMessage(data.message || '');
    setTotalFiles(data.totalFiles || 0);
    setProgressStatus("processing");

    // Update phase-specific progress
    if (phase && ['merge', 'upload', 'prepare'].includes(phase)) {
      setCurrentPhase(phase);
      
      setPhaseProgress(prev => {
        const updated = { ...prev };
        
        // Mark previous phases as completed
        if (phase === 'upload') {
          updated.merge.completed = true;
          updated.merge.progress = 100;
        } else if (phase === 'prepare') {
          updated.merge.completed = true;
          updated.merge.progress = 100;
          updated.upload.completed = true;
          updated.upload.progress = 100;
        }
        
        // Update current phase
        const validProgress = Math.min(Math.max(progressValue, 0), 100);
        updated[phase].progress = validProgress;
        
        if (validProgress >= 100) {
          updated[phase].completed = true;
        }
        
        return updated;
      });

      // Check for final completion
      if (phase === 'prepare' && progressValue >= 100 && (data.file?._id || data.status === 'completed')) {
        setTimeout(() => {
          if (mergerRef.current?.onComplete) {
            mergerRef.current.onComplete(data);
          }
        }, 100);
      }
    }
  }, []);

  const onCompleteCallback = useCallback((data: ProgressData) => {
    console.log("Final completion callback triggered!", data);

    // Check if this is truly the final completion
    const isFinalCompletion = 
      data.file?._id || // Has file ID
      (data.message && data.message.toLowerCase().includes('ready for preview')) || // Ready message
      (data.percentage === 100 && data.status === 'completed'); // 100% complete status

    if (!isFinalCompletion) {
      console.warn("onComplete called but doesn't seem to be final completion - ignoring");
      return;
    }

    // Extract merged file size if available
    let fileSize = null;
    if (data.file?.file?.size !== undefined) fileSize = Number(data.file.file.size);
    else if (data.file?.size !== undefined) fileSize = Number(data.file.size);
    else if (data.file?.file?.fileSize !== undefined) fileSize = Number(data.file.file.fileSize);
    else if (data.file?.fileSize !== undefined) fileSize = Number(data.file.fileSize);
    console.log("Extracted merged file size:", fileSize);
    setMergedFileSize(fileSize !== null && !isNaN(fileSize) ? fileSize : null);

    // Ensure all phases are marked as completed
    setPhaseProgress({
      merge: { completed: true, progress: 100, label: 'Merging Files' },
      upload: { completed: true, progress: 100, label: 'Uploading to Cloud' },
      prepare: { completed: true, progress: 100, label: 'Preparing Preview' }
    });
    setCurrentPhase('prepare');
    setProgressStatus("completed");
    setProgressMessage("All processing completed! Opening preview...");

    // Extract and set file ID and download URL if available
    if (data.file?.file?._id) {
      setDocId(data.file?.file._id);
      console.log("Set document ID:", data.file.file._id);
    }
    const resultDownloadUrl = data.downloadUrl || data.file?.downloadUrl || data.file?.file?.downloadUrl;
    if (resultDownloadUrl) {
      setDownloadUrl(resultDownloadUrl);
      console.log("Set download URL from result:", resultDownloadUrl);
    }

    // If merged file size > 200MB, do NOT show preview, keep modal open, show download button
    if (fileSize !== null && exceedsPreviewLimit(fileSize)) {
      showMessage("File too large for preview. Please download directly.", "warning");
      setIsPreviewOpen(false);
      setPreviewUrl(null);
      setPdfError(null);
      return;
    }

    // Otherwise, show preview modal as usual
    setTimeout(() => {
      const finalPreviewUrl = getPreviewUrl(data);
      if (finalPreviewUrl) {
        setPreviewUrl(finalPreviewUrl);
        setIsPreviewOpen(true);
      } else {
        showMessage("Merge completed but preview not available - missing file ID", "warning");
      }
      showMessage("Files merged successfully!", "success");
    }, 1500);
  }, [showMessage, getPreviewUrl, setPreviewUrl, setIsPreviewOpen, setDocId, setDownloadUrl, setPdfError]);

  const onErrorCallback = useCallback((data: ProgressData) => {
    console.error("Merge failed:", data.message);

    setProgressStatus("error");
    setProgressMessage(data.message || "Merge failed");
    setPdfError(data.message || "An error occurred during merge");

    showMessage(`Failed to merge files: ${data.message}`, "error");
  }, [showMessage, setPdfError]);

  // Initialize merger instance
  useEffect(() => {
    mergerRef.current = new PDFMergeWithProgress();

    // Set up optimized progress callback
    mergerRef.current.onProgress = onProgressCallback;
    mergerRef.current.onComplete = onCompleteCallback;
    mergerRef.current.onError = onErrorCallback;

    // Cleanup on unmount
    return () => {
      if (mergerRef.current) {
        mergerRef.current.stopProgressTracking();
      }
    };
  }, [onProgressCallback, onCompleteCallback, onErrorCallback]);

  const resetProgress = useCallback(() => {
    setProgressMessage("");
    setTotalFiles(0);
    setProgressStatus("idle");
    setMergedFileSize(null);
    resetPhaseProgress();
    
    // Stop progress tracking
    if (mergerRef.current) {
      mergerRef.current.stopProgressTracking();
    }
  }, [resetPhaseProgress]);

  const startMerge = useCallback(async (files: File[], token: string | null) => {
    if (!mergerRef.current) {
      throw new Error("Merger not initialized");
    }

    // Reset progress states
    setProgressMessage("Initializing merge...");
    setTotalFiles(files.length);
    setProgressStatus("processing");
    setPdfError(null);
    
    // Reset phase progress
    resetPhaseProgress();

    // Show initial progress
    setProgressMessage("Connecting to server...");

    // Use memory-based merge (default approach)
    await mergerRef.current.mergeFilesWithProgress(files, token || '', 'memory');

    // Update progress after successful start
    setProgressMessage("Processing files in memory...");
  }, [resetPhaseProgress, setPdfError]);

  return {
    // State
    progressMessage,
    totalFiles,
    progressStatus,
    mergedFileSize,
    currentPhase,
    phaseProgress,
    
    // Actions
    resetProgress,
    startMerge,
    
    // Utilities
    resetPhaseProgress
  };
};
