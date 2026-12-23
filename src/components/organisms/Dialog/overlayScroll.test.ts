import { describe, expect, it } from "vitest";
import { overlayScrollMode } from "./overlayScroll";

describe("overlayScrollMode", () => {
  it("nothing scrolls while everything fits, however little room the body has", () => {
    expect(overlayScrollMode(true, 20, 16)).toBe("none");
  });

  it("the body scrolls while it keeps 6rem", () => {
    expect(overlayScrollMode(false, 96, 16)).toBe("body");
    expect(overlayScrollMode(false, 192, 32)).toBe("body");
  });

  it("the whole panel scrolls below that, in rem: 150px is enough at 100% text and not at 200%", () => {
    expect(overlayScrollMode(false, 95, 16)).toBe("panel");
    expect(overlayScrollMode(false, 150, 16)).toBe("body");
    expect(overlayScrollMode(false, 150, 32)).toBe("panel");
    expect(overlayScrollMode(false, -40, 32)).toBe("panel");
  });
});
