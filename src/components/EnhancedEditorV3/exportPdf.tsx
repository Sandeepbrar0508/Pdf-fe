import { Download } from "lucide-react";
import { useCallback } from "react";

type PageData = {
    iframe: HTMLIFrameElement;
    html: string;
    url: string;
};

type ExportToPdfProps = {
    pagesData: PageData[];
    setSuccessMessage: (msg: string | null) => void;
    setError: (msg: string | null) => void;
    setIsExporting: (val: boolean) => void;
    isExporting: boolean;
};

export const ExportToPdf = ({
    pagesData,
    setSuccessMessage,
    setError,
    setIsExporting,
    isExporting,
}: ExportToPdfProps) => {

    // Helper function to download blob as file
    const downloadBlob = useCallback((blob: Blob, filename: string) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.setAttribute("data-download-link", "true"); // Mark as download link
        link.style.display = "none"; // Hide the link
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

    }, []);

    const removeFileFromServer = async (exportPages: any[]) => {
        console.log("🚀 ~ removeFileFromServer ~ exportPages:",)
        console.log("🚀 ~ removeFileFromServer ~ removeFileFromServer:")
        const response = await fetch(
            process.env.NEXT_PUBLIC_BACKEND_API_URL + "/api/editor/delete",
            {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/pdf",
                },
                body: JSON.stringify({ targetPath: exportPages[0]?.baseHref, type: "folder" }),
            }
        );
        console.log("🚀 ~ removeFileFromServer ~ response:", response)

    }


    // Export function to send pages to API
    const exportToPdf = useCallback(async () => {
        try {
            console.log(`Starting PDF export for ${pagesData.length} pages`);
            setIsExporting(true);
            setError(null);
            setSuccessMessage(null);

            // Collect pages data with updated content from iframes
            const exportPages = [];
            for (let i = 0; i < pagesData.length; i++) {
                const p = pagesData[i];

                try {
                    const doc =
                        p.iframe.contentDocument || p.iframe.contentWindow?.document;

                    if (!doc) {
                        console.warn(
                            `Could not access document for page ${i + 1
                            } - iframe may not be loaded`
                        );
                        // Fallback to original HTML if iframe is not accessible
                        exportPages.push({
                            html: p.html,
                            baseHref: p.url.replace(/\/page-\d+\.html$/, "/"),
                            pageNumber: i + 1,
                            originalUrl: p.url,
                            note: "Original HTML used - iframe not accessible",
                        });
                        continue;
                    }

                    // Clone the document to avoid modifying the original
                    const docClone = doc.documentElement.cloneNode(
                        true
                    ) as HTMLHtmlElement;
                    let base = docClone.querySelector("base");
                    const baseHref = p.url.replace(/\/page-\d+\.html$/, "/");

                    // Ensure base href is set correctly
                    if (!base) {
                        base = docClone.ownerDocument.createElement("base");
                        base.setAttribute("href", baseHref);
                        const head = docClone.querySelector("head");
                        if (head) head.insertBefore(base, head.firstChild);
                    } else {
                        base.setAttribute("href", baseHref);
                    }

                    // Remove signature boundaries and controls for export
                    const signatures = docClone.querySelectorAll('span[style*="border"][style*="dashed"]');
                    signatures.forEach(signature => {
                        // Remove borders and background
                        const element = signature as HTMLElement;
                        element.style.border = 'none';
                        element.style.backgroundColor = 'transparent';
                        element.style.padding = '0';

                        // Remove delete container (top-right)
                        const deleteContainer = element.querySelector('div[style*="position: absolute"][style*="top: -10px"]');
                        if (deleteContainer) {
                            deleteContainer.remove();
                        }

                        // Remove resize container (bottom-right)
                        const resizeContainer = element.querySelector('div[style*="position: absolute"][style*="bottom: -8px"]');
                        if (resizeContainer) {
                            resizeContainer.remove();
                        }
                    });

                    // Serialize the complete HTML with doctype
                    const serialized = "<!doctype html>\n" + docClone.outerHTML;
                    exportPages.push({
                        html: serialized,
                        baseHref,
                        pageNumber: i + 1,
                        originalUrl: p.url,
                    });
                } catch (err) {
                    console.error(`Error processing page ${i + 1}:`, err);
                    // Fallback to original HTML
                    exportPages.push({
                        html: p.html,
                        baseHref: p.url.replace(/\/page-\d+\.html$/, "/"),
                        pageNumber: i + 1,
                        originalUrl: p.url,
                        error: err instanceof Error ? err.message : "Unknown error",
                    });
                }
            }

            if (exportPages.length === 0) {
                throw new Error("No pages available for export");
            }

            console.log(`Collected ${exportPages.length} pages for export`);
            console.log("Export pages payload:", exportPages);

            // Single API call that handles everything internally
            const response = await fetch(
                process.env.NEXT_PUBLIC_BACKEND_API_URL + "/api/editor/export",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/pdf",
                    },
                    body: JSON.stringify({ pages: exportPages }),
                }
            );

            if (!response.ok) {
                const errorData = await response
                    .json()
                    .catch(() => ({ error: response.statusText }));
                throw new Error(errorData.error || "Export failed");
            }
            // Get the PDF blob and download it
            const blob = await response.blob();
            downloadBlob(blob, "edited.pdf");

            console.log("PDF export completed successfully");
            setSuccessMessage("PDF exported successfully!");
            removeFileFromServer(exportPages)
            // Clear success message after 3 seconds
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Export failed";
            console.error("Export error:", errorMessage);
            setError(errorMessage);
        } finally {
            setIsExporting(false);
        }
    }, [pagesData, downloadBlob]);

    return (
        <>
            <button
                onClick={exportToPdf}
                disabled={isExporting || pagesData.length === 0}
                className={`btn text-nowrap sm:!px-8 ${isExporting || pagesData.length === 0
                    ? "btn-secondary opacity-50 cursor-not-allowed"
                    : "btn-danger hover:bg-red-700"
                    }`}
            >
                {isExporting ? (
                    <>
                        <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                        Exporting {pagesData.length} page
                        {pagesData.length !== 1 ? "s" : ""}...
                    </>
                ) : (
                    <><Download className="w-4 sm:min-w-6 sm:w-6" />Download PDF</>
                )}
            </button></>

    )
}