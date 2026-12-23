import { describe, expect, it } from "vitest";
import { comboboxFirstPickableIndex, comboboxMoreLineSticks, comboboxPeekHeightFor, comboboxPhoneHeightFor, comboboxPinnedActiveIndex, comboboxResultsMessage, filterComboboxOptions } from "./comboboxFilter";

const fonts = [
  { label: "Open Sans" },
  { label: "Inter" },
  { label: "Source Sans 3", keywords: ["sans"] },
  { label: "Plus Jakarta Sans" },
  { label: "Roboto Mono", keywords: ["monospace"] },
  { label: "Inter Tight" },
  { label: "Lato", keywords: ["humanist"] },
];

const labels = (query: string) => filterComboboxOptions(fonts, query).map((font) => font.label);

describe("filterComboboxOptions", () => {
  it("returns every option for an empty query", () => {
    expect(labels("  ")).toHaveLength(fonts.length);
  });

  it("ranks starts-with, then word starts-with, then contains, keeping order within a rank", () => {
    expect(labels("inter")).toEqual(["Inter", "Inter Tight"]);
    expect(labels("sans")).toEqual(["Open Sans", "Source Sans 3", "Plus Jakarta Sans"]);
    expect(labels("o")).toEqual(["Open Sans", "Source Sans 3", "Roboto Mono", "Lato"]);
  });

  it("is case-insensitive and matches keywords after labels", () => {
    expect(labels("MONO")).toEqual(["Roboto Mono"]);
    expect(labels("human")).toEqual(["Lato"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(labels("zzz")).toEqual([]);
  });
});

describe("comboboxResultsMessage", () => {
  it("says the count, the cap and the empty text", () => {
    expect(comboboxResultsMessage(0, 0, "No fonts match")).toBe("No fonts match");
    expect(comboboxResultsMessage(1, 1, "x")).toBe("1 result");
    expect(comboboxResultsMessage(1800, 50, "x")).toBe("1,800 results, first 50 shown. Keep typing to narrow.");
  });
});

describe("comboboxPinnedActiveIndex", () => {
  const rows = [{ pinned: true }, {}, {}];

  it("typed: the first match under the pinned row", () => {
    expect(comboboxPinnedActiveIndex(rows, true, 0)).toBe(1);
  });

  it("typed with no match: the pinned row", () => {
    expect(comboboxPinnedActiveIndex([{ pinned: true }], true, -1)).toBe(0);
  });

  it("typed: skips disabled matches", () => {
    expect(comboboxPinnedActiveIndex([{ pinned: true }, { disabled: true }, {}], true, -1)).toBe(2);
  });

  it("nothing typed: the picked row, else the first row", () => {
    expect(comboboxPinnedActiveIndex(rows, false, 2)).toBe(2);
    expect(comboboxPinnedActiveIndex(rows, false, -1)).toBe(0);
  });
});

describe("comboboxFirstPickableIndex", () => {
  it("skips disabled and unavailable rows", () => {
    expect(comboboxFirstPickableIndex([{ unavailable: true }, { disabled: true }, {}])).toBe(2);
    expect(comboboxFirstPickableIndex([{ unavailable: true }])).toBe(-1);
  });
});

describe("comboboxPeekHeightFor", () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({ top: 2 + index * 42, height: 40 }));
  it("keeps the cap when every row fits", () => {
    expect(comboboxPeekHeightFor(rows.slice(0, 3), 310, 130, 1)).toBe(310);
  });
  it("ends halfway through the last row that shows", () => {
    // Row 7 (top 296) would pass 310; row 6's middle is 254 + 20 + 1.
    expect(comboboxPeekHeightFor(rows, 310, 508, 1)).toBe(275);
  });
});

describe("comboboxPhoneHeightFor", () => {
  const rows = Array.from({ length: 12 }, (_, index) => ({ top: 2 + index * 46, height: 44 }));
  it("shows six and a half rows when there is room", () => {
    // Row 7's middle: 278 + 22 + 1.
    expect(comboboxPhoneHeightFor(rows, 500, 556, 1)).toBe(301);
  });
  it("ends halfway through an earlier row with less room", () => {
    expect(comboboxPhoneHeightFor(rows, 200, 556, 1)).toBe(163);
  });
  it("shows everything when it fits", () => {
    expect(comboboxPhoneHeightFor(rows.slice(0, 6), 500, 280, 1)).toBe(280);
  });
  it("never cuts the first row", () => {
    expect(comboboxPhoneHeightFor([{ top: 2, height: 120 }, { top: 124, height: 120 }], 150, 556, 1)).toBe(150);
  });
  it("keeps the cut clear of a line over the list's end", () => {
    expect(comboboxPhoneHeightFor(rows, 500, 592, 37)).toBe(337);
  });
});

describe("comboboxMoreLineSticks", () => {
  const rows = [{ top: 2, height: 72 }, { top: 76, height: 104 }];
  it("stays over the end while the tallest row shows whole above it", () => {
    expect(comboboxMoreLineSticks(rows, 104 + 2 + 2 + 56, 56)).toBe(true);
  });
  it("goes after the last row when it would cover part of a row", () => {
    expect(comboboxMoreLineSticks(rows, 104 + 2 + 2 + 55, 56)).toBe(false);
  });
});
