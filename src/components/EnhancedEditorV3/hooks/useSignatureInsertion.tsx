
import { useEffect } from "react";

export function useSignatureInsertion(
  iframe: HTMLIFrameElement | null,
  isSignatureModeRef: React.MutableRefObject<boolean>,
  setIsSignatureMode: (val: boolean) => void
) {
  useEffect(() => {
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const handleClick = (e: any) => {
      if (!isSignatureModeRef.current) return; // Use ref instead of state

      e.preventDefault();

      const currentSignature = (window as any).currentSignature;
      if (!currentSignature || !currentSignature.data) {
        alert("Please create a signature first");
        return;
      }

      // Find the target page where user clicked
      const targetPage = (e.target as HTMLElement).closest("[id^='pf']");
      if (!targetPage) return;

      const pageRect = targetPage.getBoundingClientRect();
      const xPercent = ((e.clientX - pageRect.left) / pageRect.width) * 100;
      const yPercent = ((e.clientY - pageRect.top) / pageRect.height) * 100;

      let signatureElement:any;

      // Create signature element based on type
      if (currentSignature.type === "typed") {
        // Create span element for typed signature (like text insertion)
        signatureElement = doc.createElement("span");
        signatureElement.textContent = currentSignature.data;
        signatureElement.style.fontFamily = currentSignature.font || "cursive";
        signatureElement.style.fontSize = "20px";
        signatureElement.style.fontWeight = "bold";
        signatureElement.style.color = currentSignature.color || "#000000";
        signatureElement.style.fontStyle = "normal";
        signatureElement.style.textDecoration = "none";
        signatureElement.style.lineHeight = "1.2";
        signatureElement.contentEditable = "true";

        // Ensure font loads properly
        signatureElement.style.fontDisplay = "swap";

        // Add inline style to ensure font applies in iframe
        const fontFamily = currentSignature.font || "cursive";
        if (fontFamily.includes("Dancing Script")) {
          signatureElement.style.fontFamily = '"Dancing Script", cursive';
        } else if (fontFamily.includes("Pacifico")) {
          signatureElement.style.fontFamily = '"Pacifico", cursive';
        } else if (fontFamily.includes("Great Vibes")) {
          signatureElement.style.fontFamily = '"Great Vibes", cursive';
        } else if (fontFamily.includes("Allura")) {
          signatureElement.style.fontFamily = '"Allura", cursive';
        } else {
          signatureElement.style.fontFamily = fontFamily;
        }
      } else {
        // For drawn or uploaded signatures, create img element inside a span container
        const span = doc.createElement("span");
        const img = doc.createElement("img");
        img.src = currentSignature.data;
        img.style.width = "120px";
        img.style.height = "auto";
        img.style.display = "block";
        span.appendChild(img);
        signatureElement = span;
      }

      // Common styling for all signature types
      signatureElement.style.position = "absolute";
      signatureElement.style.left = `${xPercent}%`;
      signatureElement.style.top = `${yPercent}%`;
      signatureElement.style.cursor = "move";
      signatureElement.style.userSelect = "none";
      signatureElement.style.border = "1px dashed #007bff";
      signatureElement.style.padding = "8px";
      signatureElement.style.borderRadius = "4px";
      signatureElement.style.backgroundColor = "rgba(0, 123, 255, 0.1)";
      signatureElement.style.transition = "all 0.2s ease";
      signatureElement.setAttribute("title", "Drag to move");

      // Create delete icon container (top-right)
      const deleteContainer = doc.createElement("div");
      deleteContainer.style.position = "absolute";
      deleteContainer.style.top = "-10px";
      deleteContainer.style.right = "-10px";
      deleteContainer.style.zIndex = "1001";

      // Create delete icon
      const deleteIcon = doc.createElement("button");
      deleteIcon.innerHTML = "✕";
      deleteIcon.style.width = "16px";
      deleteIcon.style.height = "16px";
      deleteIcon.style.background = "#dc3545";
      deleteIcon.style.color = "white";
      deleteIcon.style.border = "none";
      deleteIcon.style.borderRadius = "50%";
      deleteIcon.style.cursor = "pointer";
      deleteIcon.style.fontSize = "12px";
      deleteIcon.style.display = "flex";
      deleteIcon.style.alignItems = "center";
      deleteIcon.style.justifyContent = "center";
      deleteIcon.style.fontWeight = "bold";
      deleteIcon.style.transition = "all 0.2s ease";
      deleteIcon.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
      deleteIcon.title = "Delete signature";

      // Add hover effect for delete icon
      deleteIcon.addEventListener("mouseenter", () => {
        deleteIcon.style.background = "#c82333";
        deleteIcon.style.transform = "scale(1.1)";
      });
      deleteIcon.addEventListener("mouseleave", () => {
        deleteIcon.style.background = "#dc3545";
        deleteIcon.style.transform = "scale(1)";
      });

      // Add delete icon to container
      deleteContainer.appendChild(deleteIcon);

      // Initially hide delete container
      deleteContainer.style.opacity = "0";
      deleteContainer.style.pointerEvents = "none";

      // Create resize handle container (bottom-right)
      const resizeContainer = doc.createElement("div");
      resizeContainer.style.position = "absolute";
      resizeContainer.style.bottom = "-3px";
      resizeContainer.style.right = "-3px";
      resizeContainer.style.zIndex = "1001";

      // Create resize icon (corner handle)
      const resizeIcon = doc.createElement("div");
      resizeIcon.innerHTML = "◢";
      resizeIcon.title = "Drag to resize";
      resizeIcon.style.width = "16px";
      resizeIcon.style.height = "16px";
      resizeIcon.style.color = "#28a745";
      resizeIcon.style.border = "none";
      resizeIcon.style.borderRadius = "3px";
      resizeIcon.style.cursor = "nw-resize";
      resizeIcon.style.fontSize = "14px";
      resizeIcon.style.display = "flex";
      resizeIcon.style.alignItems = "center";
      resizeIcon.style.justifyContent = "center";
      resizeIcon.style.fontWeight = "bold";
      resizeIcon.style.transition = "all 0.2s ease";
      resizeIcon.style.transform = "rotate(0deg)";

      // Add hover effect for resize icon
      resizeIcon.addEventListener("mouseenter", () => {
        resizeIcon.style.transform = "scale(1.2)";
      });
      resizeIcon.addEventListener("mouseleave", () => {
        resizeIcon.style.transform = "scale(1)";
      });

      // Add resize icon to container
      resizeContainer.appendChild(resizeIcon);

      // Initially hide resize container
      resizeContainer.style.opacity = "0";
      resizeContainer.style.pointerEvents = "none";

      // Add controls to signature element
      signatureElement.appendChild(deleteContainer);
      signatureElement.appendChild(resizeContainer);

      // Add selection highlighting and icon visibility
      signatureElement.addEventListener("mouseenter", () => {
        signatureElement.style.backgroundColor = "rgba(0, 123, 255, 0.2)";
        signatureElement.style.borderColor = "#0056b3";
        deleteContainer.style.opacity = "1";
        deleteContainer.style.pointerEvents = "auto";
        resizeContainer.style.opacity = "1";
        resizeContainer.style.pointerEvents = "auto";
      });

      signatureElement.addEventListener("mouseleave", () => {
        signatureElement.style.backgroundColor = "rgba(0, 123, 255, 0.1)";
        signatureElement.style.borderColor = "#007bff";
        deleteContainer.style.opacity = "0";
        deleteContainer.style.pointerEvents = "none";
        resizeContainer.style.opacity = "0";
        resizeContainer.style.pointerEvents = "none";
      });

      // Add click handlers for icons
      deleteIcon.addEventListener("click", (e: any) => {
        e.stopPropagation();
        e.preventDefault();
        if (confirm("Delete this signature?")) {
          signatureElement.remove();
        }
      });

      resizeIcon.addEventListener("click", (e: any) => {
        e.stopPropagation();
        e.preventDefault();
      });

      // Add drag resize functionality
      let isResizing = false;
      let startX = 0;
      let startY = 0;
      let startWidth = 0;
      let startHeight = 0;
      let startFontSize = 0;

      resizeIcon.addEventListener("mousedown", (e: any) => {
        e.stopPropagation();
        e.preventDefault();
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;

        if (currentSignature.type === "typed") {
          startFontSize = parseInt(signatureElement.style.fontSize) || 20;
        } else {
          const img = signatureElement.querySelector("img");
          if (img) {
            startWidth = img.offsetWidth;
            startHeight = img.offsetHeight;
          }
        }

        doc.body.style.cursor = "nw-resize";
      });

      doc.addEventListener("mousemove", (e: any) => {
        if (!isResizing) return;
        e.preventDefault();

        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const delta = Math.max(deltaX, deltaY); // Use the larger delta for proportional resize

        if (currentSignature.type === "typed") {
          const newFontSize = Math.max(
            10,
            Math.min(50, startFontSize + delta / 3)
          );
          signatureElement.style.fontSize = `${newFontSize}px`;
        } else {
          const img = signatureElement.querySelector("img");
          if (img) {
            const newWidth = Math.max(50, Math.min(300, startWidth + delta));
            const ratio = newWidth / startWidth;
            img.style.width = `${newWidth}px`;
            img.style.height = `${startHeight * ratio}px`;
          }
        }
      });

      targetPage.appendChild(signatureElement);

      // Make the signature draggable
      let isDragging = false;
      let currentX;
      let currentY;
      let initialX: any;
      let initialY: any;

      signatureElement.addEventListener("mousedown", (e: any) => {
        // Don't start dragging if clicking on resize handle
        if (e.target === resizeIcon) return;

        e.stopPropagation();
        e.preventDefault();
        isDragging = true;
        initialX = e.clientX - signatureElement.offsetLeft;
        initialY = e.clientY - signatureElement.offsetTop;
        signatureElement.style.zIndex = "1000";
      });

      doc.addEventListener("mousemove", (e: any) => {
        if (!isDragging || isResizing) return;

        e.preventDefault();
        e.stopPropagation();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;

        // Temporary move in px (live dragging)
        signatureElement.style.left = `${currentX}px`;
        signatureElement.style.top = `${currentY}px`;
      });

      doc.addEventListener("mouseup", (e: any) => {
        if (isDragging) {
          isDragging = false;
          e.preventDefault();
          e.stopPropagation();

          // ✅ Convert final px into % relative to page
          const pageRect = targetPage.getBoundingClientRect();
          const signatureRect = signatureElement.getBoundingClientRect();

          const finalXPercent =
            ((signatureRect.left - pageRect.left) / pageRect.width) * 100;
          const finalYPercent =
            ((signatureRect.top - pageRect.top) / pageRect.height) * 100;

          signatureElement.style.left = `${finalXPercent}%`;
          signatureElement.style.top = `${finalYPercent}%`;
          signatureElement.style.zIndex = "auto";
        }

        if (isResizing) {
          isResizing = false;
          doc.body.style.cursor = "default";
        }
      });

      // Exit signature mode after placing signature
      setIsSignatureMode(false);
      isSignatureModeRef.current = false;
      const btn: any = document.getElementById("fillSignBtn");
      btn.style.backgroundColor = "";
      btn.textContent = "Fill & Sign";
      doc.body.style.cursor = "default";

      // Update cursor for all other iframes too
      setTimeout(() => {
        const allPages = document.querySelectorAll(".page-frame");
        allPages.forEach((pageFrame: any) => {
          const pageDoc =
            pageFrame.contentDocument || pageFrame.contentWindow?.document;
          if (pageDoc) {
            pageDoc.body.style.cursor = "default";
          }
        });
      }, 0);
    };

    doc.addEventListener("click", handleClick);

    return () => {
      doc.removeEventListener("click", handleClick);
    };
  }, [iframe, isSignatureModeRef, setIsSignatureMode]);
}