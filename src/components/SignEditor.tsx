// PdfEditor.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import loaderStyles from "./SignEditorLoader.module.css";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
import { PDFDocument } from "pdf-lib";
import html2canvas from "html2canvas";
import { Rnd } from "react-rnd";
import { RenderTask } from "pdfjs-dist";
import { FaTrash } from "react-icons/fa";
import Image from "next/image";
import { Download } from "lucide-react";

GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const tools = [
    { id: "text", label: "Text" },
    { id: "form", label: "Forms" },
    { id: "sign", label: "Sign" },
    { id: "undo", label: "Undo" },
];

export default function SignEditor({ downloadUrl }: { downloadUrl?: string }) {
    const [loading, setLoading] = useState(true);
    // Simulate progress bar for UX only
    const [progress, setProgress] = useState(0);

    // eslint-disable-next-line
    const [pdf, setPdf] = useState<any>(null);
    // eslint-disable-next-line
    const [textItems, setTextItems] = useState<any[]>([]);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [inputValue, setInputValue] = useState("");
    const [toolMode, setToolMode] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const scale = 1.5;
    const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const [extraItems, setExtraItems] = useState<{
        type: string;
        x: number;
        y: number;
        width?: number;
        height?: number;
        pageIndex: number;
        id: number;
        value?: string | boolean;
        options?: string[];
    }[]>([]);
    const [uploadedImages, setUploadedImages] = useState<Record<string, string>>({});
    const [currentPage, setCurrentPage] = useState(1);

    const [imageDropdownOpen, setImageDropdownOpen] = useState(false);
    const [imageToPlace, setImageToPlace] = useState<string | null>(null);
    const [formFieldType, setFormFieldType] = useState("text");


    const [stampModalOpen, setStampModalOpen] = useState(false);
    const [placingStamp, setPlacingStamp] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [stampData, setStampData] = useState({
        subject: "Approved",
        author: "Alex Appleseed",
        datetime: new Date(),
        color: "#2E7D32",
    });
    const [placedStamps, setPlacedStamps] = useState<{ x: number; y: number; subject: string; author: string; datetime: Date; color: string; pageIndex?: number }[]>([]);
    const [showLinkPopup, setShowLinkPopup] = useState(false);
    const [linkType, setLinkType] = useState("url");
    const [linkValue, setLinkValue] = useState("");
    const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
    const [selectedRange, setSelectedRange] = useState<Range | null>(null);
    const [linkToolActive, setLinkToolActive] = useState(false);

    const [signatureModalOpen, setSignatureModalOpen] = useState(false);
    const [signatureType, setSignatureType] = useState("type");
    const [typedSignature, setTypedSignature] = useState("");
    const [selectedFont, setSelectedFont] = useState("Dancing Script");
    const [signatureColor, setSignatureColor] = useState("#000000");
    const [signatureToPlace, setSignatureToPlace] = useState<string | null>(null);
    const canvasDrawRef = useRef<HTMLCanvasElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const [editingDropdownId, setEditingDropdownId] = useState<number | null>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
    const [drawBox, setDrawBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

    const [selectedActions, setSelectedActions] = useState<Set<string>>(new Set());

    const [selectedTextId, setSelectedTextId] = useState<number | null>(null);
    const selectedItem = textItems?.find((item) => item?.index === selectedTextId);
    const [downloading, setDownloading] = useState(false);
    const toolbarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleScroll = () => {
            const viewportHeight = window.innerHeight;

            let visiblePage = 0;
            let maxVisibleRatio = 0;

            pageRefs.current.forEach((pageRef, index) => {
                if (!pageRef) return;

                const rect = pageRef.getBoundingClientRect();

                const visibleHeight = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
                const pageHeight = rect.height;

                const visibilityRatio = visibleHeight / pageHeight;

                if (visibilityRatio > maxVisibleRatio) {
                    maxVisibleRatio = visibilityRatio;
                    visiblePage = index;
                }
            });

            setCurrentPage(visiblePage + 1);
        };

        window.addEventListener("scroll", handleScroll);
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const link = document?.createElement("link");
        link.href = "https://fonts.googleapis.com/css2?family=Cedarville+Cursive&family=Dancing+Script&family=Great+Vibes&family=Homemade+Apple&family=Pacifico&family=Satisfy&display=swap";
        link.rel = "stylesheet";
        document?.head?.appendChild(link);
        return () => {
            document?.head?.removeChild(link);
        };
    }, []);


    useEffect(() => {
        const handleMouseUp = (e: MouseEvent) => {
            if (!linkToolActive) return;

            const modalEl = document?.getElementById("link-popup");
            if (modalEl && modalEl?.contains(e?.target as Node)) {
                return;
            }

            const selection = window?.getSelection();
            if (selection && selection?.rangeCount > 0 && !selection?.isCollapsed) {
                const range = selection?.getRangeAt(0);
                const rect = range?.getBoundingClientRect();
                setPopupPosition({ x: rect?.left + window?.scrollX, y: rect?.bottom + window?.scrollY });
                setSelectedRange(range);
                setShowLinkPopup(true);
            } else {
                setShowLinkPopup(false);
            }
        };

        document?.addEventListener("mouseup", handleMouseUp);
        return () => document?.removeEventListener("mouseup", handleMouseUp);
    }, [linkToolActive]);

    const fontFamilies = [
        "Arial",
        "Helvetica",
        "Times New Roman",
        "Georgia",
        "Courier New",
        "Verdana",
        "Trebuchet MS",
        "Comic Sans MS",
        "Impact",
        "Lucida Console",
        "Tahoma",
        "Palatino Linotype",
        "Segoe UI",
        "Roboto",
        "Open Sans",
        "Lato",
        "Poppins",
        "Montserrat",
        "Noto Sans",
        "Ubuntu",
    ];
    // eslint-disable-next-line
    const updateText = (key: string, value: any) => {
        setTextItems((prev) =>
            prev?.map((item) =>
                item?.index === selectedTextId ? { ...item, [key]: value } : item
            )
        );
        setEditingIndex(null);
    };



    const handleUploadImage = () => {
        const input = document?.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = (event) => {
            const target = event?.target as HTMLInputElement | null;
            const file = target?.files?.[0];
            if (file) {
                const url = URL.createObjectURL(file);
                setImageToPlace(url);
                setImageDropdownOpen(false);
            }
        };
        input?.click();
    };

    useEffect(() => {
        const loadPdf = async () => {
            setLoading(true);
            setProgress(0);

            if (!downloadUrl) return;

            try {
                const loadingTask = getDocument({
                    url: downloadUrl,
                    // Only include options that exist in PDF.js 3.11.174
                    disableStream: false,
                    disableAutoFetch: true,
                    cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
                    cMapPacked: true,
                });

                // Set up progress callback with better handling for large files
                loadingTask.onProgress = (progressData: { loaded: number; total: number }) => {
                    if (progressData.total > 0) {
                        const percentComplete = Math.floor((progressData.loaded / progressData.total) * 100);
                        setProgress(percentComplete);
                    } else {
                        // For files without content-length, show loading animation
                        setProgress(prev => (prev < 90 ? prev + 1 : 90));
                    }
                };

                const pdfDoc = await loadingTask.promise;
                setPdf(pdfDoc);
                setLoading(false);
                setProgress(100);
            } catch (err) {
                console.error('Error loading PDF:', err);
                setLoading(false);
                setProgress(0);
                // Handle specific errors for large files
                const error = err as any;
                if (error.name === 'UnexpectedResponseException' || error.message?.includes('timeout')) {
                    alert('PDF file is too large or connection timed out. Please try with a smaller file or check your connection.');
                }
            }
        };
        loadPdf();
    }, [downloadUrl]);

    // Removed unused pageLoaded state
    useEffect(() => {
        let renderTask: RenderTask | null = null;
        let isCancelled = false;
        // eslint-disable-next-line
        const newTextItems: any[] = [];
        const renderAllPages = async () => {
            if (!pdf) return;
            for (let i = 0; i < pdf.numPages; i++) {
                const page = await pdf.getPage(i + 1);
                if (isCancelled) return;
                const viewport = page.getViewport({ scale });
                const canvas = canvasRefs.current[i];
                if (!canvas) continue;
                const ctx = canvas.getContext("2d");
                const renderContext = {
                    canvasContext: ctx!,
                    viewport,
                };
                renderTask = page?.render(renderContext);
                await renderTask?.promise;
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: ctx!, viewport }).promise;
                await new Promise((resolve) => requestAnimationFrame(resolve));

            }

            setTextItems(newTextItems);
            // Removed unused setPageLoaded

        };
        renderAllPages();

        return () => {
            isCancelled = true;
            if (renderTask && renderTask?.cancel) {
                renderTask?.cancel();
            }
        };
    }, [pdf]);

    const sanitizeColors = () => {
        const containers = document.querySelectorAll(".pdf-page-container");
        containers.forEach((container) => {
            const elements = container.querySelectorAll("*");
            elements.forEach((el) => {
                const style = getComputedStyle(el);
                if (style.color?.includes("oklch")) {
                    (el as HTMLElement).style.color = "#000";
                }
                if (style.backgroundColor?.includes("oklch")) {
                    (el as HTMLElement).style.backgroundColor = "#fff";
                }
            });
        });
    };
    const exportPdf = async () => {
        sanitizeColors();
        const pageContainers = document.querySelectorAll(".pdf-page-container");
        const pdfDoc = await PDFDocument.create();

        const pageWidth = 595.28;
        const pageHeight = 841.89;

        for (const container of pageContainers) {
            const canvas = await html2canvas(container as HTMLElement, {
                scale: 2,
                useCORS: true,
            });

            const imgData = canvas.toDataURL("image/png");
            const pngImage = await pdfDoc.embedPng(imgData);

            const imgWidth = canvas.width;
            const imgHeight = canvas.height;

            const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
            const scaledWidth = imgWidth * ratio;
            const scaledHeight = imgHeight * ratio;

            const page = pdfDoc.addPage([pageWidth, pageHeight]);
            page.drawImage(pngImage, {
                x: (pageWidth - scaledWidth) / 2,
                y: (pageHeight - scaledHeight) / 2,
                width: scaledWidth,
                height: scaledHeight,
            });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        const today = new Date().toISOString().split('T')[0];
        link.download = `updated-pdf-${today}.pdf`;
        link.click();
    };

    const applyLink = () => {
        if (!selectedRange || !linkValue) return;

        let href = linkValue;
        if (linkType === "email") href = `mailto:${linkValue}`;
        else if (linkType === "phone") href = `tel:${linkValue}`;
        else if (linkType === "page") href = `#page=${linkValue}`;

        const a = document?.createElement("a");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        const contents = selectedRange?.extractContents();

        a?.appendChild(contents);

        selectedRange?.insertNode(a);

        const sel = window?.getSelection();
        sel?.removeAllRanges();

        setShowLinkPopup(false);
        setLinkToolActive(false);
    };


    const removeLink = () => {
        if (!selectedRange) return;

        const contents = selectedRange?.extractContents();
        selectedRange?.insertNode(contents);
        setShowLinkPopup(false);
        setLinkToolActive(false);
    };

    const actions = [
        ...textItems
            .filter((item) => item?.newText)
            .map((item) => ({
                id: `text-${item?.index}`,
                type: 'text',
                payload: { pageIndex: item?.pageIndex },
            })),
        ...extraItems.map((item) => ({
            id: `extra-${item?.id}`,
            type: item?.type,
            payload: { pageIndex: item?.pageIndex },
        })),
        ...placedStamps.map((stamp, idx) => ({
            id: `stamp-${idx}`,
            type: 'stamp',
            payload: {
                subject: stamp?.subject,
                author: stamp?.author,
                datetime: stamp?.datetime,
                color: stamp?.color,
                pageIndex: stamp?.pageIndex
            },
        })),
    ];

    const renderStamp = (stamp: { x: number; y: number; subject: string; author: string; datetime: Date; color: string; }, idx: number) => (
        <div
            key={idx}
            style={{
                position: "absolute",
                left: stamp?.x,
                top: stamp?.y,
                transform: "translate(-50%, -50%)",
                padding: "8px 12px",
                border: `2px solid ${stamp?.color}`,
                borderRadius: "10px",
                backgroundColor: "#fff",
                color: stamp.color,
                pointerEvents: "none",
            }}
            draggable
            onDragEnd={(e) => {
                const rect = containerRef?.current?.getBoundingClientRect();
                if (!rect) return;
                const newX = e?.clientX - rect?.left;
                const newY = e?.clientY - rect?.top;

                setPlacedStamps(prev =>
                    prev.map((stamp, i) =>
                        i === idx ? { ...stamp, x: newX, y: newY, pageIndex: currentPage - 1 } : stamp
                    )
                );
            }}
        >
            <button
                onClick={() => setPlacedStamps((prev) => prev.filter((_, i) => i !== idx))}
                style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    border: "none",
                    background: "transparent",
                    fontSize: 16,
                    cursor: "pointer",
                    zIndex: 20,
                }}
                title="Delete Stamp"
            >×</button>
            <strong>{stamp?.subject}</strong><br />
            <span style={{ fontSize: 11 }}>
                By {stamp?.author} at {new Date(stamp?.datetime)?.toLocaleString()}
            </span>
        </div>
    );


    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!placingStamp) return;

            const pageIndex = pageRefs.current.findIndex((pageRef) => {
                if (!pageRef) return false;
                const rect = pageRef.getBoundingClientRect();
                return (
                    e.clientY >= rect.top &&
                    e.clientY <= rect.bottom &&
                    e.clientX >= rect.left &&
                    e.clientX <= rect.right
                );
            });

            if (pageIndex === -1) return;

            const canvas = canvasRefs.current[pageIndex];
            const canvasRect = canvas?.getBoundingClientRect();
            if (!canvasRect) return;

            const x = (e.clientX - canvasRect.left);
            const y = (e.clientY - canvasRect.top);

            setMousePos({ x, y });
        };

        document.addEventListener("mousemove", handleMouseMove);
        return () => document.removeEventListener("mousemove", handleMouseMove);
    }, [placingStamp]);


    const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const target = e?.target as HTMLElement;
        if (target?.closest("input, textarea, select, button, label, [contenteditable=true], span")) return;
        const pageIndex = pageRefs.current.findIndex((pageRef) => {
            if (!pageRef) return false;
            const rect = pageRef.getBoundingClientRect();
            return (
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom &&
                e.clientX >= rect.left &&
                e.clientX <= rect.right
            );
        });

        if (pageIndex === -1) return;

        const pageRef = pageRefs.current[pageIndex];
        const rect = pageRef?.getBoundingClientRect();
        if (!rect) return;

        const x = (e.clientX - rect.left);
        const y = (e.clientY - rect.top);

        if (imageToPlace) {
            const id = Date?.now();

            const img = new window.Image();
            img.src = imageToPlace;
            img.onload = () => {
                const imageWidth = img?.width;
                const imageHeight = img?.height;

                setUploadedImages((prev) => ({ ...prev, [id]: imageToPlace }));
                setExtraItems((prev) => [...prev, {
                    type: "image",
                    x: x - (imageWidth / 2),
                    y: y - (imageHeight / 2),
                    width: imageWidth,
                    height: imageHeight,
                    pageIndex: currentPage - 1,
                    id,
                }]);
            };
            setImageToPlace(null);
            return;
        }

        if (placingStamp) {
            setPlacedStamps(prev => [...prev, { ...stampData, x, y, pageIndex: currentPage - 1 }]);
            setPlacingStamp(false);
        }

        if (toolMode === "sign" && signatureToPlace) {
            const id = Date.now();
            const img = new window.Image();
            img.src = signatureToPlace;
            img.onload = () => {
                const signatureWidth = img?.width;
                const signatureHeight = img?.height;

                setExtraItems([...extraItems, {
                    type: "image",
                    x: x - (signatureWidth / 2),
                    y: y - (signatureHeight / 2),
                    width: signatureWidth,
                    height: signatureHeight,
                    pageIndex: currentPage - 1,
                    id,
                }]);

                setUploadedImages((prev) => ({ ...prev, [id]: signatureToPlace }));
            };
            setSignatureToPlace(null);
            // setToolMode(null);
            return;
        }

        if (toolMode === "text") {
            const newIndex = textItems?.length;
            const newText = {
                str: "Type your text",
                x,
                y,
                width: 100,
                height: 20,
                fontSize: 16,
                fontName: "Arial",
                fontWeight: "normal",
                fontStyle: "normal",
                color: "rgb(0, 0, 0)",
                rgb: [0, 0, 0],
                pageIndex: currentPage - 1,
                index: newIndex,
                newText: true
            };
            setTextItems((prev) => [...prev, { ...newText, rgb: [0, 0, 0] as [number, number, number] }]);
            setEditingIndex(newIndex);
            setInputValue("Type your text");
        } else if (toolMode === "link") {
            setLinkToolActive(true);
        } else if (toolMode === "form") {
            const newItem: {
                type: string;
                x: number;
                y: number;
                pageIndex: number;
                id: number;
                value: string;
                options?: string[];
            } = {
                type: formFieldType,
                x,
                y,
                pageIndex: currentPage - 1,
                id: Date.now(),
                value: "",
            };
            if (formFieldType === "dropdown") {
                newItem.options = ["Option 1", "Option 2", "Option 3"];
            }

            setExtraItems([...extraItems, newItem]);
        }
    };

    const cameraStreamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        if (signatureModalOpen && signatureType === "camera" && videoRef?.current) {
            navigator?.mediaDevices?.getUserMedia({ video: true })
                .then((stream) => {
                    videoRef.current!.srcObject = stream;
                    cameraStreamRef.current = stream;
                    // setCameraStream(stream); // optional if you still want state elsewhere
                });
        }

        return () => {
            cameraStreamRef?.current?.getTracks()?.forEach((track) => track?.stop());
        };
    }, [signatureModalOpen, signatureType]);

    const toggleActionSelection = (key: string) => {
        setSelectedActions((prev) => {
            // eslint-disable-next-line
            const updated = new Set(prev);
            // eslint-disable-next-line
            updated?.has(key) ? updated.delete(key) : updated?.add(key);
            // eslint-disable-next-line
            return updated;
        });
    };

    const handleUndoSelected = () => {
        setTextItems((prev) =>
            prev?.filter((item) => !selectedActions?.has(`text-${item?.index}`))
        );

        setExtraItems((prev) =>
            prev?.filter((item) => !selectedActions?.has(`extra-${item?.id}`))
        );

        setPlacedStamps((prev) =>
            prev?.filter((_, index) => !selectedActions?.has(`stamp-${index}`))
        );

        setSelectedActions(new Set());
        setIsModalOpen(false);
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (pageRefs.current) {
                const pageIndex = pageRefs.current.findIndex((pageRef) => {
                    if (!pageRef) return false;
                    const rect = pageRef.getBoundingClientRect();
                    return (
                        e.clientY >= rect.top &&
                        e.clientY <= rect.bottom &&
                        e.clientX >= rect.left &&
                        e.clientX <= rect.right
                    );
                });

                if (pageIndex === -1) return;

                const canvas = canvasRefs.current[pageIndex];
                const rect = canvas?.getBoundingClientRect();
                if (!rect) return;

                const x = (e.clientX - rect.left);
                const y = (e.clientY - rect.top);

                setMousePos({ x, y });
            }
        };
        if (signatureToPlace && toolMode === "sign") {
            document?.addEventListener("mousemove", handleMouseMove);
            return () => document?.removeEventListener("mousemove", handleMouseMove);
        }
    }, [signatureToPlace, toolMode]);


    if (loading) {
        return (
            <div className={loaderStyles["signeditor-loader-center"]}>
                <div className={loaderStyles["signeditor-loader-title"]}>Loading PDF...</div>
                <div className={loaderStyles["signeditor-loader-bar-bg"]}>
                    <div
                        className={loaderStyles["signeditor-loader-bar"]}
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className={loaderStyles["signeditor-loader-percent"]}>{progress}%</div>
            </div>
        );
    }

    const handleDownload = async () => {
        setDownloading(true);
        try {
            await exportPdf();
        } finally {
            setDownloading(false);
        }
    };
    return (
        <div>
            <div className="flex items-start gap-4 justify-center sm:justify-between mb-8 bg-white p-4 sm:p-6 rounded-xl shadow-md flex-wrap">
                <div className="space-y-2 text-center sm:text-start">
                    <h2 className="text-xl text-[var(--primary)] font-semibold" data-aos="zoom-in">
                        Fill & Sign PDF
                    </h2>
                    <p className="text-sm">Your one-stop solution to filling out PDF forms and inserting signatures for authentication.</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap sm:justify-start justify-center">
                    <div className="flex gap-2 sm:gap-3 mx-auto justify-center sm:justify-start w-fit flex-wrap shadow-md p-2 rounded-lg border border-gray-100">

                        {tools.map((tool) => (
                            <button
                                key={tool?.id}
                                className={`link-btn ${toolMode === tool?.id ? "active" : ""}`}
                                onClick={() => {
                                    if (tool?.id === "undo") {
                                        setIsModalOpen(true);
                                        return;
                                    }
                                    if (tool?.id === "sign") {
                                        setSignatureModalOpen(true);
                                    } else {
                                        setToolMode(tool.id);
                                        if (tool?.id !== "image") setImageDropdownOpen(false);
                                        if (tool?.id === "image") setImageDropdownOpen((prev) => !prev);
                                    }
                                }}
                            >
                                {tool?.label}
                            </button>
                        ))}


                        {toolMode === "form" && (
                            <select
                                className="link-btn"
                                value={formFieldType}
                                onChange={(e) => setFormFieldType(e.target.value)}
                            >
                                <option value="text">Text Field</option>
                                <option value="textarea">Textarea</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="radio">Radio Button</option>
                                <option value="dropdown">Dropdown</option>
                            </select>
                        )}

                        {toolMode === "image" && imageDropdownOpen && (
                            <div className="absolute top-12 bg-white shadow border rounded p-2 z-50">
                                <button onClick={handleUploadImage} className="block px-4 py-1 hover:bg-gray-100 w-full text-left">Upload Image</button>
                                <button className="block px-4 py-1 hover:bg-gray-100 w-full text-left" onClick={() => setStampModalOpen(true)}>Add Stamp</button>
                            </div>
                        )}

                        {downloading && (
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
                                    <p className="text-white text-lg font-medium">Downloading...</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <button onClick={handleDownload} className="btn btn-danger px-8">
                        <Download className="w-4 sm:w-6"/> Download PDF
                    </button>
                </div>
            </div>
            <div className="bg-white shadow-md p-4 sm:p-6 rounded-xl">
                <div className="space-y-6" ref={containerRef} onClick={handleCanvasClick} onMouseMove={(e) => {
                    if (toolMode === 'whiteout') {
                        if (!isDrawing || !drawStart) return;
                        const pageIndex = pageRefs.current.findIndex((pageRef) => {
                            if (!pageRef) return false;
                            const rect = pageRef.getBoundingClientRect();
                            return (
                                e.clientY >= rect.top &&
                                e.clientY <= rect.bottom &&
                                e.clientX >= rect.left &&
                                e.clientX <= rect.right
                            );
                        });

                        if (pageIndex === -1) return;

                        const canvas = canvasRefs.current[pageIndex];
                        const canvasRect = canvas?.getBoundingClientRect();
                        if (!canvasRect) return;

                        const x = (e.clientX - canvasRect.left) / scale;
                        const y = (e.clientY - canvasRect.top) / scale;
                        const width = x - drawStart?.x;
                        const height = y - drawStart?.y;

                        setDrawBox({
                            x: drawStart?.x,
                            y: drawStart?.y,
                            width,
                            height,
                        });
                        return;
                    }

                    if (!imageToPlace) return;
                    const bounds = containerRef?.current?.getBoundingClientRect()
                    if (!bounds) return;
                    const screenX = e?.clientX - bounds?.left;
                    const screenY = e?.clientY - bounds?.top;

                    setIsDrawing(true);
                    setDrawStart({ x: screenX / scale, y: screenY / scale });

                    const preview = document?.getElementById("image-preview");
                    if (preview) {
                        preview.style.left = screenX + "px";
                        preview.style.top = screenY + "px";
                    }
                }} onMouseDown={(e) => {
                    if (toolMode !== "whiteout") return;
                    const pageIndex = pageRefs.current.findIndex((pageRef) => {
                        if (!pageRef) return false;
                        const rect = pageRef.getBoundingClientRect();
                        return (
                            e.clientY >= rect.top &&
                            e.clientY <= rect.bottom &&
                            e.clientX >= rect.left &&
                            e.clientX <= rect.right
                        );
                    });

                    if (pageIndex === -1) return;

                    const canvas = canvasRefs.current[pageIndex];
                    const canvasRect = canvas?.getBoundingClientRect();
                    if (!canvasRect) return;

                    const x = (e.clientX - canvasRect.left) / scale;
                    const y = (e.clientY - canvasRect.top) / scale;
                    setIsDrawing(true);
                    setDrawStart({ x, y });
                }} onMouseUp={(e) => {
                    if (toolMode !== "whiteout") return;
                    if (!isDrawing || !drawStart) return;

                    const pageIndex = pageRefs.current.findIndex((pageRef) => {
                        if (!pageRef) return false;
                        const rect = pageRef.getBoundingClientRect();
                        return (
                            e.clientY >= rect.top &&
                            e.clientY <= rect.bottom &&
                            e.clientX >= rect.left &&
                            e.clientX <= rect.right
                        );
                    });

                    if (pageIndex === -1) return;

                    const canvas = canvasRefs.current[pageIndex];
                    const canvasRect = canvas?.getBoundingClientRect();
                    if (!canvasRect) return;

                    const endX = (e.clientX - canvasRect.left) / scale;
                    const endY = (e.clientY - canvasRect.top) / scale;

                    const finalX = Math.min(drawStart?.x, endX);
                    const finalY = Math.min(drawStart?.y, endY);
                    const finalWidth = Math.abs(endX - drawStart.x);
                    const finalHeight = Math.abs(endY - drawStart.y);

                    setExtraItems((prev) => [
                        ...prev,
                        {
                            id: Date.now(),
                            type: "whiteout",
                            x: finalX,
                            y: finalY,
                            width: finalWidth,
                            height: finalHeight,
                            pageIndex: currentPage - 1,
                        },
                    ]);


                    setIsDrawing(false);
                    setDrawStart(null);
                    setDrawBox(null);
                }}>
                    {pdf && Array.from({ length: pdf.numPages }).map((_, i) => (
                        <div
                            key={i}
                            className="pdf-page-container relative"
                            ref={(el) => {
                                pageRefs.current[i] = el;
                            }}
                            style={{ position: "relative", width: "fit-content", margin: "auto" }}
                        >
                            <canvas ref={(el) => {
                                canvasRefs.current[i] = el;
                            }} className="border w-full border-[var(--border-dark)] rounded-lg overflow-hidden" />

                            <div className="absolute top-0 left-0 w-full h-full">
                                {textItems
                                    .filter((item) => item.pageIndex === i)
                                    .map((item) => (
                                        <div
                                            key={item.index}
                                            style={{
                                                position: "absolute",
                                                top: item.y - item.fontSize * 0.8,
                                                left: item.x,
                                                fontSize: item.fontSize,
                                                fontFamily: item.fontName,
                                                fontWeight: item.fontWeight,
                                                fontStyle: item.fontStyle,
                                                color: item.color?.startsWith("oklch") ? "black" : item.color,
                                                backgroundColor: item.backgroundColor,
                                                padding: "2px",
                                                minWidth: 80,
                                                cursor: "text",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setEditingIndex(item.index);
                                                setInputValue(item.str);
                                                setSelectedTextId(item?.index)
                                            }}
                                        >
                                            {editingIndex === item.index ? (
                                                <input
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                    onBlur={() => {
                                                        setTextItems((prev) =>
                                                            prev.map((t) =>
                                                                t.index === item.index ? { ...t, str: inputValue } : t
                                                            )
                                                        );
                                                        setEditingIndex(null);
                                                    }}
                                                    autoFocus
                                                    style={{
                                                        fontSize: item.fontSize,
                                                        fontFamily: item.fontName,
                                                        fontWeight: item.fontWeight,
                                                        fontStyle: item.fontStyle,
                                                        color: item.color,
                                                        width: item.width,
                                                        border: "1px solid gray",
                                                    }}
                                                />
                                            ) : (
                                                <span>{item.str}</span>
                                            )}
                                        </div>
                                    ))}

                                {drawBox && isDrawing && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: Math.min(drawBox?.y, drawBox?.y + drawBox?.height) * scale,
                                            left: Math.min(drawBox?.x, drawBox?.x + drawBox?.width) * scale,
                                            width: Math.abs(drawBox?.width) * scale,
                                            height: Math.abs(drawBox?.height) * scale,
                                            backgroundColor: "rgba(255,255,255,0.8)",
                                            border: "1px dashed #888",
                                            zIndex: 20,
                                        }}
                                    />
                                )}
                                {imageToPlace && (
                                    <>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <Image
                                            id="image-preview"
                                            src={imageToPlace}
                                            alt="Preview"
                                            width={500}
                                            height={500}
                                            style={{
                                                position: "absolute",
                                                maxWidth: "100%",
                                                height: "auto",
                                                transform: "translate(-50%, -50%)",
                                                background: "transparent",
                                                border: "none",
                                                pointerEvents: "none",
                                                zIndex: 9999,
                                            }}
                                        />
                                    </>

                                )}

                                {signatureToPlace && toolMode === "sign" && (
                                    <>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <Image
                                            src={signatureToPlace}
                                            alt="Signature Preview"
                                            width={200}
                                            height={100}
                                            style={{
                                                position: "absolute",
                                                left: mousePos?.x,
                                                top: mousePos?.y,
                                                width: "auto",
                                                height: "auto",
                                                transform: "translate(-50%, -50%)",
                                                pointerEvents: "none",
                                                zIndex: 9999,
                                            }}
                                        />
                                    </>

                                )}

                                {selectedItem && (
                                    <div ref={toolbarRef}
                                        className="text-toolbar"
                                        style={{
                                            position: "absolute",
                                            left: selectedItem?.x,
                                            top: selectedItem?.y - 10,
                                            transform: "translateY(-100%)",
                                            background: "#fff",
                                            border: "1px solid #ccc",
                                            borderRadius: "6px",
                                            padding: "4px",
                                            display: "flex",
                                            gap: "4px",
                                            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                            pointerEvents: "auto",
                                            zIndex: 10,
                                        }}
                                    >
                                        <button onClick={() => updateText("fontWeight", selectedItem?.fontWeight === "bold" ? "normal" : "bold")} className="link-btn">
                                            <b>B</b>
                                        </button>
                                        <button className="link-btn" onClick={() => updateText("fontStyle", selectedItem?.fontStyle === "italic" ? "normal" : "italic")}>
                                            <i>I</i>
                                        </button>
                                        <button className="link-btn" onClick={() => updateText("fontSize", selectedItem?.fontSize + 1)}>T+</button>
                                        <button className="link-btn" onClick={() => updateText("fontSize", Math.max(6, selectedItem?.fontSize - 1))}>T-</button>
                                        <select
                                            className="link-btn text-sm"
                                            value={selectedItem?.fontName}
                                            onChange={(e) => updateText("fontName", e?.target?.value)}
                                        >
                                            <option value="">Select font</option>
                                            {fontFamilies.map((font) => (
                                                <option key={font} value={font} style={{ fontFamily: font }}>
                                                    {font}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="link-btn p-1">
                                            <input
                                                className="h-full w-full outline-0 border-0"
                                                type="color"
                                                value={selectedItem?.color}
                                                onChange={(e) => updateText("color", e?.target?.value)}
                                            />
                                        </div>
                                        <button className="link-btn" onClick={() => setSelectedTextId(null)}><FaTrash /></button>
                                    </div>
                                )}

                                {extraItems.filter((item) => item.pageIndex === i)?.map((item) => (
                                    <div
                                        key={item?.id}
                                        style={{
                                            position: "absolute",
                                            top: item?.type === "whiteout" ? '0' : item?.y,
                                            left: item?.type === "whiteout" ? '0' : item?.x,
                                            cursor: item.type === "image" ? "move" : "default",
                                        }}
                                        draggable={item?.type === "image"}
                                        onDragEnd={(e) => {
                                            if (item?.type === "image") {
                                                const bounds = containerRef?.current?.getBoundingClientRect();
                                                if (!bounds) return;
                                                const newX = e?.clientX - bounds?.left;
                                                const newY = e?.clientY - bounds?.top;
                                                setExtraItems((prev) =>
                                                    prev.map((it) =>
                                                        it?.id === item?.id ? { ...it, x: newX, y: newY } : it
                                                    )
                                                );
                                            }
                                        }}
                                    >
                                        {item?.type === "image" && uploadedImages[item?.id] && (
                                            <div
                                                className="group relative"
                                                style={{
                                                    width: item?.width || "auto",
                                                    height: item?.height || "auto",
                                                    position: "relative",
                                                    resize: "both",
                                                    overflow: "hidden",
                                                    pointerEvents: "auto",
                                                }}
                                                onMouseUp={(e) => {
                                                    const rect = e?.currentTarget?.getBoundingClientRect();
                                                    const newWidth = rect?.width;
                                                    const newHeight = rect?.height;

                                                    setExtraItems((prev) =>
                                                        prev?.map((el) =>
                                                            el?.id === item?.id ? { ...el, width: newWidth, height: newHeight } : el
                                                        )
                                                    );
                                                }}
                                            >
                                                <button
                                                    onClick={() => {
                                                        setExtraItems((prev) => prev?.filter((el) => el?.id !== item?.id));
                                                        setUploadedImages((prev) => {
                                                            const updated = { ...prev };
                                                            delete updated[item?.id];
                                                            return updated;
                                                        });
                                                    }}
                                                    style={{
                                                        position: "absolute",
                                                        top: 4,
                                                        right: 4,
                                                        border: "none",
                                                        borderRadius: "50%",
                                                        cursor: "pointer",
                                                        zIndex: 10,
                                                    }}
                                                    className="absolute top-1 right-1 hidden group-hover:flex items-center justify-center w-6 h-6 rounded-full bg-white text-red-500 font-bold z-10 hover:bg-red-100"
                                                    title="Remove Image"
                                                >
                                                    ×
                                                </button>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <Image
                                                    src={uploadedImages[item?.id]}
                                                    alt="Uploaded"
                                                    width={500}
                                                    height={500}
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "contain",
                                                    }}
                                                    draggable={false}
                                                />
                                            </div>
                                        )}

                                        {["text", "textarea", "checkbox", "radio", "dropdown"]?.includes(item?.type) && (
                                            <div style={{ pointerEvents: "auto" }}>

                                                {item?.type === "text" && (
                                                    <input
                                                        type="text"
                                                        value={typeof item?.value === "string" ? item?.value : ""}
                                                        onChange={(e) => {
                                                            const val = e?.target?.value;
                                                            setExtraItems((prev) =>
                                                                prev?.map((el) => el?.id === item?.id ? { ...el, value: val } : el)
                                                            );
                                                        }}
                                                        className="border px-2 py-1 text-sm border-[var(--border-dark)] focus:border-[var(--link-border)] outline-0"
                                                        style={{ width: 140 }}
                                                    />
                                                )}

                                                {item?.type === "textarea" && (
                                                    <textarea
                                                        value={typeof item?.value === "string" ? item?.value : ""}
                                                        onChange={(e) => {
                                                            const val = e?.target?.value;
                                                            setExtraItems((prev) =>
                                                                prev.map((el) =>
                                                                    el?.id === item?.id ? { ...el, value: val } : el
                                                                )
                                                            );
                                                        }}
                                                        className="border px-2 py-1 text-sm border-[var(--border-dark)] focus:border-[var(--link-border)] outline-0"
                                                        style={{ width: 160, height: 60 }}
                                                    />
                                                )}

                                                {item?.type === "checkbox" && (
                                                    <input
                                                        type="checkbox"
                                                        checked={!!item?.value}
                                                        onChange={(e) => {
                                                            setExtraItems((prev) =>
                                                                prev.map((el) => el?.id === item?.id ? { ...el, value: e?.target?.checked } : el)
                                                            );
                                                        }}
                                                    />
                                                )}

                                                {item?.type === "radio" && (
                                                    <input
                                                        type="radio"
                                                        checked={!!item?.value}
                                                        onChange={(e) => {
                                                            setExtraItems((prev) =>
                                                                prev?.map((el) => el?.id === item?.id ? { ...el, value: e?.target?.checked } : el)
                                                            );
                                                        }}
                                                    />
                                                )}

                                                {item?.type === "dropdown" && (
                                                    <div className="relative">
                                                        <div className="flex items-center gap-1">
                                                            <select
                                                                value={typeof item?.value === "string" ? item?.value : ""}
                                                                onChange={(e) => {
                                                                    const val = e?.target?.value;
                                                                    setExtraItems((prev) =>
                                                                        prev?.map((el) =>
                                                                            el?.id === item?.id ? { ...el, value: val } : el
                                                                        )
                                                                    );
                                                                }}
                                                                className="border border-[var(--border-dark)] link-btn px-1 text-sm bg-white"
                                                                style={{ width: 140 }}
                                                            >
                                                                <option value="">Select option</option>
                                                                {item?.options?.map((opt, i) => (
                                                                    <option key={i} value={opt}>{opt}</option>
                                                                ))}
                                                            </select>

                                                            <button
                                                                className="text-xs link-btn"
                                                                onClick={(e) => {
                                                                    e?.stopPropagation();
                                                                    setEditingDropdownId(item?.id);
                                                                }}
                                                                title="Edit Dropdown Options"
                                                            >
                                                                ⚙️
                                                            </button>
                                                        </div>

                                                        {editingDropdownId === item.id && (
                                                            <div className="absolute top-8 left-0 bg-white border rounded shadow p-2 z-50 w-48 border-[var(--border-dark)]">
                                                                <strong className="block font-semibold text-xs mb-1">Edit Options</strong>
                                                                {item?.options?.map((opt, i) => (
                                                                    <div key={i} className="flex items-center gap-1 mb-1">
                                                                        <input
                                                                            type="text"
                                                                            value={opt}
                                                                            onChange={(e) => {
                                                                                const updatedOptions = [...(item?.options ?? [])];
                                                                                updatedOptions[i] = e?.target?.value;
                                                                                setExtraItems((prev) =>
                                                                                    prev?.map((el) =>
                                                                                        el?.id === item?.id ? { ...el, options: updatedOptions } : el
                                                                                    )
                                                                                );
                                                                            }}
                                                                            className="border border-[var(--border-dark)] outline-0 text-sm px-1 py-1 rounded w-full"
                                                                        />
                                                                        <button
                                                                            onClick={() => {
                                                                                const updatedOptions = item?.options?.filter((_, idx) => idx !== i);
                                                                                setExtraItems((prev) =>
                                                                                    prev?.map((el) =>
                                                                                        el?.id === item?.id ? { ...el, options: updatedOptions } : el
                                                                                    )
                                                                                );
                                                                            }}
                                                                            className="text-red-500 text-sm"
                                                                            title="Remove option"
                                                                        >×</button>
                                                                    </div>
                                                                ))}

                                                                <button
                                                                    onClick={() => {
                                                                        const updatedOptions = [...(item?.options || []), "New Option"];
                                                                        setExtraItems((prev) =>
                                                                            prev?.map((el) =>
                                                                                el?.id === item?.id ? { ...el, options: updatedOptions } : el
                                                                            )
                                                                        );
                                                                    }}
                                                                    className="text-blue-600 text-xs mt-1"
                                                                >
                                                                    + Add Option
                                                                </button>

                                                                <div className="text-right mt-2">
                                                                    <button
                                                                        className="text-xs text-gray-600 hover:text-black"
                                                                        onClick={() => setEditingDropdownId(null)}
                                                                    >
                                                                        Done
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {item?.type === "whiteout" && (
                                            <>
                                                <Rnd
                                                    key={item?.id}
                                                    size={{
                                                        width: (item?.width || 100) * scale,
                                                        height: (item?.height || 30) * scale,
                                                    }}
                                                    position={{
                                                        x: item?.x * scale,
                                                        y: item?.y * scale,
                                                    }}
                                                    bounds="parent"
                                                    style={{
                                                        backgroundColor: "white",
                                                        border: "1px dashed gray",
                                                        zIndex: 10,
                                                    }}
                                                    className="group"
                                                >

                                                </Rnd>
                                                <button
                                                    onClick={() =>
                                                        setExtraItems((prev) => prev?.filter((el) => el?.id !== item?.id))
                                                    }
                                                    className="absolute -top-5 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center justify-center w-6 h-6 bg-white text-red-500 border rounded-full text-sm shadow z-20"
                                                    title="Remove Whiteout"
                                                >
                                                    ×
                                                </button>
                                            </>
                                        )}

                                    </div>
                                ))}

                                {placingStamp && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            left: mousePos?.x,
                                            top: mousePos?.y,
                                            padding: "8px 12px",
                                            border: `2px solid ${stampData?.color}`,
                                            borderRadius: "10px",
                                            backgroundColor: "#fff",
                                            color: stampData?.color,
                                            transform: "translate(-50%, -50%)",
                                            pointerEvents: "none",
                                            zIndex: 9999,
                                        }}
                                    >
                                        <strong>{stampData?.subject}</strong><br />
                                        <span style={{ fontSize: 11 }}>
                                            By {stampData?.author} at {stampData?.datetime?.toLocaleString()}
                                        </span>
                                    </div>
                                )}

                                {placedStamps.filter((item) => item.pageIndex === i)?.map((s, idx) => renderStamp(s, idx))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {stampModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg w-96">
                        <h2 className="text-lg font-bold mb-4">Create stamp</h2>
                        <label className="block mb-2">Subject:
                            <input value={stampData?.subject} onChange={(e) => setStampData({ ...stampData, subject: e?.target?.value })} className="border px-2 py-1 w-full" />
                        </label>
                        <label className="block mb-2">Author:
                            <input value={stampData?.author} onChange={(e) => setStampData({ ...stampData, author: e?.target?.value })} className="border px-2 py-1 w-full" />
                        </label>
                        <label className="block mb-2">Date and time:
                            <input type="datetime-local" value={stampData?.datetime?.toISOString()?.slice(0, 16)} onChange={(e) => setStampData({ ...stampData, datetime: new Date(e?.target?.value) })} className="border px-2 py-1 w-full" />
                        </label>
                        <label className="block mb-2">Color:</label>
                        <div className="flex gap-2 mb-4">
                            {["#2E7D32", "#1565C0", "#6A1B9A", "#EF6C00", "#D32F2F", "#000000"].map((c) => (
                                <div key={c} onClick={() => setStampData({ ...stampData, color: c })} className="w-6 h-6 rounded-full cursor-pointer" style={{ backgroundColor: c, border: stampData?.color === c ? "2px solid black" : "1px solid #ccc" }}></div>
                            ))}
                        </div>
                        <div className="border p-2 rounded mb-4" style={{ borderColor: stampData?.color }}>
                            <strong style={{ color: stampData?.color }}>{stampData?.subject}</strong><br />
                            <span style={{ fontSize: 12 }}>By {stampData?.author} at {stampData?.datetime?.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                            <button onClick={() => setStampModalOpen(false)} className="mr-2 px-4 py-1 border rounded">Cancel</button>
                            <button onClick={() => { setPlacingStamp(true); setStampModalOpen(false); }} className="bg-green-600 text-white px-4 py-1 rounded">Save</button>
                        </div>
                    </div>
                </div>
            )}

            {showLinkPopup && (
                <div
                    id="link-popup"
                    className="absolute bg-white shadow-lg p-4 rounded border text-sm z-50"
                    style={{ top: popupPosition?.y, left: popupPosition?.x }}
                >
                    <div><strong>Link properties</strong></div>
                    <div className="mt-2">
                        <label><input type="radio" name="link" value="url" checked={linkType === "url"} onChange={() => setLinkType("url")} /> Link to external URL</label><br />
                        {linkType === "url" && <input className="mt-1 border p-1 w-full" placeholder="https://example.com" value={linkValue} onChange={(e) => setLinkValue(e?.target?.value)} />}
                    </div>
                    <div className="mt-2">
                        <label><input type="radio" name="link" value="email" checked={linkType === "email"} onChange={() => setLinkType("email")} /> Link to email address</label><br />
                        {linkType === "email" && <input className="mt-1 border p-1 w-full" placeholder="you@example.com" value={linkValue} onChange={(e) => setLinkValue(e?.target?.value)} />}
                    </div>
                    <div className="mt-2">
                        <label><input type="radio" name="link" value="phone" checked={linkType === "phone"} onChange={() => setLinkType("phone")} /> Link to phone number</label><br />
                        {linkType === "phone" && <input className="mt-1 border p-1 w-full" placeholder="+1234567890" value={linkValue} onChange={(e) => setLinkValue(e?.target?.value)} />}
                    </div>
                    <div className="mt-2">
                        <label><input type="radio" name="link" value="page" checked={linkType === "page"} onChange={() => setLinkType("page")} /> Link to internal page</label><br />
                        {linkType === "page" && <input className="mt-1 border p-1 w-full" placeholder="2" value={linkValue} onChange={(e) => setLinkValue(e?.target?.value)} />}
                    </div>

                    <div className="flex justify-between mt-4">
                        <button className="text-blue-600" onClick={applyLink}>Apply Link</button>
                        <button className="text-red-600" onClick={() => removeLink()}>Delete link</button>
                    </div>
                </div>
            )}

            {signatureModalOpen && (
                <div className="common-modal">
                    <div className="common-modal-body">
                        <h2 className="text-lg font-semibold mb-5">Create Signature</h2>

                        <div className="flex gap-2 sm:gap-3 mb-4 flex-wrap">
                            {["type", "draw", "upload", "camera"].map((t) => (
                                <button key={t} onClick={() => setSignatureType(t)} className={`link-btn ${signatureType === t ? "active" : ""}`}>
                                    {t?.charAt(0)?.toUpperCase() + t?.slice(1)}
                                </button>
                            ))}
                        </div>

                        {signatureType === "type" && (
                            <>
                                <input value={typedSignature} onChange={(e) => setTypedSignature(e?.target?.value)} className="border border-[var(--border-dark)] w-full p-2 mb-2 rounded-md outline-0 focus:border-[var(--link-border)]" />
                                <div className="flex gap-2 overflow-x-auto mb-2">
                                    {["Dancing Script", "Pacifico", "Great Vibes", "Satisfy", "Homemade Apple", "Cedarville Cursive"].map((font) => (
                                        <div key={font} style={{ fontFamily: font }} className={`px-3 py-2 border border-[var(--link-border)] cursor-pointer ${selectedFont === font ? "bg-blue-100" : ""}`} onClick={() => setSelectedFont(font)}>
                                            {typedSignature || "Signature"}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-2 my-2">
                                    {["#000000", "#1E88E5", "#6A1B9A", "#43A047"].map((c) => (
                                        <div key={c} className="w-6 h-6 rounded-full cursor-pointer" style={{ backgroundColor: c, border: signatureColor === c ? "2px solid black" : "1px solid #ccc" }} onClick={() => setSignatureColor(c)}></div>
                                    ))}
                                </div>
                            </>
                        )}

                        {signatureType === "draw" && (
                            <>
                                <div className="flex gap-2 my-2">
                                    {["#000000", "#1E88E5", "#6A1B9A", "#43A047"]?.map((c) => (
                                        <div key={c} className="w-6 h-6 rounded-full cursor-pointer" style={{ backgroundColor: c, border: signatureColor === c ? "2px solid black" : "1px solid #ccc" }} onClick={() => setSignatureColor(c)}></div>
                                    ))}
                                </div>
                                <canvas
                                    ref={canvasDrawRef}
                                    width={400}
                                    height={150}
                                    className="border border-[var(--border-dark)] rounded-lg overflow-hidden w-full"
                                    onMouseDown={(e) => {
                                        const ctx = canvasDrawRef.current?.getContext("2d");
                                        if (!ctx) return;
                                        ctx.strokeStyle = signatureColor;
                                        ctx.lineWidth = 2;
                                        ctx?.beginPath();
                                        const rect = e?.currentTarget?.getBoundingClientRect();
                                        ctx?.moveTo(e?.clientX - rect?.left, e?.clientY - rect?.top);

                                        const draw = (ev: MouseEvent) => {
                                            ctx?.lineTo(ev?.clientX - rect?.left, ev?.clientY - rect?.top);
                                            ctx?.stroke();
                                        };
                                        const up = () => {
                                            document?.removeEventListener("mousemove", draw);
                                            document?.removeEventListener("mouseup", up);
                                        };
                                        document?.addEventListener("mousemove", draw);
                                        document?.addEventListener("mouseup", up);
                                    }}
                                ></canvas>
                                <button onClick={() => {
                                    canvasDrawRef?.current?.getContext("2d")?.clearRect(0, 0, 400, 150);
                                }} className="text-red-600 text-sm mb-2">Clear</button>
                            </>
                        )}

                        {signatureType === "upload" && (
                            <div className="mb-2">
                                <input
                                    className="border border-[var(--border-dark)] px-3 w-full cursor-pointer py-2 rounded-lg"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e?.target?.files?.[0];
                                        if (file) {
                                            const url = URL?.createObjectURL(file);
                                            setSignatureToPlace(url);
                                            setToolMode("sign");
                                            setSignatureModalOpen(false);
                                        }
                                    }}
                                />
                            </div>
                        )}

                        {signatureType === "camera" && (
                            <>
                                <div className="flex gap-2 my-2">
                                    {["#000000", "#1E88E5", "#6A1B9A", "#43A047"]?.map((c) => (
                                        <div key={c} className="w-6 h-6 rounded-full cursor-pointer" style={{ backgroundColor: c, border: signatureColor === c ? "2px solid black" : "1px solid #ccc" }} onClick={() => setSignatureColor(c)}></div>
                                    ))}
                                </div>
                                <video
                                    ref={videoRef}
                                    width={400}
                                    height={150}
                                    autoPlay
                                    className="border mb-2 border-[var(--border-dark)] rounded-lg"
                                ></video>
                                <button
                                    className="btn-sm"
                                    onClick={() => {
                                        const canvas = document?.createElement("canvas");
                                        canvas.width = 400;
                                        canvas.height = 150;
                                        const ctx = canvas?.getContext("2d");
                                        if (ctx && videoRef?.current) {
                                            ctx.drawImage(videoRef?.current, 0, 0, 400, 150);
                                            const dataUrl = canvas?.toDataURL();
                                            setSignatureToPlace(dataUrl);
                                            setSignatureModalOpen(false);
                                            setToolMode("sign");
                                        }
                                    }}
                                >
                                    Take picture
                                </button>
                            </>
                        )}

                        <div className="text-right mt-8 flex items-center gap-2 justify-end">
                            <button onClick={() => setSignatureModalOpen(false)} className="btn px-8 cancel-btn">Cancel</button>
                            {signatureType === "type" && (
                                <button
                                    onClick={() => {
                                        const fontSize = 36;
                                        const padding = 10;

                                        const tempCanvas = document.createElement("canvas");
                                        const tempCtx = tempCanvas.getContext("2d")!;
                                        tempCtx.font = `${fontSize}px '${selectedFont}'`;
                                        const metrics = tempCtx.measureText(typedSignature);

                                        const textWidth = metrics.width + padding * 2;

                                        const textHeight = (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || fontSize) + padding * 2;

                                        const canvas = document.createElement("canvas");
                                        const ctx = canvas.getContext("2d")!;
                                        canvas.width = textWidth;
                                        canvas.height = textHeight;

                                        ctx.font = `${fontSize}px '${selectedFont}'`;
                                        ctx.fillStyle = signatureColor;
                                        ctx.textBaseline = "top";

                                        ctx.fillText(typedSignature, padding, padding);

                                        const dataUrl = canvas.toDataURL("image/png");

                                        setSignatureModalOpen(false);
                                        setSignatureToPlace(dataUrl);
                                        setToolMode("sign");
                                    }}
                                    className="btn btn-danger"
                                >
                                    Save Signature
                                </button>
                            )}
                            {signatureType === "draw" && (
                                <button
                                    className="btn-sm"
                                    onClick={() => {
                                        const canvas = canvasDrawRef?.current;
                                        if (!canvas) return;

                                        const ctx = canvas.getContext("2d");
                                        const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
                                        if (!imageData) return;

                                        const { data, width, height } = imageData;

                                        let top = height, bottom = 0, left = width, right = 0;
                                        for (let y = 0; y < height; y++) {
                                            for (let x = 0; x < width; x++) {
                                                const index = (y * width + x) * 4;
                                                const alpha = data[index + 3];
                                                if (alpha > 0) {
                                                    if (x < left) left = x;
                                                    if (x > right) right = x;
                                                    if (y < top) top = y;
                                                    if (y > bottom) bottom = y;
                                                }
                                            }
                                        }

                                        if (right < left || bottom < top) return;

                                        const croppedWidth = right - left + 1;
                                        const croppedHeight = bottom - top + 1;

                                        const croppedCanvas = document.createElement("canvas");
                                        croppedCanvas.width = croppedWidth;
                                        croppedCanvas.height = croppedHeight;

                                        const croppedCtx = croppedCanvas.getContext("2d");
                                        if (!croppedCtx) return;

                                        croppedCtx.drawImage(
                                            canvas,
                                            left,
                                            top,
                                            croppedWidth,
                                            croppedHeight,
                                            0,
                                            0,
                                            croppedWidth,
                                            croppedHeight
                                        );

                                        const dataUrl = croppedCanvas.toDataURL("image/png");
                                        setSignatureToPlace(dataUrl);
                                        setSignatureModalOpen(false);
                                        setToolMode("sign");
                                    }}
                                >
                                    Save Signature
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {isModalOpen && (
                <div className="common-modal">
                    <div className="common-modal-body">
                        <h2 className="text-xl font-semibold mb-4">Action History</h2>
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {actions.map((action) => (
                                <label key={action?.id} className="flex items-center gap-2 border p-2 rounded-md">
                                    <input
                                        type="checkbox"
                                        checked={selectedActions?.has(action?.id)}
                                        onChange={() => toggleActionSelection(action?.id)}
                                    />
                                    <span>{action?.type} on page {typeof action?.payload?.pageIndex === "number" ? action?.payload?.pageIndex + 1 : 1}</span>
                                </label>
                            ))}
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="btn cancel-btn"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUndoSelected}
                                className="btn btn-danger"
                            >
                                Undo Selected
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
