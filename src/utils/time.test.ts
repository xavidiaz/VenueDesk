import { describe, expect, it } from "vitest";
import { timeToMinutes } from "./time";

describe("timeToMinutes", () => {
  it("converts 00:00 to 0", () => {
    expect(timeToMinutes("00:00")).toBe(0);
  });

  it("converts 21:30 to 1290", () => {
    expect(timeToMinutes("21:30")).toBe(1290);
  });

  it("converts 23:59 to 1439", () => {
    expect(timeToMinutes("23:59")).toBe(1439);
  });

  it("converts 01:00 to 60", () => {
    expect(timeToMinutes("01:00")).toBe(60);
  });

  it("converts 12:00 to 720", () => {
    expect(timeToMinutes("12:00")).toBe(720);
  });
});
