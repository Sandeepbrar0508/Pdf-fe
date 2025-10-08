"use client";

import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions, PDFDocumentProxy } from "pdfjs-dist";

// import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export default function CustomPdfViewer({ fileUrl }: { fileUrl: string }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const load = async () => {
      const loadingTask = getDocument(fileUrl);
      const pdfDoc = await loadingTask.promise;
      console.log(loadingTask, "::--- loadingTask", "pdfDoc ---::", pdfDoc);

      setPdf(pdfDoc);
    };

    load();
  }, [fileUrl]);

  useEffect(() => {
    const render = async () => {
      if (!pdf || !canvasRef.current) return;

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current!;
      const context = canvas.getContext("2d")!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;
    };

    render();
  }, [pdf, pageNum]);

  const nextPage = () => {
    if (pdf && pageNum < pdf.numPages) setPageNum((p) => p + 1);
  };

  const prevPage = () => {
    if (pdf && pageNum > 1) setPageNum((p) => p - 1);
  };

  return (
    <div className="text-center p-4">
      <div className="flex justify-center">
        <canvas ref={canvasRef} />
      </div>

      <div className="mt-4">
        <button
          onClick={prevPage}
          className="px-4 py-2 bg-gray-500 text-white mx-2 rounded"
        >
          Prev
        </button>
        <button
          onClick={nextPage}
          className="px-4 py-2 bg-blue-500 text-white mx-2 rounded"
        >
          Next
        </button>
        <p className="text-sm mt-2">
          Page {pageNum} of {pdf?.numPages}
        </p>
      </div>
    </div>
  );
}
