"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { saveAs } from "file-saver";
import "pdfjs-dist/build/pdf.worker.entry";
import ChoooseFile from "./ChoooseFile";
import Image from "next/image";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
import { FaSpinner, FaDownload, FaRedo } from "react-icons/fa";
import S3DirectUploader from "@/services/S3DirectUploader";
import { useAuth } from "@/hooks/useAuth";
import { baseUrl } from "@/api/pdfApi";
import { ZoomIn } from "lucide-react";
import Loader from "./common/pageLoader";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { checkPlanRestriction } from "@/utils/planRestriction";
import { useMessage } from "@/hooks/useUtilities";
import Message from "./Message";

GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

// interface UploadedFile {
//     fileId: string;
//     filename: string;
//     totalPages: number;
//     downloadUrl?: string;
//     streamUrl?: string;
// }

export default function RotatePdf() {
  // Authentication
  const { data: auth, isLoading: authLoading } = useAuth();
  const { openChatWithDocument } = useSideChatContext();
  const [token, setToken] = useState(auth?.token);

  // Core PDF state
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pagesRotation, setPagesRotation] = useState<number[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  // const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState<string>("");
  const [currentStep, setCurrentStep] = useState<
    "select" | "uploading" | "processing" | "rotate" | "complete"
  >("select");

  const [zoomModal, setZoomModal] = useState<{
    pageNum: number;
    loading: boolean;
    dataUrl: string | null;
    file: File;
    pageIndex: number;
  } | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const {message, showMessage } = useMessage(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Constants
  // const MAX_FILE_SIZE = 1024 * 1024 * 5000; // 5GB max file size

  useEffect(() => {
    setToken(auth?.token || "");
  }, [auth]);

  /**
   * Handle file selection and direct upload
   */
  const handleUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      console.log("Selected file:", file);
      // Validate file
      if (file.type !== "application/pdf") {
        alert(`"${file.name}" is not a valid PDF file`);
        return;
      }
      const plan = auth?.user?.subscription?.planId || { planType: 'FREE' };
      const restriction = checkPlanRestriction({
        file,
        featureType: "edit", // Using 'edit' since reordering is an edit feature
        plan,
      });

      if (!restriction.allowed) {
        console.log("Plan restriction reason:", restriction.reason);
        const message =
          restriction.reason ||
          `Your plan does not allow rotate pages of files like "${file.name}"`;

        showMessage(message, "error");
        return;
      }
      // if (file.size > MAX_FILE_SIZE) {
      //   alert(
      //     `"${file.name}" exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`
      //   );
      //   return;
      // }

      setIsUploading(true);
      setUploadProgress(0);
      setCurrentStep("uploading");
      setUploadMessage("Starting file upload...");

      try {
        // Initialize Direct Uploader
        const uploader = new S3DirectUploader(baseUrl, token);

        // Set up progress callback
        uploader.onProgress = (progressPercent: number) => {
          setUploadProgress(progressPercent);
          setUploadMessage(
            `Uploading ${file.name}: ${progressPercent.toFixed(1)}%`
          );
        };

        // Set up error callback
        uploader.onError = (error: Error) => {
          console.error("Upload error:", error);
          setUploadMessage(`Upload failed: ${error.message}`);
        };

        // Upload file
        await uploader.uploadFile(file);

        // Store uploaded file info
        // setUploadedFile({
        //     fileId: result.fileId,
        //     filename: result.filename || file.name,
        //     totalPages: result.totalPages || 0,
        //     downloadUrl: result.downloadUrl,
        //     streamUrl: result.streamUrl
        // });

        // Now process the uploaded file for rotation interface
        setCurrentStep("processing");
        setUploadMessage("Processing PDF pages for rotation...");

        await processUploadedFile(file);
        setOriginalFile(file);

        // Open chat with uploaded document
        await uploadAndOpenChat(
          file,
          "PDF document for rotation",
          openChatWithDocument
        );

        setCurrentStep("rotate");
        setUploadMessage(
          `Successfully uploaded ${file.name}. Ready for rotation!`
        );
        setTimeout(() => setUploadMessage(""), 1500);
      } catch (error) {
        console.error("Upload error:", error);
        setUploadMessage(
          `Upload failed: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
        setCurrentStep("select");
      } finally {
        setIsUploading(false);
        // Reset input
        e.target.value = "";
      }
    },
    [token]
  );

  /**
   * Process uploaded file to generate rotation interface
   */
  const processUploadedFile = async (file: File) => {
    try {
      setUploadMessage(`Processing pages for ${file.name}...`);

      const arrayBuffer = await file.arrayBuffer();
      const loadedPdf = await PDFDocument.load(arrayBuffer);
      const pdfjsDoc = await getDocument({ data: arrayBuffer }).promise;

      const rotations = loadedPdf.getPages().map((p) => p.getRotation().angle);
      setPagesRotation(rotations);
      setPdfDoc(loadedPdf);
      setFileName(file.name.replace(/\.pdf$/, ""));

      const renderedPages: string[] = [];

      for (let i = 0; i < pdfjsDoc.numPages; i++) {
        const page = await pdfjsDoc.getPage(i + 1);
        const viewport = page.getViewport({ scale: 0.4 });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d")!;
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;
        renderedPages.push(canvas.toDataURL());
      }

      setPreviews(renderedPages);
    } catch (error) {
      console.error(`Failed to process "${file.name}":`, error);
      throw new Error(`Failed to process PDF. It may be encrypted or invalid.`);
    }
  };

  const rotatePage = (index: number) => {
    const updated = [...pagesRotation];
    updated[index] = (updated[index] + 90) % 360;
    setPagesRotation(updated);
  };

  const downloadRotatedPdf = useCallback(async () => {
    setIsDownloading(true);
    if (!pdfDoc) return;

    setIsProcessing(true);
    setUploadMessage("Creating rotated PDF...");

    try {
      setUploadMessage("Applying rotations to pages...");

      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());

      pages.forEach((page, idx) => {
        page.setRotation(degrees(pagesRotation[idx]));
        newPdf.addPage(page);
      });

      setUploadMessage("Generating final PDF...");
      const pdfBytes = await newPdf.save();

      const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:-]/g, "");
      const filename = `${fileName}-rotated-${timestamp}.pdf`;

      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], {
        type: "application/pdf",
      });
      saveAs(blob, filename);
      setIsDownloading(false);
      setUploadMessage(
        `Download complete! File: ${filename} (${pages.length} pages)`
      );
    } catch (error) {
      console.error("Download failed:", error);
      setUploadMessage(
        `Download failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsDownloading(false);
      setIsProcessing(false);
    }
  }, [pdfDoc, pagesRotation, fileName]);

  // Render a zoomed-in page for modal
  const renderZoomedPage = useCallback(
    async (file: File, pageIndex: number) => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(pageIndex + 1);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) return null;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: context, viewport }).promise;
        return canvas.toDataURL();
      } catch {
        return null;
      }
    },
    []
  );

  useEffect(() => {
    if (zoomModal && zoomModal.loading) {
      renderZoomedPage(zoomModal.file, zoomModal.pageIndex).then((dataUrl) => {
        setZoomModal((z) => (z ? { ...z, loading: false, dataUrl } : null));
      });
    }
    // Reset zoom scale when opening a new modal
    if (zoomModal && !zoomModal.loading) {
      setZoomScale(1);
    }
  }, [zoomModal, renderZoomedPage]);

  return (
    <>
      <Loader
        isVisible={isDownloading}
        comment={isDownloading ? "Downloading PDF..." : ""}
      />
      <section className="common-bg relative">
        <Message message={message} />
        <div className="container">
          {currentStep === "select" ? (
            <>
              <div className="upload-pdf-container" data-aos="zoom-in">
                <div className="upload-pdf">
                  <div className="flex flex-col items-center">
                    <ChoooseFile
                      type="rotate-pdf"
                      title="Rotate PDF Pages"
                      desc="Upload PDF files and rotate pages online. Large files supported with optimized upload technology!"
                    />
                    <input
                      placeholder="Choose files"
                      ref={fileInputRef}
                      id="pdf-upload"
                      type="file"
                      accept="application/pdf"
                      onChange={handleUpload}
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
                  <p className="text-center text-[var(--text-light)] text-sm mt-3">
                    Rotate and save your PDF pages online for free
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
                    : "Processing PDF Pages"}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  Fast and secure upload
                </p>
              </div>

              <div className="max-w-md mx-auto">
                <div className="w-full bg-gray-300 rounded-full h-4 mb-4">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300 flex items-center justify-center"
                    style={{ width: `${uploadProgress}%` }}
                  >
                    <span
                      className={`text-xs inline-block ms-10 font-medium ${
                        uploadProgress > 0 ? "text-white" : "text-black"
                      }`}
                    >
                      {uploadProgress.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-700 mb-2">{uploadMessage}</p>
                  <div className="flex items-center justify-center space-x-2">
                    <FaSpinner className="animate-spin text-blue-600" />
                    <span className="text-sm">
                      {currentStep === "uploading"
                        ? "Uploading file..."
                        : "Processing pages..."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : currentStep === "rotate" ? (
            <div className="lg:max-w-[90%] mx-auto">
              <div className="flex justify-center sm:justify-between gap-3 mb-8 flex-wrap sm:flex-nowrap text-center sm:text-start bg-white rounded-xl p-4 sm:p-6 shadow-md">
                <div>
                  <h1 className="text-xl font-semibold mb-2 text-[var(--primary)]">
                    Rotate PDF Pages
                  </h1>
                  <p className="text-sm text-gray-600">
                    Click Rotate to rotate individual pages. {previews.length}{" "}
                    pages loaded.
                  </p>
                </div>

                <div className="flex justify-center gap-2 flex-wrap ">
                  {pdfDoc && (
                    <button
                      onClick={downloadRotatedPdf}
                      className="btn btn-danger !px-6 min-w-[180px]"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <FaSpinner className="animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <FaDownload className="mr-2" />
                          Download PDF
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setCurrentStep("select");
                      setPreviews([]);
                      setPdfDoc(null);
                      setPagesRotation([]);
                      setFileName("");
                      // setUploadedFile(null);
                      setUploadMessage("");
                    }}
                    className="btn cancel-btn !px-10"
                    disabled={isProcessing}
                  >
                    Cancel
                  </button>
                </div>

                {uploadMessage && (
                  <div className="mb-4 p-3 bg-white rounded absolute top-0 mt-1 me-1 end-0 shadow-lg text-xs font-medium leading-5 text-[var(--primary)] max-w-md mx-auto">
                    {uploadMessage}
                  </div>
                )}
              </div>

              <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
                {previews.length > 0 && (
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8 md:gap-[60px] justify-center">
                    {previews.map((preview, index) => (
                      <div key={index} className="flex flex-col space-y-2">
                        <div
                          className="border-2 border-gray-400 p-1 mb-4 relative"
                          style={{
                            display: "inline-block",
                            transform: `rotate(${pagesRotation[index]}deg)`,
                            transformOrigin: "center center",
                            transition: "transform 0.3s ease",
                          }}
                        >
                          {/* Magnifier icon overlay (top right) */}
                          <button
                            type="button"
                            className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-1 h-7 w-7 flex items-center justify-center shadow hover:bg-blue-100 z-10"
                            title="Zoom page"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (originalFile) {
                                setZoomModal({
                                  pageNum: index + 1,
                                  loading: true,
                                  dataUrl: null,
                                  file: originalFile,
                                  pageIndex: index,
                                });
                              }
                            }}
                          >
                            <ZoomIn className="text-[#71889a]" />
                          </button>
                          <Image
                            src={preview}
                            alt={`Page ${index + 1}`}
                            width={800}
                            height={1000}
                            className="object-contain w-full"
                          />
                        </div>
                        <button
                          onClick={() => rotatePage(index)}
                          className="btn btn-warning py-2 h-auto rounded text-sm flex items-center gap-2 w-[80%] mx-auto"
                          disabled={isProcessing}
                        >
                          <FaRedo />
                          Rotate Page {index + 1}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Zoom Modal */}
              {zoomModal && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center"
                  style={{ background: "rgba(0,0,0,0.7)" }}
                  onClick={() => setZoomModal(null)}
                >
                  <div
                    className="relative max-w-[94%] mx-auto"
                    style={{
                      background: "transparent",
                      boxShadow: "none",
                      padding: 0,
                      borderRadius: 0,
                      maxHeight: "unset",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="absolute top-1 right-1 text-gray-600 hover:text-gray-900 text-lg"
                      style={{
                        background: "rgba(255,255,255,0.7)",
                        borderRadius: "50%",
                        width: 28,
                        height: 28,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10,
                      }}
                      onClick={() => setZoomModal(null)}
                      aria-label="Close zoom modal"
                    >
                      &times;
                    </button>
                    {/* Zoom controls */}
                    {/* <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 20, display: 'flex', gap: 8 }}>
                      <button
                        aria-label="Zoom in"
                        style={{ background: 'rgba(255,255,255,0.8)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', fontSize: 20, marginRight: 4, cursor: 'pointer' }}
                        onClick={e => { e.stopPropagation(); setZoomScale(z => Math.min(z + 0.2, 3)); }}
                      >
                        <span style={{ fontWeight: 700, fontSize: 22, lineHeight: 1 }}>+</span>
                      </button>
                      <button
                        aria-label="Zoom out"
                        style={{ background: 'rgba(255,255,255,0.8)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', fontSize: 20, cursor: 'pointer' }}
                        onClick={e => { e.stopPropagation(); setZoomScale(z => Math.max(z - 0.2, 0.4)); }}
                      >
                        <span style={{ fontWeight: 700, fontSize: 22, lineHeight: 1 }}>-</span>
                      </button>
                    </div> */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {zoomModal.loading ? (
                        <div className="flex flex-col items-center justify-center h-96">
                          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
                          <p className="text-blue-600">
                            Loading high-res page...
                          </p>
                        </div>
                      ) : zoomModal.dataUrl ? (
                        <img
                          src={zoomModal.dataUrl}
                          alt={`Zoomed page ${zoomModal.pageNum}`}
                          style={{
                            maxHeight: "80vh",
                            width: "auto",
                            borderRadius: 8,
                            boxShadow: "0 2px 12px rgba(0,0,0,0.12)",
                            transform: `scale(${zoomScale})`,
                            transition: "transform 0.2s",
                          }}
                        />
                      ) : (
                        <div className="text-red-500">Failed to load page.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
