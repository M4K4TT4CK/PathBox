import { useCallback, useEffect, useState } from "react";

function readStored(keyPrefix: string, screen?: string): boolean {
  if (!screen) return false;
  try {
    return localStorage.getItem(`${keyPrefix}${screen}`) === "true";
  } catch {
    return false;
  }
}

/**
 * Per-screen guided walkthrough toggle, persisted in localStorage under
 * `${keyPrefix}${screen}` (default off).
 */
export function useWalkthroughToggle(
  screen: string | undefined,
  keyPrefix: string,
): [boolean, (next: boolean) => void] {
  const [enabled, setEnabled] = useState<boolean>(() => readStored(keyPrefix, screen));

  useEffect(() => {
    setEnabled(readStored(keyPrefix, screen));
  }, [keyPrefix, screen]);

  const setAndPersist = useCallback(
    (next: boolean) => {
      setEnabled(next);
      if (!screen) return;
      try {
        localStorage.setItem(`${keyPrefix}${screen}`, String(next));
      } catch {
        // localStorage unavailable — toggle still works for this session.
      }
    },
    [keyPrefix, screen],
  );

  return [enabled, setAndPersist];
}
