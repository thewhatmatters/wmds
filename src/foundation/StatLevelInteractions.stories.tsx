import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, waitFor } from "storybook/test";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Stat } from "../components/molecules/Stat/Stat";

/**
 * Plain Stat tiles side by side, stretched to one height: the figures are level when one label wraps and the next
 * doesn't, and an info button stays on its label's first line. Alone, unstretched or with equal labels: untouched.
 */
const meta = {
  title: "Internal/Interactions/Stat level tiles",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: { options: { phone390: { name: "Phone 390", styles: { width: "390px", height: "780px" }, type: "mobile" } } },
  },
  globals: { viewport: { value: "phone390", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const info = (name: string) => <IconButton size="sm" role="ghost" icon={<Info />} aria-label={`About ${name}`} />;

function Pair({ align, first = "Reach" }: { align: "stretch" | "start"; first?: string }) {
  return (
    <div data-pair={align} className={align === "stretch" ? "grid grid-cols-2 gap-4" : "grid grid-cols-2 items-start gap-4"}>
      <Stat label={first} value="2.2K" context="Median of 6 posts" action={info(first)} />
      <Stat label="Engagement rate" value="9.5%" context="Of those reached" action={info("engagement rate")} />
    </div>
  );
}

const valueOf = (tile: Element, text: string) =>
  [...tile.querySelectorAll("*")].find((node) => node.childElementCount === 0 && node.textContent === text)!;
const rowOf = (tile: Element) => tile.querySelector<HTMLElement>("[data-stat-level-row]")!;
/** The label's text nodes (not the button's); inline, the button sits inside the label after its last word. */
const labelTexts = (tile: Element, text: string) => {
  const label = [...rowOf(tile).querySelectorAll("span")].find((span) => span.textContent?.trim().startsWith(text.split(" ")[0]!))!;
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    if (node.parentElement?.closest("button") == null && (node.textContent ?? "").trim() !== "") nodes.push(node as Text);
  }
  return nodes;
};
const labelRects = (tile: Element, text: string) =>
  labelTexts(tile, text).flatMap((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].filter((rect) => rect.width > 0);
  });
const labelLines = (tile: Element, text: string) =>
  new Set(labelRects(tile, text).map((rect) => Math.round(rect.top))).size;

export const LevelFigures: Story = {
  name: "Stretched tiles: one label wraps, the figures stay level; the info buttons sit on the first line",
  render: () => (
    <div data-theme="paper" className="flex w-[358px] flex-col gap-6 bg-body">
      <Pair align="stretch" />
      <Pair align="start" />
      <Pair align="stretch" first="Engagement rate" />
      <div data-uneven="" className="grid grid-cols-2 gap-4">
        <Stat label="Reach" value="2.2K" context="Median of the last 6 posts on Instagram" action={info("reach")} />
        <Stat label="Engagement rate" value="9.5%" context="Of those reached" action={info("rate")} />
      </div>
      <div data-single="">
        <Stat label="Engagement rate" value="9.5%" context="Of the people reached" action={info("rate")} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [stretched, unstretched, equal] = [...canvasElement.querySelectorAll("[data-pair]")].map((pair) => [
      ...pair.querySelectorAll("article"),
    ]);
    // One label on one line, the other on two (as "Typical reach" and "Engagement rate" in a narrow paper row).
    await waitFor(() => {
      expect(labelLines(stretched[0]!, "Reach")).toBe(1);
      expect(labelLines(stretched[1]!, "Engagement rate")).toBe(2);
    });
    await waitFor(() => {
      const [a, b] = stretched.map((tile, index) => valueOf(tile, index === 0 ? "2.2K" : "9.5%").getBoundingClientRect());
      expect(Math.abs(a!.top - b!.top)).toBeLessThanOrEqual(0.5);
    });
    // Each info glyph's centre is on its label's first line, so the two buttons are level too.
    const glyphs = stretched.map((tile) => tile.querySelector("button svg")!.getBoundingClientRect());
    expect(Math.abs(glyphs[0]!.top - glyphs[1]!.top)).toBeLessThanOrEqual(0.5);
    const firstLine = labelRects(stretched[1]!, "Engagement rate")[0]!;
    const glyphCentre = glyphs[1]!.top + glyphs[1]!.height / 2;
    expect(Math.abs(glyphCentre - (firstLine.top + firstLine.height / 2))).toBeLessThanOrEqual(1);
    // Different lines under the figures: the first paint can't know, the measured margin levels them after mount.
    await waitFor(() => {
      const uneven = [...canvasElement.querySelectorAll("[data-uneven] article")];
      const [a, b] = uneven.map((tile, index) => valueOf(tile, index === 0 ? "2.2K" : "9.5%").getBoundingClientRect());
      expect(Math.abs(a!.top - b!.top)).toBeLessThanOrEqual(0.5);
    });
    // Not stretched, equal labels, alone: no room added.
    for (const tile of [...unstretched, ...equal, canvasElement.querySelector("[data-single] article")!]) {
      expect(rowOf(tile).style.marginBottom).toBe("");
    }
  },
};

/** The figure's top, relative to the pair's own top. */
const figureTops = (pair: Element) =>
  [...pair.querySelectorAll("article")].map((tile, index) => {
    const figure = valueOf(tile, index === 0 ? "2.2K" : "9.5%");
    return figure.getBoundingClientRect().top - pair.getBoundingClientRect().top;
  });

export const LevelFirstPaint: Story = {
  name: "First paint: the server markup (no script) is level at 320 and 390; after mount the figures don't move; a tile beside a map is unchanged",
  render: () => (
    <div data-theme="paper" className="flex flex-col gap-6 bg-body">
      <div data-live="358" className="w-[358px]">
        <Pair align="stretch" />
      </div>
      <div data-live="288" className="w-[288px]">
        <Pair align="stretch" />
      </div>
      <div data-static="358" className="w-[358px]" />
      <div data-static="288" className="w-[288px]" />
      <div data-map="" className="grid w-[358px] grid-cols-2 gap-4">
        <Stat label="Engagement rate" value="9.5%" context="Of the people reached" action={info("rate")} />
        <div aria-hidden className="h-64 rounded-[var(--radius-surface-md)] bg-muted-surface" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // The server's HTML, as a page has it before any script: static markup, never hydrated.
    const html = renderToStaticMarkup(<Pair align="stretch" />);
    for (const width of ["358", "288"]) {
      const host = canvasElement.querySelector<HTMLElement>(`[data-static="${width}"]`)!;
      host.innerHTML = html;
      const pair = host.querySelector("[data-pair]")!;
      const [reach, rate] = [...pair.querySelectorAll("article")];
      expect(labelLines(reach!, "Reach"), `${width}: one line`).toBe(1);
      expect(labelLines(rate!, "Engagement rate"), `${width}: two lines`).toBe(2);
      expect(reach!.hasAttribute("data-stat-measured")).toBe(false);
      const [a, b] = figureTops(pair);
      expect(Math.abs(a! - b!), `${width}: level before scripts`).toBeLessThanOrEqual(0.5);
      // Mounted: measured, and the figures are where the first paint put them.
      const live = canvasElement.querySelector(`[data-live="${width}"] [data-pair]`)!;
      await waitFor(() => expect(live.querySelector("article")!.hasAttribute("data-stat-measured")).toBe(true));
      const [c, d] = figureTops(live);
      expect(Math.abs(c! - a!), `${width}: no move after mount`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(d! - b!), `${width}: no move after mount`).toBeLessThanOrEqual(0.5);
    }
    // A plain tile stretched by a map: no tile beside it, so no room under its label, before or after mount.
    const lone = canvasElement.querySelector("[data-map] article")!;
    expect(getComputedStyle(rowOf(lone)).marginBottom).toBe("0px");
    const staticLone = document.createElement("div");
    staticLone.className = "grid w-[358px] grid-cols-2 gap-4";
    staticLone.innerHTML = renderToStaticMarkup(
      <>
        <Stat label="Engagement rate" value="9.5%" context="Of the people reached" action={info("rate")} />
        <div aria-hidden className="h-64" />
      </>,
    );
    canvasElement.querySelector("[data-map]")!.after(staticLone);
    expect(getComputedStyle(rowOf(staticLone.querySelector("article")!)).marginBottom).toBe("0px");
  },
};

/** Three plain tiles, two with an info button: at 200% text each button moves into its label, after the last word. */
function Trio({ width }: { width: number }) {
  return (
    <div data-trio={width} style={{ width }} className="grid grid-cols-3 gap-4">
      <Stat label="Followers" value="18.4K" context="+612" />
      <Stat label="Typical reach" value="2.2K" context="6 posts" action={info(`typical reach ${width}`)} />
      <Stat label="Engagement rate" value="9.5%" context="Of reach" action={info(`engagement rate ${width}`)} />
    </div>
  );
}

const trioWidths = [480, 540, 600, 660, 720, 780, 840];

export const LevelAfterLargerText: Story = {
  name: "Text to 200% after the load: the room under each label is measured again once the info buttons have moved",
  render: () => (
    <div data-theme="paper" className="flex flex-col gap-6 bg-body">
      {trioWidths.map((width) => (
        <Trio key={width} width={width} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const root = document.documentElement;
    const before = root.style.fontSize;
    const frames = async (count: number) => {
      for (let i = 0; i < count; i += 1) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    };
    /** Each label row's room, and the room it needs to be as tall as the tallest one. */
    const room = (width: number) => {
      const rows = [...canvasElement.querySelectorAll(`[data-trio="${width}"] article`)].map(rowOf);
      const heights = rows.map((row) => row.getBoundingClientRect().height);
      return {
        has: rows.map((row) => Math.round(Number.parseFloat(getComputedStyle(row).marginBottom))),
        needs: heights.map((height) => Math.round(Math.max(...heights) - height)),
      };
    };
    try {
      await frames(20);
      root.style.fontSize = "32px";
      await frames(30);
      const all = trioWidths.map((width) => ({ width, ...room(width) }));
      expect(all.map(({ width, has }) => `${width}: ${has}`)).toEqual(all.map(({ width, needs }) => `${width}: ${needs}`));
      expect(canvasElement.querySelectorAll("[data-stat-label-inline]").length).toBeGreaterThan(0);
    } finally {
      root.style.fontSize = before;
    }
  },
};
