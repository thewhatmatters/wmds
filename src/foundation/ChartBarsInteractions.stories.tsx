import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { DailyBarsDemo } from "../components/organisms/Chart/chartBarsStory";
import { CompareToPreviousPeriodDemo } from "../components/organisms/Chart/chartReferenceSeriesStory";

const meta = {
  title: "Internal/Interactions/Chart bars",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Specimen({ width }: { width?: number }) {
  return (
    <div className="flex flex-col gap-4" style={width != null ? { width } : undefined}>
      <button type="button">Before</button>
      <DailyBarsDemo />
      <button type="button">After</button>
    </div>
  );
}

/** The plot draws once its host is measured. */
async function chartReady(root: HTMLElement, count = 1) {
  await waitFor(() => expect(root.querySelectorAll("svg[aria-label]").length).toBeGreaterThanOrEqual(count));
}

function tooltipText(): string {
  return [...document.querySelectorAll("[data-tooltip-name]")]
    .map((row) => row.closest("li")?.textContent ?? "")
    .join(" | ");
}

/** One tab stop; arrows, Home and End move between days; the tooltip follows focus. */
export const KeyboardMovesBetweenBars: Story = {
  render: () => <Specimen />,
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    const slots = canvasElement.querySelectorAll<SVGRectElement>("[data-bar-slot]");
    await expect(slots).toHaveLength(30);
    await expect([...slots].filter((slot) => slot.getAttribute("tabindex") === "0")).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    const first = canvas.getByRole("img", { name: "Aug 5, no numbers yet" });
    await expect(first).toHaveFocus();
    // A blank day keeps its place and its tooltip row.
    await waitFor(() => expect(tooltipText()).toContain("No numbers yet"));

    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("img", { name: "Sep 3, 1,792 reached, so far" })).toHaveFocus();

    await userEvent.keyboard("{Home}");
    await expect(first).toHaveFocus();

    for (let i = 0; i < 19; i++) {
      await userEvent.keyboard("{ArrowRight}");
    }
    const best = canvas.getByRole("img", { name: "Aug 24, 6,400 reached, 1 post" });
    await expect(best).toHaveFocus();
    await waitFor(() => expect(tooltipText()).toContain("6,400"));
    await expect(best).toHaveAttribute("tabindex", "0");

    // Tab leaves the chart from any day: one stop in the page's order.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await waitFor(() => expect(tooltipText()).toBe(""));

    // Shift+Tab comes back to the day last visited.
    await userEvent.tab({ shift: true });
    await expect(best).toHaveFocus();
  },
};

/** Escape closes the tooltip and leaves focus on the day; the tooltip never takes focus. */
export const EscapeClosesWithoutMovingFocus: Story = {
  render: () => <Specimen />,
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    const day = canvas.getByRole("img", { name: /^Aug 9, / });
    await expect(day).toHaveFocus();
    await waitFor(() => expect(tooltipText()).not.toBe(""));
    for (const element of document.querySelectorAll("[data-tooltip-name]")) {
      await expect(element.closest("[tabindex]")).toBeNull();
    }

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipText()).toBe(""));
    await expect(day).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("img", { name: /^Aug 10, / })).toHaveFocus();
    await waitFor(() => expect(tooltipText()).not.toBe(""));
  },
};

/** At a phone's width, the tooltip stays inside the chart (and so the viewport) on the first and last day. */
export const TooltipStaysInsideAt390: Story = {
  render: () => <Specimen width={358} />,
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    const chart = canvasElement.querySelector<SVGSVGElement>("svg[role='group']")!;
    const bounds = chart.getBoundingClientRect();
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    for (const key of ["{End}", "{Home}"]) {
      await userEvent.keyboard(key);
      await waitFor(() => {
        const panel = document.querySelector("[data-tooltip-name]")?.closest("ul")?.parentElement;
        expect(panel).not.toBeNull();
        const box = panel!.getBoundingClientRect();
        expect(box.left).toBeGreaterThanOrEqual(bounds.left - 0.5);
        expect(box.right).toBeLessThanOrEqual(bounds.right + 0.5);
        // The portal's own box is zero-width, so the page never grows sideways while the tooltip is open.
        expect(document.querySelector(".visx-tooltip")?.getBoundingClientRect().width).toBe(0);
      });
    }
  },
};

/** Blank, never zero; the dashed line draws over the bars; a line chart keeps its single picture. */
export const BlankBarsReferenceOverAndLinesUnchanged: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {/* Each card in its own section: two card headers at the top level would be two banners. */}
      <section aria-label="Bars">
        <DailyBarsDemo />
      </section>
      <section aria-label="Line">
        <CompareToPreviousPeriodDemo />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const [barChart, lineChart] = [...canvasElement.querySelectorAll<SVGSVGElement>("svg[aria-label]")];
    await expect(barChart).toHaveAttribute("role", "group");
    // Days 0–2 have no stored value: no bar, no hatch.
    for (const index of [0, 1, 2]) {
      await expect(barChart!.querySelector(`[data-bar-index="${index}"]`)).toBeNull();
    }
    await expect(barChart!.querySelector("[data-bar-index='3']")).not.toBeNull();
    await expect(barChart!.querySelector("pattern")).toBeNull();
    await expect(barChart!.querySelector("[data-bar-tone='emphasis']")).not.toBeNull();
    await expect(barChart!.querySelector("[data-bar-tone='pending']")).not.toBeNull();

    const bars = barChart!.querySelector("[data-chart-bars]")!;
    const reference = barChart!.querySelector("[data-series-variant='reference']")!;
    await expect(bars.compareDocumentPosition(reference) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await expect(lineChart).toHaveAttribute("role", "img");
    await expect(lineChart!.querySelector("[data-bar-slot]")).toBeNull();
    await expect(lineChart!.querySelector("[tabindex]")).toBeNull();
  },
};
