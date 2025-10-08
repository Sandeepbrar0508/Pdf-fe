"use client";
import ChoooseFile from "@/components/ChoooseFile";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { useSideChatContext } from "@/context/SideChatContext";
import { uploadAndOpenChat } from "@/services/chatUploadHelper";
import { checkPlanRestriction } from "@/utils/planRestriction";
import { useMessage } from "@/hooks/useUtilities";
import Message from "@/components/Message";

export default function EditUploadInput() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { data: auth } = useAuth();
  const { message, showMessage } = useMessage(false);
  // const router = useRouter();

  // Side chat integration
  const { openChatWithDocument } = useSideChatContext();

  // Helper to upload a specific file (for immediate upload on select)
  const handleUploadWithFile = async (selectedFile: File) => {
    // const userId = auth?.user?.id || null;
    const token = auth?.token || null;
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
    try {
      setLoading(true);

      // First, upload to chat backend to get the chat document ID
      const chatUploadResult = await uploadAndOpenChat(
        selectedFile,
        "PDF document for editing",
        openChatWithDocument
      );

      // Then upload to editor API
      const formData = new FormData();
      formData.append("pdf", selectedFile);
      // formData.append("userId", userId || "");
      const res = await fetch(
        process.env.NEXT_PUBLIC_BACKEND_API_URL + "/api/editor/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      const data = await res.json();

      if (data.success) {
        // Extract the actual document ID from backend response
        // For editor API: use 'name' as the unique document identifier
        // For other APIs: try various possible ID fields
        const editorDocId =
          data?.name ||
          data?.file?._id ||
          data?.docId ||
          data?.doc_id ||
          data?.fileId ||
          data?.id;
        const chatDocId = chatUploadResult?.docId;

        // Use the appropriate document ID for each context
        const editorId = editorDocId || "editor-document-fallback";
        const chatId = chatDocId || editorDocId || "chat-document-fallback";

        if (!editorDocId) {
          console.warn(
            "EditUploadInput: No document ID found in editor response, using fallback"
          );
        }

        // Store document data in sessionStorage for use in editor
        const docData = {
          // Primary document ID (for editor context)
          docId: editorId,
          // Separate IDs for different contexts
          editorDocId: editorDocId,
          chatDocId: chatDocId,
          // Additional data
          pages: data.pages,
          filename: selectedFile.name,
          originalName: data.originalName,
          uploadedAt: new Date(),
          // Add the document info from chat upload (use chat ID for chat context)
          chatDocument: {
            filename: selectedFile.name,
            doc_id: chatId,
            message: "Document uploaded for editing",
          },
        };
        sessionStorage.setItem("uploadData", JSON.stringify(docData));

        // Navigate to editor with pages data
        window.location.href = `/editor/1?pages=${encodeURIComponent(
          JSON.stringify(data.pages)
        )}`;
      } else {
        alert(data.error || "Upload failed");
      }
    } catch (error) {
      console.log("Something went wrong. Please try again.", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="upload-field common-bg h-full relative"
      data-aos="zoom-in"
    >
      <Message message={message} />
      <div className="container">
        <div className="upload-pdf-container">
          <div className="upload-pdf">
            <ChoooseFile
              title="Edit PDF"
              desc="Easy, Pleasant and Productive PDF Edit"
              type="edit-pdf"
            />
            <input
              id="pdf-upload"
              type="file"
              accept="application/pdf"
              onChange={async (e) => {
                const selectedFile = e.target.files?.[0] || null;
                setFile(selectedFile);
                if (selectedFile) {
                  await handleUploadWithFile(selectedFile);
                }
              }}
            />
          </div>
          {/* Show file name and uploading message if needed */}
          {file && loading && (
            <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
              <span className="inline-block text-sm sm:text-lg font-medium text-[var(--primary)]">
                {file.name}
              </span>
              <p className="text-gray-600">Uploading your PDF...</p>
            </div>
          )}
        </div>

        <p
          data-aos="zoom-in"
          className="lg:max-w-[55%] text-xs sm:text-sm text-center text-[var(--text-light)] leading-6 mx-auto sm:leading-7 mt-4 sm:mt-6"
        >
          Easily add text, shapes, images, highlights, and sticky notes to your
          PDFs. With a Pro account, you can also edit existing text. Try Pro
          free for 7 days and experience simple, fuss-free PDF editing.
        </p>
      </div>

      {loading && (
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
            <p className="text-white text-lg font-medium">Uploading...</p>
          </div>
        </div>
      )}
    </section>
  );
}
