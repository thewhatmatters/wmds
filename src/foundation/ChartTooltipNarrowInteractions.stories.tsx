import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartBarSeriesEntry, chartSeriesConfigFromKeys, type ChartSeriesConfig } from "../lib/chartTheme";
import { notChecked } from "../storybook/notChecked";

/**
 * An open chart tooltip and the width of the page: it stays at its point when the window gets narrower, and it never
 * makes the page scroll sideways. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart tooltip narrow",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen", wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: "desktop", isRotated: false } };
const mobile = { viewport: { value: "mobile", isRotated: false } };
const viewports = {
  phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
  phone360: { name: "Phone 360", styles: { width: "360px", height: "640px" }, type: "mobile" as const },
};

const lineConfig = chartSeriesConfigFromKeys([{ key: "reach", label: "Reach" }]);
const barConfig: ChartSeriesConfig = { reach: chartBarSeriesEntry("Reach per day") };
const partsConfig = chartSeriesConfigFromKeys([
  { key: "reel", label: "Reels" },
  { key: "photo", label: "Photos" },
]);
const data = [300, 520, 980, 610, 450, 700, 380].map((reach, day) => ({ date: new Date(2026, 11, day + 1), reach }));
const axis = (labels: string[]) => labels.map((label) => ({ key: label, label }));
const days = ["Mon", "Tue", "Wed"];
const times = ["Morning", "Midday", "Afternoon", "Evening"];
const cells = days.flatMap((rowKey, row) => times.map((columnKey, column) => ({ rowKey, columnKey, value: 1 + row + column })));

const Line = () => <Chart.Cartesian data={data} config={lineConfig} animate="none" minHeight={220} aria-label="Reach" />;
const Bars = () => <Chart.Cartesian data={data} config={barConfig} animate="none" minHeight={220} aria-label="Reach per day" />;
const Heat = () => <Chart.Heatmap rows={axis(days)} columns={axis(times)} cells={cells} minHeight={220} aria-label="Posts by day and time" />;
const Units = () => (
  <Chart.UnitGrid
    parts={[
      { key: "reel", value: 60 },
      { key: "photo", value: 40 },
    ]}
    config={partsConfig}
    minHeight={220}
    aria-label="Posts by type"
  />
);
const Strip = () => (
  <Chart.DistributionStrip
    items={[120, 340, 560, 900].map((value) => ({ id: String(value), label: `Post ${value}`, value }))}
    minHeight={220}
    aria-label="Reach per post"
  />
);

const Page = ({ children }: { children: ReactNode }) => <div data-page="">{children}</div>;

/** What the pointer meets: a cell, a dot, or the plot of a line or bar chart. */
const marks = () => [...document.querySelectorAll<SVGElement>("[data-page] svg rect, [data-page] svg circle")];

function hover(target: Element, clientX: number, clientY: number) {
  for (const type of ["pointerover", "pointermove", "mouseover", "mousemove"]) {
    const Kind = type.startsWith("pointer") ? PointerEvent : MouseEvent;
    target.dispatchEvent(new Kind(type, { bubbles: true, clientX, clientY, pointerType: "mouse" } as PointerEventInit));
  }
}

/** The mark whose middle is the furthest to the right, on the top row when there are more. */
async function lastMark() {
  await waitFor(() => expect(marks().length).toBeGreaterThan(3));
  const right = (mark: Element) => mark.getBoundingClientRect().right;
  return marks().reduce((last, mark) => (right(mark) > right(last) + 1 ? mark : last));
}

const middle = (mark: Element) => {
  const box = mark.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

const anchor = () => document.querySelector<HTMLElement>(".visx-tooltip");

function expectNoSidewaysScroll() {
  const page = document.documentElement;
  expect(page.scrollWidth, "the page's width").toBeLessThanOrEqual(page.clientWidth);
}

/** The width of the window, which is a frame in the test run and in Storybook (not in a story opened on its own). */
async function inWindowOf(width: number, run: () => Promise<void>) {
  const frame = window.frameElement as HTMLElement | null;
  if (frame == null) return notChecked("an open tooltip while the window gets narrower", "a frame around the story");
  const before = frame.style.width;
  frame.style.width = `${width}px`;
  try {
    await waitFor(() => expect(window.innerWidth).toBe(width));
    await run();
  } finally {
    frame.style.width = before;
  }
}

/** Opens the tooltip on the last mark, makes the window narrower, and finds the tooltip at the same mark. */
async function staysAtItsMark(open: () => Promise<Element>) {
  const mark = await open();
  await waitFor(() => expect(anchor()).not.toBeNull());
  const before = middle(mark).x;
  await waitFor(() => expect(Math.abs(anchor()!.getBoundingClientRect().left - before)).toBeLessThanOrEqual(1));
  await inWindowOf(390, async () => {
    // The plot has taken the new width.
    await waitFor(() => expect(middle(mark).x).toBeLessThan(390));
    await waitFor(() => {
      expect(anchor(), "the tooltip stays open").not.toBeNull();
      expect(Math.abs(anchor()!.getBoundingClientRect().left - middle(mark).x), "px from its mark").toBeLessThanOrEqual(1);
      expectNoSidewaysScroll();
    });
  });
}

async function openLastMark() {
  const mark = await lastMark();
  const { x, y } = middle(mark);
  hover(mark, x, y);
  return mark;
}

/** The dot of the open day comes with the tooltip. */
async function openLastDay() {
  await waitFor(() => expect(marks().length).toBeGreaterThan(0));
  const plot = marks().find((mark) => mark.getAttribute("fill") === "transparent")!;
  const box = plot.getBoundingClientRect();
  hover(plot, box.right - 14, box.top + box.height / 2);
  return waitFor(() => {
    const dot = document.querySelector("[data-page] svg circle[r='4']");
    expect(dot).not.toBeNull();
    return dot!;
  });
}

async function openLastBar() {
  const bar = await waitFor(() => {
    const slot = document.querySelector<SVGRectElement>("[data-bar-slot='6']");
    expect(slot).not.toBeNull();
    return slot!;
  });
  bar.focus({ preventScroll: true });
  return bar;
}

export const LineNarrower: Story = {
  globals: desktop,
  render: () => <Page><Line /></Page>,
  play: () => staysAtItsMark(openLastDay),
};
export const BarsNarrower: Story = {
  globals: desktop,
  render: () => <Page><Bars /></Page>,
  play: () => staysAtItsMark(openLastBar),
};
export const HeatmapNarrower: Story = {
  globals: desktop,
  render: () => <Page><Heat /></Page>,
  play: () => staysAtItsMark(openLastMark),
};
export const UnitGridNarrower: Story = {
  globals: desktop,
  render: () => <Page><Units /></Page>,
  play: () => staysAtItsMark(openLastMark),
};
export const DistributionStripNarrower: Story = {
  globals: desktop,
  render: () => <Page><Strip /></Page>,
  play: () => staysAtItsMark(openLastMark),
};

/** On a phone, the tooltip of the last column or dot opens to the left: the box it is placed from takes no room. */
async function keepsThePageWidth() {
  expectNoSidewaysScroll();
  await openLastMark();
  await waitFor(() => expect(anchor()).not.toBeNull());
  await waitFor(() => expect(anchor()!.getBoundingClientRect().left).toBeGreaterThan(195));
  expectNoSidewaysScroll();
  const panel = anchor()!.querySelector(".bg-popover")!.getBoundingClientRect();
  expect(panel.left).toBeGreaterThanOrEqual(0);
  expect(panel.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
}

export const HeatmapAt390: Story = { globals: mobile, render: () => <Page><Heat /></Page>, play: keepsThePageWidth };
export const UnitGridAt390: Story = { globals: mobile, render: () => <Page><Units /></Page>, play: keepsThePageWidth };
export const DistributionStripAt390: Story = { globals: mobile, render: () => <Page><Strip /></Page>, play: keepsThePageWidth };

const longConfig = chartSeriesConfigFromKeys([
  { key: "reel", label: "Reels" },
  { key: "photo", label: "Photos and carousels" },
]);
const LongUnits = () => (
  <Chart.UnitGrid
    parts={[
      { key: "reel", value: 35 },
      { key: "photo", value: 60 },
    ]}
    config={longConfig}
    minHeight={220}
    aria-label="Posts by type"
  />
);

/**
 * Every mark of a small phone's chart: the whole tooltip is in the window. Where it fits beside its mark it is there,
 * 4px off; only where the window would cut it does it move, to the chart's edge.
 */
async function wholeAtEveryMark() {
  await waitFor(() => expect(marks().length).toBeGreaterThan(3));
  const room = document.documentElement.clientWidth;
  // One of each place across: the rows under the first have the same ones.
  const across = [...new Map(marks().map((mark) => [Math.round(middle(mark).x), mark])).values()];
  const cut: string[] = [];
  let beside = 0;
  let moved = 0;
  for (const mark of across) {
    const { x, y } = middle(mark);
    hover(mark, x, y);
    await waitFor(() => expect(Math.abs((anchor()?.getBoundingClientRect().left ?? -99) - x)).toBeLessThanOrEqual(1));
    const panel = anchor()!.querySelector(".bg-popover")!.getBoundingClientRect();
    if (panel.left < 0 || panel.right > room) cut.push(`mark at ${Math.round(x)}: ${Math.round(panel.left)} to ${Math.round(panel.right)}`);
    if (Math.min(Math.abs(panel.left - 4 - x), Math.abs(x - 4 - panel.right)) <= 1) beside += 1;
    else moved += 1;
    expectNoSidewaysScroll();
  }
  await expect(cut).toEqual([]);
  await expect(beside).toBeGreaterThan(0);
  await expect(moved).toBeGreaterThan(0);
}

const small = (value: keyof typeof viewports, padding: number, chart: ReactNode): Story => ({
  globals: { viewport: { value, isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <Page>
      <div className="w-full" style={{ padding: `4rem ${padding}px` }}>{chart}</div>
    </Page>
  ),
  play: wholeAtEveryMark,
});

export const UnitGridAt320: Story = small("phone320", 16, <LongUnits />);
export const UnitGridAt360: Story = small("phone360", 16, <LongUnits />);
export const HeatmapAt320: Story = small("phone320", 16, <Heat />);
export const DistributionStripAt320: Story = small("phone320", 0, <Strip />);
