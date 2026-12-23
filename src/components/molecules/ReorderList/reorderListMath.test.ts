import { describe, expect, it } from "vitest";
import { reorderListMerge, reorderListMove, reorderListPlace, reorderListSort } from "./reorderListMath";

describe("reorderListSort", () => {
  it("follows the order, puts unnamed rows last and skips names without a row", () => {
    expect(reorderListSort(["c", "gone", "a", "c"], ["a", "b", "c", "d"])).toEqual(["c", "a", "b", "d"]);
  });
});

describe("reorderListMerge", () => {
  it("keeps a name without a row in its slot", () => {
    expect(reorderListMerge(["a", "gone", "b", "c"], ["b", "a", "c"])).toEqual(["b", "gone", "a", "c"]);
  });
  it("adds rows the order did not name", () => {
    expect(reorderListMerge(["a"], ["b", "a"])).toEqual(["b", "a"]);
  });
});

describe("reorderListMove", () => {
  it("moves one value and leaves the rest in order", () => {
    expect(reorderListMove(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(reorderListMove(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
  });
});

describe("reorderListPlace", () => {
  // Two rows, a 36px fixed line, two rows.
  const boxes = [
    { top: 0, height: 60 },
    { top: 60, height: 60 },
    { top: 156, height: 60 },
    { top: 216, height: 60 },
  ];
  it("stays until the leading edge is over a neighbour's middle", () => {
    expect(reorderListPlace(boxes, 0, 30)).toBe(0);
    expect(reorderListPlace(boxes, 0, 31)).toBe(1);
    expect(reorderListPlace(boxes, 3, -30)).toBe(3);
    expect(reorderListPlace(boxes, 3, -31)).toBe(2);
  });
  it("does not land on the fixed line, only past it", () => {
    expect(reorderListPlace(boxes, 1, 60)).toBe(1);
    expect(reorderListPlace(boxes, 1, 67)).toBe(2);
  });
  it("passes several rows in one step", () => {
    expect(reorderListPlace(boxes, 0, 216)).toBe(3);
    expect(reorderListPlace(boxes, 3, -216)).toBe(0);
  });
});
