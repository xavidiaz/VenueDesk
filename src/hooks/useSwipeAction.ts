import { useCallback, useRef, useState } from "react";
import type React from "react";

export interface SwipeConfig {
  /** Called when swiped right past threshold. Return a promise (the action). */
  onSwipeRight?: () => Promise<void>;
  /** Called when swiped left past threshold. */
  onSwipeLeft?: () => Promise<void>;
  /** Fraction of card width required to trigger (0–1). Default 0.4 */
  threshold?: number;
}

export interface SwipeHandlers {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent, elementWidth?: number) => void;
  /** Current horizontal offset in px. Positive = right, negative = left. */
  offset: number;
  /** True while the action promise is resolving. */
  busy: boolean;
  /** "right" | "left" | null — which direction is being swiped. */
  direction: "right" | "left" | null;
  /** True while user is actively dragging. */
  swiping: boolean;
}

/**
 * Hook for swipe-to-action on touch devices.
 *
 * Returns touch event handlers and the current swipe offset.
 * The card component should apply `transform: translateX(offset)` and
 * show the action strip behind based on `direction`.
 */
export function useSwipeAction(config: SwipeConfig): SwipeHandlers {
  const { onSwipeRight, onSwipeLeft, threshold = 0.4 } = config;
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [swiping, setSwiping] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const locked = useRef(false); // true once we know it's a horizontal swipe

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (busy) return;
    const touch = e.touches[0];
    startX.current = touch.clientX;
    startY.current = touch.clientY;
    locked.current = false;
    setSwiping(false);
  }, [busy]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (busy) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startX.current;
    const dy = touch.clientY - startY.current;

    // Determine swipe direction on first significant move
    if (!locked.current) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; // too small
      if (Math.abs(dy) > Math.abs(dx)) {
        // Vertical scroll — don't interfere
        return;
      }
      locked.current = true;
      setSwiping(true);
    }

    // Clamp: only allow directions that have handlers
    if (dx > 0 && !onSwipeRight) {
      setOffset(0);
      return;
    }
    if (dx < 0 && !onSwipeLeft) {
      setOffset(0);
      return;
    }

    setOffset(dx);
  }, [busy, onSwipeRight, onSwipeLeft]);

  const onTouchEnd = useCallback(async (_e: React.TouchEvent, elementWidth?: number) => {
    if (busy) return;
    setSwiping(false);

    const width = elementWidth ?? 400;
    const ratio = Math.abs(offset) / width;
    const direction = offset > 0 ? "right" : "left";

    if (ratio >= threshold) {
      const handler = direction === "right" ? onSwipeRight : onSwipeLeft;
      if (handler) {
        setBusy(true);
        try {
          await handler();
        } finally {
          setBusy(false);
          setOffset(0);
        }
        return;
      }
    }

    // Spring back
    setOffset(0);
  }, [busy, offset, threshold, onSwipeRight, onSwipeLeft]);

  const direction = offset > 0 ? "right" : offset < 0 ? "left" : null;

  return { onTouchStart, onTouchMove, onTouchEnd, offset, busy, direction, swiping };
}
