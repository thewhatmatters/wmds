import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { CompareToPreviousPeriodDemo } from "../components/organisms/Chart/chartReferenceSeriesStory";

/**
 * Browser interaction tests for the **Chart.Cartesian** reference series — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/ChartReferenceSeries",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Move the pointer over the plot at a fraction of its width (0 = first point, 1 = last). */
function hoverAt(hitRect: SVGRectElement, plotWidth: number, gutterLeft: number, fraction: number) {
  const box = hitRect.getBoundingClientRect();
  const clientX = box.left + gutterLeft + plotWidth * fraction;
  const clientY = box.top + box.height / 2;
  hitRect.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX, clientY }));
}

export const ReferenceSeries: Story = {
  name: "dashed reference under the main line, legend dash, tooltip rows",
  render: () => <CompareToPreviousPeriodDemo />,
  play: async ({ canvasElement }) => {
    const chart = await waitFor(() => {
      const svg = canvasElement.querySelector<SVGSVGElement>("svg[role='img']");
      if (svg == null) throw new Error("Chart not measured yet");
      return svg;
    });
    expect(chart.getAttribute("aria-label")).toContain("dashed reference line");

    // The reference line is dashed, muted, drawn before (under) the main line, and has no area fill.
    const reference = chart.querySelector<SVGPathElement>("[data-series-variant='reference']");
    if (reference == null) throw new Error("Reference line is missing");
    expect(reference.getAttribute("stroke-dasharray")).toBe("4 3");
    expect(reference.getAttribute("stroke")).toBe("var(--color-text-placeholder)");
    const paths = [...chart.querySelectorAll("path")];
    const mainLine = paths.find((path) => path.getAttribute("stroke") === "var(--color-chart-categorical-1)");
    if (mainLine == null) throw new Error("Main line is missing");
    expect(reference.compareDocumentPosition(mainLine) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const referenceGroup = reference.closest("g");
    expect(referenceGroup?.querySelector("linearGradient")).toBeNull();

    // The main line breaks: two subpaths (before and after the missing days).
    const mainMoves = (mainLine.getAttribute("d") ?? "").match(/M/g) ?? [];
    expect(mainMoves.length).toBe(2);

    // Legend: the reference key is a dashed line, the main key a dot.
    const legend = within(canvasElement).getByRole("list");
    const legendItems = within(legend).getAllByRole("listitem");
    expect(legendItems[1]).toHaveTextContent("Previous 30 days");
    expect(legendItems[1]!.querySelector("[data-series-variant='reference']")).not.toBeNull();
    expect(legendItems[0]!.querySelector("[data-series-variant='reference']")).toBeNull();

    const hitRect = [...chart.querySelectorAll("rect")].find((rect) => rect.getAttribute("fill") === "transparent");
    if (hitRect == null) throw new Error("Hit area is missing");
    const gutterLeft = -Number(hitRect.getAttribute("x"));
    const plotWidth = Number(hitRect.getAttribute("width")) - gutterLeft - 12;

    // Point 0: both values, the previous period's own date.
    hoverAt(hitRect, plotWidth, gutterLeft, 0);
    await waitFor(() => expect(document.body).toHaveTextContent("Previous 30 days · Oct 19, 2026"));

    // Last point: reach not reported yet, previous period still has a value.
    hoverAt(hitRect, plotWidth, gutterLeft, 1);
    await waitFor(() => expect(document.body).toHaveTextContent("Not reported yet"));
    expect(document.body).toHaveTextContent("Previous 30 days · Nov 17, 2026");
  },
};

async function expectTooltipInsideChart(canvasElement: HTMLElement) {
  const chart = await waitFor(() => {
    const svg = canvasElement.querySelector<SVGSVGElement>("svg[role='img']");
    if (svg == null) throw new Error("Chart not measured yet");
    return svg;
  });
  const host = chart.parentElement!.parentElement!.getBoundingClientRect();
  const hitRect = [...chart.querySelectorAll("rect")].find((rect) => rect.getAttribute("fill") === "transparent");
  if (hitRect == null) throw new Error("Hit area is missing");
  const gutterLeft = -Number(hitRect.getAttribute("x"));
  const plotWidth = Number(hitRect.getAttribute("width")) - gutterLeft - 12;
  const referenceName = () =>
    [...document.querySelectorAll<HTMLElement>("[data-tooltip-name]")].find((node) =>
      node.textContent?.startsWith("Previous 30 days"),
    );

  for (const fraction of [0, 0.5, 1]) {
    hoverAt(hitRect, plotWidth, gutterLeft, fraction);
    const panel = await waitFor(() => {
      const name = referenceName();
      if (name == null) throw new Error("Tooltip not open");
      return name.closest("ul")!.parentElement!;
    });
    await waitFor(() => {
      const box = panel.getBoundingClientRect();
      expect(box.width).toBeLessThanOrEqual(plotWidth + 1);
      expect(box.left).toBeGreaterThanOrEqual(host.left - 1);
      expect(box.right).toBeLessThanOrEqual(host.right + 1);
    });
    // No row is clipped: inline it fits, otherwise the date has dropped under the label.
    const name = referenceName()!;
    expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth + 1);
  }
  return referenceName()!;
}

export const PhoneTooltip: Story = {
  name: "at phone width the tooltip stays inside the chart at either edge and the centre",
  render: () => (
    <div className="w-[358px]">
      <CompareToPreviousPeriodDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectTooltipInsideChart(canvasElement);
  },
};

export const NarrowTooltip: Story = {
  name: "when the date does not fit beside its label it drops to its own line",
  render: () => (
    <div className="w-[300px]">
      <CompareToPreviousPeriodDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const name = await expectTooltipInsideChart(canvasElement);
    expect(name.textContent).not.toContain("·");
    expect(name.className).toContain("flex-col");
  },
};
