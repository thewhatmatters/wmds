import { describe, expect, it } from "vitest";
import { createLayoutHold, overlayScrollMode, type OverlayScrollMode } from "./overlayScroll";

describe("overlayScrollMode", () => {
  /** A panel so low that half of it is less than 6rem, unless `room` says otherwise. */
  const mode = (fits: boolean, bodyRoom: number, rem: number, more: { room?: number; alert?: number; keyboard?: OverlayScrollMode } = {}) =>
    overlayScrollMode(fits, { room: 0, bodyRoom, rem, ...more });

  it("nothing scrolls while everything fits, however little room the body has", () => {
    expect(mode(true, 20, 16)).toBe("none");
    expect(mode(true, 20, 16, { room: 800 })).toBe("none");
  });

  it("the body scrolls while it keeps 6rem", () => {
    expect(mode(false, 96, 16)).toBe("body");
    expect(mode(false, 192, 32)).toBe("body");
  });

  it("the whole panel scrolls below that, in rem: 150px is enough at 100% text and not at 200%", () => {
    expect(mode(false, 95, 16)).toBe("panel");
    expect(mode(false, 150, 16)).toBe("body");
    expect(mode(false, 150, 32)).toBe("panel");
    expect(mode(false, -40, 32)).toBe("panel");
  });

  it("the whole panel scrolls when the header and footer take more than half of it", () => {
    // 390 x 844 at 200% text: 277px for the body under 503px of title and text.
    expect(mode(false, 277, 32, { room: 780 })).toBe("panel");
    expect(mode(false, 390, 32, { room: 780 })).toBe("body");
  });

  it("the whole panel scrolls when an error message is taller than the body's room", () => {
    expect(mode(false, 207, 32, { alert: 274 })).toBe("panel");
    expect(mode(false, 274, 32, { alert: 274 })).toBe("body");
    expect(mode(true, 207, 32, { alert: 274 })).toBe("none");
  });

  it("a keyboard alone never makes the share count, and a panel that scrolls stays so until it closes", () => {
    expect(mode(false, 100, 16, { room: 236 })).toBe("panel");
    expect(mode(false, 100, 16, { room: 236, keyboard: "body" })).toBe("body");
    expect(mode(false, 90, 16, { room: 226, keyboard: "body" })).toBe("panel");
    expect(mode(false, 140, 16, { room: 280, keyboard: "panel" })).toBe("panel");
    expect(mode(true, 140, 16, { room: 280, keyboard: "panel" })).toBe("panel");
  });
});

describe("createLayoutHold", () => {
  /** An overlay on a clock of frames: the pause ends 30 frames after the last change that was made or refused. */
  const overlay = () => {
    const hold = createLayoutHold();
    const state = { now: "none", changes: 0, pause: 0 };
    let ask: () => [next: string, reading: string] = () => ["none", ""];
    const measure = (around = "568") => {
      const [next, reading] = ask();
      const allowed = hold.allows(state.now, next, reading, around);
      if (state.now !== next) state.pause = 30;
      if (!allowed) return false;
      state.now = next;
      state.changes += 1;
      return true;
    };
    return {
      hold,
      state,
      measure,
      content: (next: () => [string, string]) => (ask = next),
      /** A part that follows the layout is measured again after every change, and only then: nothing else moves. */
      rest(frames: number, changed: boolean) {
        let again = changed;
        for (let frame = 0; frame < frames; frame += 1) {
          if (again) again = measure();
          else if (state.pause > 0 && (state.pause -= 1) === 0 && hold.settled()) again = measure();
        }
      },
    };
  };
  const open = (): [string, string] => ["panel", "tall"];
  const closed = (): [string, string] => ["none", "low"];

  /** `presses` changes of the content, some frames apart, then nothing. */
  const pressed = (it: ReturnType<typeof overlay>, presses: number, gap: number) => {
    for (let index = 0; index < presses; index += 1) {
      it.content(index % 2 === 0 ? open : closed);
      it.rest(gap, it.measure());
    }
  };

  it.each([[3, 5], [3, 25], [12, 2], [13, 2], [14, 2], [15, 2], [25, 2], [26, 2], [27, 2], [60, 1], [61, 1]])("ends right after %i quick changes, %i frames apart", (presses, gap) => {
    const it = overlay();
    pressed(it, presses, gap);
    it.rest(31, false);
    expect(it.state.now).toBe(presses % 2 === 1 ? "panel" : "none");
  });

  it("ends right when the changes go on just after the pause", () => {
    for (let more = 1; more <= 40; more += 1) {
      const it = overlay();
      pressed(it, 13, 2);
      it.rest(32, false);
      expect(it.state.now).toBe("panel");
      for (let index = 0; index < more; index += 1) {
        it.content(index % 2 === 0 ? closed : open);
        it.rest(4, it.measure());
      }
      it.rest(31, false);
      expect(it.state.now, `${more} more`).toBe(more % 2 === 1 ? "none" : "panel");
    }
  });

  it("ends right when quick changes, a short stop and more quick changes take turns", () => {
    for (let more = 1; more <= 40; more += 1) {
      const it = overlay();
      let isOpen = false;
      for (const presses of [13, more, 13, more]) {
        for (let index = 0; index < presses; index += 1) {
          isOpen = !isOpen;
          it.content(isOpen ? open : closed);
          it.rest(2, it.measure());
        }
        it.rest(36, false);
        expect(it.state.now, `13 and ${more} in turns`).toBe(isOpen ? "panel" : "none");
      }
    }
  });

  /** Each layout asks for the other one. */
  const loop = (reading: (now: string) => string) => {
    const it = overlay();
    it.content(() => [it.state.now === "none" ? "panel" : "none", reading(it.state.now)]);
    it.rest(600, it.measure());
    return it;
  };

  it("brings a loop to rest", () => {
    const it = loop((now) => now);
    expect(it.state.changes).toBe(22);
    for (let index = 0; index < 5; index += 1) expect(it.measure()).toBe(false);
    it.rest(100, false);
    expect(it.state.changes).toBe(22);
  });

  it("brings a loop to rest whose readings never repeat", () => {
    let count = 0;
    expect(loop(() => String((count += 1))).state.changes).toBe(22);
  });

  it("follows another reading, window or content after a loop", () => {
    const reading = loop((now) => now);
    reading.content(() => ["panel", "taller"]);
    expect(reading.measure()).toBe(true);
    const size = loop((now) => now);
    expect(size.measure("500")).toBe(true);
    const content = loop((now) => now);
    content.hold.contentChanged();
    expect(content.measure()).toBe(true);
  });
});
