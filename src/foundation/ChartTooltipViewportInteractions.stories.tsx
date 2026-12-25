import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartBarSeriesEntry, type ChartSeriesConfig } from "../lib/chartTheme";

/**
 * Chart.Cartesian tooltip at the bottom of the viewport — a chart low on a phone opens a near-top bar's tooltip above
 * the point (it would open below) so it never runs past the screen's bottom edge. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart tooltip viewport",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    layout: "fullscreen",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const mobile = { viewport: { value: "mobile", isRotated: false } };

const config: ChartSeriesConfig = { reach: chartBarSeriesEntry("Reach per day") };

/** A tall bar on day 5: its anchor is near the plot's top, where the tooltip prefers to open below. */
const data = Array.from({ length: 7 }, (_, index) => ({
  date: new Date(2026, 7, 18 + index),
  reach: index === 5 ? 6400 : 1200 + index * 150,
}));

/** The chart's bottom edge on the viewport's bottom edge, `width` px wide. */
function LowChart({ width }: { width: number }) {
  return (
    <div className="flex h-dvh flex-col justify-end overflow-hidden" data-low-chart="">
      <div style={{ width }}>
        <Chart.Cartesian
          data={data}
          config={config}
          animate="none"
          minHeight={160}
          tooltipLines={() => ["Reel: Patio opening day", "Photo: Tonight's special", "and 2 more"]}
          aria-label="Reach per day"
        />
      </div>
    </div>
  );
}

async function openTallBar(root: HTMLElement) {
  await waitFor(() => expect(root.querySelector("[data-bar-slot='5']")).not.toBeNull());
  root.querySelector<SVGRectElement>("[data-bar-slot='5']")!.focus({ preventScroll: true });
  return waitFor(() => {
    const panel = document.querySelector<HTMLElement>("[data-tooltip-side]");
    expect(panel).not.toBeNull();
    return panel!;
  });
}

async function expectInsideViewport(panel: HTMLElement) {
  await waitFor(() => {
    const box = panel.getBoundingClientRect();
    expect(box.bottom).toBeLessThanOrEqual(window.innerHeight - 8 + 0.5);
    expect(box.top).toBeGreaterThanOrEqual(8 - 0.5);
  });
}

/** The selected bar's focus frame (the slot's top, less half its 2px stroke) stays whole: the panel ends 8px above it. */
async function expectClearOfFrame(root: HTMLElement, panel: HTMLElement) {
  const slot = root.querySelector<SVGRectElement>("[data-bar-slot='5']")!;
  await waitFor(() => {
    const frameTop = slot.getBoundingClientRect().top - 1;
    expect(frameTop - panel.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(8 - 0.5);
  });
}

/** 390px: no room below the point, so the tooltip flips above the bar's focus frame and stays inside the screen. */
export const FlipsAboveAt390: Story = {
  globals: mobile,
  render: () => <LowChart width={390} />,
  play: async ({ canvasElement }) => {
    const panel = await openTallBar(canvasElement);
    await waitFor(() => expect(panel).toHaveAttribute("data-tooltip-side", "above"));
    await expectInsideViewport(panel);
    await expectClearOfFrame(canvasElement, panel);
  },
};

/** 320px: the same flip, and the panel stays inside the chart's sides. */
export const FlipsAboveAt320: Story = {
  globals: mobile,
  render: () => <LowChart width={320} />,
  play: async ({ canvasElement }) => {
    const panel = await openTallBar(canvasElement);
    await waitFor(() => expect(panel).toHaveAttribute("data-tooltip-side", "above"));
    await expectInsideViewport(panel);
    await expectClearOfFrame(canvasElement, panel);
    const box = panel.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(-0.5);
    await expect(box.right).toBeLessThanOrEqual(320.5);
  },
};

/** With room below (the chart at the top of the screen), the near-top tooltip still opens below, as before. */
export const OpensBelowWithRoom: Story = {
  globals: mobile,
  render: () => (
    <div style={{ width: 390 }}>
      <Chart.Cartesian data={data} config={config} animate="none" minHeight={160} aria-label="Reach per day" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const panel = await openTallBar(canvasElement);
    await waitFor(() => expect(panel).toHaveAttribute("data-tooltip-side", "below"));
    await expectInsideViewport(panel);
  },
};

/** The panel is solid, white in light and dark in dark mode: nothing of the chart under it shows through. */
export const Solid: Story = {
  render: () => (
    <div className="flex gap-4 p-4">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme === "dark" ? "dark" : undefined} data-scope={theme}>
          <Chart.Tooltip.Content label="Dec 5" items={[{ key: "reach", label: "Reach", value: "549", color: "#333" }]} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [theme, color] of [
      ["light", "rgb(255, 255, 255)"],
      ["dark", "rgb(27, 27, 27)"],
    ]) {
      const panel = canvasElement.querySelector(`[data-scope='${theme}'] .rounded-lg`)!;
      const { backgroundColor, backdropFilter } = getComputedStyle(panel);
      await expect({ backgroundColor, backdropFilter }).toEqual({ backgroundColor: color, backdropFilter: "none" });
    }
  },
};
