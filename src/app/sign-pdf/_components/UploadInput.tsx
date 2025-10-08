import ChoooseFile from "@/components/ChoooseFile";
// import { useSideChatContext } from "@/context/SideChatContext";
// import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import React, { useState, useRef } from "react";
// import { useAuth } from "@/hooks/useAuth";
// import S3DirectUploader from "@/services/S3DirectUploader";
// import { baseUrl } from "@/api/pdfApi";
import { useAuth } from "@/hooks/useAuth";
import { checkPlanRestriction } from "@/utils/planRestriction";
import { useMessage } from "@/hooks/useUtilities";
import Message from "@/components/Message";

export default function UploadInput() {
  // const { openChatWithDocument } = useSideChatContext();

  // Authentication removed
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState("");
  const [currentStep, setCurrentStep] = useState<
    "select" | "uploading" | "complete"
  >("select");
  const fileInputRef = useRef<HTMLInputElement>(null);
  // const MAX_FILE_SIZE = 1024 * 1024 * 1024; // 1GB
  const { data: auth } = useAuth();
  const {message, showMessage } = useMessage(false);

  const validateFile = (file: File) => {
    if (file.type !== "application/pdf") {
      setUploadMessage("Selected file is not a PDF.");
      return false;
    }
    // if (file.size > MAX_FILE_SIZE) {
    //   setUploadMessage(
    //     `File exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB (${(
    //       MAX_FILE_SIZE /
    //       (1024 * 1024 * 1024)
    //     ).toFixed(2)}GB) limit.`
    //   );
    //   return false;
    // }
    return true;
  };

  // Removed unused handleUpload function (was used for button upload)

  return (
    <section className="common-bg relative" data-aos="zoom-in">
      <Message message={message} />
      <div className="container">
        <div className="flex flex-col items-center justify-center">
          <div className="upload-pdf-container">
            <div className="upload-pdf">
              {!(
                (file && currentStep === "uploading") ||
                currentStep === "complete"
              ) && (
                <ChoooseFile
                  type="fill-Sign"
                  title="Fill & Sign"
                  desc="Easy, Pleasant and Productive PDF Edit"
                />
              )}
              {currentStep === "select" && (!file || file === null) && (
                <input
                  ref={fileInputRef}
                  placeholder="Choose a file"
                  id="pdf-upload"
                  type="file"
                  accept="application/pdf"
                  onChange={async (e) => {
                    const token = auth?.token;
                    const selected = e.target.files?.[0] || null;
                    if (!selected) {
                      setUploadMessage("Please select a PDF file to upload.");
                      setFile(null);
                      return;
                    }
                    const plan = auth?.user?.subscription?.planId || {
                      planType: "FREE",
                    };
                    const restriction = checkPlanRestriction({
                      file: selected,
                      featureType: "edit", // Using 'edit' since reordering is an edit feature
                      plan,
                    });

                    if (!restriction.allowed) {
                      console.log(
                        "Plan restriction reason:",
                        restriction.reason
                      );
                      const message =
                        restriction.reason ||
                        `Your plan does not allow editing files like "${selected.name}"`;

                      showMessage(message, "error");
                      return;
                    }
                    setFile(selected);
                    setUploadMessage("");
                    // Validate file before upload
                    if (!validateFile(selected)) return;
                    setCurrentStep("uploading");
                    setUploadProgress(0);
                    setUploadMessage("Uploading PDF...");
                    try {
                      // const uploader = new S3DirectUploader(baseUrl);
                      // uploader.onProgress = (progressPercent: number) => {
                      //     setUploadProgress(progressPercent);
                      //     setUploadMessage(`Uploading: ${progressPercent.toFixed(1)}%`);
                      // };
                      // const result = await uploader.uploadFile(selected);
                      // console.log("Upload result:", result);
                      const formData = new FormData();
                      formData.append("pdf", selected);
                      // formData.append("userId", userId || "");
                      const res = await fetch(
                        process.env.NEXT_PUBLIC_BACKEND_API_URL +
                          "/api/editor/upload",
                        {
                          method: "POST",
                          headers: {
                            Authorization: `Bearer ${token}`,
                          },
                          body: formData,
                        }
                      );
                      const data = await res.json();
                      setCurrentStep("complete");
                      setUploadMessage("Upload complete! Redirecting...");
                      //   setTimeout(() => {
                      //     window.location.href = `/sign-pdf/${result.fileId}`;
                      //   }, 1000);
                      window.location.href = `/editor/1?type=fill&pages=${encodeURIComponent(
                        JSON.stringify(data.pages)
                      )}`;
                    } catch {
                      setUploadMessage("Upload failed. Please try again.");
                      setCurrentStep("select");
                      setFile(null);
                    }
                  }}
                />
              )}
            </div>
            {file && currentStep === "select" && (
              <div className="mt-4 max-w-md mx-auto text-center">
                <span className="mt-2 text-sm text-gray-700">{file.name}</span>
              </div>
            )}
            {currentStep === "uploading" && (
              <div className="mt-4 max-w-md mx-auto text-center">
                <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                  {/* eslint-disable-next-line react/style-prop-object */}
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
                <p className="text-sm text-gray-700 mb-2">{uploadMessage}</p>
              </div>
            )}
            {currentStep === "complete" && (
              <div className="mt-4 max-w-md mx-auto text-center">
                <p className="text-green-600 text-sm">{uploadMessage}</p>
              </div>
            )}
            {uploadMessage && currentStep === "select" && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                {uploadMessage}
              </div>
            )}
          </div>
          <p className="lg:max-w-[50%] text-xs sm:text-sm text-center text-[var(--text-light)] leading-6 sm:leading-7 mt-4 sm:mt-6">
            Your one-stop solution to filling out PDF forms and inserting
            signatures for authentication.
          </p>
        </div>
      </div>
    </section>
  );
}
