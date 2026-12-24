import { describe, expect, it } from "vitest";
import { dialogColumns } from "./dialogStyles";

describe("dialogColumns", () => {
  const columns = (windowWidth: number, windowHeight: number, more: { rem?: number; width?: number; phoneFull?: boolean } = {}) => {
    const { rem = 16, phoneFull = true } = more;
    const fills = phoneFull && windowHeight < 560;
    return dialogColumns({ windowWidth, windowHeight, rem, phoneFull, width: more.width ?? (fills ? windowWidth : Math.min(windowWidth - 2 * rem, 65 * rem)) });
  };

  it("two halves from 640 wide and 560 high, 40 / 60 in a lower window, one column below 640", () => {
    expect(columns(1440, 900)).toBe("half");
    expect(columns(640, 560)).toBe("half");
    expect(columns(640, 559)).toBe("side");
    expect(columns(844, 390)).toBe("side");
    expect(columns(667, 375)).toBe("side");
    expect(columns(639, 900)).toBeNull();
    expect(columns(639, 400)).toBeNull();
  });

  it("one column when the text would get less than 16rem, at the reader's own text size", () => {
    expect(columns(844, 390, { rem: 32 })).toBeNull();
    expect(columns(1024, 900, { rem: 32 })).toBeNull();
    expect(columns(1440, 900, { rem: 32 })).toBe("half");
    // Half of what is left after 24px at both sides and between, and 24px to the scrollbar: 256px at 608.
    expect(columns(1440, 900, { width: 608 })).toBe("half");
    expect(columns(1440, 900, { width: 606 })).toBeNull();
  });

  it("a dialog that stays a card on phones does not fill a low window", () => {
    expect(columns(844, 390, { phoneFull: false })).toBe("half");
  });
});
