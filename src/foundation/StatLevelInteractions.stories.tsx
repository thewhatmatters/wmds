import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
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
      <Stat label="Engagement rate" value="9.5%" context="Of the people reached" action={info("engagement rate")} />
    </div>
  );
}

const valueOf = (tile: Element, text: string) =>
  [...tile.querySelectorAll("*")].find((node) => node.childElementCount === 0 && node.textContent === text)!;
const rowOf = (tile: Element) => tile.querySelector<HTMLElement>("[data-stat-level-row]")!;
const labelLines = (tile: Element, text: string) => {
  const range = document.createRange();
  range.selectNodeContents(valueOf(tile, text));
  return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
};

export const LevelFigures: Story = {
  name: "Stretched tiles: one label wraps, the figures stay level; the info buttons sit on the first line",
  render: () => (
    <div data-theme="paper" className="flex w-[358px] flex-col gap-6 bg-body">
      <Pair align="stretch" />
      <Pair align="start" />
      <Pair align="stretch" first="Engagement rate" />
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
    const range = document.createRange();
    range.selectNodeContents(valueOf(stretched[1]!, "Engagement rate"));
    const firstLine = range.getClientRects()[0]!;
    const glyphCentre = glyphs[1]!.top + glyphs[1]!.height / 2;
    expect(Math.abs(glyphCentre - (firstLine.top + firstLine.height / 2))).toBeLessThanOrEqual(1);
    // Not stretched, equal labels, alone: no room added.
    for (const tile of [...unstretched, ...equal, canvasElement.querySelector("[data-single] article")!]) {
      expect(rowOf(tile).style.marginBottom).toBe("");
    }
  },
};
