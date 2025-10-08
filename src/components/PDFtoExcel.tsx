"use client";
import { useState } from "react";

import ExcelJS from "exceljs";
import { TextItem } from "react-pdf";
import ChoooseFile from "./ChoooseFile";
import ProgressBar from "./common/ProgressBar";
import PdfPagePreview from "./PdfPagePreview";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf";
import { useSideChatContext } from '../context/SideChatContext';
import { uploadAndOpenChat } from '../services/chatUploadHelper';

GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export default function PDFtoExcel() {
    const [file, setFile] = useState<File | null>(null);
    const [progress, setProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);

    // Side chat integration
    const { openChatWithDocument } = useSideChatContext();  // Create a function to handle file selection (show preview)
  const handleChoooseFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    // Don't process immediately, wait for user to click process button
  };

  type TextRowItem = {
    str: string;
    x: number;
    y: number;
  };

  const handleFileProcessing = async (fileToProcess: File) => {
    setIsProcessing(true);
    setProgress(0);

    // Upload to chat backend for analysis
    await uploadAndOpenChat(fileToProcess, 'PDF to Excel conversion', openChatWithDocument);

    const fileReader = new FileReader();

    fileReader.onprogress = function (event) {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 30); // 30% for file reading
        setProgress(percent);
      }
    };

    fileReader.onload = async function () {
      setProgress(35);
      if (this.result && typeof this.result !== "string") {
        const typedarray = new Uint8Array(this.result);
        const pdf = await getDocument({ data: typedarray }).promise;

        setProgress(40);
        const allRows = [];

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const content = await page.getTextContent();

          const items = content.items
            .filter(
              (item): item is TextItem =>
                "str" in item && typeof item.str === "string"
            )
            .map((item) => ({
              str: item.str,
              x: item.transform[4],
              y: item.transform[5],
            }));

          const rowMap = new Map();

          items.forEach(({ str, x, y }) => {
            const roundedY = Math.round(y); // group similar Y lines
            if (!rowMap.has(roundedY)) rowMap.set(roundedY, []);
            rowMap.get(roundedY).push({ str, x });
          });

          const sortedRows = Array.from(rowMap.entries())
            .sort((a, b) => b[0] - a[0])
            .map(([, items]) =>
              (items as TextRowItem[])
                .sort((a, b) => a.x - b.x)
                .map((i) => i.str)
            );

          allRows.push(...sortedRows);

          // Update progress for each page processed (40% to 80%)
          const pageProgress = 40 + Math.round((pageNum / pdf.numPages) * 40);
          setProgress(pageProgress);
        }

        setProgress(85);
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("PDF Table");

        allRows.forEach(row => {
          const addedRow = sheet.addRow(row);
          // Set font size smaller and disable wrapText for each cell in the row
          addedRow.eachCell(cell => {
            cell.font = { size: 9 };
            cell.alignment = { wrapText: false };
          });
        });
        if (allRows.length > 0) {
          const colCount = allRows[0].length;
          for (let i = 1; i <= colCount; i++) {
            sheet.getColumn(i).width = 30;
          }
        }

        setProgress(95);
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const originalName = fileToProcess.name;
        const baseName = originalName.replace(/\.[^/.]+$/, "");
        const downloadName = `${baseName}.xlsx`;

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = downloadName || "converted-table.xlsx";
        a.click();

        setProgress(100);
      } else {
        console.error("FileReader result is null or not an ArrayBuffer");
      }
      setIsProcessing(false);
    };

    fileReader.onerror = function () {
      setIsProcessing(false);
      setProgress(0);
    };

    fileReader.readAsArrayBuffer(fileToProcess);
  };

  const handleConvert = async () => {
    if (!file) return alert("Please upload a PDF");
    handleFileProcessing(file);
  };

  return (
    <>
      <section className="upload-field common-bg h-full" data-aos="zoom-in">
        <div className="container">
          <div className="upload-pdf-container">
            <div className="upload-pdf">
              <ChoooseFile
                title="PDF to Excel"
                desc="Easy, Pleasant and Productive PDF Edit"
                type="pdf-xl"
                onFileSelect={handleChoooseFileSelect}
              />
            </div>
            {isProcessing && <ProgressBar progress={progress} />}

            {/* PDF Preview */}
            {file && !isProcessing && (
              <div className="mt-6">
                <PdfPagePreview
                  file={file}
                  onProcessFile={handleFileProcessing}
                  processButtonText="Convert to Excel"
                  className="max-w-4xl mx-auto"
                />
              </div>
            )}

            {file && progress === 100 && (
              <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
                <div className="space-y-2 w-full">
                  <span className="inline-block sm:text-sm font-medium text-[var(--primary)]">
                    {file.name}
                  </span>
                </div>

                <button
                  onClick={handleConvert}
                  className="btn w-full btn-primary"
                >
                  Download Excel File
                </button>
              </div>
            )}
          </div>
          <p className="lg:max-w-[60%] text-sm text-center leading-6 mx-auto sm:leading-7 mt-6 text-[var(--text-light)]">
            Convert your PDF to an Excel spreadsheet in seconds.
          </p>
        </div>
      </section>
    </>
  );
}
