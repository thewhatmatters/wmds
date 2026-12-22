import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapPin } from "lucide-react";
import { expect } from "storybook/test";
import { Badge } from "../components/atoms/Badge/Badge";

/**
 * Badge `wrap`: a long label wraps with nothing clipped; a short one keeps the one-line pill. Run via
 * `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Badge wrap",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const longPlace = "Llanfairpwllgwyngyll, United Kingdom";
const sizes = ["xs", "sm", "md"] as const;
const heights = { xs: 16, sm: 20, md: 24 } as const;

function badgeIn(root: HTMLElement, id: string): HTMLElement {
  return root.querySelector<HTMLElement>(`[data-testid="${id}"] > [data-pattern]`)!;
}

/** Every line box of the badge's text, top to bottom. */
function lineRects(badge: HTMLElement): DOMRect[] {
  const walker = document.createTreeWalker(badge, NodeFilter.SHOW_TEXT);
  const rects: DOMRect[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(node);
    rects.push(...[...range.getClientRects()].filter((rect) => rect.width > 0));
  }
  const tops = new Map<number, DOMRect>();
  for (const rect of rects) tops.set(Math.round(rect.top), rect);
  return [...tops.values()];
}

export const LongLabelWraps: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {[320, 390].map((width) => (
        <div key={width} className="flex flex-col items-start gap-2" style={{ width }}>
          {sizes.map((size) => (
            <div key={size} className="flex w-[140px] flex-col items-start gap-2">
              <span data-testid={`short-${width}-${size}`} className="flex">
                <Badge size={size} wrap>
                  Bristol
                </Badge>
              </span>
              <span data-testid={`plain-${width}-${size}`} className="flex">
                <Badge size={size}>Bristol</Badge>
              </span>
              <span data-testid={`long-${width}-${size}`} className="flex w-full">
                <Badge size={size} emphasis="surface" icon={<MapPin />} wrap>
                  {longPlace}
                </Badge>
              </span>
              <span data-testid={`word-${width}-${size}`} className="flex w-full">
                <Badge size={size} emphasis="outline" mono wrap>
                  Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch
                </Badge>
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const width of [320, 390]) {
      for (const size of sizes) {
        // A short label with `wrap` is the same one-line pill as without it.
        const short = badgeIn(canvasElement, `short-${width}-${size}`);
        const plain = badgeIn(canvasElement, `plain-${width}-${size}`);
        await expect(short.getBoundingClientRect().height).toBeCloseTo(heights[size], 0);
        await expect(short.getBoundingClientRect().height).toBeCloseTo(plain.getBoundingClientRect().height, 1);
        await expect(short.getBoundingClientRect().width).toBeCloseTo(plain.getBoundingClientRect().width, 1);
        await expect(lineRects(short)).toHaveLength(1);
        // The text sits in the same place on the pill.
        const shortLine = lineRects(short)[0];
        const plainLine = lineRects(plain)[0];
        await expect(
          Math.abs(shortLine.top - short.getBoundingClientRect().top - (plainLine.top - plain.getBoundingClientRect().top)),
        ).toBeLessThanOrEqual(0.5);

        for (const kind of ["long", "word"]) {
          const badge = badgeIn(canvasElement, `${kind}-${width}-${size}`);
          const box = badge.getBoundingClientRect();
          const container = badge.parentElement!.getBoundingClientRect();
          // It wraps onto more lines and grows taller…
          await expect(lineRects(badge).length).toBeGreaterThan(1);
          await expect(box.height).toBeGreaterThan(heights[size]);
          // …stays inside its container…
          await expect(box.right).toBeLessThanOrEqual(container.right + 0.5);
          // …and nothing is clipped: no line runs past the padding, and the content fits the box.
          for (const line of lineRects(badge)) {
            await expect(line.left).toBeGreaterThanOrEqual(box.left - 0.5);
            await expect(line.right).toBeLessThanOrEqual(box.right + 0.5);
            await expect(line.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
          }
          await expect(badge.scrollWidth).toBeLessThanOrEqual(badge.clientWidth + 1);
          await expect(badge.scrollHeight).toBeLessThanOrEqual(badge.clientHeight + 1);
          // The corners cap at 14px — a rounded rectangle, not a lozenge.
          await expect(Number.parseFloat(getComputedStyle(badge).borderTopLeftRadius)).toBeLessThanOrEqual(14);
        }

        // A leading icon lines up with the first line.
        const long = badgeIn(canvasElement, `long-${width}-${size}`);
        const icon = long.querySelector<HTMLElement>("svg")!.getBoundingClientRect();
        const first = lineRects(long)[0];
        await expect(Math.abs(icon.top + icon.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1);
      }
    }
    // The long label breaks at the space after the comma, not inside "Llanfairpwllgwyngyll," when it fits.
    const md = badgeIn(canvasElement, "long-390-md");
    await expect(md.textContent).toBe(longPlace);
  },
};
