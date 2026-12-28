import type { Booking, BookingState } from "../api/types";
import { isPast } from "./time";

/** Display state: auto-played if confirmed and past end time. */
export type DisplayState = BookingState | "auto_played";

export function getDisplayState(b: Booking): DisplayState {
  if (b.state === "confirmed" && isPast(b.day, b.end_minute)) {
    return "auto_played";
  }
  return b.state;
}

/** DaisyUI tone per display state. */
export const BOOKING_STATE_TONES: Record<DisplayState, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok", // legacy, kept for backward compat
  auto_played: "ok",
  cancelled: "neutral",
  no_show: "danger",
};

/** Human-readable label per display state. */
export const BOOKING_STATE_LABELS: Record<DisplayState, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  played: "Played",
  auto_played: "Played",
  cancelled: "Cancelled",
  no_show: "No-show",
};
