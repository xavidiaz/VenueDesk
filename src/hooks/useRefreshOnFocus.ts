import { useCallback, useEffect, useRef } from "react";

/** Minimum ms since last fetch before a focus event triggers a refetch (D-UX11-001). */
export const DEBOUNCE_WINDOW_MS = 5_000;

export interface UseRefreshOnFocusOptions {
  /** Called when a focus-refetch should fire. */
  onRefresh: () => void;
  /** Whether the hook is active (default true). */
  enabled?: boolean;
}

export interface UseRefreshOnFocusResult {
  /** Call after any fetch completes to reset the debounce timer. */
  markFetchComplete: () => void;
}

export function useRefreshOnFocus(
  options: UseRefreshOnFocusOptions,
): UseRefreshOnFocusResult {
  const { onRefresh, enabled = true } = options;
  const lastFetchTimeRef = useRef(0);
  const onRefreshRef = useRef(onRefresh);

  // Keep callback ref fresh to avoid stale closures in the listener.
  onRefreshRef.current = onRefresh;

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastFetchTimeRef.current < DEBOUNCE_WINDOW_MS) return;
      onRefreshRef.current();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled]);

  const markFetchComplete = useCallback(() => {
    lastFetchTimeRef.current = Date.now();
  }, []);

  return { markFetchComplete };
}
