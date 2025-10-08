import { useState, useCallback } from 'react';
// import { exceedsPreviewLimit } from '@/utils/fileValidation';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL;

interface MessageState {
  text: string;
  type: string;
}

export const useMessage = (isPurchaseButton: boolean) => {
  const [message, setMessage] = useState<MessageState>({ text: "", type: "" });
  const MESSAGE_TIMEOUT = 8000;

  const showMessage = useCallback(
    (text: string, type: string = "info") => {
      setMessage({ text, type });
      if (!isPurchaseButton) {
        setTimeout(() => setMessage({ text: "", type: "" }), MESSAGE_TIMEOUT);
      }
    },
    [isPurchaseButton]
  );

  return { message, showMessage };
};

export const useDownload = (showMessage: (text: string, type?: string) => void) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = useCallback(async (
    downloadUrl: string | null,
    docId: string | null,
    auth: any,
    onSuccess?: () => void
  ) => {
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
      
      // Call success callback if provided
      if (onSuccess) {
        onSuccess();
      }
      
    } catch (error) {
      showMessage(
        error instanceof Error ? `Failed to download PDF: ${error.message}` : "Failed to download PDF",
        "error"
      );
    } finally {
      setIsDownloading(false);
    }
  }, [showMessage]);

  return { isDownloading, handleDownload };
};
