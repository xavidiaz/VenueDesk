import { useCallback, useRef, useState } from "react";
import type React from "react";

export interface PullToRefreshConfig {
  onRefresh: () => Promise<void>;
  /** Pull distance in px to trigger refresh. Default 60 */
  threshold?: number;
}

export interface PullToRefreshHandlers {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  /** Current pull distance in px (0 when not pulling). */
  pullDistance: number;
  /** True while refreshing. */
  refreshing: boolean;
}

export function usePullToRefresh(
  config: PullToRefreshConfig,
  scrollContainerRef: React.RefObject<HTMLElement | null>,
): PullToRefreshHandlers {
  const { onRefresh, threshold = 60 } = config;
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (refreshing) return;
    const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) return; // only pull when at top
    startY.current = e.touches[0].clientY;
    pulling.current = false;
  }, [refreshing, scrollContainerRef]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (refreshing) return;
    const scrollTop = scrollContainerRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) return;

    const dy = e.touches[0].clientY - startY.current;
    if (dy <= 0) {
      setPullDistance(0);
      pulling.current = false;
      return;
    }

    pulling.current = true;
    // Dampen the pull (feels more natural)
    setPullDistance(Math.min(dy * 0.5, 100));
  }, [refreshing, scrollContainerRef]);

  const onTouchEnd = useCallback(async () => {
    if (!pulling.current || refreshing) {
      setPullDistance(0);
      return;
    }

    if (pullDistance >= threshold) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, threshold, onRefresh, refreshing]);

  return { onTouchStart, onTouchMove, onTouchEnd, pullDistance, refreshing };
}
