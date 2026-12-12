import { describe, expect, it } from "vitest";
import { formatCountdown, secondsUntil } from "./resendButtonMath";

describe("formatCountdown", () => {
  it("writes minutes and two-digit seconds", () => {
    expect(formatCountdown(60)).toBe("1:00");
    expect(formatCountdown(58)).toBe("0:58");
    expect(formatCountdown(5)).toBe("0:05");
    expect(formatCountdown(725)).toBe("12:05");
    expect(formatCountdown(-3)).toBe("0:00");
  });
});

describe("secondsUntil", () => {
  it("rounds up and stops at 0", () => {
    expect(secondsUntil(10_000, 0)).toBe(10);
    expect(secondsUntil(10_000, 100)).toBe(10);
    expect(secondsUntil(10_000, 9_001)).toBe(1);
    expect(secondsUntil(10_000, 10_000)).toBe(0);
    expect(secondsUntil(10_000, 12_000)).toBe(0);
  });
});
