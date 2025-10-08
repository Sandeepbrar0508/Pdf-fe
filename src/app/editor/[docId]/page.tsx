"use client";
// import { useAuth } from "@/hooks/useAuth";
import { useEffect, useMemo } from "react";
// import PdfEditorV2 from "@/components/PdfEditorV2";
import EnhancedEditor from "@/components/EnhancedEditorV3/editor";


export default function EditorPage(params: any) {
    console.log("EditorPage render", { params });

    useEffect(() => {
        // Warn user if they try to leave or navigate away (browser tab or refresh)
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        // For in-app navigation (e.g., clicking nav tabs or links)
        const handleClick = (e: MouseEvent) => {
            let target = e.target as HTMLElement | null;
            
            // Check if this is a download button or export action - don't show confirmation
            while (target) {
                // Check for download link attribute
                if (target.hasAttribute && target.hasAttribute('data-download-link')) {
                    console.log('Download link clicked, no confirmation needed');
                    return; // Don't block download links
                }
                
                if (target.tagName === 'BUTTON' || 
                    target.classList.contains('btn') ||
                    target.closest('button') ||
                    target.textContent?.includes('Download') ||
                    target.textContent?.includes('Export') ||
                    target.innerHTML?.includes('Download')) {
                    return; // Don't block download/export actions
                }
                target = target.parentElement;
            }
            
            // Reset target for link checking
            target = e.target as HTMLElement | null;
            while (target && target.tagName !== 'A') {
                target = target.parentElement;
            }
            if (target && target.tagName === 'A') {
                const linkElement = target as HTMLAnchorElement;
                
                // Don't show confirmation for download links
                if (linkElement.hasAttribute('data-download-link') ||
                    linkElement.download ||
                    (linkElement.href && (linkElement.href.includes('download') || linkElement.href.startsWith('blob:')))) {
                    return; // Don't block download links
                }
                
                // Optionally, check for same origin or specific nav classes
                if (!window.location.pathname.startsWith('/editor/')) {
                    return; // Don't block if not in editor
                }
                console.log('Navigation link clicked, showing confirmation');
                const confirmLeave = window.confirm('If you leave, your current content will be lost. Are you sure?');
                if (!confirmLeave) {
                    e.preventDefault();
                }
            }
        };
        document.addEventListener('click', handleClick, true);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            document.removeEventListener('click', handleClick, true);
        };
    }, []);

    // const extracted = use(params.params) as any;
    // const { data: auth } = useAuth();

    // Memoize derived values to prevent unnecessary re-renders
    // const derivedValues = useMemo(() => ({
    //     userId: auth?.user?.id || null,
    //     token: auth?.token || null,
    //     docId: extracted?.docId || null
    // }), [auth?.user?.id, auth?.token, extracted?.docId]);

    // const { userId, token, docId } = derivedValues;

    // const [error, setError] = useState("");
    // const [base64Pdf, setBase64Pdf] = useState<string | null>(null);
    // const [loading, setLoading] = useState(false);

    // useEffect(() => {
    //     // Fetch PDF for editing and convert to base64
    //     const fetchPdf = async () => {
    //         // if (!token || !userId || !docId) return;
    //         try {
    //             setLoading(true);
    //             const res = await fetch(
    //                 `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/download/${docId}?userId=${userId}`,
    //                 {
    //                     headers: {
    //                         Authorization: `Bearer ${token}`,
    //                     },
    //                 }
    //             );
    //             if (!res.ok) throw new Error("Failed to fetch PDF");
    //             const blob = await res.blob();

    //             // Convert blob to base64
    //             const reader = new FileReader();
    //             reader.onload = () => {
    //                 const result = reader.result as string;
    //                 // Remove the data:application/pdf;base64, prefix
    //                 const base64Data = result.split(',')[1];
    //                 setBase64Pdf(base64Data);
    //                 setLoading(false);
    //             };
    //             reader.onerror = () => {
    //                 setError("Failed to convert PDF to base64");
    //                 setLoading(false);
    //             };
    //             reader.readAsDataURL(blob);
    //         } catch (error: any) {
    //             setError(error.message);
    //             setLoading(false);
    //         }
    //     };
    //     fetchPdf();
    // }, [token, userId, docId]);
    console.log('editor page rendering')
    // if (loading) {
    //     return (
    //         <div className="p-4 flex items-center justify-center h-screen">
    //             <div className="text-center">
    //                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
    //                 <p className="text-lg">Loading PDF...</p>
    //             </div>
    //         </div>
    //     );
    // }

    // if (error) {
    //     return (
    //         <div className="p-4 flex items-center justify-center h-screen">
    //             <div className="text-center">
    //                 <div className="text-red-500 text-6xl mb-4">⚠️</div>
    //                 <h2 className="text-xl font-semibold mb-2">Error Loading PDF</h2>
    //                 <p className="text-red-500 mb-4">{error}</p>
    //                 <button 
    //                     onClick={() => window.location.reload()} 
    //                     className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
    //                 >
    //                     Try Again
    //                 </button>
    //             </div>
    //         </div>
    //     );
    // }

    // if (!base64Pdf) {
    //     return (
    //         <div className="p-4 flex items-center justify-center h-screen">
    //             <div className="text-center">
    //                 <p className="text-lg">No PDF data available</p>
    //             </div>
    //         </div>
    //     );
    // }

    return (
        <section className="common-bg pt-[40px]">
            <div className="container">
                {/* <h1 className="text-2xl font-semibold mb-4">Editing PDF:</h1> */}
                {/* {error && <div className="text-red-500">Error: {error}</div>} */}
                {/* Pass only pdfUrl to PdfEditorNew for editing */}
                {/* <PdfEditorNew pdfUrl={pdfUrl} /> */}
                {/* <PdfEditorV2 base64Pdf={base64Pdf} /> */}
                {useMemo(() => <EnhancedEditor />, [])}
            </div>
        </section>
    );
}
