"use client";

import { useState } from "react";
import ProgressBar from "./common/ProgressBar";
import ChoooseFile from "./ChoooseFile";
import Image from "next/image";
import { getDocument } from "pdfjs-dist/legacy/build/pdf";
import { useSideChatContext } from "../context/SideChatContext";
import { uploadAndOpenChat } from "../services/chatUploadHelper";
import { checkPlanRestriction } from "@/utils/planRestriction";
import { useAuth } from "@/hooks/useAuth";
import { useMessage } from "@/hooks/useUtilities";
import Message from "./Message";

export default function PdfToJpg() {
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [images, setImages] = useState<any[]>([]);
  const { data: auth } = useAuth();
  const { message, showMessage } = useMessage(false);
  // Side chat integration
  const { openChatWithDocument } = useSideChatContext();

  // Create a function to handle file processing for ChoooseFile
  const handleChoooseFileSelect = (selectedFile: File) => {
    // Create a mock event to reuse existing handleFileChange logic
    const mockEvent = {
      target: { files: [selectedFile] },
    } as unknown as React.ChangeEvent<HTMLInputElement>;

    handleFileChange(mockEvent);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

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
    // Upload to chat backend for analysis

    setImages([]);
    setProgress(0);
    setIsProcessing(true);

    // Start both operations in parallel
    const uploadPromise = uploadAndOpenChat(
      selectedFile,
      "PDF to JPG conversion",
      openChatWithDocument
    );

    const reader = new FileReader();
    reader.onprogress = function (event) {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        setProgress(percent);
      }
    };
    reader.onload = async function () {
      setProgress(98);
      try {
        if (this.result && typeof this.result !== "string") {
          const typedarray = new Uint8Array(this.result);
          const pdf = await getDocument({ data: typedarray }).promise;
          const renderedImages: { page: number; dataUrl: string }[] = [];

          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2 });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d")!;
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            await page.render({ canvasContext: context, viewport }).promise;

            const jpgDataUrl = canvas.toDataURL("image/jpeg", 1.0);
            renderedImages.push({ page: pageNum, dataUrl: jpgDataUrl });
            // Update progress per page
            setProgress(98 + Math.round((pageNum / pdf.numPages) * 2));
          }

          setImages(renderedImages);
        }
        setProgress(100);

        // Wait for upload to complete (if it hasn't already)
        try {
          await uploadPromise;
        } catch (error) {
          console.error("Upload error:", error);
        }
      } catch (err) {
        setProgress(0);
        setImages([]);
        // Optionally show error to user (e.g. toast or message)
        console.error("PDF processing error:", err);
      }
      setIsProcessing(false);
    };
    reader.onerror = async function () {
      setIsProcessing(false);
      setProgress(0);

      // Wait for upload to complete (if it hasn't already) even on error
      try {
        await uploadPromise;
      } catch (error) {
        console.error("Upload error:", error);
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const handleDownload = (dataUrl: string, pageNum: number) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `page-${pageNum}.jpg`;
    a.click();
  };

  return (
    <section className="upload-field common-bg h-full relative" data-aos="zoom-in">
        <Message message={message} />
      <div className="container">
        <div className="upload-pdf-container">
          <div className="upload-pdf">
            <ChoooseFile
              title="PDF to JPG"
              desc="Easy, Pleasant and Productive PDF Edit"
              type="pdf-jpg"
              onFileSelect={handleChoooseFileSelect}
            />
          </div>
          {isProcessing && <ProgressBar progress={progress} />}
          {images.length !== 0 && (
            <div className="p-6 max-w-7xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.map(({ page, dataUrl }) => (
                  <div
                    key={page}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition"
                  >
                    <Image
                      src={dataUrl}
                      alt={`Page ${page}`}
                      width={800}
                      height={600}
                      className="w-full h-auto object-cover"
                    />
                    <div className="p-3 text-center">
                      <p className="text-sm text-gray-600 mb-2">Page {page}</p>
                      <button
                        onClick={() => handleDownload(dataUrl, page)}
                        className="btn w-full btn-primary hover:bg-[var(--primary)] hover:border-[var(--primary)]"
                      >
                        Save as JPG
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <p className="lg:max-w-[60%] text-sm text-center leading-6 mx-auto sm:leading-7 mt-6 text-[var(--text-light)]">
          Convert PDF to JPG online in seconds.
        </p>
      </div>
    </section>
  );
}
