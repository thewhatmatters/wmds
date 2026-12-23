import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { useLayoutEffect } from "react";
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
  name: "Cartesian at 320px: the left numbers are whole at 200% text, the plot gives the room; the default margin at 100%",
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
    expect(Math.round(atRest)).toBe(44);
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
