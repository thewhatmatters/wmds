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

/** Every label's text node: its words, each laid out on one line (no break inside a word). */
async function checkLabels(canvasElement: HTMLElement) {
  // Measure in the label's own face: the fallback font is wider.
  await document.fonts.ready;
  const group = within(canvasElement).getByRole("group", { name: "Insights metrics" });
  await waitFor(() => expect(group.querySelectorAll("[data-stat-label-row]").length).toBe(4));
  for (const row of group.querySelectorAll<HTMLElement>("[data-stat-label-row]")) {
    const label = row.lastElementChild as HTMLElement;
    const text = label.firstChild as Text;
    const face = getComputedStyle(label);
    await document.fonts.load(`${face.fontWeight} ${face.fontSize} ${face.fontFamily}`, text.data);
    await document.fonts.ready;
    const cell = row.closest<HTMLElement>("article, [role='tab']") ?? row.parentElement!;
    const cellBox = cell.getBoundingClientRect();
    const words = text.data.split(" ");
    let offset = 0;
    for (const word of words) {
      const range = document.createRange();
      range.setStart(text, offset);
      range.setEnd(text, offset + word.length);
      const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
      // One line per word: never broken inside it.
      await expect(tops.size).toBe(1);
      // Never past its cell, never clipped by its own box.
      const box = range.getBoundingClientRect();
      await expect(box.right).toBeLessThanOrEqual(cellBox.right + 0.5);
      await expect(box.left).toBeGreaterThanOrEqual(cellBox.left - 0.5);
      offset += word.length + 1;
    }
    await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 0.5);
    // The label keeps clear of its info button's glyph (the word takes the gap, never the glyph).
    const glyph = canvasElement
      .querySelector(`[aria-label="About ${text.data.toLowerCase()}"] svg`)!
      .getBoundingClientRect();
    const whole = document.createRange();
    whole.selectNodeContents(text);
    const lines = [...whole.getClientRects()].filter((r) => r.width > 0 && r.bottom > glyph.top && r.top < glyph.bottom);
    for (const line of lines) await expect(line.right).toBeLessThanOrEqual(glyph.left);
  }
  // No sideways scroll anywhere.
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const at = (value: string, theme?: string) => ({ viewport: { value, isRotated: false }, ...(theme ? { theme } : {}) });

export const InsightsAt300Light: Story = { name: "Insights at 300, light: Engagement stays whole", globals: at("w300"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt300Dark: Story = { name: "Insights at 300, dark: Engagement stays whole", globals: at("w300", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt305Light: Story = { name: "Insights at 305, light: Engagement stays whole", globals: at("w305"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt305Dark: Story = { name: "Insights at 305, dark: Engagement stays whole", globals: at("w305", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt320Light: Story = { name: "Insights at 320, light: Engagement stays whole", globals: at("w320"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt320Dark: Story = { name: "Insights at 320, dark: Engagement stays whole", globals: at("w320", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt300: Story = { name: "long single-word labels at 300: each stays whole, inside its cell", globals: at("w300"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt320: Story = { name: "long single-word labels at 320: each stays whole, inside its cell", globals: at("w320"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt285Light: Story = { name: "Insights at 285 (300 less a scrollbar), light: Engagement moves under its button, whole", globals: at("w285"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const InsightsAt290Dark: Story = { name: "Insights at 290 (305 less a scrollbar), dark: Engagement moves under its button, whole", globals: at("w290", "dark"), render: () => <InsightsRow labels={insights} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
export const LongWordsAt285: Story = { name: "long single-word labels at 285: each stays whole, inside its cell, clear of its button", globals: at("w285"), render: () => <InsightsRow labels={longWords} />, play: async ({ canvasElement }) => checkLabels(canvasElement) };
