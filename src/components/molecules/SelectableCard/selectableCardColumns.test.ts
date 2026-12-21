import { describe, expect, it } from "vitest";
import { selectableCardResolveColumns } from "./SelectableCard";

describe("selectableCardResolveColumns", () => {
  it("defaults a grid to 2 / 2 / 3 and a responsive group to 3 from md", () => {
    expect(selectableCardResolveColumns(undefined, "grid")).toEqual({ base: 2, md: 2, lg: 3 });
    expect(selectableCardResolveColumns(undefined, "responsive")).toEqual({ base: 3, md: 3, lg: 3 });
  });

  it("takes one number at every breakpoint", () => {
    expect(selectableCardResolveColumns(4, "grid")).toEqual({ base: 4, md: 4, lg: 4 });
  });

  it("fills a breakpoint left out from the one below it", () => {
    expect(selectableCardResolveColumns({ base: 2, lg: 4 }, "grid")).toEqual({ base: 2, md: 2, lg: 4 });
    expect(selectableCardResolveColumns({ md: 3, lg: 4 }, "responsive")).toEqual({ base: 3, md: 3, lg: 4 });
    expect(selectableCardResolveColumns({ lg: 4 }, "grid")).toEqual({ base: 2, md: 2, lg: 4 });
  });

  it("keeps whole columns, at least one", () => {
    expect(selectableCardResolveColumns({ base: 0, lg: 3.6 }, "grid")).toEqual({ base: 1, md: 1, lg: 4 });
  });
});
