import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Info } from "lucide-react";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Card } from "../components/molecules/Card/Card";
import { Stat } from "../components/molecules/Stat/Stat";

/**
 * A **Stat** label breaks only between words: in a narrow two-across `divided` row of **Stat.Tab** cells
 * with an info action, a word wider than the label box keeps its letters together, never clips and never
 * runs past its cell. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Stat label words",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "fullscreen",
    viewport: {
      options: {
        w285: { name: "285 (300 with a 15px scrollbar)", styles: { width: "285px", height: "700px" }, type: "mobile" as const },
        w290: { name: "290 (305 with a 15px scrollbar)", styles: { width: "290px", height: "700px" }, type: "mobile" as const },
        w300: { name: "300", styles: { width: "300px", height: "700px" }, type: "mobile" as const },
        w305: { name: "305", styles: { width: "305px", height: "700px" }, type: "mobile" as const },
        w320: { name: "320", styles: { width: "320px", height: "700px" }, type: "mobile" as const },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function info(name: string) {
  return <IconButton role="ghost" size="sm" icon={<Info />} aria-label={`About ${name}`} />;
}

/** PitchKit Insights: four metric tabs, two across below lg, each with an info button. */
function InsightsRow({ labels }: { labels: [string, string, string, string] }) {
  const [metric, setMetric] = useState("0");
  return (
    <div className="p-4">
      <Card variant="outlined" as="section" aria-label="Insights card">
        <Card.Media>
          <Stat.Group aria-label="Insights metrics" columns={4} variant="divided" value={metric} onValueChange={setMetric}>
            {labels.map((label, index) =>
              index === 1 ? (
                // A plain tile between the tabs, as in PitchKit Insights: its button floats in the label row.
                <Stat key={label} size="xl" label={label} value="11.2K" context="+9%" action={info(label.toLowerCase())} />
              ) : (
              <Stat.Tab
                key={label}
                size="xl"
                tabValue={String(index)}
                label={label}
                value="6.1%"
                context="−0.4 pts"
                action={info(label.toLowerCase())}
              />
              ),
            )}
          </Stat.Group>
        </Card.Media>
      </Card>
    </div>
  );
}

const insights: [string, string, string, string] = ["Daily reach", "Typical reach", "Followers", "Engagement"];
const longWords: [string, string, string, string] = ["Impressions", "Subscribers", "Conversions", "Interactions"];

/** Text nodes of a label, without a button placed in it. */
function textNodes(label: HTMLElement): Text[] {
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    if (!(node.parentElement?.closest("button") && node.parentElement.closest("button") !== label.closest("button"))) nodes.push(node as Text);
  }
  return nodes.filter((node) => node.data.trim() !== "" && node.parentElement?.closest("[data-stat-sep]") == null);
}

/** Rects of each word in a label, in order. */
function wordRects(label: HTMLElement) {
  const words: { word: string; rects: DOMRect[] }[] = [];
  for (const text of textNodes(label)) {
    const pattern = /\S+/g;
    for (let match = pattern.exec(text.data); match != null; match = pattern.exec(text.data)) {
      const range = document.createRange();
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      words.push({ word: match[0], rects: [...range.getClientRects()].filter((r) => r.width > 0) });
    }
  }
  return words;
}

/**
 * Every label: each word on one line (never broken inside it), inside its cell, unclipped; its info button
 * after it in the DOM and in the layout — at the row's top-end beside the first line, or after the last word —
 * never alone on a line above the label, never over a word; figures aligned across each row.
 */
async function checkLabels(canvasElement: HTMLElement, expectInline?: boolean) {
  // The content width is the story's width in every browser: no classic scrollbar takes 15px of it
  // (285 and 290 stand for 300 and 305 with one).
  document.documentElement.style.scrollbarWidth = "none";
  try {
    await checkLabelsAtWidth(canvasElement, expectInline);
  } finally {
    document.documentElement.style.scrollbarWidth = "";
  }
}

async function checkLabelsAtWidth(canvasElement: HTMLElement, expectInline?: boolean) {
  await expect(document.documentElement.clientWidth).toBe(window.innerWidth);
  const group = within(canvasElement).getByRole("group", { name: "Insights metrics" });
  await waitFor(() => expect(group.querySelectorAll("[data-stat-label-row]").length).toBe(4));
  const rows = [...group.querySelectorAll<HTMLElement>("[data-stat-label-row]")];
  // Measure in the label's own face: the fallback font is wider.
  const face = getComputedStyle(rows[0].querySelector("span")!);
  await document.fonts.load(`${face.fontWeight} ${face.fontSize} ${face.fontFamily}`, "Engagement");
  await document.fonts.ready;
  if (expectInline != null) {
    await waitFor(() => expect(rows.some((row) => row.hasAttribute("data-stat-label-inline"))).toBe(expectInline));
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const figureTops = new Map<number, number[]>();
  for (const row of rows) {
    const label = [...row.children].find((child) => child.tagName === "SPAN") as HTMLElement;
    const name = textNodes(label).map((node) => node.data).join("").trim();
    const cell = row.closest<HTMLElement>("article, [role='tab']")!;
    const cellBox = cell.getBoundingClientRect();
    const words = wordRects(label);
    for (const { rects } of words) {
      // One line per word.
      await expect(new Set(rects.map((r) => Math.round(r.top))).size).toBe(1);
      await expect(rects[0].right).toBeLessThanOrEqual(cellBox.right + 0.5);
      await expect(rects[0].left).toBeGreaterThanOrEqual(cellBox.left - 0.5);
    }
    // Never clipped: no clamp or hidden overflow cuts a word.
    if (!row.hasAttribute("data-stat-label-inline")) await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 0.5);

    const button = canvasElement.querySelector<HTMLElement>(`[aria-label="About ${name.toLowerCase()}"]`)!;
    const glyph = button.querySelector("svg")!.getBoundingClientRect();
    const first = words[0].rects[0];
    const last = words[words.length - 1].rects[0];
    // Inside the cell, and never over a word.
    await expect(glyph.right).toBeLessThanOrEqual(cellBox.right + 0.5);
    // Its 36px circle too (10px past the glyph).
    await expect(glyph.right + 10).toBeLessThanOrEqual(cellBox.right + 0.5);
    for (const { rects } of words) {
      const r = rects[0];
      const overlaps = r.left < glyph.right && glyph.left < r.right && r.top < glyph.bottom && glyph.top < r.bottom;
      await expect(overlaps).toBe(false);
    }
    // Never above the label: the glyph's line is the first line (top-end) or a line at or after the last word.
    const glyphMid = glyph.top + glyph.height / 2;
    await expect(glyphMid).toBeGreaterThanOrEqual(first.top);
    if (row.hasAttribute("data-stat-label-inline")) {
      const sameLine = glyphMid > last.top && glyphMid < last.bottom;
      if (sameLine) await expect(glyph.left - last.right).toBeGreaterThanOrEqual(3.5);
      else await expect(glyph.top).toBeGreaterThanOrEqual(last.bottom - 0.5);
    }
    // DOM and focus order: a plain tile's button follows its label; a tab's info button follows the tablist.
    await expect(label.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // 44px on a coarse pointer: the tap-area layer is on the button's wrapper.
    await expect(button.parentElement!.className).toContain("pointer-coarse:[&>button]:after:-inset-1");

    const figure = row.nextElementSibling as HTMLElement;
    const key = Math.round(cellBox.top);
    figureTops.set(key, [...(figureTops.get(key) ?? []), figure.getBoundingClientRect().top]);
  }
  // Figures aligned across each row.
  for (const tops of figureTops.values()) await expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(0.5);
  // No sideways scroll anywhere.
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const at = (value: string, theme?: string) => ({ viewport: { value, isRotated: false }, ...(theme ? { theme } : {}) });

export const InsightsAt300Light: Story = { name: "Insights at 300, light: Engagement stays whole", globals: at("w300"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt300Dark: Story = { name: "Insights at 300, dark: Engagement stays whole", globals: at("w300", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt305Light: Story = { name: "Insights at 305, light: Engagement stays whole", globals: at("w305"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement, false) };
export const InsightsAt305Dark: Story = { name: "Insights at 305, dark: Engagement stays whole", globals: at("w305", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement, false) };
export const InsightsAt320Light: Story = { name: "Insights at 320, light: Engagement stays whole", globals: at("w320"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement, false) };
export const InsightsAt320Dark: Story = { name: "Insights at 320, dark: Engagement stays whole", globals: at("w320", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt300: Story = { name: "long single-word labels at 300: each stays whole, inside its cell", globals: at("w300"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt320: Story = { name: "long single-word labels at 320: each stays whole, inside its cell", globals: at("w320"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt285Light: Story = { name: "Insights at 285 (300 less a scrollbar), light: the button follows Engagement", globals: at("w285"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt290Dark: Story = { name: "Insights at 290 (305 less a scrollbar), dark: the button follows Engagement", globals: at("w290", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt285: Story = { name: "long single-word labels at 285: the button follows each word, never above it", globals: at("w285"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement, true) };
export const LongWordsAt285Dark: Story = { name: "long single-word labels at 285, dark: the button follows each word, never above it", globals: at("w285", "dark"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement, true) };
export const InsightsAt305LightTwoWords: Story = { name: "two-word labels at 285: the button follows the last word, the label keeps its first line", globals: at("w285"), render: () => <InsightsRow labels={["Story replies", "Typical reach", "Profile visits", "Engagement rate"]} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
