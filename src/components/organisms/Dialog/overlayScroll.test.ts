import { describe, expect, it } from "vitest";
import { createLayoutHold, overlayScrollMode } from "./overlayScroll";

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

describe("createLayoutHold", () => {
  /** A loop at rest: the layout on the page always asks for the other one. */
  const loop = (reading: (now: string, frame: number) => string) => {
    const hold = createLayoutHold();
    let now = "body";
    let changes = 0;
    for (let frame = 0; frame < 200; frame += 1) {
      const next = now === "body" ? "panel" : "body";
      if (hold.allows(now, next, reading(now, frame), "320 568 16px")) {
        now = next;
        changes += 1;
      }
    }
    return [changes, now];
  };

  it("ends a loop when it comes back to the reading it left", () => {
    expect(loop((now) => now)).toEqual([2, "body"]);
  });

  it("ends a loop whose readings never repeat", () => {
    expect(loop((_, frame) => String(frame))).toEqual([12, "body"]);
  });

  it("keeps the layout after the loop has settled, for the same reading", () => {
    const hold = createLayoutHold();
    hold.allows("body", "panel", "a", "568");
    hold.allows("panel", "body", "b", "568");
    hold.allows("body", "panel", "a", "568");
    hold.settled();
    for (let frame = 0; frame < 5; frame += 1) expect(hold.allows("body", "panel", "a", "568")).toBe(false);
  });

  it("follows content that goes there and back, but not without end", () => {
    const hold = createLayoutHold();
    const follow = (now: string, next: string, reading: string) => {
      hold.contentChanged();
      return hold.allows(now, next, reading, "568");
    };
    const followed = Array.from({ length: 40 }, (_, index) => (index % 2 === 0 ? follow("body", "panel", "long title") : follow("panel", "body", "short title")));
    expect(followed.filter(Boolean)).toHaveLength(12);
    expect(followed.slice(0, 12)).not.toContain(false);
    hold.settled();
    expect(follow("body", "panel", "long title")).toBe(true);
  });

  it("follows sizes that really change, however fast", () => {
    const hold = createLayoutHold();
    for (const [now, next, reading] of [["body", "panel", "200"], ["panel", "body", "300"], ["body", "panel", "250"], ["panel", "body", "275"]] as const) {
      expect(hold.allows(now, next, reading, "568")).toBe(true);
    }
  });

  it("follows another reading once settled, and another window at once", () => {
    const hold = createLayoutHold();
    expect(hold.allows("body", "panel", "a", "568")).toBe(true);
    expect(hold.allows("panel", "body", "b", "568")).toBe(true);
    expect(hold.allows("body", "panel", "a", "568")).toBe(false);
    expect(hold.allows("body", "panel", "a", "500")).toBe(true);
    expect(hold.allows("panel", "body", "b", "500")).toBe(true);
    expect(hold.allows("body", "panel", "a", "500")).toBe(false);
    hold.settled();
    expect(hold.allows("body", "panel", "a", "500")).toBe(false);
    expect(hold.allows("body", "panel", "c", "500")).toBe(true);
  });

  it("lets content grow, shrink and grow again", () => {
    const hold = createLayoutHold();
    for (const [now, next, reading] of [["body", "panel", "tall"], ["panel", "body", "low"], ["body", "panel", "tall"]] as const) {
      expect(hold.allows(now, next, reading, "568")).toBe(true);
      hold.settled();
    }
  });
});
