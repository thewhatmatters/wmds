import { describe, expect, it } from "vitest";
import { dialogOutsideClasses, dialogOutsideInkClasses } from "./dialogStyles";

describe("Dialog.Outside targets", () => {
  it("gives every direct child a 44px-tall hit area at every width", () => {
    for (const token of ["*:min-h-11", "*:inline-flex", "*:items-center"]) {
      expect(dialogOutsideInkClasses.split(" ")).toContain(token);
    }
    // Unprefixed: no breakpoint drops it.
    expect(dialogOutsideInkClasses).not.toMatch(/(sm|md|lg):\*:min-h/);
  });

  it("keeps the caption type size and lets the targets set the pill's height", () => {
    expect(dialogOutsideInkClasses).toContain("type-supporting");
    expect(dialogOutsideClasses).not.toMatch(/\bpy-/);
  });
});
