import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export interface PanelSize {
  width: number;
  height: number;
}

/**
 * Drag-to-resize for the assistant chat panel, via its top-left grip handle
 * (see pathbox.css's .chatbot-resize-handle) and the Pointer Events API,
 * persisted to localStorage.
 */
export function useResizablePanel(
  storageKey: string,
  defaultSize: PanelSize,
  minSize: PanelSize,
  getMaxSize: () => PanelSize,
) {
  const [customSize, setCustomSizeState] = useState<PanelSize | null>(null);
  const sizeRef = useRef<PanelSize | null>(null);
  const startRef = useRef<{ x: number; y: number; origin: PanelSize } | null>(null);

  const setCustomSize = useCallback((s: PanelSize | null) => {
    sizeRef.current = s;
    setCustomSizeState(s);
  }, []);

  const clamp = useCallback((size: PanelSize): PanelSize => {
    const max = getMaxSize();
    return {
      width: Math.min(Math.max(size.width, minSize.width), Math.max(minSize.width, max.width)),
      height: Math.min(Math.max(size.height, minSize.height), Math.max(minSize.height, max.height)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minSize.width, minSize.height, getMaxSize]);

  // restore a persisted size on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCustomSize(clamp(JSON.parse(saved)));
    } catch { /* private browsing or corrupt value */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // re-clamp on viewport resize so a custom size never ends up too large
  // for a shrunk window (e.g. resizing the browser).
  useEffect(() => {
    function onResize() {
      if (sizeRef.current) setCustomSize(clamp(sizeRef.current));
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp, setCustomSize]);

  const onResizeHandlePointerDown = useCallback((e: ReactPointerEvent<HTMLElement>, currentSize: PanelSize) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    startRef.current = { x: e.clientX, y: e.clientY, origin: currentSize };
    e.currentTarget.setPointerCapture(e.pointerId);

    function onMove(ev: PointerEvent) {
      if (!startRef.current) return;
      const dx = ev.clientX - startRef.current.x;
      const dy = ev.clientY - startRef.current.y;
      // Handle sits at the panel's top-left corner; the panel is anchored
      // by its bottom-right corner (fixed right/bottom CSS), so dragging
      // the handle left/up grows the panel, right/down shrinks it.
      setCustomSize(clamp({
        width: startRef.current.origin.width - dx,
        height: startRef.current.origin.height - dy,
      }));
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      const s = sizeRef.current;
      if (s) {
        try { localStorage.setItem(storageKey, JSON.stringify(s)); } catch { /* quota/private browsing */ }
      }
      startRef.current = null;
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, [storageKey, setCustomSize, clamp]);

  const resetSize = useCallback(() => {
    setCustomSize(null);
    try { localStorage.removeItem(storageKey); } catch { /* private browsing */ }
  }, [storageKey, setCustomSize]);

  return {
    size: customSize ?? defaultSize,
    hasCustomSize: customSize !== null,
    onResizeHandlePointerDown,
    resetSize,
  };
}
