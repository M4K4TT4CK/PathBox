import { useCallback, useEffect, useRef, useState } from "react";

const IDLE_EVENTS = ["mousemove", "mousedown", "keydown", "touchstart"] as const;

/**
 * Returns true after `ms` milliseconds of no user interaction.
 * Resets to false immediately on any pointer/keyboard activity.
 */
export function useIdleDetection(ms: number): boolean {
  const [idle, setIdle] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    setIdle(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setIdle(true), ms);
  }, [ms]);

  useEffect(() => {
    IDLE_EVENTS.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      IDLE_EVENTS.forEach((e) => window.removeEventListener(e, reset));
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reset]);

  return idle;
}
