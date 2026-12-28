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
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
  onPointerCancel: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  /** Current horizontal offset in px. Positive = right, negative = left. */
  offset: number;
  /** True while the action promise is resolving. */
  busy: boolean;
  /** "right" | "left" | null — which direction is being swiped. */
  direction: "right" | "left" | null;
  /** True while user is actively dragging. */
  swiping: boolean;
  // Legacy touch aliases for tests
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent, elementWidth?: number) => void;
}

/**
 * Hook for swipe-to-action on touch and mouse (pointer events).
 *
 * Returns pointer event handlers and the current swipe offset.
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
  const locked = useRef(false);
  const active = useRef(false);
  const elementWidth = useRef(400);

  const start = useCallback((clientX: number, clientY: number) => {
    if (busy) return;
    startX.current = clientX;
    startY.current = clientY;
    locked.current = false;
    active.current = true;
    setSwiping(false);
  }, [busy]);

  const move = useCallback((clientX: number, clientY: number) => {
    if (busy || !active.current) return;
    const dx = clientX - startX.current;
    const dy = clientY - startY.current;

    if (!locked.current) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        active.current = false;
        return;
      }
      locked.current = true;
      setSwiping(true);
    }

    if (dx > 0 && !onSwipeRight) { setOffset(0); return; }
    if (dx < 0 && !onSwipeLeft) { setOffset(0); return; }
    setOffset(dx);
  }, [busy, onSwipeRight, onSwipeLeft]);

  const end = useCallback(async (width?: number) => {
    if (busy || !active.current) return;
    active.current = false;
    setSwiping(false);

    const w = width ?? elementWidth.current;
    const ratio = Math.abs(offset) / w;
    const dir = offset > 0 ? "right" : "left";

    if (ratio >= threshold) {
      const handler = dir === "right" ? onSwipeRight : onSwipeLeft;
      if (handler) {
        setBusy(true);
        try { await handler(); }
        finally { setBusy(false); setOffset(0); }
        return;
      }
    }
    setOffset(0);
  }, [busy, offset, threshold, onSwipeRight, onSwipeLeft]);

  // Pointer events (unified touch + mouse)
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    elementWidth.current = el.offsetWidth;
    start(e.clientX, e.clientY);
  }, [start]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    move(e.clientX, e.clientY);
  }, [move]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.releasePointerCapture(e.pointerId);
    end(elementWidth.current);
  }, [end]);

  const onPointerCancel = useCallback(() => {
    active.current = false;
    setSwiping(false);
    setOffset(0);
  }, []);

  // Prevent context menu during swipe
  const onContextMenu = useCallback((e: React.MouseEvent) => {
    if (swiping || offset !== 0) e.preventDefault();
  }, [swiping, offset]);

  // Legacy touch aliases for existing tests
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    start(t.clientX, t.clientY);
  }, [start]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    move(t.clientX, t.clientY);
  }, [move]);

  const onTouchEnd = useCallback((_e: React.TouchEvent, width?: number) => {
    end(width);
  }, [end]);

  const direction = offset > 0 ? "right" : offset < 0 ? "left" : null;

  return {
    onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onContextMenu,
    onTouchStart, onTouchMove, onTouchEnd,
    offset, busy, direction, swiping,
  };
}
