'use client';

import { useState } from 'react';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  ImageRun,
} from 'docx';
import { saveAs } from 'file-saver';
import ChoooseFile from './ChoooseFile';
import ProgressBar from './common/ProgressBar';
import PdfPagePreview from './PdfPagePreview';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import { useSideChatContext } from '../context/SideChatContext';
import { uploadAndOpenChat } from '../services/chatUploadHelper';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
}

function hasColumnLikeSpacing(xPositions: number[]): boolean {
  if (xPositions.length < 3) return false;
  const diffs: number[] = [];
  for (let i = 1; i < xPositions.length; i++) {
    diffs.push(xPositions[i] - xPositions[i - 1]);
  }
  const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const consistent = diffs.every((d) => Math.abs(d - avg) < avg * 0.5);
  return consistent;
}

export default function PdfToWord() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');

  const { openChatWithDocument } = useSideChatContext();

  const handleChoooseFileSelect = (selectedFile: File) => {
    console.log('🔄 File selected:', selectedFile.name);
    setFile(selectedFile);
  };

  const handleFileProcessing = async (fileToProcess: File) => {
    setIsProcessing(true);
    setProgress(0);
    setProgressMessage('Starting PDF to Word conversion...');

    await uploadAndOpenChat(fileToProcess, 'PDF to Word conversion', openChatWithDocument);

    const reader = new FileReader();

    reader.onprogress = function (event) {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 20);
        setProgress(percent);
      }
    };

    reader.onload = async () => {
      setProgress(25);
      setProgressMessage('Loading PDF document...');
      const typedarray = new Uint8Array(reader.result as ArrayBuffer);
      const pdf = await getDocument({ data: typedarray })?.promise;

      setProgress(30);
      setProgressMessage(`Converting ${pdf?.numPages} pages to Word format...`);

      const paragraphs: (Paragraph | Table)[] = [];

      for (let pageNum = 1; pageNum <= pdf?.numPages; pageNum++) {
        const page = await pdf?.getPage(pageNum);

        // Extract text content
        const textContent = await page?.getTextContent();

        // Extract images
        const opList = await page?.getOperatorList();
        const images: { imgData: Uint8Array; width: number; height: number }[] = [];

        for (let i = 0; i < opList.fnArray.length; i++) {
          if (opList.fnArray[i] === 93) {
            // paintImageXObject
            const imgName = opList.argsArray[i][0];
            const img = await page.objs.get(imgName);
            if (img) {
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              const imageData = ctx?.createImageData(img.width, img.height);
              if (imageData) {
                imageData.data.set(img.data);
                ctx?.putImageData(imageData, 0, 0);
              }
              const blob = await new Promise<Blob | null>((res) =>
                canvas.toBlob(res, 'image/png')
              );
              if (blob) {
                const arrayBuffer = await blob.arrayBuffer();
                images.push({ imgData: new Uint8Array(arrayBuffer), width: img.width, height: img.height });
              }
            }
          }
        }

        // Group items by line (Y coordinate)
        const lines: Record<number, any[]> = {};
        textContent?.items?.forEach((item: any) => {
          const y = Math.floor(item?.transform[5]);
          if (!lines[y]) lines[y] = [];
          lines[y].push(item);
        });

        const sortedRows = Object.keys(lines).map(Number).sort((a, b) => b - a);

        for (const y of sortedRows) {
          const rowItems = lines[y].sort((a, b) => a.transform[4] - b.transform[4]);
          const xPositions = rowItems.map((it) => Math.floor(it.transform[4]));
          const isTableRow = rowItems.length > 3 && hasColumnLikeSpacing(xPositions);

          if (isTableRow) {
            const cells = rowItems.map(
              (item: any) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: item?.str,
                          bold: item?.fontName?.includes('Bold') || false,
                          italics: item?.fontName?.includes('Italic') || false,
                          size: 22,
                          font: item?.fontName || 'Arial',
                        }),
                      ],
                    }),
                  ],
                  borders: {
                    top: { style: 'single', size: 1, color: '000000' },
                    bottom: { style: 'single', size: 1, color: '000000' },
                    left: { style: 'single', size: 1, color: '000000' },
                    right: { style: 'single', size: 1, color: '000000' },
                  },
                  margins: { top: 100, bottom: 100, left: 100, right: 100 },
                })
            );

            if (!(paragraphs[paragraphs.length - 1] instanceof Table)) {
              paragraphs.push(
                new Table({
                  rows: [],
                  width: { size: 100, type: 'pct' },
                })
              );
            }

            const lastTable = paragraphs[paragraphs.length - 1] as Table;
            (lastTable as any).root.push(new TableRow({ children: cells }));
          } else {
            const runs = rowItems.map(
              (item: any) =>
                new TextRun({
                  text: item?.str + ' ',
                  bold: item?.fontName?.includes('Bold') || false,
                  italics: item?.fontName?.includes('Italic') || false,
                  size: 24,
                  font: item?.fontName || 'Arial',
                })
            );

            paragraphs.push(new Paragraph({ children: runs }));
          }
        }

        // Insert images after text
        for (const img of images) {
          // Convert Uint8Array to ArrayBuffer and cast to IImageOptions for docx
          const arrayBuffer = img.imgData.buffer.slice(img.imgData.byteOffset, img.imgData.byteOffset + img.imgData.byteLength);
          paragraphs.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: arrayBuffer,
                  transformation: {
                    width: img.width,
                    height: img.height,
                  },
                } as unknown as import('docx').IImageOptions),
              ],
            })
          );
        }

        const pageProgress = 30 + Math.round((pageNum / pdf?.numPages) * 50);
        setProgress(pageProgress);
        setProgressMessage(`Processing page ${pageNum} of ${pdf?.numPages}...`);
      }

      setProgress(85);
      setProgressMessage('Creating Word document...');
      const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] });

      setProgress(90);
      setProgressMessage('Finalizing document...');
      const blob = await Packer.toBlob(doc);
      const baseName = fileToProcess?.name?.replace(/\.[^/.]+$/, '');
      const downloadName = `${baseName}.docx` || 'converted.docx';
      saveAs(blob, downloadName);

      setProgress(100);
      setProgressMessage('Conversion completed successfully!');
      setIsProcessing(false);
    };

    reader.onerror = function () {
      setIsProcessing(false);
      setProgress(0);
    };

    reader.readAsArrayBuffer(fileToProcess);
  };

  const handleConvert = async () => {
    if (!file) return alert('Please upload a PDF');
    handleFileProcessing(file);
  };

  return (
    <section className="upload-field common-bg h-full" data-aos="zoom-in">
      <div className="container">
        <div className="upload-pdf-container">
          <div className="upload-pdf">
            <ChoooseFile
              title="Pdf to Word"
              desc="Easy, Pleasant and Productive PDF Edit"
              type="pdf-word"
              onFileSelect={handleChoooseFileSelect}
            />
          </div>

          {isProcessing && <ProgressBar progress={progress} />}

          {file && !isProcessing && (
            <div className="mt-6">
              <PdfPagePreview
                file={file}
                onProcessFile={handleFileProcessing}
                processButtonText="Convert to Word"
                className="max-w-4xl mx-auto"
              />
            </div>
          )}

          {file && !isProcessing && progress !== 100 && (
            <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
              <div className="space-y-2 w-full">
                <span className="mt-2 text-sm text-gray-700">{file?.name}</span>
              </div>
              <button onClick={handleConvert} className="btn w-full btn-primary">
                Convert to Word
              </button>
            </div>
          )}

          {isProcessing && (
            <div className="mt-4 text-center">
              <div className="mt-2 text-sm text-blue-600">{progressMessage}</div>
            </div>
          )}

          {file && progress === 100 && (
            <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
              <div className="space-y-2 w-full">
                <span className="mt-2 text-sm text-gray-700">{file?.name}</span>
                <div className="mt-2 text-sm text-green-600">
                  Conversion completed! File ready for download.
                </div>
              </div>

              <button onClick={handleConvert} className="btn w-full btn-primary">
                Download Word Document
              </button>
            </div>
          )}
        </div>

        <p className="lg:max-w-[60%] text-sm text-center leading-6 mx-auto sm:leading-7 mt-6 text-[var(--text-light)]">
          Turn any PDF into an editable Word Document in seconds.
        </p>
      </div>
    </section>
  );
}
