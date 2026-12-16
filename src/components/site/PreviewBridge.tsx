"use client";

import { useEffect } from "react";

/*
 * Only used inside the admin panel's preview.
 * - Clicking a labelled photo slot tells the editor which field to open.
 * - Links and call buttons don't navigate away from the preview.
 * - The editor can ask the preview to reload after saving.
 */
export default function PreviewBridge() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const slot = target?.closest<HTMLElement>("[data-field]");
      if (slot) {
        event.preventDefault();
        event.stopPropagation();
        window.parent?.postMessage({ type: "eps-preview-field", field: slot.dataset.field }, window.location.origin);
        return;
      }
      const link = target?.closest("a");
      const href = link?.getAttribute("href") || "";
      if (link && !href.startsWith("#")) event.preventDefault();
    }
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "eps-preview-reload") {
        sessionStorage.setItem("eps-preview-scroll", String(window.scrollY));
        window.location.reload();
      }
    }
    const saved = Number(sessionStorage.getItem("eps-preview-scroll") || 0);
    if (saved) {
      window.scrollTo(0, saved);
      sessionStorage.removeItem("eps-preview-scroll");
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener("message", onMessage);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return (
    <style>{`
      [data-slot] { outline: 3px dashed #ff4f5e !important; outline-offset: -3px; cursor: pointer; }
      [data-slot]::after {
        content: attr(data-slot);
        position: absolute; top: 10px; left: 10px; z-index: 30;
        padding: 5px 10px; border-radius: 999px;
        background: #ff4f5e; color: #fff;
        font: 700 12px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        letter-spacing: 0; text-transform: none; pointer-events: none;
        box-shadow: 0 3px 10px rgba(0,0,0,.25);
      }
      .hero[data-slot]::after { top: auto; bottom: 12px; left: 12px; }
      .serviceImage[data-slot], .epsCardPlaceholder[data-slot], [class*="vanPhoto"][data-slot], [class*="cityPhoto"][data-slot], .vanImage[data-slot] { position: relative; }
      img[data-slot] { outline-offset: -3px; }
      .epsWordmark[data-slot] { position: relative; }
    `}</style>
  );
}
