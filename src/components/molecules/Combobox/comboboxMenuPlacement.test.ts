import { describe, expect, it } from "vitest";
import { comboboxMenuPlacement } from "./Combobox";

const viewport = { top: 0, bottom: 900, layoutHeight: 900 };

describe("comboboxMenuPlacement", () => {
  it("opens below with room below", () => {
    expect(comboboxMenuPlacement({ top: 100, bottom: 148 }, viewport, 200)).toEqual({ maxHeight: 240 });
  });

  it("stays below when a short list fits, even near the bottom", () => {
    expect(comboboxMenuPlacement({ top: 760, bottom: 808 }, viewport, 60)).toEqual({ maxHeight: 96 });
  });

  it("opens above when the list doesn't fit below and there is more room above", () => {
    expect(comboboxMenuPlacement({ top: 760, bottom: 808 }, viewport, 240)).toEqual({
      top: "auto",
      bottom: 144,
      maxHeight: 240,
    });
  });

  it("stays below when there is less room above", () => {
    expect(comboboxMenuPlacement({ top: 90, bottom: 138 }, { top: 0, bottom: 300, layoutHeight: 300 }, 240)).toEqual({
      maxHeight: 150,
    });
  });

  it("measures against the visible viewport: a phone keyboard leaves less room below", () => {
    const keyboardUp = { top: 0, bottom: 500, layoutHeight: 844 };
    expect(comboboxMenuPlacement({ top: 420, bottom: 468 }, keyboardUp, 240)).toEqual({
      top: "auto",
      bottom: 428,
      maxHeight: 240,
    });
  });
});
