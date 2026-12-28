import { describe, expect, it } from "vitest";
import { BOOKING_STATE_TONES } from "./booking";

describe("BOOKING_STATE_TONES", () => {
  it("has exactly four keys with correct values", () => {
    expect(BOOKING_STATE_TONES).toStrictEqual({
      requested: "info",
      confirmed: "warn",
      played: "ok",
      cancelled: "neutral",
    });
  });
});
