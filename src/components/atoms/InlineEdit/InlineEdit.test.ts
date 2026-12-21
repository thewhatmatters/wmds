import { describe, expect, it } from "vitest";
import { inlineEditCount } from "./inlineEditStyles";

describe("inlineEditCount", () => {
  it("shows from 80% of the soft target and counts against it", () => {
    expect(inlineEditCount(127, 280, 160)).toMatchObject({ shown: false, limit: 160, tone: "muted" });
    expect(inlineEditCount(128, 280, 160)).toMatchObject({ shown: true, limit: 160, tone: "muted" });
  });

  it("turns to the warning tone past the target and still fits", () => {
    expect(inlineEditCount(200, 280, 160)).toMatchObject({ shown: true, tone: "warning", overTarget: true, overMax: false });
  });

  it("counts against the hard limit once past it, in the error tone", () => {
    expect(inlineEditCount(293, 280, 160)).toMatchObject({ shown: true, limit: 280, tone: "error", overMax: true });
  });

  it("uses maxLength alone when there is no target", () => {
    expect(inlineEditCount(95, 120)).toMatchObject({ shown: false, limit: 120 });
    expect(inlineEditCount(96, 120)).toMatchObject({ shown: true, limit: 120, tone: "muted" });
  });

  it("shows nothing without a limit", () => {
    expect(inlineEditCount(5000)).toMatchObject({ shown: false, limit: undefined });
  });
});
