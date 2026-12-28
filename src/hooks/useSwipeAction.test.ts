import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSwipeAction, type SwipeConfig } from "./useSwipeAction";

function makeTouchEvent(type: string, clientX: number): Partial<TouchEvent> {
  return {
    type,
    touches: type === "touchend" ? [] : [{ clientX, clientY: 0 } as Touch],
    changedTouches: [{ clientX, clientY: 0 } as Touch],
    preventDefault: vi.fn(),
  } as unknown as Partial<TouchEvent>;
}

describe("useSwipeAction", () => {
  const defaultConfig: SwipeConfig = {
    onSwipeRight: vi.fn().mockResolvedValue(undefined),
    onSwipeLeft: vi.fn().mockResolvedValue(undefined),
    threshold: 0.4,
  };

  // VB-12 AC-7: card follows finger horizontally
  it("tracks horizontal displacement during touch move", () => {
    const { result } = renderHook(() => useSwipeAction(defaultConfig));
    const handlers = result.current;

    act(() => {
      handlers.onTouchStart(makeTouchEvent("touchstart", 100) as unknown as React.TouchEvent);
      handlers.onTouchMove(makeTouchEvent("touchmove", 150) as unknown as React.TouchEvent);
    });

    expect(result.current.offset).toBe(50);
  });

  // VB-12 AC-1: right swipe past threshold triggers onSwipeRight
  it("triggers onSwipeRight when swiped past threshold", async () => {
    const onSwipeRight = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useSwipeAction({ ...defaultConfig, onSwipeRight }),
    );

    act(() => {
      result.current.onTouchStart(makeTouchEvent("touchstart", 0) as unknown as React.TouchEvent);
      result.current.onTouchMove(makeTouchEvent("touchmove", 200) as unknown as React.TouchEvent);
    });

    // Simulate release with element width of 400 (200/400 = 50% > 40% threshold)
    await act(async () => {
      result.current.onTouchEnd(
        makeTouchEvent("touchend", 200) as unknown as React.TouchEvent,
        400,
      );
    });

    expect(onSwipeRight).toHaveBeenCalled();
  });

  // VB-12 AC-4: left swipe past threshold triggers onSwipeLeft
  it("triggers onSwipeLeft when swiped left past threshold", async () => {
    const onSwipeLeft = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useSwipeAction({ ...defaultConfig, onSwipeLeft }),
    );

    act(() => {
      result.current.onTouchStart(makeTouchEvent("touchstart", 200) as unknown as React.TouchEvent);
      result.current.onTouchMove(makeTouchEvent("touchmove", 0) as unknown as React.TouchEvent);
    });

    await act(async () => {
      result.current.onTouchEnd(
        makeTouchEvent("touchend", 0) as unknown as React.TouchEvent,
        400,
      );
    });

    expect(onSwipeLeft).toHaveBeenCalled();
  });

  // VB-12 AC-8: springs back when released before threshold
  it("does not trigger action when released before threshold", async () => {
    const onSwipeRight = vi.fn();
    const { result } = renderHook(() =>
      useSwipeAction({ ...defaultConfig, onSwipeRight }),
    );

    act(() => {
      result.current.onTouchStart(makeTouchEvent("touchstart", 0) as unknown as React.TouchEvent);
      result.current.onTouchMove(makeTouchEvent("touchmove", 50) as unknown as React.TouchEvent);
    });

    await act(async () => {
      // 50/400 = 12.5% < 40% threshold
      result.current.onTouchEnd(
        makeTouchEvent("touchend", 50) as unknown as React.TouchEvent,
        400,
      );
    });

    expect(onSwipeRight).not.toHaveBeenCalled();
    expect(result.current.offset).toBe(0);
  });

  // VB-12 AC-3: played/cancelled cards don't respond
  it("does not swipe when no handler provided for direction", async () => {
    const { result } = renderHook(() =>
      useSwipeAction({ threshold: 0.4 }),
    );

    act(() => {
      result.current.onTouchStart(makeTouchEvent("touchstart", 0) as unknown as React.TouchEvent);
      result.current.onTouchMove(makeTouchEvent("touchmove", 200) as unknown as React.TouchEvent);
    });

    // No onSwipeRight defined — should clamp offset to 0
    expect(result.current.offset).toBe(0);
  });

  // VB-12 AC-8: offset resets after action completes
  it("resets offset after successful action", async () => {
    const onSwipeRight = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useSwipeAction({ ...defaultConfig, onSwipeRight }),
    );

    act(() => {
      result.current.onTouchStart(makeTouchEvent("touchstart", 0) as unknown as React.TouchEvent);
      result.current.onTouchMove(makeTouchEvent("touchmove", 200) as unknown as React.TouchEvent);
    });

    await act(async () => {
      result.current.onTouchEnd(
        makeTouchEvent("touchend", 200) as unknown as React.TouchEvent,
        400,
      );
    });

    expect(result.current.offset).toBe(0);
  });
});
