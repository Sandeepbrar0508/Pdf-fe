"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import ChoooseFile from "./ChoooseFile";
import { FaSpinner } from "react-icons/fa";
import Loader from "./common/pageLoader";
import { deletePdfPages, baseUrl } from "@/api/pdfApi";
import { useAuth } from "@/hooks/useAuth";
import PdfViewer from "./deletPreview";
import S3DirectUploader from "@/services/S3DirectUploader";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { Download } from "lucide-react";
import { checkPlanRestriction } from '@/utils/planRestriction'
import Message from "./Message";
import { useMessage } from "@/hooks/useUtilities";

/**
 * Backend-powered PDF page deletion component with chunked file uploads
 * Features:
 * - Chunked file uploads for large files
 * - Backend PDF processing
 * - Server-side page deletion
 * - Progress tracking for uploads
 * - Thumbnail generation from backend
 */
const DeletePdfPagesBackend = () => {
  // State management
  const { data: auth, isLoading: authLoading } = useAuth();
  const { openChatWithDocument } = useSideChatContext();
  const [token, setToken] = useState(auth?.token);
  const [fileId, setFileId] = useState<string | null>(null);

  // --- PAGE DELETE STATE ---
  const [visiblePages, setVisiblePages] = useState<number[]>([]);
  const [deletedPages, setDeletedPages] = useState<number[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null); // Preview URL for react-pdf
  const [currentStep, setCurrentStep] = useState<
    "select" | "uploading" | "processing" | "preview" | "complete"
  >("select");
  const [uploadMessage, setUploadMessage] = useState<string>(
    "Initiate uploading..."
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatInitialized = useRef(false);

  const { message, showMessage } = useMessage(false);

  useEffect(() => {
    setToken(auth?.token || "");
  }, [auth]);

  // Open chat when PDF is successfully uploaded and ready for preview
  useEffect(() => {
    if (currentFile && fileId && !chatInitialized.current) {
      console.log("🎯 Opening chat for delete PDF component:", {
        fileName: currentFile.name,
        fileId: fileId,
        step: currentStep
      });
      
      uploadAndOpenChat(
        currentFile,
        "PDF document ready for page deletion and analysis",
        openChatWithDocument
      ).catch(error => {
        console.warn("Failed to open chat:", error);
      });
      
      chatInitialized.current = true;
    }
  }, [currentFile, fileId, openChatWithDocument]);

  // Upload configuration - will be calculated dynamically based on file size
  const MAX_FILE_SIZE = 1024 * 1024 * 5000; // 5GB max file size

  /**
   * Helper function to force download a file from URL
   */
  const forceDownload = async (
    url: string,
    filename: string
  ): Promise<void> => {
    try {
      // Method 1: Fetch as blob and create object URL (most reliable)
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.statusText}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Upload to chat after successful download
      try {
        const deleteFile = new File([blob], filename, {
          type: "application/pdf",
        });
        await uploadAndOpenChat(
          deleteFile,
          "PDF with deleted pages for analysis",
          openChatWithDocument
        );
      } catch (chatError) {
        console.warn("Failed to upload to chat:", chatError);
        // Don't show error to user as download was successful
      }

      // Cleanup blob URL
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);
    } catch (error) {
      console.warn("Blob download failed, trying direct download:", error);
      // Fallback: Direct download with headers
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  /**
   * Handle file selection and S3 direct upload - New implementation
   */
  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || file.type !== "application/pdf") {
        alert("Please select a valid PDF file");
        return;
      }

      // Plan restriction check for delete feature
      const plan = auth?.user?.subscription?.planId || { planType: 'FREE' };
      console.log('User plan:', plan);
      const restriction = checkPlanRestriction({
        file,
        featureType: 'delete',
        plan,
      });
      if (!restriction.allowed) {
        console.log('Plan restriction reason:', restriction.reason);
        showMessage(restriction.reason || 'Your plan does not allow this file for Delete Pages.');
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        alert(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
        return;
      }

      setDeletedPages([]);
      setIsUploading(true);
      setUploadProgress(0);
      setCurrentStep("uploading");
      setCurrentFile(file);
      chatInitialized.current = false; // Reset chat initialization for new file

      try {
        console.log(
          "🚀 Starting S3 direct upload for:",
          file.name,
          "Size:",
          file.size
        );

        // Initialize S3 Direct Uploader
        const uploader = new S3DirectUploader(baseUrl, token);

        // Set up progress callback
        uploader.onProgress = (progressPercent: number) => {
          setUploadProgress(progressPercent);
          setUploadMessage(`Uploading...: ${progressPercent.toFixed(1)}%`);
        };

        // Set up error callback
        uploader.onError = (error: Error) => {
          console.error("S3 Upload error:", error);
          setUploadMessage(`Upload failed: ${error.message}`);
        };

        // Perform S3 direct upload
        const result = await uploader.uploadFile(file);

        console.log("✅ S3 upload successful:", result);

        // Update component state with the result
        setFileId(result.fileId || null);
        setPdfUrl(result.downloadUrl || result.streamUrl || null);
        setCurrentStep("preview");
        setUploadMessage("File uploaded successfully!");
        setTimeout(() => setUploadMessage(""), 1500);
      } catch (error) {
        console.error("S3 Upload error:", error);
        setUploadMessage(
          `S3 upload failed: ${error instanceof Error ? error.message : "Unknown error"
          }`
        );

        // Reset state
        setFileId(null);
        setPdfUrl(null);
        setCurrentFile(null);
        setCurrentStep("select");
      } finally {
        setIsUploading(false);
      }
    },
    [token]
  );


  // Remove a page from view (add to deletedPages)
  const handleDeletePageFromView = useCallback((pageNum: number) => {
    setDeletedPages((prev) => [...prev, pageNum]);
  }, []);

  // Generate PDF with deleted pages
  const handleGeneratePdf = useCallback(async () => {
    if (!fileId || deletedPages.length === 0) return;
    setIsProcessing(true);
    setUploadMessage("Deleting selected pages...");
    try {
      const response = await deletePdfPages(
        fileId,
        deletedPages,
        auth?.token
      );
      if (!response.success)
        throw new Error(response.message || "Failed to delete pages");

      const { data } = response;
      setDeletedPages([]);
      setUploadMessage(
        `Successfully deleted ${data.deletedPages.length} pages. ${data.remainingPages} pages remaining.`
      );
      if (data.downloadUrl) {
        setPdfUrl(data?.downloadUrl);
        setUploadMessage(
          `Pages deleted successfully! Downloading updated PDF: ${data.filename}`
        );
        await forceDownload(data.downloadUrl, data.filename);
        setUploadMessage(
          `Download complete! File: ${data.filename} (${(
            data.size /
            1024 /
            1024
          ).toFixed(2)} MB) - ${data.remainingPages} pages remaining`
        );
      }
    } catch (error) {
      setUploadMessage(
        `Delete failed: ${error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsProcessing(false);
    }
  }, [fileId, deletedPages, auth?.token, baseUrl]);

  /**
   * Reset handler (refactored)
   */
  const handleReset = useCallback(() => {
    setFileId(null);
    setPdfUrl(null);
    setDeletedPages([]);
    setCurrentFile(null);
    setCurrentStep("select");
    setUploadProgress(0);
    setUploadMessage("");
    chatInitialized.current = false; // Reset chat initialization
  }, []);

  return (
    <>
      <Loader
        isVisible={isUploading || isProcessing}
        comment={isUploading ? uploadMessage : "Processing PDF..."}
      />

      <section className="delete-upload-section common-bg relative">
          <Message message={message} />
        <div className="container">
          {currentStep === "select" ? (
            <>
              <div className="upload-pdf-container" data-aos="zoom-in">
                <div className="upload-pdf">
                  <div className="flex flex-col items-center">
                    <ChoooseFile
                      type=""
                      title="Delete PDF Pages"
                      desc="Upload PDF files and remove unwanted pages. Large files supported with optimized upload technology."
                    />
                    <input
                      ref={fileInputRef}
                      id="pdf-upload"
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      disabled={isUploading}
                    />
                  </div>
                </div>
              </div>

              <div className="text-center mt-4 sm:mt-6">
                {authLoading || !auth ? (
                  <p className="text-gray-500 text-sm">
                    Loading authentication...
                  </p>
                ) : (
                  <p className="lg:max-w-[50%] text-xs sm:text-sm text-center leading-6 sm:leading-7 mx-auto text-[var(--text-light)]">
                    Select a PDF file to upload. Large files will be uploaded in
                    optimized chunks for better performance.
                  </p>
                )}
              </div>
            </>
          ) : currentStep === "uploading" || currentStep === "processing" ? (
            <div className="upload-progress-container" data-aos="fade-in">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">
                  {currentStep === "uploading"
                    ? "Uploading File"
                    : "Processing PDF"}
                </h3>
                <p className="text-gray-600">{currentFile?.name}</p>
              </div>

              <div className="max-w-md mx-auto">
                <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300 flex items-center justify-center"
                    style={{ width: `${uploadProgress}%` }}
                  >
                    <span className="text-xs text-white font-medium">
                      {uploadProgress}%
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-700 mb-2">{uploadMessage}</p>
                  <div className="flex items-center justify-center space-x-2">
                    <FaSpinner className="animate-spin text-blue-600" />
                    <span className="text-sm">
                      {currentStep === "uploading"
                        ? "Uploading chunks..."
                        : "Processing PDF..."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Existing PDF preview and page selection UI */}
              <div className="lg:max-w-[80%] mx-auto">
                {/* Header with controls */}
                <div className="mb-6">
                  <div className="flex flex-wrap justify-center  sm:justify-between items-start sm:items-center gap-4 bg-white shadow-md rounded-xl p-4 sm:p-6">
                    <div className="text-center sm:text-start">
                      <h3 className="text-xl font-semibold text-[var(--primary)] mb-2">Delete PDF Pages</h3>
                      <p className="text-gray-600 text-sm">
                        {currentFile?.name || 'Delete PDF page online in just a few clicks'}
                      </p>
                    </div>
                    <div className="flex items-center flex-wrap justify-center gap-2">
                      {deletedPages.length > 0 ? (
                        <button
                          onClick={handleGeneratePdf}
                          disabled={isProcessing}
                          className="btn btn-danger"
                        >
                          <Download/> Download PDF
                        </button>
                      ) : null}
                      <button
                        onClick={handleReset}
                        className="btn cancel-btn px-10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                  {/* Generate PDF button if any page deleted */}
                  <div className="flex flex-wrap gap-2 mb-4">
                  </div>

                  {uploadMessage && (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                      {uploadMessage}
                    </div>
                  )}
                </div>

                {/* PDF Preview - show PDF using Blob URL */}
                {pdfUrl ? (
                  <div className="flex flex-col items-center">
                    <PdfViewer
                      fileUrl={pdfUrl}
                      visiblePages={visiblePages.filter(
                        (pageNum) => !deletedPages.includes(pageNum)
                      )}
                      onDeletePage={handleDeletePageFromView}
                      onPagesLoaded={setVisiblePages}
                    />
                  </div>
                ) : (
                  <div className="text-center p-8 text-gray-500">
                    <p>No PDF to display</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default DeletePdfPagesBackend;
