import type { BookingState } from "../api/types";

/** DaisyUI tone per booking state. */
export const BOOKING_STATE_TONES: Record<BookingState, string> = {
  requested: "info",
  confirmed: "warn",
  played: "ok",
  cancelled: "neutral",
};
