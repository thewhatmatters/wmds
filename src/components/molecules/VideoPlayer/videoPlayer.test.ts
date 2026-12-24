/** @vitest-environment happy-dom */
import { act, createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VideoPlayer } from "./VideoPlayer";
import { videoPlayerClock, videoPlayerStep } from "./videoPlayerTime";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const player = () =>
  createElement(VideoPlayer, {
    "aria-label": "Reel",
    source: { status: "ready", src: "/clip.mp4" },
    poster: "/cover.jpg",
    autoPlay: true,
  });

describe("VideoPlayer time", () => {
  it("writes whole seconds as a clock", () => {
    expect([0, 12.9, 48, 725, 3725, Number.NaN, -3].map(videoPlayerClock)).toEqual([
      "0:00",
      "0:12",
      "0:48",
      "12:05",
      "1:02:05",
      "0:00",
      "0:00",
    ]);
  });

  it("draws at most 400 places, and never past the end", () => {
    expect(videoPlayerStep(10.04, 40)).toBeCloseTo(10);
    expect(videoPlayerStep(41, 40)).toBe(40);
    expect(videoPlayerStep(3, 0)).toBe(0);
  });
});

describe("VideoPlayer on the server", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("sends the cover and the bar, plays inline, and holds no address and no autoplay", () => {
    const html = renderToString(player());
    expect(html).toContain('src="/cover.jpg"');
    expect(html).toContain('data-video-player="loading"');
    expect(html).toMatch(/<video[^>]*playsInline=""/i);
    // React leaves `muted` out of server HTML, so an address or `autoplay` here could start with sound.
    expect(html).not.toContain("clip.mp4");
    expect(html).not.toMatch(/autoplay/i);
  });

  it("is muted, in both ways, before it gets its address and starts", async () => {
    const order: string[] = [];
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
      order.push(`play muted=${this.muted} attribute=${this.hasAttribute("muted")} src=${this.getAttribute("src")}`);
      return new Promise(() => {});
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(player());
    document.body.append(container);
    const root = await act(async () => hydrateRoot(container, player()));
    expect(order).toEqual(["play muted=true attribute=true src=/clip.mp4"]);
    expect(consoleError).not.toHaveBeenCalled();
    await act(async () => root.unmount());
  });

  it("doesn't start with reduced motion, also in the first render", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockReturnValue(new Promise(() => {}));
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
      Object.defineProperty(real(query), "matches", { value: query.includes("reduce") }),
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(player());
    document.body.append(container);
    const root = await act(async () => hydrateRoot(container, player()));
    expect(play).not.toHaveBeenCalled();
    expect(container.querySelector("[data-video-player-play]")!.getAttribute("aria-label")).toBe("Play");
    await act(async () => root.unmount());
  });
});
