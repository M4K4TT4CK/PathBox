import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export interface FabPosition {
  /** Distance from the right edge of the viewport, in px. */
  right: number;
  /** Distance from the bottom edge of the viewport, in px. */
  bottom: number;
}

// Matches pathbox.css's .chatbot-fab width/height and default right/bottom.
const FAB_SIZE = 60;
const DEFAULT_POSITION: FabPosition = { right: 20, bottom: 34 };
const SCREEN_EDGE_MARGIN = 8;
const DRAG_THRESHOLD_PX = 6;

function clamp(position: FabPosition): FabPosition {
  const maxRight = Math.max(SCREEN_EDGE_MARGIN, window.innerWidth - FAB_SIZE - SCREEN_EDGE_MARGIN);
  const maxBottom = Math.max(SCREEN_EDGE_MARGIN, window.innerHeight - FAB_SIZE - SCREEN_EDGE_MARGIN);
  return {
    right: Math.min(Math.max(position.right, SCREEN_EDGE_MARGIN), maxRight),
    bottom: Math.min(Math.max(position.bottom, SCREEN_EDGE_MARGIN), maxBottom),
  };
}

/**
 * Drag-to-relocate for the assistant FAB, via the Pointer Events API (one
 * code path for mouse/touch/pen) and localStorage for cross-session
 * persistence.
 *
 * Distinguishing an actual drag from a plain click is the caller's job: a
 * pointerdown->pointerup sequence that never crossed DRAG_THRESHOLD_PX sets
 * justDraggedRef briefly so the button's own onClick can bail out (see
 * AssistantWidget.tsx) -- doing it here instead of via an onTap callback
 * keeps the existing open/close onClick logic untouched.
 */
export function useDraggableFab(storageKey: string) {
  const [position, setPositionState] = useState<FabPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const positionRef = useRef<FabPosition | null>(null);
  const startRef = useRef<{ x: number; y: number; origin: FabPosition } | null>(null);
  const draggedRef = useRef(false);
  const justDraggedRef = useRef(false);

  const setPosition = useCallback((p: FabPosition | null) => {
    positionRef.current = p;
    setPositionState(p);
  }, []);

  // restore a persisted position on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setPosition(clamp(JSON.parse(saved)));
    } catch { /* private browsing or corrupt value */ }
  }, [storageKey, setPosition]);

  // re-clamp on viewport resize so the FAB never ends up stranded off-screen
  useEffect(() => {
    function onResize() {
      if (positionRef.current) setPosition(clamp(positionRef.current));
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [setPosition]);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    draggedRef.current = false;
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      // On first-ever drag (no persisted position yet), start from the
      // FAB's actual default screen-edge position rather than an
      // arbitrary/wrong spot -- otherwise the FAB would visibly jump the
      // moment a drag begins.
      origin: positionRef.current ?? DEFAULT_POSITION,
    };
    e.currentTarget.setPointerCapture(e.pointerId);

    function onMove(ev: PointerEvent) {
      if (!startRef.current) return;
      const dx = ev.clientX - startRef.current.x;
      const dy = ev.clientY - startRef.current.y;
      if (!draggedRef.current && (Math.abs(dx) > DRAG_THRESHOLD_PX || Math.abs(dy) > DRAG_THRESHOLD_PX)) {
        draggedRef.current = true;
        setIsDragging(true);
      }
      if (!draggedRef.current) return;
      setPosition(clamp({
        right: startRef.current.origin.right - dx,
        bottom: startRef.current.origin.bottom - dy,
      }));
    }

    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (draggedRef.current) {
        const p = positionRef.current;
        if (p) {
          try { localStorage.setItem(storageKey, JSON.stringify(p)); } catch { /* quota/private browsing */ }
        }
        justDraggedRef.current = true;
        setTimeout(() => { justDraggedRef.current = false; }, 0);
      }
      startRef.current = null;
      setIsDragging(false);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, [storageKey, setPosition]);

  const resetPosition = useCallback(() => {
    setPosition(null);
    try { localStorage.removeItem(storageKey); } catch { /* private browsing */ }
  }, [storageKey, setPosition]);

  return {
    /** null = use the default screen-edge position (never dragged, or reset). */
    position,
    isDragging,
    dragHandlers: { onPointerDown },
    justDraggedRef,
    resetPosition,
  };
}
