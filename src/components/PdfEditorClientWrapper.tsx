"use client";

import dynamic from "next/dynamic";

const CustomPdfViewer = dynamic(() => import("./CustomPdfViewer"), {
  ssr: false,
});

export default function PdfEditorClientWrapper({
  fileUrl,
}: {
  fileUrl: string;
}) {
  return <CustomPdfViewer fileUrl={fileUrl} />;
}
