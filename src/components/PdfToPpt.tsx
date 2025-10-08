"use client";

import { useState } from "react";
import PptxGenJS from "pptxgenjs";
import { saveAs } from "file-saver";
import ChoooseFile from "./ChoooseFile";
import ProgressBar from "./common/ProgressBar";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { useAuth } from "@/hooks/useAuth";
import { useMessage } from "@/hooks/useUtilities";
import { checkPlanRestriction } from "@/utils/planRestriction";
import Message from "./Message";

GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export default function PdfToPpt() {
  const { openChatWithDocument } = useSideChatContext();
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const { data: auth } = useAuth();
  const { message, showMessage } = useMessage(false);

  // Create a function to handle file processing for ChoooseFile
  const handleChoooseFileSelect = (selectedFile: File) => {
    const plan = auth?.user?.subscription?.planId || { planType: "FREE" };
    // Check each file against the plan restrictions
    const restriction = checkPlanRestriction({
      file: selectedFile,
      featureType: "edit", // Using 'edit' since reordering is an edit feature
      plan,
    });

    if (!restriction.allowed) {
      console.log("Plan restriction reason:", restriction.reason);
      const message =
        restriction.reason ||
        `Your plan does not allow editing files like "${selectedFile.name}"`;

      showMessage(message, "error");
      return;
    }
    setFile(selectedFile);
    setIsProcessing(true);
    setProgress(0);

    // Start processing immediately when file is selected
    handleFileProcessing(selectedFile);
  };

  {
    /* eslint-disable-next-line */
  }
  const renderPageToCanvas = async (page: any): Promise<string> => {
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvasContext: context, viewport }).promise;
    return canvas.toDataURL();
  };

  const handleFileProcessing = async (fileToProcess: File) => {
    setIsProcessing(true);
    setProgress(0);

    const reader = new FileReader();

    reader.onprogress = function (event) {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 20); // 20% for file reading
        setProgress(percent);
      }
    };

    reader.onload = async function () {
      setProgress(25);
      const typedArray = new Uint8Array(reader.result as ArrayBuffer);
      const pdf = await getDocument({ data: typedArray }).promise;

      setProgress(30);
      const ppt = new PptxGenJS();

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const imgDataUrl = await renderPageToCanvas(page);
        const slide = ppt.addSlide();
        slide.background = { data: imgDataUrl };

        // Update progress for each page processed (30% to 80%)
        const pageProgress = 30 + Math.round((i / pdf.numPages) * 50);
        setProgress(pageProgress);
      }

      setProgress(85);
      ppt.write({ outputType: "blob" }).then(async (blob) => {
        const originalName = fileToProcess.name.replace(/\.pdf$/i, "");
        const filename = `${originalName}.pptx`;
        saveAs(blob, filename);
        setProgress(100);
        setIsProcessing(false);

        // Upload PDF to chat after successful conversion
        try {
          await uploadAndOpenChat(
            fileToProcess,
            "PDF converted to PowerPoint for analysis",
            openChatWithDocument
          );
        } catch (chatError) {
          console.warn("Failed to upload to chat:", chatError);
          // Don't show error to user as conversion was successful
        }
      });
    };

    reader.onerror = function () {
      setIsProcessing(false);
      setProgress(0);
    };

    reader.readAsArrayBuffer(fileToProcess);
  };

  const handleConvert = async () => {
    if (!file) return alert("Please upload a PDF file");
    handleFileProcessing(file);
  };

  return (
    <section className="upload-field common-bg h-full relative" data-aos="zoom-in">
      <Message message={message} />
      <div className="container">
        <div className="upload-pdf-container">
          <div className="upload-pdf">
            <ChoooseFile
              title="Pdf to Powerpoint"
              desc="Convert PDF to PowerPoint presentations in seconds"
              type="pdf-ppt"
              onFileSelect={handleChoooseFileSelect}
            />
          </div>
          {isProcessing && <ProgressBar progress={progress} />}
          {file && (
            <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
              <div className="space-y-2 w-full">
                {file && (
                  <span className="mt-2 text-sm text-gray-700">
                    {file.name}
                  </span>
                )}
              </div>

              <button
                onClick={handleConvert}
                className={`btn w-full btn-primary ${
                  file
                    ? ""
                    : "opacity-25 hover:opacity-40 hover:bg-[var(--primary)] hover:border-[var(--primary)] cursor-not-allowed"
                }`}
              >
                Convert and Download PPT
              </button>
            </div>
          )}
        </div>
        <p className="lg:max-w-[60%] text-sm sm:text-base text-center leading-6 mx-auto sm:leading-7 mt-4">
          No installs, just instant conversion
        </p>
      </div>
    </section>
  );
}
