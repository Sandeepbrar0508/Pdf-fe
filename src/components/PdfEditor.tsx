"use client";
import { useEffect, useRef, useState } from "react";
import {
  getDocument,
  GlobalWorkerOptions,
  OPS,
} from "pdfjs-dist/build/pdf";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
import { Rnd } from "react-rnd";
import html2canvas from 'html2canvas';
import Image from "next/image";
import { useSideChatContext } from '@/context/SideChatContext';

GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const tools = [
  { id: "text", label: "Text" },
  { id: "link", label: "Links" },
  { id: "form", label: "Forms" },
  { id: "image", label: "Images" },
  { id: "sign", label: "Sign" },
  { id: "whiteout", label: "Whiteout" },
  { id: "undo", label: "Undo" },
];

export default function PdfEditor({ base64Pdf }: { base64Pdf: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  
  // Side chat integration to keep chat available during editing
  const { openChatWithDocument } = useSideChatContext();
  
  // Use ref to prevent multiple chat openings and infinite loops
  const chatInitialized = useRef(false);
  
  // Keep chat open when component mounts (for when navigating from upload)
  useEffect(() => {
    // Prevent multiple executions
    if (chatInitialized.current || !base64Pdf) {
      return;
    }
    
    // Check if there's an active document in session storage or URL params
    const urlParams = new URLSearchParams(window.location.search);
    const hasDocumentData = urlParams.get('pages') || sessionStorage.getItem('uploadData');
    
    if (hasDocumentData) {
      // Try to get existing document data from session storage
      const uploadData = sessionStorage.getItem('uploadData');
      if (uploadData) {
        try {
          const data = JSON.parse(uploadData);
          // Use the existing document data
          openChatWithDocument({
            filename: 'PDF Document (Editing)',
            doc_id: data.docId || 'current-edit-document',
            message: 'Document ready for editing'
          }, 'PDF Document (Editing)', 'pdf');
        } catch (error) {
          console.warn('Failed to parse upload data:', error);
        }
      } else {
        // Fallback: create a temporary document reference
        openChatWithDocument({
          filename: 'PDF Document (Editing)',
          doc_id: 'current-edit-document',
          message: 'Document ready for editing'
        }, 'PDF Document (Editing)', 'pdf');
      }
      
      // Mark as initialized to prevent re-execution
      chatInitialized.current = true;
    }
  }, []); // Empty dependency array - only run once on mount
  const [textItems, setTextItems] = useState<{
    str: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize: number;
    fontName: string;
    fontWeight: string;
    fontStyle: string;
    color: string;
    rgb: [number, number, number];
    pageIndex: number;
    index: number;
    newText?: boolean;
    backgroundColor?: string;
  }[]>([]);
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
  const [toolMode, setToolMode] = useState<string | null>(null);
  const [imageDropdownOpen, setImageDropdownOpen] = useState(false);
  const [imageToPlace, setImageToPlace] = useState<string | null>(null);
  const [formFieldType, setFormFieldType] = useState("text");
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const scale = 1.5;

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
  const [linkType, setLinkType] = useState("url"); // 'url' | 'email' | 'phone' | 'page'
  const [linkValue, setLinkValue] = useState("");
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const [selectedRange, setSelectedRange] = useState<Range | null>(null);
  const [linkToolActive, setLinkToolActive] = useState(false);

  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [signatureType, setSignatureType] = useState("type");
  const [typedSignature, setTypedSignature] = useState("Alex Appleseed");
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
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedTextId, setSelectedTextId] = useState<number | null>(null);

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

  const selectedItem = textItems?.find((item) => item?.index === selectedTextId);

  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef?.current && !toolbarRef?.current?.contains(event?.target as Node)) {
        setSelectedTextId(null);
      }
    };

    document?.addEventListener("mousedown", handleClickOutside);

    return () => {
      document?.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSelectedTextId]);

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
        return; // clicked inside the popup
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

  useEffect(() => {
    const loadPdf = async () => {
      const uint8 = Uint8Array.from(atob(base64Pdf), (c) => c.charCodeAt(0));
      const loadingTask = getDocument({ data: uint8 });
      const pdfDoc = await loadingTask?.promise;
      setPdf(pdfDoc);

      const extracted: {
        str: string;
        x: number;
        y: number;
        width: number;
        height: number;
        fontSize: number;
        fontName: string;
        fontWeight: string;
        fontStyle: string;
        color: string;
        rgb: [number, number, number];
        pageIndex: number;
        index: number;
        backgroundColor?: string;
      }[] = [];
      for (let i = 0; i < pdfDoc?.numPages; i++) {
        const page = await pdfDoc?.getPage(i + 1);
        const viewport = page?.getViewport({ scale });
        const textContent = await page?.getTextContent();
        const opList = await page?.getOperatorList();

        const colorMap: { [key: number]: [number, number, number] } = {};
        let currentColor = [0, 0, 0];
        let textItemIndex = 0;

        for (let j = 0; j < opList?.fnArray?.length; j++) {
          const fn = opList?.fnArray[j];
          const args = opList?.argsArray[j];
          if (fn === OPS?.setFillRGBColor && Array.isArray(args)) {
            currentColor = args;
          } else if (fn === OPS?.showText || fn === OPS?.showSpacedText) {
            colorMap[textItemIndex] = [currentColor[0] || 0, currentColor[1] || 0, currentColor[2] || 0];
            textItemIndex++;
          }
        }
        // eslint-disable-next-line
        textContent?.items?.forEach((item: any, index: number) => {
          const [a, b, , , x, y] = item?.transform;
          const fontSize = Math.sqrt(a * a + b * b) * scale;
          const width = item?.width * scale;
          const height = fontSize;
          const [r, g, b_] = colorMap[index] || [0, 0, 0];
          const canvas = canvasRef?.current;
          const context = canvas ? canvas?.getContext("2d") : null;
          const color = context ? getActualTextColor(context, x * scale, viewport?.height - y * scale) : `rgb(${r}, ${g}, ${b_})`;
          const backgroundColor = context && canvas ? getBackgroundColor(context, x * scale, viewport?.height - y * scale, width * scale, height * scale) : 'transparent';
          // const backgroundColor = context ? extractBackgroundColor(context, item) : "transparent";
          extracted?.push({
            str: item?.str,
            x: x * scale,
            y: viewport?.height - y * scale,
            width,
            height,
            fontSize,
            fontName: item?.fontName || "Arial",
            fontWeight: /bold/i.test(item?.fontName) ? "bold" : "normal",
            fontStyle: /italic|oblique/i.test(item?.fontName) ? "italic" : "normal",
            color: color,
            backgroundColor: backgroundColor,
            rgb: [r, g, b_] as [number, number, number],
            pageIndex: i,
            index: extracted?.length,
          });
        });
      }
      setTextItems(extracted);
    };
    loadPdf();
  }, [base64Pdf]);

  function getActualTextColor(ctx: CanvasRenderingContext2D, x: number, y: number): string {
    const size = 5;
    let darkestPixel = [0, 0, 0];
    let minBrightness = Infinity;

    for (let dx = -size; dx <= size; dx++) {
      for (let dy = -size; dy <= size; dy++) {
        const px = Math.round(x + dx);
        const py = Math.round(y + dy);
        const pixel = ctx.getImageData(px, py, 1, 1).data;
        const [r, g, b, a] = pixel;

        if (a < 50) continue;

        const brightness = r + g + b;

        if (r > 240 && g > 240 && b < 200) continue;
        if (r > 225 && g > 225 && b > 225) continue;

        if (brightness < minBrightness) {
          minBrightness = brightness;
          darkestPixel = [r, g, b];
        }
      }
    }

    let [r, g, b] = darkestPixel;

    if (r < 80 && g < 80 && b < 80) {
      [r, g, b] = [0, 0, 0];
    }

    return `rgb(${r}, ${g}, ${b})`;
  }

  const getBackgroundColor = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    const margin = 3; // sample around the text
    const boxX = Math.max(0, x - margin);
    const boxY = Math.max(0, y - margin);
    const boxW = Math.min(ctx?.canvas?.width - boxX, width + margin * 2);
    const boxH = Math.min(ctx?.canvas?.height - boxY, height + margin * 2);

    try {
      const imageData = ctx?.getImageData(boxX, boxY, boxW, boxH);
      const data = imageData?.data;
      let r = 0, g = 0, b = 0, count = 0;

      for (let i = 0; i < data?.length; i += 4) {
        // Skip fully black pixels (likely text glyphs)
        if (data[i] < 30 && data[i + 1] < 30 && data[i + 2] < 30) continue;

        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }

      if (count === 0) return "transparent";

      const avgR = Math.round(r / count);
      const avgG = Math.round(g / count);
      const avgB = Math.round(b / count);

      // If it's close to white, force it to white
      if (avgR > 225 && avgG > 225 && avgB > 225) {
        return "rgb(255, 255, 255)";
      }


      return `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`;
    } catch (err) {
      console.warn("getImageData error", err);
      return "transparent";
    }
  };

  useEffect(() => {
    /* eslint-disable-next-line */
    let renderTask: RenderTask | null = null;
    let isCancelled = false;

    const renderPage = async () => {
      if (!pdf || !canvasRef?.current) return;
      // eslint-disable-next-line
      const page = await pdf?.getPage(currentPage);
      const viewport = page?.getViewport({ scale });
      const canvas = canvasRef?.current;
      const ctx = canvas?.getContext("2d");
      canvas.width = viewport?.width;
      canvas.height = viewport?.height;

      const renderContext = {
        canvasContext: ctx!,
        viewport,
      };

      try {
        renderTask = page?.render(renderContext);
        await renderTask?.promise;

        if (isCancelled) return;

        const textContent = await page?.getTextContent();

        textContent?.items?.forEach((item) => {
          if ('str' in item && 'transform' in item && 'width' in item) {
            const [a, b, , , x, y] = item?.transform;
            const fontSize = Math.sqrt(a * a + b * b) * scale;
            const width = item?.width * scale;
            const height = fontSize;
            const scaledX = x * scale;
            const scaledY = viewport?.height - y * scale;

            if (ctx) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(scaledX, scaledY - height, width, height);
            }
          }
        });
      } catch (err) {
        if ((err as { name?: string })?.name !== "RenderingCancelledException") {
          console.error("Render error:", err);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTask?.cancel) {
        renderTask?.cancel();
      }
    };

  }, [pdf, currentPage]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (placingStamp && containerRef?.current) {
        const rect = containerRef?.current?.getBoundingClientRect();
        if (!rect) return;
        setMousePos({ x: e?.clientX - rect?.left, y: e?.clientY - rect?.top });
      }
    };
    document?.addEventListener("mousemove", handleMouseMove);
    return () => document?.removeEventListener("mousemove", handleMouseMove);
  }, [placingStamp]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e?.target as HTMLElement;
    if (target?.closest("input, textarea, select, button, label, [contenteditable=true], span")) return;
    const bounds = containerRef?.current?.getBoundingClientRect();
    if (!bounds) return;
    const x = e?.clientX - bounds?.left;
    const y = e?.clientY - bounds?.top;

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
      const bounds = containerRef?.current?.getBoundingClientRect();
      if (!bounds) return;
      const x = e?.clientX - bounds?.left;
      const y = e?.clientY - bounds?.top;
      setMousePos({ x, y });
    };

    if (signatureToPlace && toolMode === "sign") {
      document?.addEventListener("mousemove", handleMouseMove);
      return () => document?.removeEventListener("mousemove", handleMouseMove);
    }
  }, [signatureToPlace, toolMode]);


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
  const exportPdf = async () => {
    const pageContainers = document.querySelectorAll(".pdf-page-container");

    const pdfDoc = await PDFDocument.create();

    for (const container of pageContainers) {
      const canvas = await html2canvas(container as HTMLElement, {
        scale: window.devicePixelRatio || 5,
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pngImage = await pdfDoc.embedPng(imgData);

      const page = pdfDoc.addPage([canvas.width, canvas.height]);
      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: canvas.width,
        height: canvas.height,
      });
    }

    const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'edited.pdf';
    link.click();
  };


  const currentTextItems = textItems?.filter((item) => item?.pageIndex === currentPage - 1);
  const currentExtras = extraItems?.filter((item) => item?.pageIndex === currentPage - 1);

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

    // cleanup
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
    ...currentTextItems
      .filter((item) => item?.newText) // filter only newly added text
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

  return (
    <div className="p-4">
      <div className="flex gap-2 flex-wrap border rounded p-2 relative">
        {tools.map((tool) => (
          <button
            key={tool?.id}
            className={`border px-3 py-1 rounded ${toolMode === tool?.id ? "bg-blue-200" : ""}`}
            onClick={() => {
              if (tool?.id === "undo") {
                setIsModalOpen(true);
                return;
              }
              if (tool?.id === "sign") {
                setSignatureModalOpen(true);
                // setToolMode(null);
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
            className="border px-2 py-1 rounded"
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
        <button onClick={() => { exportPdf() }} className="btn">Download</button>

      </div>

      <div className="flex gap-4 my-4 items-center">
        <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} className="bg-gray-500 px-3 py-1 text-white rounded">Prev</button>
        <span>Page {currentPage} of {pdf?.numPages}</span>
        <button onClick={() => setCurrentPage((p) => (pdf ? Math.min(pdf?.numPages, p + 1) : p))} className="bg-blue-500 px-3 py-1 text-white rounded">Next</button>
        {/* <button onClick={exportPdf} className="bg-green-600 px-3 py-1 text-white rounded">Export PDF</button> */}
      </div>

      <div className="relative w-fit mx-auto pdf-page-container" ref={containerRef} onClick={handleCanvasClick} onMouseMove={(e) => {


        if (toolMode === 'whiteout') {
          if (!isDrawing || !drawStart) return;
          const bounds = containerRef?.current?.getBoundingClientRect();
          if (!bounds) return;
          const x = (e?.clientX - bounds?.left) / scale;
          const y = (e?.clientY - bounds?.top) / scale;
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
        const bounds = containerRef?.current?.getBoundingClientRect();
        if (!bounds) return;
        const x = (e?.clientX - bounds?.left) / scale;
        const y = (e?.clientY - bounds?.top) / scale;
        setIsDrawing(true);
        setDrawStart({ x, y });
      }} onMouseUp={(e) => {
        if (toolMode !== "whiteout") return;
        if (!isDrawing || !drawStart) return;

        const bounds = containerRef?.current?.getBoundingClientRect();
        if (!bounds) return;
        const endX = (e?.clientX - bounds?.left) / scale;
        const endY = (e?.clientY - bounds?.top) / scale;

        // Compute top-left and positive width/height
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
      }} style={{
        position: "relative",
        width: "fit-content",
        cursor: toolMode === "whiteout" ? "crosshair" : "default",
      }}>
        <canvas ref={canvasRef} className="block border" />

        <div className="overlays absolute top-0 left-0 pointer-events-none w-full h-full" style={{ position: "absolute", top: 0, left: 0 }}>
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
                width={200} // ✅ must provide width
                height={100} // ✅ must provide height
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

          {currentTextItems?.map((item) => (
            <div
              key={item?.index}
              style={{
                position: "absolute",
                top: `${item?.y - item?.fontSize * 0.8}px`,
                left: `${item?.x}px`,
                width: `${item?.width}px`,
                height: `${item?.height}px`,
                pointerEvents: "auto",
                fontSize: `${item?.fontSize}px`,
                fontFamily: item?.fontName,
                fontWeight: item?.fontWeight,
                fontStyle: item?.fontStyle,
                backgroundColor: item?.backgroundColor || "transparent",
                color: item.color,
                whiteSpace: "pre",
                lineHeight: 1,
                cursor: "pointer",
              }}
              onClick={() => {
                setEditingIndex(item?.index);
                setInputValue(item?.str);
                setSelectedTextId(item?.index)
              }}
            >

              {editingIndex === item?.index ? (
                <input
                  value={inputValue}
                  onChange={(e) => setInputValue(e?.target?.value)}
                  onBlur={() => {
                    const updated = textItems?.map((t) =>
                      t?.index === item?.index ? { ...t, str: inputValue } : t
                    );
                    setTextItems(updated);
                    setEditingIndex(null);
                  }}
                  className="w-full h-full border px-1"
                  autoFocus
                  style={{
                    fontSize: `${item?.fontSize}px`,
                    fontFamily: item?.fontName,
                    fontWeight: item?.fontWeight,
                    fontStyle: item?.fontStyle,
                    color: item?.color,
                    height: `${item?.fontSize}px`,
                    padding: 0,
                    margin: 0,
                  }}
                />
              ) : (
                <span>{item.str}</span>
              )}
            </div>
          ))}

          {selectedItem && (
            <div ref={toolbarRef}
              style={{
                position: "absolute",
                left: selectedItem?.x,
                top: selectedItem?.y - 30,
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
              <button onClick={() => updateText("fontWeight", selectedItem?.fontWeight === "bold" ? "normal" : "bold")} className="mr-3 ml-3 btn">
                <b>B</b>
              </button>
              <button className="mr-3 btn" onClick={() => updateText("fontStyle", selectedItem?.fontStyle === "italic" ? "normal" : "italic")}>
                <i>I</i>
              </button>
              <button className="mr-3 btn" onClick={() => updateText("fontSize", selectedItem?.fontSize + 1)}>T+</button>
              <button className="mr-3 btn" onClick={() => updateText("fontSize", Math.max(6, selectedItem?.fontSize - 1))}>T-</button>
              <select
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
              <input
                type="color"
                value={selectedItem?.color}
                onChange={(e) => updateText("color", e?.target?.value)}
              />
              <button className="btn ml-2 mr-2" onClick={() => setSelectedTextId(null)}>❌</button>
            </div>
          )}

          {currentExtras?.map((item) => (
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
                    // border: "1px solid #ccc",
                  }}
                  onMouseUp={(e) => {
                    const rect = e?.currentTarget?.getBoundingClientRect();
                    // const bounds = containerRef.current?.getBoundingClientRect();
                    const newWidth = rect?.width;
                    const newHeight = rect?.height;

                    setExtraItems((prev) =>
                      prev?.map((el) =>
                        el?.id === item?.id ? { ...el, width: newWidth, height: newHeight } : el
                      )
                    );
                  }}
                >
                  {/* Delete Button */}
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
                      // background: "red",
                      // color: "white",
                      border: "none",
                      borderRadius: "50%",
                      // width: "24px",
                      // height: "24px",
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
                      className="border px-1 text-sm"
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
                      className="border px-1 text-sm"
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
                          className="border px-1 text-sm bg-white"
                          style={{ width: 140 }}
                        >
                          <option value="">Select option</option>
                          {item?.options?.map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>

                        <button
                          className="text-xs px-1 py-0.5 border rounded bg-gray-100"
                          onClick={(e) => {
                            e?.stopPropagation(); // Avoid canvas click
                            setEditingDropdownId(item?.id);
                          }}
                          title="Edit Dropdown Options"
                        >
                          ⚙️
                        </button>
                      </div>

                      {/* Inline Dropdown Options Editor */}
                      {editingDropdownId === item.id && (
                        <div className="absolute top-8 left-0 bg-white border rounded shadow p-2 z-50 w-48">
                          <strong className="block text-xs mb-1">Edit Options</strong>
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
                                className="border text-sm px-1 py-0.5 w-full"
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
              }}
            >
              <strong>{stampData?.subject}</strong><br />
              <span style={{ fontSize: 11 }}>
                By {stampData?.author} at {stampData?.datetime?.toLocaleString()}
              </span>
            </div>
          )}

          {placedStamps?.map((s, idx) => renderStamp(s, idx))}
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
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-[500px]">
            <h2 className="text-lg font-bold mb-4">Create Signature</h2>

            <div className="flex gap-4 mb-4">
              {["type", "draw", "upload", "camera"].map((t) => (
                <button key={t} onClick={() => setSignatureType(t)} className={`px-3 py-1 rounded border ${signatureType === t ? "bg-blue-200" : ""}`}>
                  {t?.charAt(0)?.toUpperCase() + t?.slice(1)}
                </button>
              ))}
            </div>

            {/* Type Tab */}
            {signatureType === "type" && (
              <>
                <input value={typedSignature} onChange={(e) => setTypedSignature(e?.target?.value)} className="border w-full p-2 mb-2" />
                <div className="flex gap-2 overflow-x-auto mb-2">
                  {["Dancing Script", "Pacifico", "Great Vibes", "Satisfy", "Homemade Apple", "Cedarville Cursive"].map((font) => (
                    <div key={font} style={{ fontFamily: font }} className={`px-3 py-2 border cursor-pointer ${selectedFont === font ? "bg-blue-100" : ""}`} onClick={() => setSelectedFont(font)}>
                      {typedSignature || "Alex Appleseed"}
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

            {/* Draw Tab */}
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
                  className="border bg-white mb-2"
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

            {/* Upload Tab */}
            {signatureType === "upload" && (
              <div className="mb-2">
                <input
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

            {/* Camera Tab */}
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
                  className="border mb-2"
                ></video>
                <button
                  className="bg-green-600 text-white px-4 py-1 rounded"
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

            {/* Modal Actions */}
            <div className="text-right mt-4">
              <button onClick={() => setSignatureModalOpen(false)} className="mr-2 border px-3 py-1 rounded">Cancel</button>
              {signatureType === "type" && (
                <button
                  onClick={() => {
                    const canvas = document?.createElement("canvas");
                    const ctx = canvas?.getContext("2d");
                    canvas.width = 400;
                    canvas.height = 150;
                    ctx!.fillStyle = "#fff";
                    ctx!.fillRect(0, 0, canvas?.width, canvas?.height);
                    ctx!.font = `36px '${selectedFont}'`;
                    ctx!.fillStyle = signatureColor;
                    ctx!.fillText(typedSignature, 10, 70);
                    const dataUrl = canvas?.toDataURL();

                    setSignatureModalOpen(false);
                    setSignatureToPlace(dataUrl);
                    setToolMode("sign");
                  }}
                  className="bg-green-600 text-white px-4 py-1 rounded"
                >
                  Save Signature
                </button>
              )}
              {signatureType === "draw" && (
                <button
                  className="bg-green-600 text-white px-4 py-1 rounded"
                  onClick={() => {
                    if (canvasDrawRef?.current) {
                      const dataUrl = canvasDrawRef?.current?.toDataURL();
                      setSignatureToPlace(dataUrl);
                      setSignatureModalOpen(false);
                      setToolMode("sign");
                    }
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
          <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4 shadow-xl">
            <h2 className="text-xl font-semibold">Action History</h2>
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

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleUndoSelected}
                className="px-4 py-2 rounded bg-red-500 text-white"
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
