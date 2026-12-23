import { describe, expect, it } from "vitest";
import {
  activeCodeCells,
  caretAfterNormalize,
  completesCode,
  normalizeCodeDigits,
  resolveCodeInputGroups,
  resolveCodeInputLengths,
  splitCodeInputGroup,
} from "./codeInputMath";

describe("normalizeCodeDigits", () => {
  it("strips spaces, dashes and letters", () => {
    expect(normalizeCodeDigits("123 456", 6)).toBe("123456");
    expect(normalizeCodeDigits("123-456", 6)).toBe("123456");
    expect(normalizeCodeDigits("Code: 12a3", 6)).toBe("123");
  });

  it("keeps up to maxLength digits", () => {
    expect(normalizeCodeDigits("12345678", 6)).toBe("123456");
    expect(normalizeCodeDigits("1234 5678", 8)).toBe("12345678");
  });
});

describe("caretAfterNormalize", () => {
  it("drops the stripped characters before the caret", () => {
    expect(caretAfterNormalize("12a3", 3, 3)).toBe(2);
    expect(caretAfterNormalize("123 456", 7, 6)).toBe(6);
  });

  it("caps at the kept length", () => {
    expect(caretAfterNormalize("123456789", 9, 8)).toBe(8);
  });
});

describe("resolveCodeInputLengths", () => {
  it("defaults to 6 cells that keep 6 digits", () => {
    expect(resolveCodeInputLengths(undefined, undefined)).toEqual({ length: 6, maxLength: 6 });
  });

  it("keeps maxLength between length and 8", () => {
    expect(resolveCodeInputLengths(6, 8)).toEqual({ length: 6, maxLength: 8 });
    expect(resolveCodeInputLengths(6, 4)).toEqual({ length: 6, maxLength: 6 });
    expect(resolveCodeInputLengths(6, 12)).toEqual({ length: 6, maxLength: 8 });
    expect(resolveCodeInputLengths(2, undefined)).toEqual({ length: 4, maxLength: 4 });
  });
});

describe("resolveCodeInputGroups", () => {
  it("uses groups that add up to length", () => {
    expect(resolveCodeInputGroups(6, [3, 3])).toEqual([3, 3]);
    expect(resolveCodeInputGroups(8, [4, 4])).toEqual([4, 4]);
  });

  it("falls back to one group otherwise", () => {
    expect(resolveCodeInputGroups(6, undefined)).toEqual([6]);
    expect(resolveCodeInputGroups(6, [3, 2])).toEqual([6]);
    expect(resolveCodeInputGroups(6, [6, 0])).toEqual([6]);
  });
});

describe("activeCodeCells", () => {
  it("marks the next cell for a collapsed caret", () => {
    expect(activeCodeCells(0, 0, 6)).toEqual({ start: 0, end: 1 });
    expect(activeCodeCells(3, 3, 6)).toEqual({ start: 3, end: 4 });
  });

  it("marks the last cell once the code is full", () => {
    expect(activeCodeCells(6, 6, 6)).toEqual({ start: 5, end: 6 });
    expect(activeCodeCells(8, 8, 6)).toEqual({ start: 5, end: 6 });
  });

  it("marks every selected cell", () => {
    expect(activeCodeCells(0, 6, 6)).toEqual({ start: 0, end: 6 });
    expect(activeCodeCells(0, 8, 6)).toEqual({ start: 0, end: 6 });
  });
});

describe("completesCode", () => {
  it("is true on the edit that completes a code", () => {
    expect(completesCode("12345", "123456", 6)).toBe(true);
    expect(completesCode("", "12345678", 6)).toBe(true);
  });

  it("is true when a complete code is replaced", () => {
    expect(completesCode("123456", "987654", 6)).toBe(true);
  });

  it("is false for a 7th digit or a code still short", () => {
    expect(completesCode("123456", "1234567", 6)).toBe(false);
    expect(completesCode("1234", "12345", 6)).toBe(false);
  });
});

describe("splitCodeInputGroup", () => {
  it("folds a lone group into two rows, the longer one first", () => {
    expect([4, 5, 6, 7, 8].map((size) => splitCodeInputGroup(size))).toEqual([[2, 2], [3, 2], [3, 3], [4, 3], [4, 4]]);
  });
});
