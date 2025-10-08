// hooks/useTextFormatting.ts
import { useEffect, useState } from "react";

export const useTextFormatting = (iframeRef: HTMLIFrameElement | null) => {
  const [selectionInfo, setSelectionInfo] = useState<any>(null);

  useEffect(() => {
    if (!iframeRef) return;

    const doc = iframeRef.contentDocument || iframeRef.contentWindow?.document;
    if (!doc) return;

    const handleMouseUp = () => {
      const sel = doc.getSelection();
      if (sel && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const iframeRect = iframeRef.getBoundingClientRect();

        setSelectionInfo({
          selection: sel,
          rect: {
            x: iframeRect.left + rect.left + rect.width / 2,
            y: iframeRect.top + rect.top - 40, // selection ke upar 40px
          },
        });
      } else {
        setSelectionInfo(null);
      }
    };

    doc.addEventListener("mouseup", handleMouseUp);
    return () => {
      doc.removeEventListener("mouseup", handleMouseUp);
    };
  }, [iframeRef]);

  return selectionInfo;
};
