import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import {
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  chartSeriesConfigFromKeys,
  type ChartSeriesConfig,
} from "../lib/chartTheme";
import { inForcedColors } from "../storybook/inForcedColors";

/** Charts in forced colours (Windows high contrast) — run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Chart forced colours",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const text = "CanvasText";
const rest = "color-mix(in srgb, CanvasText 55%, Canvas)";
const grid = "color-mix(in srgb, CanvasText 30%, Canvas)";

/** What the browser computes for a colour in SVG, where forced colours leave it alone. Never inside `waitFor`: it adds an element, and that runs `waitFor` again without end. */
function ink(color: string): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("fill", color);
  document.body.append(svg);
  const { fill } = getComputedStyle(svg);
  svg.remove();
  return fill;
}

const fill = (element: Element | null) => getComputedStyle(element!).fill;
const stroke = (element: Element | null) => getComputedStyle(element!).stroke;
const ground = (element: Element | null) => getComputedStyle(element!).backgroundColor;
const dash = (element: Element | null) => getComputedStyle(element!).strokeDasharray;

const names = ["Instagram", "TikTok", "YouTube", "Threads", "Pinterest", "Newsletter"];
const channels: ChartSeriesConfig = {
  ...chartSeriesConfigFromKeys(names.map((label) => ({ key: label.toLowerCase(), label }))),
  previous: chartReferenceSeriesEntry("Previous period"),
};
// A colour of the app's own: its place in the config decides its look, not the colour.
channels.tiktok = { label: "TikTok", color: "#c13584" };
const channelPoints = Array.from({ length: 14 }, (_, day) => ({
  date: new Date(2026, 11, day + 1),
  ...Object.fromEntries(
    names.map((name, index) => [name.toLowerCase(), 700 - index * 110 + Math.round(45 * Math.sin(day / 2 + index))]),
  ),
  previous: 90 - day,
}));

function Channels({ animate = "none" }: { animate?: "initial" | "none" }) {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Chart.Cartesian data={channelPoints} config={channels} aria-label="Reach by channel" minHeight={320} animate={animate}/>
      <Chart.Legend config={channels} />
    </div>
  );
}

const lineOf = (root: HTMLElement, place: number) =>
  [...root.querySelectorAll<SVGPathElement>(`.visx-group path[data-forced-series="${place}"]`)].find(
    (path) => getComputedStyle(path).display !== "none",
  )!;

/** The dashes, first to sixth: the first two are whole lines and differ by ink. */
const dashes = ["none", "none", "9px, 3px", "2px, 2px", "9px, 3px, 2px, 3px", "9px, 3px, 2px, 3px, 2px, 3px"];

async function expectLines(canvasElement: HTMLElement) {
  await waitFor(() => expect(lineOf(canvasElement, 6)).toBeTruthy());
  const legend = canvasElement.querySelector("[role='list']")!;
  dashes.forEach((expected, index) => {
    const place = index + 1;
    const line = lineOf(canvasElement, place);
    expect(stroke(line)).toBe(ink(place === 2 ? rest : text));
    // The area under it too: no tint of the app's own colour.
    const stop = canvasElement.querySelector(`linearGradient[data-forced-series="${place}"] stop`)!;
    expect(getComputedStyle(stop).stopColor).toBe(ink(place === 2 ? rest : text));
    const key = [...legend.querySelectorAll(`[data-forced-series="${place}"]`)].filter(
      (element) => getComputedStyle(element).display !== "none",
    );
    expect(key).toHaveLength(1);
    if (place > 2) {
      expect(dash(line)).toBe(expected);
      expect(dash(key[0]!.querySelector("line"))).toBe(expected);
      expect(stroke(key[0]!.querySelector("line"))).toBe(stroke(line));
    } else {
      expect(ground(key[0]!)).toBe(stroke(line));
    }
  });
  const reference = canvasElement.querySelector("path[data-series-variant='reference']");
  expect(stroke(reference)).toBe(ink(text));
  expect(dashes).not.toContain(dash(reference));
}

export const Lines: Story = {
  name: "lines: two inks, then a dash of its own, the same in the legend and the tooltip",
  render: () => <Channels />,
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(lineOf(canvasElement, 6)).toBeTruthy());
    // Normal colours: the series' own colour, no dash, and no dash keys.
    expect(stroke(lineOf(canvasElement, 2))).toBe(ink("#c13584"));
    expect(dash(lineOf(canvasElement, 3))).toBe("none");
    const dashKeys = [...canvasElement.querySelectorAll("[role='list'] svg[data-forced-series]")];
    expect(dashKeys.map((key) => getComputedStyle(key).display)).toEqual(["none", "none", "none", "none"]);

    await inForcedColors(async () => {
      await expectLines(canvasElement);
      const plot = canvas.getByRole("img", { name: "Reach by channel" });
      const box = plot.getBoundingClientRect();
      const target = document.elementFromPoint(box.left + box.width / 2, box.top + 60)!;
      await userEvent.pointer({ target, coords: { clientX: box.left + box.width / 2, clientY: box.top + 60 } });
      const panel = await waitFor(() => {
        const list = [...document.querySelectorAll("ul")].find((element) => element.textContent?.includes("Newsletter"));
        expect(list).toBeTruthy();
        return list!;
      });
      const key = panel.querySelector("svg[data-forced-series='5'] line");
      expect(dash(key)).toBe(dashes[4]);
      expect(ground(panel.querySelector("[data-forced-series='2']"))).toBe(ink(rest));
      // A filled panel: what is behind it doesn't show through.
      expect(ground(panel.parentElement)).toBe(ink("Canvas"));
    });
  },
};

export const LinesThatDraw: Story = {
  name: "lines that draw themselves in keep their dash",
  render: () => <Channels animate="initial" />,
  play: async ({ canvasElement }) => {
    await inForcedColors(() => expectLines(canvasElement));
  },
};

const barConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach", { barFill: "series", color: "#7a86f0" }),
  previous: chartReferenceSeriesEntry("Previous period", { mark: "tick" }),
};
const barPoints = [12, 18, 40, 16, 9].map((reach, day) => ({ date: new Date(2026, 11, day + 1), reach, previous: 14 }));
const gapConfig = chartSeriesConfigFromKeys([{ key: "reach", label: "Reach" }]);

export const BarsAndGaps: Story = {
  name: "bars, labels, grid, ticks, pins, gaps, ring and heatmap take the system's colours",
  render: () => (
    <div className="flex max-w-2xl flex-col gap-6">
      <div data-testid="bars">
        <Chart.Cartesian
          data={barPoints}
          config={barConfig}
          aria-label="Reach per day"
          minHeight={220}
          animate="none"
          barTone={(point) => (point.reach === 40 ? "emphasis" : point.reach === 9 ? "pending" : "default")}
          pin={(point) => (point.reach === 18 ? { src: "", alt: "", count: 1, type: "image" } : null)}
          pinMode="dot"
        />
        <Chart.Legend config={barConfig} />
      </div>
      <div data-testid="gap">
        <Chart.Cartesian
          data={barPoints.map((point, day) => ({ ...point, reach: day === 2 ? null : point.reach }))}
          config={gapConfig}
          aria-label="Reach with a gap"
          minHeight={200}
          animate="none"
        />
      </div>
      <div data-testid="ring">
        <Chart.SegmentedRing value={30} max={60} aria-label="Half full" />
      </div>
      <div data-testid="heatmap">
        <Chart.Heatmap
          aria-label="Activity"
          rows={[{ key: "am", label: "Morning" }]}
          columns={[{ key: "mon", label: "Mon" }, { key: "tue", label: "Tue" }]}
          cells={[
            { rowKey: "am", columnKey: "mon", value: 1 },
            { rowKey: "am", columnKey: "tue", value: 5 },
          ]}
        />
      </div>
      <div data-testid="units">
        <Chart.UnitGrid
          aria-label="Parts"
          config={chartSeriesConfigFromKeys(["a", "b", "c"].map((key) => ({ key, label: key })))}
          parts={[
            { key: "a", value: 60 },
            { key: "b", value: 30 },
            { key: "c", value: 10 },
          ]}
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const bars = canvas.getByTestId("bars");
    await waitFor(() => expect(bars.querySelectorAll("[data-bar-tone]")).toHaveLength(5));
    expect(fill(bars.querySelector("[data-bar-tone='default']"))).toBe(ink("#7a86f0"));

    await inForcedColors(async () => {
      expect(fill(bars.querySelector("[data-bar-tone='default']"))).toBe(ink(rest));
      expect(fill(bars.querySelector("[data-bar-tone='emphasis']"))).toBe(ink(text));
      expect(stroke(bars.querySelector("[data-bar-tone='pending']"))).toBe(ink(rest));
      expect(fill(bars.querySelector("[data-reference-tick-tone='ink']"))).toBe(ink(text));
      expect(fill(bars.querySelector("[data-reference-tick-tone='surface']"))).toBe(ink("Canvas"));
      expect(fill(bars.querySelector(".visx-axis-left text"))).toBe(ink(text));
      expect(stroke(bars.querySelector(".visx-rows line"))).toBe(ink(grid));
      expect(ground(bars.querySelector("[data-chart-pins] > *"))).toBe(ink(text));
      const [reach, previous] = bars.querySelectorAll("[role='listitem'] > [aria-hidden]");
      expect(ground(reach!)).toBe(ink(rest));
      expect(ground(previous!)).toBe(ink(text));

      const gap = canvas.getByTestId("gap");
      expect(stroke(gap.querySelector("pattern line"))).toBe(ink(rest));
      expect(fill(gap.querySelector("g[role='img'] rect"))).toBe(ink("Canvas"));

      // The ring fills up as it appears.
      const segments = () => [...canvas.getByTestId("ring").querySelectorAll("svg [fill]:not([fill='none'])")].map(fill);
      const filledAndTrack = new Set([ink(text), ink(grid)]);
      await waitFor(() => expect(new Set(segments())).toEqual(filledAndTrack));

      const heatmap = canvas.getByTestId("heatmap");
      const cells = [...heatmap.querySelectorAll("rect[fill-opacity]")];
      expect(cells.map(fill)).toEqual([ink(text), ink(text)]);
      expect(cells[0]!.getAttribute("fill-opacity")).not.toBe(cells[1]!.getAttribute("fill-opacity"));
      const step = heatmap.querySelector("span[style*='opacity']");
      expect(ground(step)).toBe(ink(text));

      const units = canvas.getByTestId("units");
      expect(new Set([...units.querySelectorAll("rect")].map(fill))).toEqual(new Set([ink(text), ink(rest), ink("Canvas")]));
      const keys = [...units.querySelectorAll("[role='listitem'] > [aria-hidden]")];
      expect(keys.map(ground)).toEqual([ink(text), ink(rest), ink("Canvas")]);
    });
  },
};

export const InverseCallout: Story = {
  name: "an inverse callout is the normal callout: words and edge in the text colour on the page's",
  render: () => (
    <div className="max-w-3xl">
      <Chart.Cartesian
        data={barPoints}
        config={barConfig}
        aria-label="Reach per day"
        minHeight={260}
        animate="none"
        barTone={(point) => (point.reach === 40 ? "emphasis" : "default")}
        calloutIndex={2}
        calloutMinWidth={0}
        calloutTone="inverse"
        calloutContent={() => (
          <>
            <p className="text-fg" data-testid="headline">Five tacos</p>
            <p className="text-muted" data-testid="line">Reel</p>
          </>
        )}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const headline = await canvas.findByTestId("headline");
    const panel = headline.closest(".shadow-chart-callout")!;
    await inForcedColors(async () => {
      expect(ground(panel)).toBe(ink("Canvas"));
      expect(getComputedStyle(panel).outlineColor).toBe(ink(text));
      expect(getComputedStyle(headline).color).toBe(ink(text));
      expect(getComputedStyle(canvas.getByTestId("line")).color).toBe(ink(text));
    });
  },
};

export const SegmentedBarFade: Story = {
  name: "a segmented bar's fade is one colour, clear of the track",
  render: () => (
    <div className="max-w-2xl">
      <Chart.SegmentedBar value={60} max={100} fill="velocity" label="60% of capacity" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const stops = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll("svg stop")];
      expect(found).toHaveLength(2);
      return found;
    });
    const look = () => stops.map((stop) => [getComputedStyle(stop).stopColor, getComputedStyle(stop).stopOpacity]);
    // Normal colours: the fade.
    expect(new Set(look().map(([, opacity]) => opacity)).size).toBe(2);
    await inForcedColors(async () => {
      expect(look()).toEqual([[ink(text), "1"], [ink(text), "1"]]);
      const track = canvasElement.querySelector("svg rect:last-of-type");
      expect(fill(track)).toBe(ink(grid));
    });
  },
};

const days = Array.from({ length: 35 }, (_, day) => ({
  date: `2026-11-${String(day + 1).padStart(2, "0")}`,
  value: day % 5,
})).slice(0, 28);

export const Calendar: Story = {
  name: "calendar: five even steps with an edge, day focus and the picked week told apart",
  render: () => (
    <Chart.CalendarHeatmap
      days={days}
      start="2026-11-01"
      end="2026-11-28"
      aria-label="Posts per day"
      dayLabel={(day) => `${day.value} posts on ${day.date}`}
      levelLabels={["None", "1 post", "2 posts", "3 posts", "4 or more"]}
      selectedWeek="2026-11-08"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await inForcedColors(async () => {
      const steps = [0, 25, 50, 75, 100].map((share) => ink(`color-mix(in srgb, CanvasText ${share}%, Canvas)`));
      const near = (color: string) => color.replace(/^color\(srgb (.*)\)$/, (_, parts: string) =>
        `rgb(${parts.split(" ").map((part) => Math.round(Number(part) * 255)).join(", ")})`);
      const keys = [...canvasElement.querySelectorAll("ul > li")];
      expect(keys.map((key) => near(ground(key)))).toEqual(steps.map(near));
      const cells = canvas.getAllByRole("gridcell");
      // The squares ease from one colour to the next.
      await waitFor(() => expect(new Set(cells.map((cell) => near(ground(cell))))).toEqual(new Set(steps.map(near))));
      for (const square of [...keys, ...cells]) {
        expect(getComputedStyle(square).boxShadow).toContain("0px 0px 0px 1px inset");
      }
      await userEvent.tab();
      const day = document.activeElement!;
      expect(cells).toContain(day);
      const week = canvasElement.querySelector("[data-slot='chart-calendar-heatmap'] span[aria-hidden].ring-2")!;
      expect(getComputedStyle(day).outlineStyle).toBe("solid");
      expect(getComputedStyle(day).outlineColor).toBe(ink("Highlight"));
      expect(getComputedStyle(week).outlineColor).toBe(ink(text));
      expect(getComputedStyle(week).outlineWidth).toBe("2px");
    });
  },
};

const reachLegend = (reach: string, pins: string, pinsKey?: true): ChartSeriesConfig => ({
  reach: chartBarSeriesEntry(reach),
  pins: chartBarSeriesEntry(pins, { barFill: "series", color: "var(--color-border-emphasized)", pinsKey }),
});

/** The key of the pins is a dot in the text colour there, in the same 8px box: nothing in the row moves. */
export const PinsKey: Story = {
  name: "Legend — the pins' key is a dot, only in forced colours and only with pinsKey",
  render: () => (
    <div className="flex flex-col gap-4">
      <Chart.Legend data-legend="day" config={reachLegend("Reach per day", "Pins mark the day you posted", true)} />
      <Chart.Legend data-legend="week" config={reachLegend("Reach per week", "Pins mark the week you posted", true)} />
      <Chart.Legend data-legend="without" config={reachLegend("Reach per day", "Pins mark the day you posted")} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const keys = (legend: string) => [...canvasElement.querySelectorAll<HTMLElement>(`[data-legend=${legend}] [role=listitem] > :first-child`)];
    const boxes = () =>
      [...canvasElement.querySelectorAll("[data-legend] *")].map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x, y, width, height];
      });
    const look = (key: HTMLElement) => [getComputedStyle(key).borderRadius, ground(key)];
    const atRest = boxes();
    // Without forced colours the field changes nothing.
    for (const legend of ["day", "week"]) await expect(keys(legend).map(look)).toEqual(keys("without").map(look));

    await inForcedColors(async () => {
      for (const legend of ["day", "week"]) {
        const [reach, pins] = keys(legend);
        await expect(ground(pins!)).toBe(ink(text));
        await expect(parseFloat(getComputedStyle(pins!).borderRadius)).toBeGreaterThanOrEqual(4);
        await expect(look(reach!)).toEqual(["0px", ink(rest)]);
      }
      await expect(keys("without").map(look)).toEqual([["0px", ink(rest)], ["0px", ink(rest)]]);
      await expect(boxes()).toEqual(atRest);
    });
  },
};
