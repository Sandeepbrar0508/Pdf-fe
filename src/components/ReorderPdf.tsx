"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import { v4 as uuidv4 } from "uuid";
import ChoooseFile from "./ChoooseFile";
import Image from "next/image";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
import { FaSpinner, FaDownload } from "react-icons/fa";
import S3DirectUploader from "@/services/S3DirectUploader";
import { useAuth } from "@/hooks/useAuth";
import { baseUrl } from "@/api/pdfApi";
import Loader  from "./common/pageLoader";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { ZoomIn } from "lucide-react";
import { checkPlanRestriction } from '@/utils/planRestriction';
import { useMessage } from "@/hooks/useUtilities";
import Message from "./Message";

GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

interface PageData {
  id: string;
  file: File;
  pageIndex: number;
  image: string;
}

interface UploadedFile {
  fileId: string;
  filename: string;
  totalPages: number;
  downloadUrl?: string;
  streamUrl?: string;
}

export default function ReorderPdf() {
  // Authentication
  const { data: auth, isLoading: authLoading } = useAuth();
  const { openChatWithDocument } = useSideChatContext();
  const [token, setToken] = useState(auth?.token);
  const {message, showMessage } = useMessage(false);
  // const [messageState, setMessageState] = useState({ text: '', type: '' });

  // Core state
  const [pages, setPages] = useState<PageData[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  // const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState<string>("");
  const [currentStep, setCurrentStep] = useState<
    "select" | "uploading" | "processing" | "reorder" | "complete"
  >("select");

  // Zoom modal state
  const [zoomModal, setZoomModal] = useState<{
    pageNum: number;
    loading: boolean;
    dataUrl: string | null;
    file: File;
    pageIndex: number;
  } | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Constants
  const MAX_FILE_SIZE = 1024 * 1024 * 5000; // 5GB max file size

  useEffect(() => {
    setToken(auth?.token || "");
  }, [auth]);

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

  // When zoomModal is opened, render the zoomed page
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

  /**
   * Generate page thumbnails for uploaded files
   */
  const generatePageThumbnails = async (files: File[]) => {
    const newPages: PageData[] = [];

    for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
      const file = files[fileIndex];
      // const uploadInfo = uploadedFilesInfo[fileIndex];

      try {
        setUploadMessage(`Processing pages for ${file.name}...`);

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await getDocument({ data: arrayBuffer }).promise;

        for (let i = 0; i < pdf.numPages; i++) {
          const page = await pdf.getPage(i + 1);
          const viewport = page.getViewport({ scale: 0.4 });
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d")!;
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({ canvasContext: ctx, viewport }).promise;

          newPages.push({
            id: uuidv4(),
            file,
            pageIndex: i,
            image: canvas.toDataURL(),
          });
        }
      } catch (err: any) {
        console.error(`Failed to process "${file.name}":`, err);
        alert(
          `Failed to process "${file.name}". It may be encrypted or invalid.`
        );
        continue;
      }
    }

    setPages(newPages);
  };

  /**
   * Handle file selection and direct upload
   */
  const handleFilesChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      // Validate files
      for (const file of files) {
        if (file.type !== "application/pdf") {
          alert(`"${file.name}" is not a valid PDF file`);
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          alert(
            `"${file.name}" exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`
          );
          return;
        }
      }
      
      // Plan restriction check for reorder feature
      const plan = auth?.user?.subscription?.planId || { planType: 'FREE' };
      console.log('User plan for reordering:', plan);
      
      // Check each file against the plan restrictions
      for (const file of files) {
        const restriction = checkPlanRestriction({
          file,
          featureType: 'edit', // Using 'edit' since reordering is an edit feature
          plan,
        });
        
        if (!restriction.allowed) {
          console.log('Plan restriction reason:', restriction.reason);
          const message = restriction.reason || `Your plan does not allow editing files like "${file.name}"`;
          
          showMessage(message, 'error');
          return;
        }
      }

      setIsUploading(true);
      setUploadProgress(0);
      setCurrentStep("uploading");
      setUploadMessage("Starting file upload...");

      try {
        const uploadedFilesInfo: UploadedFile[] = [];
        let completedFiles = 0;

        // Upload files one by one
        for (const file of files) {
          setUploadMessage(`Uploading ${file.name}...`);

          // Initialize Direct Uploader
          const uploader = new S3DirectUploader(baseUrl, token);

          // Set up progress callback for individual file
          uploader.onProgress = (progressPercent: number) => {
            const overallProgress =
              (completedFiles / files.length) * 100 +
              progressPercent / files.length;
            setUploadProgress(overallProgress);
            setUploadMessage(
              `Uploading ${file.name}: ${progressPercent.toFixed(1)}%`
            );
          };

          // Upload file
          const result = await uploader.uploadFile(file);

          uploadedFilesInfo.push({
            fileId: result.fileId,
            filename: result.filename || file.name,
            totalPages: result.totalPages || 0,
            downloadUrl: result.downloadUrl,
            streamUrl: result.streamUrl,
          });

          completedFiles++;
          setUploadProgress((completedFiles / files.length) * 100);
        }

        // Store uploaded files info
        setUploadedFiles(uploadedFilesInfo);

        // Now process the uploaded files to generate page thumbnails
        setCurrentStep("processing");
        setUploadMessage("Processing PDF pages for reordering...");

        await generatePageThumbnails(files);

        setCurrentStep("reorder");
        // Open chat with uploaded files
        if (files.length > 0) {
          await uploadAndOpenChat(files[0], `${files.length} PDF file(s) for reordering`, openChatWithDocument);
        }

        setUploadMessage(
          `Successfully uploaded ${files.length} PDF files. Ready for reordering!`
        );
        setTimeout(() => setUploadMessage(""), 1500);
      } catch (error) {
        console.error("Upload error:", error);
        setUploadMessage(
          `Upload failed: ${error instanceof Error ? error.message : "Unknown error"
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

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const reordered = Array.from(pages);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setPages(reordered);
  };

  const handleDownload = async () => {
    // Plan restriction check for reorder feature before download
    const plan = auth?.user?.subscription?.planId || { planType: 'FREE' };
    
    // If on FREE plan, check if the total size of reordered pages is within limits
    if (plan?.planType?.toUpperCase() === 'FREE') {
      const totalSize = pages.reduce((size, page) => size + page.file.size, 0);
      if (totalSize > 100 * 1024 * 1024) { // 100 MB limit for FREE plan
        showMessage('Free plan only allows reordering up to 100MB of PDF files');
        return;
      }
    }
    
    setIsDownloading(true);
    const mergedPdf = await PDFDocument.create();
    const fileMap = new Map<string, PDFDocument>();

    for (const p of pages) {
      if (!fileMap.has(p.file.name)) {
        const bytes = await p.file.arrayBuffer();
        try {
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          fileMap.set(p.file.name, doc);
        } catch (err: any) {
          console.error(`Failed to load "${p.file.name}":`, err);
          alert(
            `Failed to load "${p.file.name}". It may be password-protected.`
          );
          continue;
        }
      }
    }

    for (const p of pages) {
      const doc = fileMap.get(p.file.name);
      if (!doc) continue;
      const [copied] = await mergedPdf.copyPages(doc, [p.pageIndex]);
      mergedPdf.addPage(copied);
    }

    const finalBytes = await mergedPdf.save();
    const pdfBlob = new Blob([finalBytes.buffer as ArrayBuffer], {
      type: "application/pdf",
    });
    saveAs(pdfBlob, "merged-reordered.pdf");

    // Upload reordered PDF to chat
    try {
      const reorderedFile = new File([pdfBlob], "reordered-pdf.pdf", {
        type: "application/pdf",
      });
      setIsDownloading(false);
      await uploadAndOpenChat(
        reorderedFile,
        "Reordered PDF for analysis",
        openChatWithDocument
      );
    } catch (chatError) {
      console.warn("Failed to upload to chat:", chatError);
      // Don't show error to user as download was successful
    } finally {
      setIsDownloading(false);
    }
  };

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
                      type=""
                      title="Reorder PDF Pages"
                      desc="Upload PDF files and reorder pages online for free.!"
                    />
                    <input
                      placeholder="Choose files"
                      ref={fileInputRef}
                      id="pdf-upload"
                      type="file"
                      multiple
                      accept="application/pdf"
                      onChange={handleFilesChange}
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
                    Select PDF files to upload. Large files supported with
                    optimized upload technology.
                  </p>
                )}
              </div>
            </>
          ) : currentStep === "uploading" || currentStep === "processing" ? (
            <div className="upload-progress-container" data-aos="fade-in">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">
                  {currentStep === "uploading"
                    ? "Uploading Files"
                    : "Processing PDF Pages"}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  Fast and secure upload
                </p>
              </div>

              <div className="max-w-md mx-auto">
                <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300 flex items-center justify-center"
                    style={{ width: `${uploadProgress}%` }}
                  >
                    <span className={`text-xs inline-block ms-10 font-medium ${uploadProgress > 0 ? "text-white" : "text-black"
                      }`}>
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
                        ? "Uploading files..."
                        : "Processing pages..."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : currentStep === "reorder" ? (
            <div className="max-w-7xl mx-auto">
              <div className="flex gap-8 mb-4 items-center justify-between text-center sm:text-start flex-wrap md:flex-nowrap bg-white rounded-xl shadow-md p-3 sm:p-6">
                <div className="w-full">
                  <h1 className="text-xl font-semibold text-[var(--primary)]">Reorder PDF Pages</h1>
                  <p className="text-sm text-gray-600 mt-1">
                    Drag and drop pages to reorder. {pages.length} pages from{" "}
                    {uploadedFiles.length} files.
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap lg:flex-nowrap justify-center md:justify-end">
                  <button
                    onClick={handleDownload}
                    className="btn btn-danger text-nowrap !px-6 min-w-[200px]"
                    disabled={pages.length === 0}
                  >

                    <>
                      <FaDownload className="mr-2" />
                      Download PDF
                    </>

                  </button>
                  <button
                    onClick={() => {
                      setCurrentStep("select");
                      setPages([]);
                      setUploadedFiles([]);
                      setUploadMessage("");
                    }}
                    className="btn cancel-btn !px-4 min-w-[120px]"
                  // disabled={isProcessing}
                  >
                    {/* <FaUpload className="mr-2" /> */}
                    Cancel
                  </button>
                </div>
              </div>

              {uploadMessage && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                  {uploadMessage}
                </div>
              )}

              {pages.length > 0 && (
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="pages" direction="horizontal">
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="flex overflow-x-auto gap-4 bg-white p-3 sm:p-6 rounded-xl shadow-md"
                      >
                        {pages.map((page, index) => (
                          <Draggable
                            key={page.id}
                            draggableId={page.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`w-[222px] min-w-[222px] flex-shrink-0 border border-[var(--border-color)] bg-white rounded shadow text-center transition-transform relative ${snapshot.isDragging ? "scale-105 shadow-lg" : ""
                                  }`}
                              >
                                {/* Magnifier icon overlay (top right) */}
                                <button
                                  type="button"
                                  className="absolute top-2 right-2 bg-white bg-opacity-80 rounded-full p-1 h-7 w-7 flex items-center justify-center shadow hover:bg-blue-100 z-10"
                                  title="Zoom page"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setZoomModal({
                                      pageNum: index + 1,
                                      loading: true,
                                      dataUrl: null,
                                      file: page.file,
                                      pageIndex: page.pageIndex,
                                    });
                                  }}
                                >
                                  <ZoomIn className="text-[#71889a]" />
                                </button>
                                <Image
                                  src={page.image}
                                  alt="Page"
                                  width={800}
                                  height={1000}
                                  className="w-full"
                                />
                                <p className="text-xs p-2 border-t border-[var(--border-color)] text-gray-500 break-words">
                                  {page.file.name.split(".")[0]}
                                  <br />
                                  Page {page.pageIndex + 1}
                                </p>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              )}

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
