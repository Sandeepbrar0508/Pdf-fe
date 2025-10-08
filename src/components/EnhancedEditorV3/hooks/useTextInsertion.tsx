
// hooks/useTextInsertion.ts
import { useEffect } from "react";

interface TextStyle {
  isBold?: boolean;
  bgColor?: string;
  textColor?: string;
}

export function useTextInsertion(
  iframe: HTMLIFrameElement | null,
  isTextInsertModeRef: React.MutableRefObject<boolean>,
  setIsTextInsertMode: (val: boolean) => void,
  textStyleRef: React.MutableRefObject<TextStyle>
) {
  useEffect(() => {
    if (!iframe) return;

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const handleClick = (e: any) => {
      if (!isTextInsertModeRef.current) return;
      e.preventDefault();

      const textInput = window.document.getElementById(
        "textToInsert"
      ) as HTMLInputElement;
      const text = textInput?.value.trim();
      if (!text) return;

      const textSizeSelect = window.document.getElementById(
        "textSize"
      ) as HTMLSelectElement;
      const textSize = textSizeSelect?.value || "16px";

      const targetPage = (e.target as HTMLElement).closest("[id^='pf']");
      if (!targetPage) return;

      // Calculate precise position based on exact click coordinates
      const pageRect = targetPage.getBoundingClientRect();
      
      // Use precise calculation with rounding to avoid floating point issues
      const xPercent = Math.round(((e.clientX - pageRect.left) / pageRect.width) * 100 * 1000) / 1000;
      const yPercent = Math.round(((e.clientY - pageRect.top) / pageRect.height) * 100 * 1000) / 1000;

      const span = doc.createElement("span");
      span.textContent = text;
      span.style.position = "absolute";
      span.style.left = `${xPercent}%`;
      span.style.top = `${yPercent}%`;
      span.style.fontSize = textSize;
      span.style.cursor = "move";
      span.style.userSelect = "none";
      span.contentEditable = "true";
      span.style.display = "inline-block"; // Better for PDF export consistency
      span.style.border = "none";
      span.style.padding = "6px 8px";
      span.style.borderRadius = "4px";
      span.style.backgroundColor = "transparent";
      span.style.transition = "all 0.2s ease";
      span.setAttribute("title", "Drag to move");
      
      // CSS properties for better PDF export positioning
      span.style.transform = "translate(0, 0)"; // Ensure consistent transform
      span.style.boxSizing = "border-box"; // Include padding in positioning
      span.style.lineHeight = "1.2"; // Consistent line height
      span.style.whiteSpace = "nowrap"; // Prevent text wrapping affecting position
      span.style.webkitTransform = "translate3d(0, 0, 0)"; // Hardware acceleration consistency
      
      // ✅ Critical: Set margin to 0 to prevent position shifts during export
      span.style.margin = "0";
      span.style.verticalAlign = "baseline";
      span.style.textAlign = "left";
      
      // Add data attribute for PDF export consistency
      span.setAttribute("data-text-element", "true");
      span.setAttribute("data-original-position", `${xPercent},${yPercent}`);
      span.setAttribute("data-has-padding", "true"); // Track that this element has padding

      if (textStyleRef.current.isBold) span.style.fontWeight = "bold";
      if (textStyleRef.current.bgColor)
        span.style.backgroundColor = textStyleRef.current.bgColor;
      if (textStyleRef.current.textColor)
        span.style.color = textStyleRef.current.textColor;
      targetPage.appendChild(span);

      // --- Improved Dragging logic ---
      let isDragging = false;
      let currentX;
      let currentY;
      let initialX: any;
      let initialY: any;

      span.addEventListener("mousedown", (e: any) => {
        e.stopPropagation();
        e.preventDefault();
        isDragging = true;
        initialX = e.clientX - span.offsetLeft;
        initialY = e.clientY - span.offsetTop;
        span.style.zIndex = "1000";
        
        // Store original background color before applying drag styles
        const originalBgColor = span.style.backgroundColor;
        span.setAttribute("data-original-bg", originalBgColor || "transparent");
        
        // Only apply drag background if no highlighting is present
        const hasHighlighting = originalBgColor && 
          originalBgColor !== "transparent" && 
          originalBgColor !== "rgba(0, 0, 0, 0)" &&
          !originalBgColor.includes("rgba(0, 123, 255");
        
        if (!hasHighlighting) {
          span.style.backgroundColor = "rgba(0, 123, 255, 0.2)";
        }
        span.style.border = "1px solid #0056b3";
      });

      doc.addEventListener("mousemove", (e: any) => {
        if (!isDragging) return;
        e.preventDefault();
        e.stopPropagation();
        
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;

        // Live dragging in px for smooth movement
        span.style.left = `${currentX}px`;
        span.style.top = `${currentY}px`;
      });

      doc.addEventListener("mouseup", (e: any) => {
        if (!isDragging) return;
        isDragging = false;
        e.preventDefault();
        e.stopPropagation();

        // Convert final px position back to percentage with high precision
        const pageRect = targetPage.getBoundingClientRect();
        const spanRect = span.getBoundingClientRect();

        // Use more precise calculation to avoid position shifts
        const finalXPercent = ((spanRect.left - pageRect.left) / pageRect.width) * 100;
        const finalYPercent = ((spanRect.top - pageRect.top) / pageRect.height) * 100;

        // Round to prevent floating point precision issues but maintain accuracy
        const roundedXPercent = Math.round(finalXPercent * 1000) / 1000;
        const roundedYPercent = Math.round(finalYPercent * 1000) / 1000;

        span.style.left = `${roundedXPercent}%`;
        span.style.top = `${roundedYPercent}%`;
        span.style.zIndex = "auto";
        
        // Restore original background color instead of forcing transparent
        const originalBgColor = span.getAttribute("data-original-bg") || "transparent";
        span.style.backgroundColor = originalBgColor;
        span.style.border = "none";

        // Update the data attribute with new position for PDF export tracking
        span.setAttribute("data-original-position", `${roundedXPercent},${roundedYPercent}`);
        span.setAttribute("data-has-padding", "true"); // Track that this element has padding
        
        // ✅ Ensure display property is consistent for export
        span.style.display = "inline-block";

        // ⚠️ REMOVED: Automatic line snapping that was causing the "slip"
        // The text will now stay exactly where the user drops it
      });

      // Create delete button container
      const deleteContainer = doc.createElement("div");
      deleteContainer.style.position = "absolute";
      deleteContainer.style.top = "-10px";
      deleteContainer.style.right = "-10px";
      deleteContainer.style.zIndex = "1001";

      const deleteBtn = doc.createElement("button");
      deleteBtn.innerHTML = "✕";
      deleteBtn.style.width = "16px";
      deleteBtn.style.height = "16px";
      deleteBtn.style.background = "#dc3545";
      deleteBtn.style.color = "white";
      deleteBtn.style.border = "none";
      deleteBtn.style.borderRadius = "50%";
      deleteBtn.style.cursor = "pointer";
      deleteBtn.style.fontSize = "12px";
      deleteBtn.style.display = "flex";
      deleteBtn.style.alignItems = "center";
      deleteBtn.style.justifyContent = "center";
      deleteBtn.style.fontWeight = "bold";
      deleteBtn.style.transition = "all 0.2s ease";
      deleteBtn.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
      deleteBtn.title = "Delete text";

      // Add hover effect for delete button
      deleteBtn.addEventListener("mouseenter", () => {
        deleteBtn.style.background = "#c82333";
        deleteBtn.style.transform = "scale(1.1)";
      });
      deleteBtn.addEventListener("mouseleave", () => {
        deleteBtn.style.background = "#dc3545";
        deleteBtn.style.transform = "scale(1)";
      });

      deleteBtn.onclick = (e: any) => {
        e.stopPropagation();
        e.preventDefault();
        if (confirm("Delete this text?")) {
          span.remove();
        }
      };

      deleteContainer.appendChild(deleteBtn);
      
      // Initially hide delete container
      deleteContainer.style.opacity = "0";
      deleteContainer.style.pointerEvents = "none";

      span.appendChild(deleteContainer);

      // Show/hide delete button on hover
      span.addEventListener("mouseenter", () => {
        // Only apply hover background if no highlighting is present
        const currentBgColor = span.style.backgroundColor;
        const hasHighlighting = currentBgColor && 
          currentBgColor !== "transparent" && 
          currentBgColor !== "rgba(0, 0, 0, 0)" &&
          !currentBgColor.includes("rgba(0, 123, 255"); // Not our hover color
        
        if (!hasHighlighting) {
          span.style.backgroundColor = "rgba(0, 123, 255, 0.1)"; // Light background on hover
        }
        span.style.border = "1px dotted #007bff"; // Light border on hover
        deleteContainer.style.opacity = "1";
        deleteContainer.style.pointerEvents = "auto";
      });
      
      span.addEventListener("mouseleave", () => {
        // Only reset background if it's our hover color, preserve highlighting
        const currentBgColor = span.style.backgroundColor;
        if (currentBgColor && currentBgColor.includes("rgba(0, 123, 255")) {
          span.style.backgroundColor = "transparent";
        }
        span.style.border = "none";
        deleteContainer.style.opacity = "0";
        deleteContainer.style.pointerEvents = "none";
      });

      // exit insert mode
      const btn: any = document.getElementById("insertTextBtn");
      btn.style.backgroundColor = "";
      btn.textContent = "Insert Text";
      setIsTextInsertMode(false);
      isTextInsertModeRef.current = false;
    };

    doc.addEventListener("click", handleClick);

    return () => {
      doc.removeEventListener("click", handleClick);
    };
  }, [iframe, isTextInsertModeRef, setIsTextInsertMode, textStyleRef]);
}