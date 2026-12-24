import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmbedPlayer, type EmbedPlayerProps } from "./EmbedPlayer";
import { embedPlayerFrameStyle } from "./embedPlayerStyles";

const src = "https://player.example.com/embed/1";
const html = (props: Partial<EmbedPlayerProps>) => renderToString(createElement(EmbedPlayer, { title: "One pot", ...props }));

describe("EmbedPlayer in server HTML", () => {
  it("holds the still and a named button, and nothing of the player's address", () => {
    const page = html({ src, poster: "/still.jpg" });
    expect(page).toContain('src="/still.jpg"');
    expect(page).toContain('aria-label="Play video: One pot"');
    expect(page).not.toContain("example.com");
    // React asks early for the still, which is ours.
    expect(page.match(/<link[^>]*>/g) ?? []).toEqual([expect.stringContaining("/still.jpg")]);
    expect(page).not.toMatch(/<iframe|preconnect|prefetch/);
  });

  it("has no button without an address", () => {
    for (const none of [undefined, ""]) expect(html({ src: none, poster: "/still.jpg" })).not.toMatch(/data-slot="button"/);
  });

  it("names the video when no play button does", () => {
    expect(html({ poster: "/still.jpg" })).toContain('alt="One pot"');
    expect(html({})).toContain('aria-label="One pot"');
    expect(html({ src, poster: "/still.jpg" })).toContain('alt=""');
  });

  it("knows no video service", () => {
    expect(html({ src, playLabel: "Play" })).not.toMatch(/youtube|google|vimeo/i);
  });
});

describe("embedPlayerFrameStyle", () => {
  it("only a running player has a smallest side", () => {
    expect(embedPlayerFrameStyle("width", 16 / 9, false).minHeight).toBeUndefined();
    expect(embedPlayerFrameStyle("width", 16 / 9, true).minHeight).toBe(200);
    expect(embedPlayerFrameStyle("box", 9 / 16, false)).not.toHaveProperty("height");
    expect(embedPlayerFrameStyle("box", 9 / 16, true)).toHaveProperty("height");
  });
});
