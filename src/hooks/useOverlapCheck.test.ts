import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { rangesOverlap, useOverlapCheck } from "./useOverlapCheck";
import type { Booking } from "../api/types";

// ── Pure function tests: rangesOverlap ──────────────────────────────────────

describe("rangesOverlap", () => {
  it("returns true when ranges overlap partially", () => {
    // [1260..1380) vs [1320..1440) — overlap at 1320–1380
    expect(rangesOverlap(1260, 1380, 1320, 1440)).toBe(true);
  });

  it("returns true when one range contains the other", () => {
    expect(rangesOverlap(1200, 1440, 1260, 1380)).toBe(true);
  });

  it("returns true when ranges are identical", () => {
    expect(rangesOverlap(1260, 1380, 1260, 1380)).toBe(true);
  });

  it("returns false when ranges are adjacent (a ends where b starts)", () => {
    expect(rangesOverlap(1260, 1380, 1380, 1440)).toBe(false);
  });

  it("returns false when ranges are adjacent (b ends where a starts)", () => {
    expect(rangesOverlap(1380, 1440, 1260, 1380)).toBe(false);
  });

  it("returns false when ranges are completely apart", () => {
    expect(rangesOverlap(600, 720, 1260, 1380)).toBe(false);
  });

  it("returns true for symmetric overlap (order doesn't matter)", () => {
    expect(rangesOverlap(1320, 1440, 1260, 1380)).toBe(true);
  });
});

// ── Hook tests: useOverlapCheck ─────────────────────────────────────────────

vi.mock("../api/client", () => ({
  list: vi.fn(),
}));

import { list } from "../api/client";
const mockList = vi.mocked(list);

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "b1",
    stage_id: "s1",
    performer_name: "Test",
    day: "2026-12-28",
    start_minute: 1260,
    end_minute: 1380,
    state: "requested",
    ...overrides,
  };
}

describe("useOverlapCheck", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockList.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not call API when required fields are missing", async () => {
    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: undefined,
        startMinute: 1260,
        endMinute: 1380,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(mockList).not.toHaveBeenCalled();
    expect(result.current.overlapping).toBe(false);
    expect(result.current.checking).toBe(false);
  });

  it("debounces 500ms then calls API when all fields present", async () => {
    mockList.mockResolvedValue([]);

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
      }),
    );

    // Before debounce fires
    expect(mockList).not.toHaveBeenCalled();
    expect(result.current.checking).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(mockList).toHaveBeenCalledOnce();
    expect(mockList).toHaveBeenCalledWith("venue_bookings_booking", {
      filter: [
        { field: "stage_id", op: "eq", value: "s1" },
        { field: "day", op: "eq", value: "2026-12-28" },
        { field: "state", op: "ne", value: "cancelled" },
      ],
    });
    expect(result.current.overlapping).toBe(false);
    expect(result.current.checking).toBe(false);
  });

  // AC-025: detects overlapping bookings
  it("sets overlapping=true when API returns a conflicting booking", async () => {
    mockList.mockResolvedValue([
      makeBooking({ start_minute: 1320, end_minute: 1440 }),
    ]);

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.overlapping).toBe(true);
    expect(result.current.checking).toBe(false);
  });

  it("sets overlapping=false when no bookings conflict", async () => {
    // Adjacent booking, no overlap
    mockList.mockResolvedValue([
      makeBooking({ start_minute: 1380, end_minute: 1440 }),
    ]);

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.checking).toBe(false);
    expect(result.current.overlapping).toBe(false);
  });

  // EC-003: excludes the booking being edited
  it("excludes booking with excludeBookingId from overlap comparison", async () => {
    mockList.mockResolvedValue([
      makeBooking({ id: "edit-me", start_minute: 1260, end_minute: 1380 }),
    ]);

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
        excludeBookingId: "edit-me",
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.checking).toBe(false);
    expect(result.current.overlapping).toBe(false);
  });

  it("still detects overlap with other bookings when excludeBookingId is set", async () => {
    mockList.mockResolvedValue([
      makeBooking({ id: "edit-me", start_minute: 1260, end_minute: 1380 }),
      makeBooking({ id: "other", start_minute: 1320, end_minute: 1440 }),
    ]);

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
        excludeBookingId: "edit-me",
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.overlapping).toBe(true);
  });

  // Cancellation: input change before debounce fires cancels the previous call
  it("cancels previous debounced call when inputs change", async () => {
    mockList.mockResolvedValue([]);

    const { result, rerender } = renderHook(
      (props) => useOverlapCheck(props),
      {
        initialProps: {
          stageId: "s1",
          day: "2026-12-28",
          startMinute: 1260,
          endMinute: 1380,
        },
      },
    );

    // Advance partway
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    // Change input — should cancel previous timer
    rerender({
      stageId: "s1",
      day: "2026-12-28",
      startMinute: 1320,
      endMinute: 1440,
    });

    // Original timer would have fired at 500ms (200ms more from the 300)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    // Should NOT have called yet — new debounce restarted
    expect(mockList).not.toHaveBeenCalled();

    // Now fire the new debounce
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(mockList).toHaveBeenCalledOnce();
    expect(result.current.checking).toBe(false);
  });

  it("handles API errors gracefully", async () => {
    mockList.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() =>
      useOverlapCheck({
        stageId: "s1",
        day: "2026-12-28",
        startMinute: 1260,
        endMinute: 1380,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(result.current.checking).toBe(false);
    expect(result.current.overlapping).toBe(false);
  });
});
