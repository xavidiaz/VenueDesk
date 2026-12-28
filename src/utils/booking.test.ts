import { describe, expect, it, vi } from "vitest";
import { BOOKING_STATE_TONES, getDisplayState } from "./booking";
import type { Booking } from "../api/types";

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "b1",
    stage_id: "s1",
    performer_name: "Test",
    day: "2026-12-28",
    start_minute: 1200,
    end_minute: 1320,
    state: "confirmed",
    ...overrides,
  };
}

describe("BOOKING_STATE_TONES", () => {
  it("has tones for all states including auto_played and no_show", () => {
    expect(BOOKING_STATE_TONES.requested).toBe("info");
    expect(BOOKING_STATE_TONES.confirmed).toBe("warn");
    expect(BOOKING_STATE_TONES.auto_played).toBe("ok");
    expect(BOOKING_STATE_TONES.no_show).toBe("danger");
    expect(BOOKING_STATE_TONES.cancelled).toBe("neutral");
  });
});

describe("getDisplayState", () => {
  // VB-14 AC-1: confirmed + past = auto_played
  it("returns auto_played for confirmed bookings past end time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-29T00:00:00"));
    const b = makeBooking({ day: "2026-12-28", end_minute: 1380, state: "confirmed" });
    expect(getDisplayState(b)).toBe("auto_played");
    vi.useRealTimers();
  });

  // VB-14 AC-8: future confirmed = still confirmed
  it("returns confirmed for future confirmed bookings", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-28T10:00:00"));
    const b = makeBooking({ day: "2026-12-28", end_minute: 1380, state: "confirmed" });
    expect(getDisplayState(b)).toBe("confirmed");
    vi.useRealTimers();
  });

  it("returns no_show for no_show state", () => {
    const b = makeBooking({ state: "no_show" });
    expect(getDisplayState(b)).toBe("no_show");
  });

  it("returns requested for requested state", () => {
    const b = makeBooking({ state: "requested" });
    expect(getDisplayState(b)).toBe("requested");
  });
});
