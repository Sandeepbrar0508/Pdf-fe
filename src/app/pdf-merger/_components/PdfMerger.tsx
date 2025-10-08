import React, { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
// import { toast } from "react-toastify";

// Component imports
import FileDropZone from "@/components/FileDropZone";
import FileList from "@/components/FileList.jsx";
import MergeButton from "@/components/MergeButton";
import PdfPreviewModal from "@/components/PdfPreviewModal";
import Message from "@/components/Message";
import PurchaseButton from "@/components/PurchaseButton";
import ProgressModal from "@/components/ProgressModal";

// Hook imports
import { useAuth } from "@/hooks/useAuth";
import { useSubscriptionStatus } from "@/hooks/useSubscritionStatus";
import { useFileManagement } from "@/hooks/useFileManagement";
import { useProgressTracking } from "@/hooks/useProgressTracking";
import { useMessage } from "@/hooks/useUtilities";
import { Download, Plus } from "lucide-react";
import { checkPlanRestriction } from '@/utils/planRestriction';

// Constants
const PDF_WORKER_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
// const MIN_PAGES_FOR_PREVIEW = 10;
const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

// Types
// interface MessageState {
//   text: string;
//   type: string;
// }

/**
 * PDF Merger Component
 *
 * A React component for merging PDF files with real-time progress tracking.
 * Refactored to use extracted hooks and components while maintaining original functionality.
 */
const PdfMerger = () => {
  // Authentication and subscription hooks
  const { data: auth } = useAuth();
  const searchParams = useSearchParams();
  const success = searchParams.get("success") === "true";
  const userId = auth?.user?.id;
  const token = auth?.token;
  const { data: subscriptionData, refetch: fetchSubscriptionData } =
    useSubscriptionStatus(userId, token);
  const typedSubscriptionData = subscriptionData as any;

  // UI state
  const [isPurchaseButton, setIsPurchaseButton] = useState(false);
  const [isUpgradeButton, setIsUpgradeButton] = useState(false);

  // Preview state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale, setScale] = useState(1.0);
  const [docId, setDocId] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [hasReordered, setHasReordered] = useState(false);

  // Custom hooks
  const { message, showMessage } = useMessage(isPurchaseButton);

  const {
    files,
    isDragging,
    handleFiles: originalHandleFiles,
    addMoreFiles,
    clearFiles,
    removeFile,
    reorderFiles,
    setIsDragging,
  } = useFileManagement({
    showMessage,
    isPurchaseButton,
  });

  // Wrapper function to add chat functionality to file handling
  const handleFiles = useCallback(
    async (newFiles: File[]) => {
      originalHandleFiles(newFiles);

    },
    [originalHandleFiles]
  );

  const {
    progressMessage,
    totalFiles,
    progressStatus,
    mergedFileSize,
    currentPhase,
    phaseProgress,
    resetProgress,
    startMerge,
    // resetPhaseProgress
  } = useProgressTracking({
    showMessage,
    setPreviewUrl,
    setIsPreviewOpen,
    setDocId,
    setDownloadUrl,
    setPdfError,
  });

  // Check if user has subscription when component mounts
  useEffect(() => {
    if (userId && token) {
      fetchSubscriptionData();
    }
  }, [userId, token, fetchSubscriptionData]);
  
  // Update purchase button visibility based on subscription status
  useEffect(() => {
    // Show purchase button if:
    // 1. User is logged in but doesn't have an active subscription
    // 2. The plan restriction check fails for their current plan
    const shouldShowPurchaseButton = auth?.user && 
      (!typedSubscriptionData?.subscription?.status || 
       typedSubscriptionData?.subscription?.status !== "active");
    
    setIsPurchaseButton(shouldShowPurchaseButton);
    setIsUpgradeButton(false);
  }, [auth, typedSubscriptionData]);

  // Success message handling
  useEffect(() => {
    if (success) {
      showMessage(
        "Payment successful! You can now merge unlimited files.",
        "success"
      );
    }
  }, [success, showMessage]);

  // Subscription status checking
  // const checkSubscriptionStatus = useCallback(() => {
  //   if (!typedSubscriptionData) {
  //     return false;
  //   }
  //   console.log("Subscription Data:", typedSubscriptionData);

  //   // const status = typedSubscriptionData.status;

  //   if (typedSubscriptionData?.subscription?.status == "active") {
  //     return true;
  //   }

  //   return false;
  // }, [typedSubscriptionData]);

  // Preview handling
  // const handlePreview = useCallback(async () => {
  //   if (!files.length) {
  //     showMessage("Please select files first", "error");
  //     return;
  //   }

  //   if (files.length > MIN_PAGES_FOR_PREVIEW) {
  //     showMessage(
  //       `Preview not available for more than ${MIN_PAGES_FOR_PREVIEW} pages. Please merge the files to download the result.`,
  //       "info"
  //     );
  //     return;
  //   }

  //   await startMerge(files, token!);
  // }, [files, showMessage, startMerge, token]);

  // Utility to calculate total file size
  const getTotalFileSize = (files: File[]) => {
    return files.reduce((acc, file) => acc + (file.size || 0), 0);
  };

  // Main merge function
  const handleMergeFiles = useCallback(async () => {
    if (!files.length) {
      showMessage("Please select files first", "error");
      return;
    }

    if (files.length < 2) {
      showMessage("Please select at least 2 files to merge", "error");
      return;
    }

    // if (!token) {
    //   showMessage("Please log in to merge files", "error");
    //   return;
    // }

    // Plan restriction check (file count and total size)
    const plan = typedSubscriptionData?.subscription?.planId || { planType: 'FREE' };
    const totalSize = getTotalFileSize(files);
    const restriction = checkPlanRestriction({
      featureType: 'merge',
      plan,
      mergeFileCount: files.length,
      file: { size: totalSize } as File, // fake file for size check
    });
    // Plan restriction check for merge feature
    if (!restriction.allowed) {
      showMessage(restriction.reason || "Subscription required to merge these files");
      // Show purchase/upgrade button when plan restriction is hit
      setIsPurchaseButton(true);
      // If user is logged in and has a subscription, show upgrade
      if (auth?.user && typedSubscriptionData?.subscription?.status === "active") {
        setIsUpgradeButton(true);
      } else {
        setIsUpgradeButton(false);
      }
      return;
    }

    await startMerge(files, token);
    setHasReordered(false); // Reset reorder state after successful merge
  }, [files, token, showMessage, startMerge, typedSubscriptionData, auth]);

  // Wrapper functions to handle download button visibility
  const handleReorderFiles = useCallback(
    (startIndex: number, endIndex: number) => {
      reorderFiles(startIndex, endIndex);
      if (docId || downloadUrl) {
        setHasReordered(true);
        setDocId(null);
        setDownloadUrl(null);
        showMessage("Files reordered. Please merge again to download.", "info");
      }
    },
    [reorderFiles, docId, downloadUrl, showMessage]
  );

  const handleClearFiles = useCallback(() => {
    clearFiles();
    setHasReordered(false);
    setDocId(null);
    setDownloadUrl(null);
  }, [clearFiles]);

  const handleRemoveFile = useCallback(
    (index: number) => {
      removeFile(index);
      if (docId || downloadUrl) {
        setDocId(null);
        setDownloadUrl(null);
        showMessage("File removed. Please merge again to download.", "info");
      }
    },
    [removeFile, docId, downloadUrl, showMessage]
  );

  // Simple download function that ONLY downloads - no merge, no reset
  const handleDownload = useCallback(async () => {
    if (!docId && !downloadUrl) {
      showMessage("No document available for download", "error");
      return;
    }

    setIsDownloading(true);

    try {
      let response: Response;

      // First priority: Use download URL from completion result
      if (downloadUrl) {
        console.log("Downloading from result URL:", downloadUrl);
        response = await fetch(downloadUrl);
      } else if (docId) {
        // Fallback: construct download URL using file ID
        const constructedUrl = `${BACKEND_API_URL}/api/merged/${docId}/download`;
        console.log("Fallback: constructing download URL:", constructedUrl);
        response = await fetch(constructedUrl, {
          headers: {
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
      } else {
        throw new Error("No download URL or file ID available");
      }

      if (!response.ok) throw new Error("Failed to download PDF");

      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `merged-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showMessage("Download started!", "success");
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (error) {
      showMessage(
        error instanceof Error
          ? `Failed to download PDF: ${error.message}`
          : "Failed to download PDF",
        "error"
      );
    } finally {
      setIsDownloading(false);
    }
  }, [docId, downloadUrl, showMessage, auth?.token]);

  // Progress modal handlers
  const handleCloseProgress = useCallback(() => {
    resetProgress();
  }, [resetProgress]);

  return (
    <div className="common-bg relative">
      <div className="container">
        <div className="w-full max-w-5xl mx-auto ">
          {/* Message Component */}
          <Message message={message} />

          {/* File Drop Zone */}
          {files.length == 0 ? (
            <FileDropZone
              isDragging={isDragging}
              setIsDragging={setIsDragging}
              onFilesSelected={handleFiles}
            />
          ) : (
            <div className="shadow-md rounded-xl bg-white">
              <div className="flex px-4 py-4 sm:py-4 sm:px-6 shadow gap-4 flex-col md:flex-row items-center justify-center sm:justify-between">
                <h3 className="text-xl text-[var(--primary)] font-semibold">
                  Merge PDF Pages
                </h3>
                {/* Action Buttons */}
                <div className="flex flex-wrap md:flex-nowrap gap-2 justify-center items-center">
                  {/* Purchase/Upgrade Button - Show when user needs to upgrade or buy */}
                  {isPurchaseButton && files.length > 0 && (
                    <PurchaseButton upgrade={isUpgradeButton} />
                  )}
                  {files.length >= 2 && (
                    <>
                      {/* <button
                        onClick={handlePreview}
                        disabled={progressStatus === "processing"}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Preview Merged PDF
                      </button> */}
                      {docId && files.length > 0 && !hasReordered ? (
                        <div className="text-center">
                          <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="btn btn-danger"
                          >
                            <Download className="w-4 sm:w-6"/>
                            {isDownloading
                              ? "Downloading..."
                              : "Download PDF"}
                          </button>
                        </div>
                      ) : (
                        <MergeButton
                          onMerge={handleMergeFiles}
                          disabled={
                            progressStatus === "processing" ||
                            files.length < 2 ||
                            isDownloading
                          }
                          isMerging={progressStatus === "processing"}
                        />
                      )}
                    </>
                  )}
                  <button
                    onClick={handleClearFiles}
                    className="btn cancel-btn px-5"
                  >
                    Clear All
                  </button>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                {/* File List */}
                {files.length > 0 && (
                  <>
                    <FileList
                      files={files}
                      onRemove={handleRemoveFile}
                      onClear={handleClearFiles}
                      onReorder={handleReorderFiles}
                    />

                    {/* Add More Files Button */}
                    <div className="mt-6 text-center">
                      <input
                        type="file"
                        id="add-more-files"
                        multiple
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files) {
                            addMoreFiles(e.target.files);
                            e.target.value = ""; // Reset input for same file selection
                          }
                        }}
                      />
                      <button
                        onClick={() =>
                          document.getElementById("add-more-files")?.click()
                        }
                        disabled={progressStatus === "processing"}
                        className="btn btn-primary mx-auto text-sm h-auto py-2 px-5"
                      >
                        <Plus className="w-5" /> Add More Files
                      </button>
                    </div>
                  </>
                )}

                {/* Download Button */}
              </div>
            </div>
          )}

          {/* Progress Modal */}
          <ProgressModal
            isOpen={progressStatus === "processing"}
            totalFiles={totalFiles}
            progressMessage={progressMessage}
            progressStatus={progressStatus}
            phaseProgress={phaseProgress}
            currentPhase={currentPhase}
            mergedFileSize={mergedFileSize}
            isDownloading={isDownloading}
            pdfError={pdfError}
            onCancel={handleCloseProgress}
            onDownload={docId ? handleDownload : undefined}
          />

          {/* PDF Preview Modal */}
          <PdfPreviewModal
            isOpen={isPreviewOpen}
            previewUrl={previewUrl}
            pageNumber={pageNumber}
            numPages={numPages}
            scale={scale}
            pdfError={pdfError}
            setPageNumber={setPageNumber}
            setNumPages={setNumPages}
            setScale={setScale}
            onClose={() => {
              setIsPreviewOpen(false);
              setPreviewUrl(null);
              setPdfError(null);
              setPageNumber(1);
              setNumPages(null);
            }}
            onDownload={handleDownload}
            docId={docId}
            onPreviewReady={(pages: number) =>
              console.log("Preview ready with", pages, "pages")
            }
          />
        </div>
      </div>
    </div>
  );
};

export default PdfMerger;
