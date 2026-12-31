import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { useLayoutEffect, useRef } from "react";
import { SmallLeftNumbersDemo } from "../components/organisms/Chart/chartSmallNumbersStory";
import { ChartCartesian } from "../components/organisms/Chart/ChartCartesian";
import { ChartCalendarHeatmap } from "../components/organisms/Chart/ChartCalendarHeatmap";

/** Charts at 320px with 200% text (a 32px root): nothing widens the page. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Chart reflow",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone320: {
    name: "Phone 320",
    styles: { width: "320px", height: "640px" },
    type: "mobile" as const,
  },
};

const days = Array.from({ length: 120 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 7, 1 + index));
  return { date: date.toISOString().slice(0, 10), value: index % 5 };
});

function RootFont32({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <>{children}</>;
}

export const CalendarHeatmapAt200: Story = {
  name: "CalendarHeatmap at 320px and a 32px root: the screen-reader week table does not widen the page",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <RootFont32>
      <ChartCalendarHeatmap
        aria-label="Posts per day"
        days={days}
        locale="en-US"
        dayLabel={(day) => `${day.value} posts`}
        levelLabels={["None", "1", "2", "3", "4 or more"]}
      />
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector("table")).not.toBeNull(),
    );
    await waitFor(() =>
      expect(getComputedStyle(document.documentElement).fontSize).toBe("32px"),
    );
    const root = document.documentElement;
    await expect(window.innerWidth).toBe(320);
    // The page does not scroll sideways.
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    // The table is still there for screen readers, inside a 1px clipped block.
    const table = canvasElement.querySelector("table")!;
    await expect(table.getAttribute("class") ?? "").not.toContain("sr-only");
    await expect(table.parentElement!.className).toContain("sr-only");
    await expect(
      table.parentElement!.getBoundingClientRect().width,
    ).toBeLessThanOrEqual(1);
  },
};

const phone390 = { phone390: { name: "Phone 390", styles: { width: "390px", height: "760px" }, type: "mobile" as const } };

export const CalendarHeatmapRingAtLargerText: Story = {
  name: "CalendarHeatmap at 390px: the chosen week's ring stays on its column when the text grows to 130% and 200%",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: phone390 } },
  render: () => (
    <ChartCalendarHeatmap
      aria-label="Posts per day"
      days={days}
      locale="en-US"
      selectedWeek="2026-11-22"
      weekStartsOn={0}
      onWeekSelect={() => {}}
      dayLabel={(day) => `${day.value} posts`}
      levelLabels={["None", "1", "2", "3", "4 or more"]}
    />
  ),
  play: async ({ canvasElement }) => {
    const ringOnColumn = () => {
      const selected = [...canvasElement.querySelectorAll<HTMLElement>("[aria-selected='true']")];
      expect(selected.length).toBeGreaterThan(0);
      const week = selected[0].dataset.week;
      const column = [...canvasElement.querySelectorAll<HTMLElement>(`[data-week="${week}"]`)].map((cell) =>
        cell.getBoundingClientRect(),
      );
      const ring = canvasElement.querySelector<HTMLElement>("span[aria-hidden][style*='left']")!.getBoundingClientRect();
      // The ring is 2px outside the column on every side.
      expect(ring.left).toBeCloseTo(Math.min(...column.map((box) => box.left)) - 2, 0);
      expect(ring.right).toBeCloseTo(Math.max(...column.map((box) => box.right)) + 2, 0);
      expect(ring.top).toBeCloseTo(Math.min(...column.map((box) => box.top)) - 2, 0);
      expect(ring.bottom).toBeCloseTo(Math.max(...column.map((box) => box.bottom)) + 2, 0);
    };
    await waitFor(ringOnColumn);
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      for (const size of ["20.8px", "32px"]) {
        root.style.fontSize = size;
        await waitFor(ringOnColumn);
      }
    } finally {
      root.style.fontSize = before;
    }
    await waitFor(ringOnColumn);
  },
};

const points = Array.from({ length: 10 }, (_, index) => ({
  date: new Date(2026, 10, 1 + index),
  reach: 1200 + index * 13_400,
}));

const leftLabels = (root: HTMLElement) => [...root.querySelectorAll<SVGTextElement>(".visx-axis-left .visx-axis-tick text")];

export const CartesianLeftAxisAt200: Story = {
  name: "Cartesian at 320px: the left numbers are whole at 200% text, the plot gives the room; back as it was at 100%",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports }, wmdsLayout: "fullscreen" },
  render: () => (
    <div className="overflow-hidden" data-testid="card">
      <ChartCartesian
        aria-label="Reach per day"
        data={points}
        config={{ reach: { label: "Reach", color: "var(--color-primary)" } }}
        yTickFormat={(value) => value.toLocaleString("en-US")}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(leftLabels(canvasElement).length).toBeGreaterThan(2));
    const card = canvas.getByTestId("card");
    const grid = () => canvasElement.querySelector(".visx-rows line")!.getBoundingClientRect();
    const left = card.getBoundingClientRect().left;
    const atRest = grid().left - left;
    // "140,000" is wider than the default margin: it is whole at 100% too.
    for (const label of leftLabels(canvasElement)) expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(left);
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      root.style.fontSize = "32px";
      await waitFor(() => {
        for (const label of leftLabels(canvasElement)) {
          const box = label.getBoundingClientRect();
          expect(box.left).toBeGreaterThanOrEqual(left);
          expect(box.right).toBeLessThanOrEqual(grid().left);
        }
      });
      expect(grid().right).toBeLessThanOrEqual(card.getBoundingClientRect().right);
      // The top number isn't cut by the chart's upper edge, and no two dates print over each other.
      const top = canvasElement.querySelector(".visx-axis-left")!.closest("svg")!.getBoundingClientRect().top;
      for (const label of leftLabels(canvasElement)) expect(label.getBoundingClientRect().top).toBeGreaterThanOrEqual(top - 4);
      const dates = [...canvasElement.querySelectorAll<SVGTextElement>(".visx-axis-bottom .visx-axis-tick text")]
        .filter((label) => label.style.visibility !== "hidden")
        .map((label) => label.getBoundingClientRect());
      expect(dates.length).toBeGreaterThan(0);
      for (const [index, box] of dates.entries()) if (index > 0) expect(box.left).toBeGreaterThanOrEqual(dates[index - 1]!.right);
      expect(grid().width).toBeGreaterThan(100);
    } finally {
      root.style.fontSize = before;
    }
    await waitFor(() => expect(grid().left - left).toBeCloseTo(atRest, 0));
  },
};

const months = (values: number[]) => values.map((followers, index) => ({ date: new Date(2026, 5 + index, 1), followers }));
const followers = { followers: { label: "Followers", color: "var(--color-primary)" } };
const inFull = (value: number) => value.toLocaleString("en-US");

/** Notes, frame by frame from the first one, where each chart's plot starts. */
function PlotStarts({ children }: { children: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let frame = 0;
    const note = () => {
      for (const chart of host.current?.querySelectorAll<HTMLElement>("[data-testid]") ?? []) {
        const line = chart.querySelector(".visx-rows line");
        if (line == null) continue;
        const start = String(Math.round(line.getBoundingClientRect().left - chart.getBoundingClientRect().left));
        const starts = chart.dataset.starts?.split(" ") ?? [];
        if (starts[starts.length - 1] !== start) chart.dataset.starts = [...starts, start].join(" ");
      }
      frame = requestAnimationFrame(note);
    };
    note();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div ref={host}>{children}</div>;
}

export const CartesianLongLeftLabels: Story = {
  name: "Cartesian at 320px, normal text: long left numbers are whole from the first frame; a chart whose numbers fit keeps its margin",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports }, wmdsLayout: "fullscreen" },
  render: () => (
    <PlotStarts>
      {(
        [
          ["fits", [8_840, 8_860, 8_880], "hero", inFull],
          ["thousands", [10_010, 10_025, 10_040], "hero", inFull],
          ["millions", [1_204_000, 1_205_000, 1_206_000], "hero", inFull],
          ["compact-fits", [840, 860, 880], "compact", inFull],
          ["compact", [10_010, 10_025, 10_040], "compact", inFull],
          ["sparkline", [10_010, 10_025, 10_040], "sparkline", inFull],
          ["own-format", [10_010, 10_025, 10_040], "hero", undefined],
          ["across", [9_919, 9_984, 10_055], "hero", undefined],
          ["across-compact", [9_985, 9_996, 10_005], "compact", undefined],
          ["too-long", [1_204_000, 1_205_000, 1_206_000], "hero", (value: number) => `${inFull(value)} followers in all of the accounts`],
        ] as const
      ).map(([id, values, variant, format]) => (
        <div key={id} data-testid={id}>
          <ChartCartesian
            aria-label={id}
            data={months([...values])}
            config={followers}
            variant={variant}
            yDomain="data"
            yTickFormat={format}
            minHeight={160}
            animate="none"
          />
        </div>
      ))}
    </PlotStarts>
  ),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    await waitFor(() => expect(leftLabels(canvas.getByTestId("too-long")).length).toBeGreaterThan(2));
    // A few frames more: nothing moves once it is drawn.
    await new Promise((resolve) => setTimeout(resolve, 400));
    const start = (id: string) => canvas.getByTestId(id).dataset.starts;
    const plot = (id: string) => canvas.getByTestId(id).querySelector(".visx-rows line")!.getBoundingClientRect();

    await expect(start("fits")).toBe("44");
    await expect(start("compact-fits")).toBe("36");
    // A sparkline shows no labels, so it makes no room for them.
    await expect(start("sparkline")).toBe("4");
    for (const id of ["thousands", "millions", "compact", "own-format", "across", "across-compact"]) {
      const left = canvas.getByTestId(id).getBoundingClientRect().left;
      await expect(start(id)).toMatch(/^\d+$/);
      for (const label of leftLabels(canvas.getByTestId(id))) {
        const box = label.getBoundingClientRect();
        await expect(box.left).toBeGreaterThanOrEqual(left);
        await expect(box.right).toBeLessThanOrEqual(plot(id).left);
      }
      await expect(plot(id).width).toBeGreaterThan(200);
    }
    // The top number keeps its place: only the left makes room.
    const lines = [...canvas.getByTestId("compact").querySelectorAll(".visx-rows line")].map((line) => line.getBoundingClientRect().top);
    await expect(Math.min(...lines) - canvas.getByTestId("compact").getBoundingClientRect().top).toBeCloseTo(8, 0);
    await expect(leftLabels(canvas.getByTestId("own-format")).map((label) => label.textContent)).toEqual(
      ["10.01K", "10.02K", "10.03K", "10.04K"],
    );
    // Each says the value of its line, also where the numbers pass 10,000.
    await expect(leftLabels(canvas.getByTestId("across")).map((label) => label.textContent)).toEqual(["9,900", "9,950", "10K", "10.05K"]);
    await expect(leftLabels(canvas.getByTestId("across-compact")).map((label) => label.textContent)).toEqual(
      ["9,985", "9,990", "9,995", "10K", "10.005K"],
    );
    // However long the numbers, the plot starts at three fifths of the chart at most.
    await expect(start("too-long")).toBe(String(Math.floor(canvas.getByTestId("too-long").clientWidth * 0.6)));
  },
};

export const CartesianSmallLeftNumbers: Story = {
  name: "Cartesian at 320px: small numbers at the left stand on their line, once each and whole, at 200% text too",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports }, wmdsLayout: "fullscreen" },
  render: () => <SmallLeftNumbersDemo />,
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll(".visx-axis-left")).toHaveLength(6));
    // Labels, then the number of grid lines.
    const want: Record<string, [string, number]> = {
      "Whole numbers up to 1": ["0 1", 2],
      "Whole numbers up to 3": ["0 1 2 3", 4],
      // Right before: the half lines stay.
      "Whole numbers up to 5": ["0 1 2 3 4 5", 12],
      "Values with decimals": ["0 0.2 0.4 0.6 0.8 1", 11],
      "Whole numbers beside an average of 0.7": ["0 0.2 0.4 0.6 0.8 1", 12],
      "The app's own format": ["0 posts 0.2 posts 0.4 posts 0.6 posts 0.8 posts 1 posts", 12],
    };
    const check = async () => {
      for (const [name, [labels, lines]] of Object.entries(want)) {
        const chart = canvas.getByRole("region", { name });
        const texts = leftLabels(chart);
        const rows = [...chart.querySelectorAll(".visx-rows line")].map((line) => line.getBoundingClientRect());
        await expect(texts.map((text) => text.textContent).join(" "), name).toBe(labels);
        await expect(rows, name).toHaveLength(lines);
        for (const text of texts) {
          const box = text.getBoundingClientRect();
          await expect(box.left).toBeGreaterThanOrEqual(chart.getBoundingClientRect().left);
          await expect(box.right).toBeLessThanOrEqual(rows[0]!.left);
          // Its line runs through it.
          await expect(rows.some((row) => row.top >= box.top && row.top <= box.bottom), `${name}: ${text.textContent}`).toBe(true);
        }
      }
      await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    };
    await waitFor(check);
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      root.style.fontSize = "32px";
      await waitFor(check);
    } finally {
      root.style.fontSize = before;
    }
  },
};
