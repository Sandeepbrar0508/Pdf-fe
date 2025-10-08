import { useSearchParams } from "next/navigation";
import React, { useState, useRef, useCallback, useEffect } from "react";
import { InsertNewText } from "./textInsertion";
import { FillAndSign } from "./fillAndSign";
import { useTextInsertion } from "./hooks/useTextInsertion";
import { useSignatureInsertion } from "./hooks/useSignatureInsertion";
import SelectionToolbar from "./floatingToolbar";
import { useTextFormatting } from "./hooks/textSelections";
// import { Download } from "lucide-react";
import { ExportToPdf } from "./exportPdf";
import { useSideChatContext } from '@/context/SideChatContext';

interface PageData {
  url: string;
  html: string;
  iframe: HTMLIFrameElement;
}

const EnhancedEditor = React.memo(() => {

  const [isTextInsertMode, setIsTextInsertMode] = useState(false);
  const isTextInsertModeRef = useRef(false); // Add ref to track current state
  const [isSignatureMode, setIsSignatureMode] = useState(false);
  const isSignatureModeRef = useRef(false); // Add ref to track signature mode
  
  // Side chat integration to keep chat available during editing
  const { openChatWithDocument } = useSideChatContext();
  
  // Use ref to prevent multiple chat openings and infinite loops
  const chatInitialized = useRef(false);
  
  const [pagesData, setPagesData] = useState<PageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const pagesContainerRef = useRef<HTMLDivElement>(null);
  const textStyleRef = useRef({
    isBold: false,
    bgColor: "",
    textColor: "",
  });
  const [iframeRef, setIframeRef] = useState<HTMLIFrameElement | null>(null);
  const searchParams = useSearchParams();
  const type=searchParams.get("type") || "edit";
  // EnhancedEditor ke start me (iframeRef ke baad)
  const [selectionInfo, setSelectionInfo] = useState<{ selection: Selection; rect: DOMRect } | null>(null);

  // Load Google Fonts when component mounts
  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Pacifico&family=Great+Vibes&family=Allura&display=swap";
    link.rel = "stylesheet";
    if (!document.head.querySelector(`link[href="${link.href}"]`)) {
      document.head.appendChild(link);
    }
  }, []);

  // Keep chat open when component mounts (for when navigating from upload)
  useEffect(() => {
    // Prevent multiple executions
    if (chatInitialized.current) {
      return;
    }
    
    
    // Check if there's an active document in session storage or URL params
    const urlParams = new URLSearchParams(window.location.search);
    const pagesParam = urlParams.get('pages');
    const uploadData = sessionStorage.getItem('uploadData');
    
    if (pagesParam || uploadData) {
      try {
        if (uploadData) {
          const data = JSON.parse(uploadData);
          
          // Use the chat document data if available, otherwise create new
          const chatDoc = data.chatDocument || {
            filename: data.filename || 'PDF Document (Editing)',
            doc_id: data.docId || 'current-edit-document',
            message: 'Document ready for editing'
          };
          
          openChatWithDocument(chatDoc, chatDoc.filename, 'pdf');
        } else {
          // Fallback for pages param only
          const fallbackDoc = {
            filename: 'PDF Document (Editing)',
            doc_id: 'current-edit-document',
            message: 'Document ready for editing'
          };
          openChatWithDocument(fallbackDoc, fallbackDoc.filename, 'pdf');
        }
        
        // Mark as initialized to prevent re-execution
        chatInitialized.current = true;
        
      } catch (error) {
        console.error('EnhancedEditor: Failed to parse upload data or open chat:', error);
      }
    } else {
      console.log('EnhancedEditor: No document data found, chat not opened');
    }
  }, []); // Empty dependency array - only run once on mount

  // Get pages from URL parameters
  const pages = React.useMemo(() => {
    try {
      const pagesParam = searchParams.get("pages");
      return pagesParam ? JSON.parse(decodeURIComponent(pagesParam)) : [];
    } catch (err) {
      console.error("Failed to parse pages parameter:", err);
      return [];
    }
  }, [searchParams]);

  const renderPages = useCallback(async (urls: string[]) => {
    if (!pagesContainerRef.current || !urls.length) return;

    setIsLoading(true);
    setError(null);

    const container = pagesContainerRef.current;
    container.innerHTML = "";
    const newPagesData: PageData[] = [];

    try {
      //   for (let i = 0; i < urls.length; i++) {
      const url = urls[0];

      try {
        // Create page wrapper
        const wrap = document.createElement("div");
        wrap.className = "page-wrap";

        // Fetch page HTML
        const response = await fetch(
          process.env.NEXT_PUBLIC_BACKEND_API_URL + url
        );
        if (!response.ok) {
          throw new Error(`Failed to fetch page: ${response.statusText}`);
        }

        const html = await response.text();

        // Create iframe for sandboxing
        const iframe = document.createElement("iframe");
        iframe.className = "page-frame w-full h-[700px]";
        wrap.appendChild(iframe);
        container.appendChild(wrap);

        // Write HTML into iframe
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (doc) {
          doc.open();
          doc.write(html);
          doc.close();

          // Make content editable
          doc.body.setAttribute("contenteditable", "true");

          // Load fonts in iframe
          const fontLink = doc.createElement("link");
          fontLink.href =
            "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Pacifico&family=Great+Vibes&family=Allura&display=swap";
          fontLink.rel = "stylesheet";
          doc.head.appendChild(fontLink);

          setIframeRef(iframe);

          // Hide sidebar and other unwanted elements
          const style = doc.createElement("style");
          style.textContent = `
              #sidebar {
                display: none !important;
              }
                #sidebar.opened+#page-container{
               left: 0 !important;
              }
              .sidebar {
                display: none !important;
              }
              /* Optional: Hide other common navigation elements */
              nav, .nav, .navigation {
                display: none !important;
              }
              /* Make content area full width if needed */
              .content, .main-content, main {
                margin-left: 0 !important;
                width: 100% !important;
              } 
                #page-container{
                background-image:none;
                background-color:#f6f6f6;
                padding-block:20px;
                }
            `;
          doc.head.appendChild(style);
        }

        newPagesData.push({ url, html, iframe });
      } catch (err) {
        console.error(`Failed to load page:`, err);
      }

      setPagesData(newPagesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to render pages");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // To insert text inside pdf
  useTextInsertion(iframeRef, isTextInsertModeRef, setIsTextInsertMode, textStyleRef);

  // To insert signature inside pdf
  useSignatureInsertion(iframeRef, isSignatureModeRef, setIsSignatureMode);

  // Instead of just const selectionInfo = useTextFormatting(iframeRef);
  useEffect(() => {
    if (!iframeRef) return;
    const handleSelection = () => {
      const sel = iframeRef.contentWindow?.getSelection();
      if (sel && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionInfo({ selection: sel, rect });
      } else {
        setSelectionInfo(null);
      }
    };

    const doc = iframeRef.contentDocument;
    doc?.addEventListener("mouseup", handleSelection);
    doc?.addEventListener("keyup", handleSelection);

    return () => {
      doc?.removeEventListener("mouseup", handleSelection);
      doc?.removeEventListener("keyup", handleSelection);
    };
  }, [iframeRef]);

  useTextFormatting(iframeRef);
  // Auto-render pages when component mounts or pages parameter changes
  useEffect(() => {
    if (pages.length > 0) {
      renderPages(pages);
    }
  }, [pages, renderPages]);

  // Keep ref synchronized with state
  useEffect(() => {
    isTextInsertModeRef.current = isTextInsertMode;
  }, [isTextInsertMode]);

  useEffect(() => {
    isSignatureModeRef.current = isSignatureMode;
  }, [isSignatureMode]);

  return (
    <div className="">
      {/* Header */}
      <div className="bg-white px-4 py-6 rounded-xl shadow-md mt-6">
        <div className="flex gap-4 items-center flex-wrap justify-center sm:justify-between xl:flex-nowrap mb-8">
          <h1 className="text-xl text-nowrap font-semibold mb-1 text-[var(--primary)]">{type=='fill'?'Fill & Sign':'Edit PDF Pages'}</h1>
          <div className="flex flex-col order-3 xl:order-2 border w-fit border-gray-200 p-2 rounded-xl shadow-md mx-auto items-start gap-3 flex-wrap md:flex-nowrap justify-center">
            {type!=='fill' &&
            <InsertNewText
              textStyleRef={textStyleRef}
              pagesData={pagesData}
              isTextInsertMode={isTextInsertMode}
              setIsTextInsertMode={setIsTextInsertMode}
              isTextInsertModeRef={isTextInsertModeRef}
            />
}
          </div>
          <div className="flex gap-2 order-2 xl:order-3">
            <FillAndSign
              pagesData={pagesData}
              isSignatureMode={isSignatureMode}
              setIsSignatureMode={setIsSignatureMode}
              isSignatureModeRef={isSignatureModeRef}
            />
            <ExportToPdf
              setSuccessMessage={setSuccessMessage}
              pagesData={pagesData}
              setError={setError}
              setIsExporting={setIsExporting}
              isExporting={isExporting}
            />
          </div>
        </div>
        {/* Error Display */}
        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
                {error.includes("Export") && (
                  <button
                    onClick={() => setError(null)}
                    className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <p className="text-xs text-gray-600 mb-4 text-center">
          💡 After placing: Drag to move • Hover to see ✕ (delete) and ◢ (drag to resize)
        </p>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 rounded-md bg-green-50 p-4 border border-green-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  {successMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-flex items-center px-4 py-2 border border-transparent text-sm leading-5 font-medium rounded-md text-white bg-blue-600">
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
              Loading document for editing...
            </div>
          </div>
        )}

        {/* No Pages Message */}
        {!isLoading && pages.length === 0 && (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No document found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Please upload a PDF document to start editing.
            </p>
          </div>
        )}

        {/* Pages Container */}
        <div className="space-y-8">
          <div ref={pagesContainerRef} id="pages" className="space-y-6">
            {/* Pages will be dynamically inserted here */}
            {iframeRef && selectionInfo && (
              <SelectionToolbar
                iframeRef={iframeRef}
                selectionInfo={selectionInfo}
                onClose={() => setSelectionInfo(null)} // Close toolbar
              />
            )}
          </div>

          {/* Success Info */}
          {!isLoading && pagesData.length > 0 && (
            <div className="rounded-md bg-green-50 p-4 border border-green-200">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-green-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    Successfully loaded {pagesData.length} page
                    {pagesData.length !== 1 ? "s" : ""} for editing.
                  </p>
                  <p className="text-sm text-green-700 mt-1">
                    Click on any text in the document to edit it directly. Your
                    changes will be saved automatically.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .page-wrap {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -1px rgba(0, 0, 0, 0.06);
          overflow: hidden;
          border: 1px solid #e5e7eb;
          transition: all 0.2s ease-in-out;
        }

        .page-wrap:hover {
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
            0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }

        .page-frame {
          width: 100%;
          height: 900px;
          border: none;
          display: block;
          background: white;
        }

        .page-wrap::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
        }

        @media (max-width: 768px) {
          .page-frame {
            height: 700px;
          }
        }
      `}</style>
    </div>
  );
});

// export default EnhancedEditor;
EnhancedEditor.displayName = "EnhancedEditor";
export default EnhancedEditor;
