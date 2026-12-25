import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartTooltipCrosshairLineClasses } from "../components/organisms/Chart/chartStyles";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Panel } from "../components/organisms/Panel/Panel";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";
import { chartBarSeriesEntry, chartSeriesConfigFromKeys, type ChartSeriesConfig } from "../lib/chartTheme";

/**
 * A chart's tooltip over the overlay the chart is in: above it, at its point, and never cut by the part that
 * scrolls. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart tooltip layer",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: "desktop", isRotated: false } };
const mobile = { viewport: { value: "mobile", isRotated: false } };

const lineConfig = chartSeriesConfigFromKeys([{ key: "reach", label: "Reach" }]);
const barConfig: ChartSeriesConfig = { reach: chartBarSeriesEntry("Reach per day") };
/** The tallest point is the third: its tooltip opens by the plot's top edge. */
const data = [300, 520, 980, 610, 450, 700, 380].map((reach, day) => ({ date: new Date(2026, 11, day + 1), reach }));
const axis = (labels: string[]) => labels.map((label) => ({ key: label, label }));
const cells = ["Mon", "Tue"].flatMap((rowKey, row) =>
  ["Morning", "Evening"].map((columnKey, column) => ({ rowKey, columnKey, value: 4 + row * 3 + column })),
);

const Line = () => <Chart.Cartesian data={data} config={lineConfig} animate="none" minHeight={220} aria-label="Reach" />;
const Bars = () => <Chart.Cartesian data={data} config={barConfig} animate="none" minHeight={220} aria-label="Reach per day" />;
const Heat = () => (
  <Chart.Heatmap rows={axis(["Mon", "Tue"])} columns={axis(["Morning", "Evening"])} cells={cells} minHeight={220} aria-label="Posts" />
);

const onDialogChange = fn();

function InDialog({ children }: { children: ReactNode }) {
  return (
    <Dialog open onOpenChange={onDialogChange}>
      <Dialog.Content title="Reach">
        <Dialog.Body>{children}</Dialog.Body>
      </Dialog.Content>
    </Dialog>
  );
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Waits until an overlay has stopped moving (its enter animation). */
async function settled(element: Element) {
  let last = "";
  let still = 0;
  while (still < 5) {
    await nextFrame();
    const { x, y, width } = element.getBoundingClientRect();
    const now = [x, y, width].join();
    still = now === last ? still + 1 : 0;
    last = now;
  }
}

const plot = () =>
  waitFor(() => {
    const svg = document.querySelector<SVGSVGElement>("[aria-label^='Reach'] svg, svg[aria-label^='Reach'], [aria-label='Posts'] svg, svg[aria-label='Posts']");
    expect(svg).not.toBeNull();
    return svg!;
  });

/** Moves the mouse over the plot, a share of the way across and down. */
function hover(svg: SVGSVGElement, across: number, down: number) {
  const box = svg.getBoundingClientRect();
  const clientX = box.left + box.width * across;
  const clientY = box.top + box.height * down;
  const target = document.elementFromPoint(clientX, clientY)!;
  expect(svg.contains(target)).toBe(true);
  for (const type of ["pointerover", "pointermove", "mouseover", "mousemove"]) {
    const Kind = type.startsWith("pointer") ? PointerEvent : MouseEvent;
    target.dispatchEvent(new Kind(type, { bubbles: true, clientX, clientY, pointerType: "mouse" } as PointerEventInit));
  }
}

/** The tooltip's panel: the filled box in the anchor. */
const tooltip = () =>
  waitFor(() => {
    const anchor = document.querySelector<HTMLElement>(".visx-tooltip");
    expect(anchor).not.toBeNull();
    return anchor!.querySelector<HTMLElement>(".bg-popover, .rounded-lg")!;
  });

/** What is drawn on top at the panel's corners and middle is the panel. It takes no presses, so it does for a moment. */
function expectOnTop(panel: HTMLElement) {
  const box = panel.getBoundingClientRect();
  expect(box.width).toBeGreaterThan(0);
  panel.style.setProperty("pointer-events", "auto", "important");
  try {
    for (const [x, y] of [
      [box.left + 6, box.top + 6],
      [box.right - 6, box.top + 6],
      [box.left + 6, box.bottom - 6],
      [box.right - 6, box.bottom - 6],
      [box.left + box.width / 2, box.top + box.height / 2],
    ]) {
      const hit = document.elementFromPoint(x, y);
      expect(hit != null && panel.contains(hit), `${Math.round(x)}, ${Math.round(y)}: ${hit?.className}`).toBe(true);
    }
  } finally {
    panel.style.removeProperty("pointer-events");
  }
}

/** The panel is 4px from its point's crosshair, on one side of it. */
function expectAtCrosshair(panel: HTMLElement, svg: SVGSVGElement) {
  const line = svg.querySelector(`[class="${chartTooltipCrosshairLineClasses}"]`);
  expect(line).not.toBeNull();
  const x = line!.getBoundingClientRect().left;
  const box = panel.getBoundingClientRect();
  expect(Math.min(Math.abs(box.left - x), Math.abs(x - box.right))).toBeLessThanOrEqual(5.5);
}

async function checkLine() {
  const svg = await plot();
  await settled(svg);
  hover(svg, 0.6, 0.5);
  const panel = await tooltip();
  expectOnTop(panel);
  expectAtCrosshair(panel, svg);
}

async function checkHeat() {
  const svg = await plot();
  await settled(svg);
  hover(svg, 0.8, 0.8);
  expectOnTop(await tooltip());
}

export const LineInDialog: Story = { globals: desktop, render: () => <InDialog><Line /></InDialog>, play: checkLine };
export const LineInDialog390: Story = { globals: mobile, render: () => <InDialog><Line /></InDialog>, play: checkLine };
export const HeatmapInDialog: Story = { globals: desktop, render: () => <InDialog><Heat /></InDialog>, play: checkHeat };

export const LineInSheet: Story = {
  globals: desktop,
  render: () => (
    <Sheet open onOpenChange={() => {}}>
      <Sheet.Content side="end" title="Reach"><Line /></Sheet.Content>
    </Sheet>
  ),
  play: checkLine,
};

export const LineInSheet390: Story = {
  globals: mobile,
  render: () => (
    <Sheet open onOpenChange={() => {}}>
      <Sheet.Content side="bottom" title="Reach"><Line /></Sheet.Content>
    </Sheet>
  ),
  play: checkLine,
};

export const LineInPanel: Story = {
  globals: desktop,
  render: () => (
    <Panel open onOpenChange={() => {}}>
      <Panel.Content side="end" title="Reach"><Line /></Panel.Content>
    </Panel>
  ),
  play: checkLine,
};

export const LineInPopover: Story = {
  globals: desktop,
  render: () => (
    <Popover defaultOpen>
      <Popover.Trigger render={<Button role="secondary">Reach</Button>} />
      <Popover.Content title="Reach" size="lg"><Line /></Popover.Content>
    </Popover>
  ),
  play: checkLine,
};

/** The body scrolls and the point is just under the header: the tooltip is whole over the header, and follows the scroll. */
export const NotCutByTheScrollArea: Story = {
  globals: mobile,
  render: () => (
    <InDialog>
      <Bars />
      <div className="shrink-0" style={{ height: "80rem" }} />
    </InDialog>
  ),
  play: async () => {
    const svg = await plot();
    await settled(svg);
    const dialog = document.querySelector<HTMLElement>("[role=dialog]")!;
    const view = [...dialog.querySelectorAll<HTMLElement>("*")].find(
      (node) => /auto|scroll/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight,
    )!;
    document.querySelector<SVGRectElement>("[data-bar-slot='3']")!.focus({ preventScroll: true });
    const panel = await tooltip();
    const before = panel.getBoundingClientRect().top;
    view.scrollTop = 60;
    await waitFor(() => expect(Math.abs(before - 60 - panel.getBoundingClientRect().top)).toBeLessThanOrEqual(1));
    expect(panel.getBoundingClientRect().top).toBeLessThan(view.getBoundingClientRect().top);
    expectOnTop(panel);
    // Escape closes the tooltip first; the dialog stays, and the bar keeps the focus.
    onDialogChange.mockClear();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector(".visx-tooltip")).toBeNull());
    await expect(onDialogChange).not.toHaveBeenCalled();
    await expect(document.querySelector("[data-bar-slot='3']")).toHaveFocus();
  },
};

/**
 * The rule an app's reduced-motion CSS has (`global.css` here): no element names a property, so each one eases all of
 * them for 0.01ms, and a box measured right after it moved is still where it was.
 */
function reducedMotionRule() {
  const style = document.createElement("style");
  style.textContent = "*, *::before, *::after { transition-duration: 0.01ms !important; }";
  document.head.append(style);
  return () => style.remove();
}

/** How far the panel is from its place, 4px beside and 4px over or under the point's top dot. */
function offPlace(svg: SVGSVGElement) {
  const panel = document.querySelector(".visx-tooltip .bg-popover");
  const dots = [...svg.querySelectorAll<SVGCircleElement>("circle[r='4']")];
  if (panel == null || dots.length === 0) return null;
  // Where the dot is drawn by its attributes: they ease under the rule too.
  const point = new DOMPoint(Number(dots[0].getAttribute("cx")), Number(dots[0].getAttribute("cy"))).matrixTransform(
    (dots[0].parentElement as unknown as SVGGElement).getScreenCTM()!,
  );
  const box = panel.getBoundingClientRect();
  const beside = Math.min(Math.abs(box.left - 4 - point.x), Math.abs(point.x - 4 - box.right));
  const over = Math.min(Math.abs(box.top - 4 - point.y), Math.abs(point.y - 4 - box.bottom));
  return Math.round(Math.max(beside, over) * 10) / 10;
}

/** The furthest the panel is from its place in the next frames, before and after each is drawn. */
async function furthestOff(svg: SVGSVGElement, frames = 6) {
  let furthest = 0;
  let seen = 0;
  const sample = () => {
    const off = offPlace(svg);
    if (off == null) return;
    seen += 1;
    furthest = Math.max(furthest, off);
  };
  for (let frame = 0; frame < frames; frame += 1) {
    await nextFrame();
    sample();
    await new Promise((resolve) => setTimeout(resolve));
    sample();
  }
  expect(seen).toBeGreaterThan(0);
  return furthest;
}

/** The first tooltip and each move after it, from one side of the plot to the other: the panel is never off its place. */
async function checkNoJump() {
  const svg = await plot();
  await settled(svg);
  const off: number[] = [];
  for (const across of [0.3, 0.45, 0.9, 0.2, 0.75]) {
    hover(svg, across, 0.5);
    off.push(await furthestOff(svg));
  }
  await expect(Math.max(...off), `px off its place, per move: ${off.join(", ")}`).toBeLessThanOrEqual(1.5);
}

const OnPage = () => <div className="w-full p-6 pt-32"><Line /></div>;

export const MovesOnThePage: Story = { globals: desktop, render: () => <OnPage />, play: checkNoJump };
export const MovesOnThePageReducedMotion: Story = { ...MovesOnThePage, beforeEach: reducedMotionRule };
export const MovesInADialogReducedMotion: Story = {
  globals: desktop,
  beforeEach: reducedMotionRule,
  render: () => <InDialog><Line /></InDialog>,
  play: checkNoJump,
};
