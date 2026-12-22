import { describe, expect, it } from "vitest";
import {
  sheetDialogColumnSizeClasses,
  sheetEndBackdropClasses,
  sheetOutsideClasses,
  sheetOutsideInkClasses,
  sheetOutsideSlotClasses,
  sheetPanelInColumnClasses,
  sheetOverlayRootClasses,
  sheetPanelBaseClasses,
  sheetPanelPlacementClasses,
  sheetPanelSizeClasses,
  sheetSafeAreaBottomClasses,
} from "./sheetStyles";

describe("Sheet panel shell", () => {
  it("keeps 16px top pad on overlay chrome", () => {
    expect(sheetPanelBaseClasses).toContain("pt-[var(--card-inset-block,1rem)]");
    expect(sheetPanelBaseClasses).not.toContain("pt-[2px]");
  });
});

describe("end side sheet", () => {
  it("is full-screen below md", () => {
    expect(sheetOverlayRootClasses.end).not.toContain("pl-4");
    expect(sheetPanelPlacementClasses.end).toContain("rounded-none");
    expect(sheetPanelPlacementClasses.end).toContain("md:rounded-l-2xl");
    for (const size of ["sm", "md", "lg"] as const) {
      expect(sheetPanelSizeClasses.end[size]).toMatch(/^w-full md:max-w-/);
    }
  });

  it("keeps the strip on start and bottom", () => {
    expect(sheetOverlayRootClasses.start).toContain("pr-4");
    expect(sheetOverlayRootClasses.bottom).toContain("pt-4");
  });

  it("clears the home indicator and uses a token scrim", () => {
    expect(sheetSafeAreaBottomClasses).toContain("safe-area-inset-bottom");
    expect(sheetEndBackdropClasses).toContain("bg-overlay/50");
  });
});

describe("Sheet.Outside", () => {
  it("sits on the scrim above a bottom sheet, drawn first, and collapses while empty", () => {
    expect(sheetOutsideSlotClasses.bottom).toContain("order-first");
    expect(sheetOutsideSlotClasses.bottom).toContain("pb-3");
    for (const side of ["bottom", "end", "start"] as const) {
      expect(sheetOutsideSlotClasses[side]).toContain("empty:!hidden");
      expect(sheetOutsideSlotClasses[side]).toContain("pointer-events-none");
    }
  });

  it("is a page-ink pill with 44px links", () => {
    expect(sheetOutsideClasses).toContain("var(--color-text-primary)");
    expect(sheetOutsideClasses).toContain("pointer-events-auto");
    expect(sheetOutsideClasses).not.toMatch(/\bpy-/);
    for (const token of ["*:min-h-11", "*:inline-flex", "*:items-center"]) {
      expect(sheetOutsideInkClasses.split(" ")).toContain(token);
    }
  });

  it("gives side sheets their width on the dialog column", () => {
    expect(sheetDialogColumnSizeClasses.end).toEqual(sheetPanelSizeClasses.end);
    expect(sheetPanelInColumnClasses.end.md).toContain("flex-1");
    expect(sheetDialogColumnSizeClasses.bottom.md).toBe("");
    expect(sheetPanelInColumnClasses.bottom).toEqual(sheetPanelSizeClasses.bottom);
  });
});
