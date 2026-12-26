import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartBarSeriesEntry, chartReferenceSeriesEntry, type ChartSeriesConfig } from "../lib/chartTheme";

/**
 * The tooltip stays open while the pointer is on a mark: the dots it draws on the lines at its own point, the previous
 * period, the pins and the average line. Every event goes to what the browser finds under the pointer
 * (`elementFromPoint`), as a real mouse, pen or finger does. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart pointer",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const days = Array.from({ length: 6 }, (_, day) => ({
  date: new Date(2026, 10, 2 + day),
  reach: 400 + ((day * 137) % 600),
  previous: 500 + ((day * 71) % 300),
  average: 620,
}));

const bars = chartBarSeriesEntry("Reach per day");
const previousLine: ChartSeriesConfig = { reach: bars, previous: chartReferenceSeriesEntry("Previous 30 days") };
const previousTicks: ChartSeriesConfig = {
  reach: bars,
  previous: chartReferenceSeriesEntry("Previous 30 days", { mark: "tick" }),
};
const averageLine: ChartSeriesConfig = {
  reach: bars,
  average: chartReferenceSeriesEntry("Average", { extendToEdges: true }),
};
const lines: ChartSeriesConfig = {
  reach: { label: "Reach", color: "var(--color-chart-categorical-1)" },
  previous: chartReferenceSeriesEntry("Previous 30 days"),
};

function Plot({ config, pins = false }: { config: ChartSeriesConfig; pins?: boolean }) {
  return (
    <div className="w-full max-w-xl pt-24">
      <Chart.Cartesian
        data={days}
        config={config}
        seriesKeys={Object.keys(config)}
        animate="none"
        minHeight={240}
        pin={pins ? () => ({ src: "/sample/media-dish.svg", alt: "", count: 1, type: "image" }) : undefined}
        aria-label="Reach per day"
      />
    </div>
  );
}

type Device = "mouse" | "pen" | "touch";

/** One pointer: its events go to whatever is under it, with the out and over between two elements. */
function pointer(device: Device) {
  let over: Element | null = null;
  const send = (target: Element, type: string, clientX: number, clientY: number, relatedTarget: Element | null = null) =>
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, clientX, clientY, relatedTarget, pointerId: 7, pointerType: device, isPrimary: true }),
    );
  const settle = (x: number, y: number) => {
    const target = document.elementFromPoint(x, y)!;
    if (target !== over) {
      if (over?.isConnected) send(over, "pointerout", x, y, target);
      send(target, "pointerover", x, y, over);
      over = target;
    }
    return target;
  };
  const drawn = async () => {
    for (let i = 0; i < 2; i += 1) await new Promise((done) => requestAnimationFrame(done));
  };
  return {
    async move(x: number, y: number) {
      send(settle(x, y), "pointermove", x, y);
      await drawn();
      // What the move drew may now be under the pointer: the browser tells the elements so without another move.
      settle(x, y);
      await drawn();
    },
    async press(x: number, y: number) {
      send(settle(x, y), "pointerdown", x, y);
      await drawn();
      send(settle(x, y), "pointerup", x, y);
      await drawn();
    },
  };
}

/** Where the open tooltip's point is, or `null` when it is closed. */
const openAt = () => document.querySelector(".visx-tooltip")?.getBoundingClientRect().left ?? null;
const center = (element: Element) => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** At every point: into the plot, onto each dot the tooltip draws there, onto its pin and its tick, and down the plot. */
const staysOpen =
  (device: Device): Story["play"] =>
  async ({ canvasElement }) => {
    const svg = await waitFor(() => {
      const found = canvasElement.querySelector<SVGSVGElement>("svg[aria-label='Reach per day']");
      if (found == null) throw new Error("Chart not measured yet");
      return found;
    });
    const plot = [...svg.querySelectorAll("rect")].find(
      (rect) => rect.getAttribute("fill") === "transparent" && !rect.hasAttribute("data-bar-slot"),
    )!;
    const box = plot.getBoundingClientRect();
    // The hover area starts at the y labels (44px) and ends 12px past the plot.
    const step = (box.width - 56) / days.length;
    const slots = [...svg.querySelectorAll("[data-bar-slot]")];
    const hand = pointer(device);
    const closed: string[] = [];

    for (let index = 0; index < days.length; index += 1) {
      const x = slots.length > 0 ? center(slots[index]!).x : box.left + 44 + ((box.width - 56) * index) / (days.length - 1);
      const check = (where: string) => {
        const at = openAt();
        if (at == null || Math.abs(at - x) > 1) closed.push(`day ${index}, ${where}: ${at == null ? "closed" : "another day"}`);
      };
      const start = box.top + 2;
      if (device === "mouse") await hand.move(x, start);
      else await hand.press(x, start);
      check("top");
      const spots = [
        ...svg.querySelectorAll("circle[r='4']"),
        ...svg.querySelectorAll(`[data-reference-tick='${index}']`),
        ...canvasElement.querySelectorAll(`[data-chart-pin='${index}']`),
      ].map(center);
      for (const [spot, { y }] of spots.entries()) {
        await hand.move(x, y);
        check(`mark ${spot}`);
        await hand.move(x + Math.min(3, step / 4), y);
        check(`beside mark ${spot}`);
        // A second tap on the mark is on the plot too.
        if (device !== "mouse") {
          await hand.press(x, y);
          check(`tap on mark ${spot}`);
        }
      }
      for (const part of [0.35, 0.65, 0.9]) {
        await hand.move(x, box.top + box.height * part);
        check(`${part * 100}%`);
      }
    }
    await expect(closed).toEqual([]);
  };

export const PreviousLineMouse: Story = { render: () => <Plot config={previousLine} />, play: staysOpen("mouse") };
export const PreviousLinePen: Story = { render: () => <Plot config={previousLine} />, play: staysOpen("pen") };
export const PreviousLineTouch: Story = { render: () => <Plot config={previousLine} />, play: staysOpen("touch") };
export const TicksAndPinsMouse: Story = { render: () => <Plot config={previousTicks} pins />, play: staysOpen("mouse") };
export const TicksAndPinsTouch: Story = { render: () => <Plot config={previousTicks} pins />, play: staysOpen("touch") };
export const AverageLineMouse: Story = { render: () => <Plot config={averageLine} />, play: staysOpen("mouse") };
export const LinesMouse: Story = { render: () => <Plot config={lines} />, play: staysOpen("mouse") };
