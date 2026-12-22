import { describe, expect, it } from "vitest";
import {
  cardLayoutFooterClasses,
  cardLayoutHeaderClasses,
  cardLayoutHeaderEndClasses,
  cardLayoutScrollBodyClasses,
  cardLayoutShellBottomClasses,
  cardLayoutShellClasses,
  cardLayoutShellTopClasses,
  cardLayoutTerminalBodyClasses,
} from "./cardStyles";

describe("Card.Header end slot", () => {
  it("keeps end trailing when start is omitted", () => {
    expect(cardLayoutHeaderEndClasses).toContain("ml-auto");
    expect(cardLayoutHeaderEndClasses).toContain("shrink-0");
  });
});

describe("Card layout shell density", () => {
  it("keeps gap on the shared shell and does not bake vertical pad", () => {
    expect(cardLayoutShellClasses).toContain("gap-3");
    expect(cardLayoutShellClasses).toContain("min-h-0");
    expect(cardLayoutShellClasses).toContain("overflow-hidden");
    expect(cardLayoutShellClasses).not.toContain("pt-");
    expect(cardLayoutShellClasses).not.toContain("pb-");
  });

  it("pins Header and Footer and scrolls Body when height is constrained", () => {
    expect(cardLayoutHeaderClasses).toContain("shrink-0");
    expect(cardLayoutFooterClasses).toContain("shrink-0");
    expect(cardLayoutScrollBodyClasses).toContain("flex-1");
    expect(cardLayoutScrollBodyClasses).toContain("overflow-y-auto");
    expect(cardLayoutTerminalBodyClasses).toContain("flex-1");
    expect(cardLayoutTerminalBodyClasses).not.toContain("overflow-y-auto");
  });

  it("keeps 16px top when Header is present", () => {
    expect(cardLayoutShellTopClasses(true)).toBe("pt-[var(--card-inset-block,1rem)]");
    expect(cardLayoutShellTopClasses()).toBe("pt-[var(--card-inset-block,1rem)]");
  });

  it("densifies top to 2px when Header is omitted", () => {
    expect(cardLayoutShellTopClasses(false)).toBe("pt-[2px]");
  });

  it("keeps 16px bottom when Footer is present", () => {
    expect(cardLayoutShellBottomClasses(false)).toBe("pb-[var(--card-inset-block,1rem)]");
    expect(cardLayoutShellBottomClasses()).toBe("pb-[var(--card-inset-block,1rem)]");
  });

  it("densifies bottom to 2px when Body is terminal", () => {
    expect(cardLayoutShellBottomClasses(true)).toBe("pb-[2px]");
  });

  it("drops the bottom pad for a terminal frame so the dark surface reaches the shell", () => {
    expect(cardLayoutShellBottomClasses(true, true)).toBe("pb-0");
  });
});
