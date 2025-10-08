"use client";

import React, { useState, useCallback } from "react";
import ChoooseFile from "./ChoooseFile";
import ProgressBar from "./common/ProgressBar";
import { saveAs } from "file-saver";
import BetterWatermarkPreview from "./BetterWatermarkPreview";
import { addWatermarkToPdf } from "@/services/chatSessionApi";
import { useAuth } from "@/hooks/useAuth";
import S3DirectUploader from "@/services/S3DirectUploader";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { checkPlanRestriction } from "@/utils/planRestriction";
import { useMessage } from "@/hooks/useUtilities";
import Message from "./Message";

interface WatermarkOptions {
  text: string;
  font_family: string;
  font_size: number;
  font_weight: string;
  font_style: string;
  rotation: number;
  color: [number, number, number];
  opacity: number;
  position: string;
  location_type: "centered" | "custom";
  custom_position?: [number, number];
  left_offset?: number;
  top_offset?: number;
  pattern: "single" | "diagonal" | "grid";
  spacing: number;
  target_pages: "all" | "range" | "specific";
  specific_pages?: number[];
  page_range_start?: number;
  page_range_end?: number;
  watermark_type: "text" | "image";
  behind_content: boolean;
}

interface PageSelectionState {
  mode: "all" | "range" | "specific";
  rangeStart: string;
  rangeEnd: string;
  specificPages: string;
  singlePage: string;
}

interface WatermarkState {
  text: string;
  color: string;
  opacity: number;
  font_size: number;
  font_family: string;
  font_weight: string;
  font_style: string;
  rotation: number;
  locationType: "centered" | "custom";
  leftOffset: number;
  topOffset: number;
  customPosition: [number, number];
  pattern: "single" | "diagonal" | "grid";
  activeTab: "text" | "image" | "template";
  showPreview: boolean;
}

interface ProcessedFileInfo {
  url: string;
  filename: string;
}

export default function AddWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedFile, setProcessedFile] = useState<ProcessedFileInfo | null>(
    null
  );
  const [progress, setProgress] = useState(0);
  const {message, showMessage } = useMessage(false);
  const [progressMessage, setProgressMessage] = useState("");

  // Auth and context
  const { data: auth } = useAuth();
  const { openChatWithDocument } = useSideChatContext();

  const [watermark, setWatermark] = useState<WatermarkState>({
    text: "SAMPLE",
    color: "#ff0000",
    opacity: 50,
    font_size: 48,
    font_family: "Arial",
    font_weight: "bold",
    font_style: "normal",
    rotation: -45,
    locationType: "centered",
    leftOffset: 100,
    topOffset: 100,
    customPosition: [0.5, 0.5],
    pattern: "single",
    activeTab: "text",
    showPreview: true,
  });

  const [pageSelection, setPageSelection] = useState<PageSelectionState>({
    mode: "all",
    rangeStart: "",
    rangeEnd: "",
    specificPages: "",
    singlePage: "",
  });

  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16),
        ]
      : [255, 0, 0];
  };

  const handleChoooseFileSelect = useCallback(
    async (selectedFile: File) => {
      const plan = auth?.user?.subscription?.planId || { planType: "FREE" };
      const restriction = checkPlanRestriction({
        file:selectedFile,
        featureType: "edit", // Using 'edit' since reordering is an edit feature
        plan,
      });

      if (!restriction.allowed) {
        console.log("Plan restriction reason:", restriction.reason);
        const message =
          restriction.reason ||
          `Your plan does not allow rotate pages of files like "${selectedFile.name}"`;

        showMessage(message, "error");
        return;
      }
      setFile(selectedFile);
      setProcessedFile(null);
      setProgress(0);
      setProgressMessage("");

      // Upload to chat backend for analysis
      await uploadAndOpenChat(
        selectedFile,
        "PDF watermark addition",
        openChatWithDocument
      );
    },
    [openChatWithDocument]
  );

  const clearPreview = useCallback(() => {
    setFile(null);
    setProcessedFile(null);
    setProgress(0);
    setProgressMessage("");
  }, []);

  // const handleTabClick = (tab: 'text' | 'image' | 'template') => {
  //     setWatermark(prev => ({ ...prev, activeTab: tab }));
  // };

  const parsePageSelection = (pageSelection: PageSelectionState) => {
    let targetPages: "all" | "range" | "specific" = "all";
    const specificPages: number[] = [];
    let pageRangeStart: number | undefined;
    let pageRangeEnd: number | undefined;

    if (
      pageSelection.mode === "range" &&
      pageSelection.rangeStart &&
      pageSelection.rangeEnd
    ) {
      targetPages = "range";
      pageRangeStart = parseInt(pageSelection.rangeStart);
      pageRangeEnd = parseInt(pageSelection.rangeEnd);
    } else if (
      pageSelection.mode === "specific" &&
      pageSelection.specificPages
    ) {
      targetPages = "specific";
      const pageGroups = pageSelection.specificPages
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      for (const group of pageGroups) {
        if (group.includes("-")) {
          const [start, end] = group.split("-").map((s) => parseInt(s.trim()));
          if (!isNaN(start) && !isNaN(end) && start <= end) {
            for (let i = start; i <= end; i++) {
              if (!specificPages.includes(i)) {
                specificPages.push(i);
              }
            }
          }
        } else {
          const pageNum = parseInt(group);
          if (!isNaN(pageNum) && !specificPages.includes(pageNum)) {
            specificPages.push(pageNum);
          }
        }
      }
      specificPages.sort((a, b) => a - b);
    }

    return { targetPages, specificPages, pageRangeStart, pageRangeEnd };
  };

  const handleWatermarkAddition = async (pdfFile: File) => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setProgress(10);
    setProgressMessage("Starting process...");

    try {
      const uploader = new S3DirectUploader(
        process.env.NEXT_PUBLIC_BACKEND_API_URL,
        auth?.token
      );

      setProgressMessage("Uploading file...");
      setProgress(20);

      uploader.onProgress = (progressPercent: number) => {
        const uploadProgress = Math.round(progressPercent * 0.4);
        setProgress(20 + uploadProgress);
        setProgressMessage(`Uploading... ${Math.round(progressPercent)}%`);
      };

      const uploadResult = await uploader.uploadFile(pdfFile);

      if (!uploadResult.fileId || !uploadResult.s3Key) {
        throw new Error("Failed to upload file to S3");
      }

      setProgress(60);
      setProgressMessage("Adding watermark...");

      // Process page selection
      const { targetPages, specificPages, pageRangeStart, pageRangeEnd } =
        parsePageSelection(pageSelection);

      let finalTargetPages = targetPages;
      let finalSpecificPages = specificPages;

      // Handle single page selection from backup logic
      if (pageSelection.singlePage?.trim()) {
        finalTargetPages = "specific";
        const page = parseInt(pageSelection.singlePage);
        if (!isNaN(page)) {
          finalSpecificPages = [page];
        }
      }

      const options: WatermarkOptions = {
        text: watermark.text,
        font_family: watermark.font_family,
        font_size: watermark.font_size,
        font_weight: watermark.font_weight,
        font_style: watermark.font_style,
        rotation: watermark.rotation,
        color: hexToRgb(watermark.color),
        opacity: watermark.opacity / 100,
        position: watermark.locationType === "custom" ? "custom" : "center",
        location_type: watermark.locationType,
        custom_position:
          watermark.locationType === "custom"
            ? [watermark.customPosition[0], watermark.customPosition[1]]
            : [0.5, 0.5],
        left_offset:
          watermark.locationType === "custom" ? watermark.leftOffset : 0,
        top_offset:
          watermark.locationType === "custom" ? watermark.topOffset : 0,
        pattern: watermark.pattern,
        spacing: 0.2,
        target_pages: finalTargetPages,
        specific_pages: finalSpecificPages,
        page_range_start: pageRangeStart,
        page_range_end: pageRangeEnd,
        watermark_type: "text",
        behind_content: true,
      };

      console.log("📝 Processing document:", {
        docId: uploadResult.fileId,
        s3Key: uploadResult.s3Key,
        options,
      });
      const response = await addWatermarkToPdf(
        uploadResult.fileId,
        uploadResult.s3Key,
        options,
        auth?.token
      );

      if (response.status === "error" || response.detail) {
        throw new Error(
          response.message || response.detail || "Processing failed"
        );
      }

      setProgress(80);
      setProgressMessage("Preparing download...");

      const downloadUrl = response.output_path;
      if (!downloadUrl) {
        throw new Error("No download URL received");
      }

      const filename =
        response.filename ||
        `${pdfFile.name.replace(".pdf", "")}_watermarked.pdf`;

      setProcessedFile({
        url: downloadUrl,
        filename: filename,
      });

      setProgress(100);
      setProgressMessage("✅ Watermark added successfully!");
      setIsProcessing(false);
    } catch (error) {
      console.error("❌ Error:", error);
      setProgressMessage(
        `Error: ${
          error instanceof Error ? error.message : "Unknown error occurred"
        }`
      );
      setIsProcessing(false);
    }
  };

  // File Upload Stage
  if (!file) {
    return (
      <div className="common-bg flex items-center justify-center relative">
           <Message message={message} />
        <div className="w-full max-w-2xl text-center">
          {/* <div className="mb-8">
                        <h1 className="text-4xl font-bold text-gray-800 mb-4">Add Watermark to PDF</h1>
                        <p className="text-lg text-gray-600">Upload your PDF to add custom watermarks with professional controls</p>
                    </div> */}

          <div className="choose-file-wrapper">
            <ChoooseFile
              type="edit-pdf"
              title="Add Watermark"
              desc="Upload your PDF to add custom watermarks with professional controls and live preview"
              onFileSelect={handleChoooseFileSelect}
              accept="application/pdf"
            />
          </div>
        </div>
      </div>
    );
  }

  // Professional Watermark Interface Stage
  return (
    <section className="common-bg pt-[40px] relative">
      
      <div className="container">
        <div className="max-w-7xl mx-auto">
          {/* Header with File Info */}
          <div className="bg-white rounded-lg shadow-md mb-6 p-3 sm:p-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="sm:text-xl font-medium text-[var(--primary)] mb-2">
                  Add Watermark to PDF
                </h1>
                <p className="text-xs leading-6 sm:text-base">📄 {file.name}</p>
              </div>
              <div className="flex items-center gap-3">
                {!processedFile ? (
                  <>
                    <button
                      onClick={() => file && handleWatermarkAddition(file)}
                      disabled={isProcessing || !watermark.text.trim() || !file}
                      className={`btn btn-danger`}
                    >
                      {isProcessing ? (
                        <span className="flex items-center justify-center">
                          <svg
                            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Processing...
                        </span>
                      ) : (
                        "Add Watermark to PDF"
                      )}
                    </button>
                    <button
                      onClick={clearPreview}
                      className="btn cancel-btn px-8"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        if (processedFile) {
                          fetch(processedFile.url)
                            .then((response) => response.blob())
                            .then((blob) => {
                              saveAs(blob, processedFile.filename);
                            })
                            .catch((error) => {
                              console.error("Download failed:", error);
                              setProgressMessage(
                                "❌ Download failed. Please try again."
                              );
                            });
                        }
                      }}
                      className="btn btn-primary"
                    >
                      ⬇️ Download PDF
                    </button>
                    <button onClick={clearPreview} className="btn cancel-btn">
                      Process Another File
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Professional Tab Navigation */}
          {/* <div className="bg-white rounded-lg shadow-md mb-6 p-3 sm:p-6">
                        <div className="flex justify-center ">
                            <div className="bg-gray-100 rounded-lg p-1 flex space-x-1 overflow-auto">
                                <button
                                    onClick={() => handleTabClick('text')}
                                    className={`px-6 btn text-nowrap ${watermark.activeTab === 'text'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    <BookA className='min-w-6'/> Add Text
                                </button>
                                <button
                                    onClick={() => handleTabClick('image')}
                                    className={`px-6 btn text-nowrap ${watermark.activeTab === 'image'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    <ImagePlus className='min-w-6'/> Add Image
                                </button>
                                <button
                                    onClick={() => handleTabClick('template')}
                                    className={`px-6 btn text-nowrap ${watermark.activeTab === 'template'
                                        ? 'bg-[var(--primary)] text-white shadow-md'
                                        : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    <FilePlus className='min-w-6'/> Templates
                                </button>
                            </div>
                        </div>
                    </div> */}

          {/* Main Content Grid - Better Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
            {/* Left Column - Controls */}
            <div className="xl:col-span-1 space-y-6">
              {/* Text Watermark Controls */}
              {watermark.activeTab === "text" && (
                <div className="bg-white rounded-lg shadow-lg p-3 sm:p-6">
                  <h3 className="sm:text-xl font-medium mb-4 text-[var(--text-light)]">
                    Text Watermark Settings
                  </h3>

                  {/* Text Input */}
                  <div className="mb-6">
                    <label
                      htmlFor="watermarkInput"
                      className="block text-sm text-[var(--text-light)] mb-2"
                    >
                      Watermark Text
                    </label>
                    <input
                      id="watermarkInput"
                      type="text"
                      value={watermark.text}
                      onChange={(e) =>
                        setWatermark((prev) => ({
                          ...prev,
                          text: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)] text-base"
                      placeholder="Enter your watermark text..."
                    />
                  </div>

                  {/* Color and Opacity */}
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Color
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={watermark.color}
                          onChange={(e) =>
                            setWatermark((prev) => ({
                              ...prev,
                              color: e.target.value,
                            }))
                          }
                          className="w-12 min-w-12 h-12 border border-gray-300 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={watermark.color}
                          onChange={(e) =>
                            setWatermark((prev) => ({
                              ...prev,
                              color: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)] text-base"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col justify-center">
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Opacity: {watermark.opacity}%
                      </label>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={watermark.opacity}
                        onChange={(e) =>
                          setWatermark((prev) => ({
                            ...prev,
                            opacity: parseInt(e.target.value),
                          }))
                        }
                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                  </div>

                  {/* Font Settings */}
                  {/* Font Family and Weight */}
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Font Family
                      </label>
                      <select
                        value={watermark.font_family}
                        onChange={(e) =>
                          setWatermark((prev) => ({
                            ...prev,
                            font_family: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                      >
                        <option value="Arial">Arial</option>
                        <option value="Times">Times New Roman</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Courier">Courier New</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Verdana">Verdana</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Font Weight
                      </label>
                      <select
                        value={watermark.font_weight}
                        onChange={(e) =>
                          setWatermark((prev) => ({
                            ...prev,
                            font_weight: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                      >
                        <option value="normal">Normal</option>
                        <option value="bold">Bold</option>
                      </select>
                    </div>
                  </div>

                  {/* Font Style */}
                  <div className="mb-6">
                    <label className="block text-sm text-[var(--text-light)] mb-2">
                      Font Style
                    </label>
                    <select
                      value={watermark.font_style}
                      onChange={(e) =>
                        setWatermark((prev) => ({
                          ...prev,
                          font_style: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                    >
                      <option value="normal">Normal</option>
                      <option value="italic">Italic</option>
                      <option value="oblique">Oblique</option>
                    </select>
                  </div>

                  {/* Font Size and Rotation */}
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Font Size: {watermark.font_size}px
                      </label>
                      <input
                        type="range"
                        min="12"
                        max="100"
                        value={watermark.font_size}
                        onChange={(e) =>
                          setWatermark((prev) => ({
                            ...prev,
                            font_size: parseInt(e.target.value),
                          }))
                        }
                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-[var(--text-light)] mb-2">
                        Rotation: {watermark.rotation}°
                      </label>
                      <input
                        type="range"
                        min="-180"
                        max="180"
                        value={watermark.rotation}
                        onChange={(e) =>
                          setWatermark((prev) => ({
                            ...prev,
                            rotation: parseInt(e.target.value),
                          }))
                        }
                        className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                  </div>

                  {/* Position Settings */}
                  <div className="mb-6">
                    <label className="block text-sm text-[var(--text-light)] mb-3">
                      Position
                    </label>
                    <div className="flex gap-3 flex-wrap">
                      <button
                        onClick={() =>
                          setWatermark((prev) => ({
                            ...prev,
                            locationType: "centered",
                          }))
                        }
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base border transition-colors ${
                          watermark.locationType === "centered"
                            ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Centered
                      </button>
                      <button
                        onClick={() =>
                          setWatermark((prev) => ({
                            ...prev,
                            locationType: "custom",
                          }))
                        }
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base border transition-colors ${
                          watermark.locationType === "custom"
                            ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Custom
                      </button>
                    </div>
                  </div>

                  {/* Pattern Settings */}
                  <div className="mb-6">
                    <label className="block text-sm text-[var(--text-light)] mb-3">
                      Pattern
                    </label>
                    <div className="flex gap-3 flex-wrap">
                      <button
                        onClick={() =>
                          setWatermark((prev) => ({
                            ...prev,
                            pattern: "single",
                          }))
                        }
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base border transition-colors ${
                          watermark.pattern === "single"
                            ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Single
                      </button>
                      <button
                        onClick={() =>
                          setWatermark((prev) => ({
                            ...prev,
                            pattern: "diagonal",
                          }))
                        }
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base border transition-colors ${
                          watermark.pattern === "diagonal"
                            ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Diagonal
                      </button>
                      <button
                        onClick={() =>
                          setWatermark((prev) => ({ ...prev, pattern: "grid" }))
                        }
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base border transition-colors ${
                          watermark.pattern === "grid"
                            ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        Grid
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Page Selection Controls */}
              <div className="bg-white rounded-lg shadow-lg p-3 sm:p-6">
                <h3 className="sm:text-xl font-medium mb-4 text-[var(--text-light)]">
                  Page Selection
                </h3>

                <div className="space-y-4">
                  {/* All Pages Option */}
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="all-pages"
                      name="pageSelection"
                      checked={pageSelection.mode === "all"}
                      onChange={() =>
                        setPageSelection((prev) => ({ ...prev, mode: "all" }))
                      }
                      className="w-4 h-4 text-blue-600 "
                    />
                    <label
                      htmlFor="all-pages"
                      className="text-gray-700 font-medium"
                    >
                      All Pages
                    </label>
                  </div>

                  {/* Page Range Option */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="page-range"
                        name="pageSelection"
                        checked={pageSelection.mode === "range"}
                        onChange={() =>
                          setPageSelection((prev) => ({
                            ...prev,
                            mode: "range",
                          }))
                        }
                        className="w-4 h-4 text-blue-600 "
                      />
                      <label
                        htmlFor="page-range"
                        className="text-gray-700 font-medium"
                      >
                        Page Range
                      </label>
                    </div>
                    {pageSelection.mode === "range" && (
                      <div className="ml-7 flex items-center gap-3">
                        <input
                          type="number"
                          placeholder="From"
                          value={pageSelection.rangeStart}
                          onChange={(e) =>
                            setPageSelection((prev) => ({
                              ...prev,
                              rangeStart: e.target.value,
                            }))
                          }
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                          min="1"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="number"
                          placeholder="To"
                          value={pageSelection.rangeEnd}
                          onChange={(e) =>
                            setPageSelection((prev) => ({
                              ...prev,
                              rangeEnd: e.target.value,
                            }))
                          }
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                          min="1"
                        />
                      </div>
                    )}
                  </div>

                  {/* Specific Pages Option */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="specific-pages"
                        name="pageSelection"
                        checked={pageSelection.mode === "specific"}
                        onChange={() =>
                          setPageSelection((prev) => ({
                            ...prev,
                            mode: "specific",
                          }))
                        }
                        className="w-4 h-4 text-blue-600 "
                      />
                      <label
                        htmlFor="specific-pages"
                        className="text-gray-700 font-medium"
                      >
                        Specific Pages
                      </label>
                    </div>
                    {pageSelection.mode === "specific" && (
                      <div className="ml-7 space-y-3">
                        <input
                          type="text"
                          placeholder="e.g., 1-5,8,10-12"
                          value={pageSelection.specificPages}
                          onChange={(e) =>
                            setPageSelection((prev) => ({
                              ...prev,
                              specificPages: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[var(--primary)]"
                        />
                        <div className="text-sm text-gray-500">
                          Enter page numbers separated by commas. Use hyphens
                          for ranges (e.g., 1-5,8,10-12)
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - PDF Preview (Take more space) */}
            <div className="xl:col-span-2 bg-white rounded-lg shadow-lg overflow-hidden">
              <BetterWatermarkPreview
                file={file}
                watermarkText={watermark.text}
                watermarkStyle={{
                  color: watermark.color,
                  opacity: watermark.opacity,
                  fontSize: watermark.font_size,
                  fontFamily: watermark.font_family,
                  fontWeight: watermark.font_weight,
                  fontStyle: watermark.font_style,
                  rotation: watermark.rotation,
                }}
                pattern={watermark.pattern}
                showPreview={watermark.showPreview}
                onWatermarkPositionChange={(position: {
                  x: number;
                  y: number;
                }) => {
                  // Convert percentage position to normalized coordinates (0-1 range)
                  const normalizedX = position.x / 100;
                  const normalizedY = position.y / 100;

                  setWatermark((prev) => ({
                    ...prev,
                    customPosition: [normalizedX, normalizedY],
                    leftOffset: Math.round(normalizedX * 600), // For backward compatibility
                    topOffset: Math.round(normalizedY * 800), // For backward compatibility
                    locationType: "custom",
                  }));
                }}
              />
            </div>
          </div>

          {/* Progress Bar */}
          {isProcessing && (
            <div className="bg-white rounded-lg shadow-lg p-3 sm:p-6 mt-6">
              <ProgressBar progress={progress} label={progressMessage} />
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        /* Range slider styling */
        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }

        .slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }

        /* Fix z-index issues - make ChoooseFile clickable */
        .choose-file-wrapper {
          position: relative !important;
          z-index: 10000 !important;
          pointer-events: auto !important;
          background: transparent !important;
        }

        .choose-file-wrapper * {
          pointer-events: auto !important;
          position: relative !important;
        }

        .choose-file-wrapper button,
        .choose-file-wrapper input,
        .choose-file-wrapper div {
          z-index: 10001 !important;
          pointer-events: auto !important;
        }

        /* Only apply z-index to action buttons, not all buttons */
        .action-button {
          position: relative !important;
          z-index: 1000 !important;
        }

        /* Override any conflicting styles */
        .common-bg {
          position: relative !important;
        }

        /* Ensure no overlapping elements */
        .common-bg * {
          max-width: 100% !important;
          box-sizing: border-box !important;
        }
      `}</style>
    </section>
  );
}
