import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { usePendingAction } from "./usePendingAction";

describe("usePendingAction", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const commitFn = () => vi.fn().mockResolvedValue(undefined);

  // AC-001: swipe sets pending, does not call API
  it("AC-001: startAction sets pending state without calling commitFn", () => {
    const fn = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    expect(result.current.pending).toEqual({
      bookingId: "1",
      action: "confirm",
      label: "Confirm",
      performerName: "Alice",
    });
    expect(fn).not.toHaveBeenCalled();
  });

  // AC-002: timer commits after delay
  it("AC-002: commits after timer expires", async () => {
    const fn = commitFn();
    const onCommitted = vi.fn();
    const { result } = renderHook(() =>
      usePendingAction({ delay: 3000, onCommitted }),
    );

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(fn).toHaveBeenCalledOnce();
    expect(onCommitted).toHaveBeenCalledOnce();
    expect(result.current.pending).toBeNull();
  });

  // AC-002 boundary: not committed before 3000ms
  it("AC-002 boundary: does not commit before delay", () => {
    const fn = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    act(() => {
      vi.advanceTimersByTime(2999);
    });

    expect(fn).not.toHaveBeenCalled();
    expect(result.current.pending).not.toBeNull();
  });

  // AC-003: undo cancels pending
  it("AC-003: undo clears pending without calling commitFn", () => {
    const fn = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    act(() => {
      result.current.undo();
    });

    expect(result.current.pending).toBeNull();
    expect(fn).not.toHaveBeenCalled();

    // Timer should be cleared — advancing should not commit
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(fn).not.toHaveBeenCalled();
  });

  // AC-005: second swipe commits first, starts new pending
  it("AC-005: second card commits first pending immediately, starts new", async () => {
    const fn1 = commitFn();
    const fn2 = commitFn();
    const onCommitted = vi.fn();
    const { result } = renderHook(() =>
      usePendingAction({ delay: 3000, onCommitted }),
    );

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn1);
    });

    await act(async () => {
      result.current.startAction("2", "cancel_requested", "Cancel", "Bob", fn2);
    });

    expect(fn1).toHaveBeenCalledOnce();
    expect(fn2).not.toHaveBeenCalled();
    expect(result.current.pending).toEqual({
      bookingId: "2",
      action: "cancel_requested",
      label: "Cancel",
      performerName: "Bob",
    });
  });

  // AC-006: only one pending at a time
  it("AC-006: only one pending action at a time", async () => {
    const fn1 = commitFn();
    const fn2 = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn1);
    });

    await act(async () => {
      result.current.startAction("2", "cancel_requested", "Cancel", "Bob", fn2);
    });

    // Only the second one is pending
    expect(result.current.pending?.bookingId).toBe("2");
  });

  // EC-001 / D-001: same card re-swipe ignored
  it("EC-001: same card re-swipe is ignored", () => {
    const fn1 = commitFn();
    const fn2 = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn1);
    });

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn2);
    });

    expect(fn1).not.toHaveBeenCalled();
    expect(fn2).not.toHaveBeenCalled();
    // Original pending unchanged
    expect(result.current.pending?.bookingId).toBe("1");
  });

  // EC-002 / D-002: API failure shows error, clears pending
  it("EC-002: commit failure sets error and clears pending", async () => {
    const failFn = vi.fn().mockRejectedValue(new Error("Network error"));
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", failFn);
    });

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(failFn).toHaveBeenCalledOnce();
    expect(result.current.pending).toBeNull();
    expect(result.current.error).toBe("Network error");
  });

  // EC-002 boundary: onCommitted not called on failure
  it("EC-002: onCommitted not called on failure", async () => {
    const failFn = vi.fn().mockRejectedValue(new Error("fail"));
    const onCommitted = vi.fn();
    const { result } = renderHook(() =>
      usePendingAction({ delay: 3000, onCommitted }),
    );

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", failFn);
    });

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(onCommitted).not.toHaveBeenCalled();
    expect(result.current.error).toBe("fail");
  });

  // EC-003 / D-003: commitNow for navigate-away
  it("EC-003: commitNow commits immediately", async () => {
    const fn = commitFn();
    const onCommitted = vi.fn();
    const { result } = renderHook(() =>
      usePendingAction({ delay: 3000, onCommitted }),
    );

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    await act(async () => {
      await result.current.commitNow();
    });

    expect(fn).toHaveBeenCalledOnce();
    expect(onCommitted).toHaveBeenCalledOnce();
    expect(result.current.pending).toBeNull();
  });

  // EC-003 boundary: commitNow with no pending is a no-op
  it("EC-003: commitNow with no pending is a no-op", async () => {
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    await act(async () => {
      await result.current.commitNow();
    });

    expect(result.current.pending).toBeNull();
    expect(result.current.error).toBeNull();
  });

  // EC-005: serialize commits
  it("EC-005: serializes commits — second waits for first", async () => {
    const order: string[] = [];
    const { promise: gate, resolve: openGate } = Promise.withResolvers<void>();
    const fn1 = vi.fn(async () => {
      await gate;
      order.push("first");
    });
    const fn2 = vi.fn(async () => {
      order.push("second");
    });

    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn1);
    });

    act(() => {
      result.current.startAction("2", "cancel_requested", "Cancel", "Bob", fn2);
    });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(order).toEqual([]);

    await act(async () => {
      openGate();
    });

    await act(async () => {});

    expect(order).toEqual(["first", "second"]);
  });

  // NFR-001: delay is configurable
  it("NFR-001: custom delay is respected", async () => {
    const fn = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 500 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(fn).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(fn).toHaveBeenCalledOnce();
  });

  // Cleanup: timer cleared on unmount
  it("clears timer on unmount", () => {
    const fn = commitFn();
    const { result, unmount } = renderHook(() =>
      usePendingAction({ delay: 3000 }),
    );

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", fn);
    });

    unmount();

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(fn).not.toHaveBeenCalled();
  });

  // Error clears on next successful action
  it("error clears when a new action starts", async () => {
    const failFn = vi.fn().mockRejectedValue(new Error("fail"));
    const okFn = commitFn();
    const { result } = renderHook(() => usePendingAction({ delay: 3000 }));

    act(() => {
      result.current.startAction("1", "confirm", "Confirm", "Alice", failFn);
    });

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.error).toBe("fail");

    act(() => {
      result.current.startAction("2", "confirm", "Confirm", "Bob", okFn);
    });
    expect(result.current.error).toBeNull();
  });
});
