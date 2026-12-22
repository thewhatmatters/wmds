import { describe, expect, it } from "vitest";
import { readDialogKeyboardOpen } from "./dialogKeyboard";

const phone = (height: number, extra: Partial<{ offsetTop: number; scale: number }> = {}) => ({
  layoutHeight: 844,
  visual: { height, offsetTop: 0, scale: 1, ...extra },
  editableFocused: true,
});

describe("readDialogKeyboardOpen", () => {
  it("opens when a keyboard hides a large part of the layout viewport", () => {
    expect(readDialogKeyboardOpen(phone(508), false)).toBe(true);
  });

  it("stays closed with nothing hidden — a desktop window resized short", () => {
    expect(readDialogKeyboardOpen({ layoutHeight: 508, visual: { height: 508, offsetTop: 0, scale: 1 }, editableFocused: true }, false)).toBe(false);
  });

  it("stays closed while a browser bar slides away (both viewports change, or the gap is small)", () => {
    expect(readDialogKeyboardOpen({ layoutHeight: 760, visual: { height: 760, offsetTop: 0, scale: 1 }, editableFocused: true }, false)).toBe(false);
    expect(readDialogKeyboardOpen(phone(780), false)).toBe(false);
  });

  it("keeps its last answer while pinch-zoomed", () => {
    expect(readDialogKeyboardOpen(phone(422, { scale: 2 }), false)).toBe(false);
    expect(readDialogKeyboardOpen(phone(422, { scale: 2 }), true)).toBe(true);
  });

  it("needs focus in a text field", () => {
    expect(readDialogKeyboardOpen({ ...phone(508), editableFocused: false }, false)).toBe(false);
  });

  it("does not flip back for a suggestion strip changing height", () => {
    expect(readDialogKeyboardOpen(phone(714), true)).toBe(true);
    expect(readDialogKeyboardOpen(phone(714), false)).toBe(false);
    expect(readDialogKeyboardOpen(phone(800), true)).toBe(false);
  });

  it("is closed without a visual viewport", () => {
    expect(readDialogKeyboardOpen({ layoutHeight: 844, visual: null, editableFocused: true }, true)).toBe(false);
  });
});
