import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { CalloutEdgesReference, PostPinsDemo, WeeklyPinsDemo } from "../components/organisms/Chart/chartPinsStory";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartBarSeriesEntry, type ChartSeriesConfig } from "../lib/chartTheme";

/**
 * Chart.Cartesian `pin` and `calloutIndex` — pictures and dots over bars, the fallback glyph, the count badge, the
 * reserved pin row, and the callout's placement and hand-over to the tooltip. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart pins",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const mobile = { viewport: { value: "mobile", isRotated: false } };

async function chartReady(root: HTMLElement, count = 1) {
  await waitFor(() => expect(root.querySelectorAll("svg[aria-label]").length).toBeGreaterThanOrEqual(count));
}

/** The tooltip layer's own panel (in its portal) — not the callout. */
function tooltipPanel(): HTMLElement | null {
  const name = [...document.querySelectorAll("[data-tooltip-name]")].find(
    (element) => element.closest("[data-chart-callout]") == null,
  );
  return (name?.closest("ul")?.parentElement as HTMLElement | null) ?? null;
}

function rectOf(element: Element) {
  const box = element.getBoundingClientRect();
  return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
}

function overlaps(a: ReturnType<typeof rectOf>, b: ReturnType<typeof rectOf>) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** A shown callout never overlaps its chart's standout (ink) bar, nor its own bar and pin. */
async function expectCalloutsClearStandout(callouts: HTMLElement[]) {
  for (const callout of callouts) {
    if (callout.style.visibility === "hidden") {
      continue;
    }
    const chart = callout.parentElement!;
    const box = rectOf(callout);
    const index = callout.dataset.chartCallout;
    const guarded = [
      ...chart.querySelectorAll("[data-chart-bars] [data-bar-tone='emphasis']"),
      ...chart.querySelectorAll(`[data-chart-bars] [data-bar-index='${index}'], [data-chart-pin='${index}']`),
    ];
    await expect(guarded.length).toBeGreaterThan(0);
    for (const element of guarded) {
      await expect(overlaps(box, rectOf(element))).toBe(false);
    }
  }
}

/** Wide days: picture pins 4px above their bars, the badge from 2 posts, the glyph for a failed picture; not stops. */
export const PicturePins: Story = {
  render: () => <PostPinsDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const layer = canvasElement.querySelector<HTMLElement>("[data-chart-pins]")!;
    await expect(layer).toHaveAttribute("data-chart-pins", "picture");
    await expect(layer).toHaveAttribute("aria-hidden", "true");
    const pins = [...layer.querySelectorAll<HTMLElement>("[data-chart-pin]")];
    await expect(pins.map((pin) => pin.dataset.chartPin)).toEqual(["2", "6", "10", "14", "19", "23", "27"]);
    await expect(layer.querySelectorAll("[tabindex], a, button")).toHaveLength(0);

    for (const pin of pins) {
      const box = pin.getBoundingClientRect();
      await expect(Math.round(box.width)).toBe(28);
      const bar = canvasElement.querySelector(`[data-chart-bars] [data-bar-index="${pin.dataset.chartPin}"]`)!;
      await expect(Math.round(bar.getBoundingClientRect().top - box.bottom)).toBe(4);
    }

    // Three posts: the top post's picture and a badge of 3.
    const three = layer.querySelector<HTMLElement>("[data-chart-pin='14']")!;
    await expect(three.querySelector("[data-chart-pin-image]")).not.toBeNull();
    await expect(three).toHaveTextContent("3");
    // A failed picture becomes the Reel glyph; a text post without one shows the text glyph.
    await waitFor(() =>
      expect(layer.querySelector("[data-chart-pin='23'] [data-chart-pin-fallback='video']")).not.toBeNull(),
    );
    await expect(layer.querySelector("[data-chart-pin='27'] [data-chart-pin-fallback='text']")).not.toBeNull();

    // The bar's name carries the posts.
    await expect(
      canvasElement.querySelector("[data-bar-slot='14']")!.getAttribute("aria-label"),
    ).toMatch(/, 3 posts$/);
  },
};

/** Thirty days on a phone: dots, and no callout below `calloutMinWidth`. */
export const PhoneDots: Story = {
  globals: mobile,
  render: () => <PostPinsDemo />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const layer = canvasElement.querySelector<HTMLElement>("[data-chart-pins]")!;
    await expect(layer).toHaveAttribute("data-chart-pins", "dot");
    const dot = layer.querySelector<HTMLElement>("[data-chart-pin='19']")!;
    await expect(Math.round(dot.getBoundingClientRect().width)).toBe(6);
    await expect(layer.querySelector("[data-chart-pin-image]")).toBeNull();
    await expect(canvasElement.querySelector("[data-chart-callout]")).toBeNull();
  },
};

/** Seven days on a phone are wide enough for pictures. */
export const PhoneWeekPictures: Story = {
  globals: mobile,
  render: () => <PostPinsDemo days={7} />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const layer = canvasElement.querySelector<HTMLElement>("[data-chart-pins]")!;
    await expect(layer).toHaveAttribute("data-chart-pins", "picture");
    await expect(layer.querySelectorAll("[data-chart-pin]")).toHaveLength(4);
  },
};

/**
 * The callout sits beside its bar, clear of it and of pins, inside the plot, hidden from screen readers. Focusing
 * another bar replaces it with that bar's tooltip; leaving brings it back.
 */
export const CalloutHandsOver: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <button type="button">Before</button>
      <PostPinsDemo />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await chartReady(canvasElement);
    const callout = canvasElement.querySelector<HTMLElement>("[data-chart-callout]")!;
    await waitFor(() => expect(callout.style.visibility).toBe(""));
    await expect(callout).toHaveAttribute("aria-hidden", "true");
    await expect(callout).toHaveAttribute("data-callout-side", "start");
    await expect(callout).toHaveTextContent("Aug 24, 2026");
    await expect(callout).toHaveTextContent("3.0x typical");

    const box = rectOf(callout);
    const bar = rectOf(canvasElement.querySelector("[data-chart-bars] [data-bar-index='19']")!);
    const ownPin = rectOf(canvasElement.querySelector("[data-chart-pin='19']")!);
    await expect(overlaps(box, bar)).toBe(false);
    await expect(overlaps(box, ownPin)).toBe(false);
    await expectCalloutsClearStandout([callout]);
    for (const pin of canvasElement.querySelectorAll("[data-chart-pin]")) {
      await expect(overlaps(box, rectOf(pin))).toBe(false);
    }
    const svg = rectOf(canvasElement.querySelector("svg[role='group']")!);
    await expect(box.left).toBeGreaterThanOrEqual(svg.left);
    await expect(box.top).toBeGreaterThanOrEqual(svg.top);

    // Keyboard on the first day: its tooltip replaces the callout.
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await waitFor(() => expect(tooltipPanel()).not.toBeNull());
    await expect(callout.style.visibility).toBe("hidden");
    // Leaving the chart brings the callout back.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await waitFor(() => expect(tooltipPanel()).toBeNull());
    await waitFor(() => expect(callout.style.visibility).toBe(""));
  },
};

/**
 * `calloutContent` replaces the callout's body only: the callout shows the custom content (no header, no rows), sits
 * beside the bar at its measured size, and hovering the standout bar still opens the full tooltip.
 */
export const CalloutCustomContent: Story = {
  render: () => <PostPinsDemo customCallout />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement);
    const callout = canvasElement.querySelector<HTMLElement>("[data-chart-callout]")!;
    await waitFor(() => expect(callout.style.visibility).toBe(""));
    await expect(callout).toHaveAttribute("aria-hidden", "true");
    const content = callout.querySelector<HTMLElement>("[data-callout-content]")!;
    await expect(content.querySelector("[data-standout-callout] img")).not.toBeNull();
    await expect(content).toHaveTextContent("The reveal you asked for");
    await expect(content).toHaveTextContent("6,400 reached, 3.0x typical");
    await expect(callout.querySelector("[data-tooltip-name]")).toBeNull();
    await expect(callout).not.toHaveTextContent("Aug 24, 2026");

    // Placed by its measured size: its end edge sits the 8px gap before the standout column.
    await waitFor(() => expect(callout).toHaveAttribute("data-callout-side", "start"));
    const box = rectOf(callout);
    await expect(Math.round(box.right - box.left)).toBe(Math.round(content.getBoundingClientRect().width));
    const pin = rectOf(canvasElement.querySelector("[data-chart-pin='19']")!);
    const bar = rectOf(canvasElement.querySelector("[data-chart-bars] [data-bar-index='19']")!);
    const columnLeft = Math.min(pin.left, bar.left);
    await expect(Math.abs(columnLeft - 8 - box.right)).toBeLessThan(1.5);
    await expectCalloutsClearStandout([callout]);
    for (const other of canvasElement.querySelectorAll("[data-chart-pin]")) {
      await expect(overlaps(box, rectOf(other))).toBe(false);
    }

    // Hovering the standout bar opens the full tooltip (header and rows); the callout gives way.
    const hit = canvasElement.querySelector<SVGRectElement>("svg[role='group'] rect[fill='transparent']:not([data-bar-slot])")!;
    await userEvent.pointer({
      target: hit,
      coords: { clientX: (bar.left + bar.right) / 2, clientY: (bar.top + bar.bottom) / 2 },
    });
    await waitFor(() => expect(tooltipPanel()).not.toBeNull());
    const panel = tooltipPanel()!;
    await expect(panel.querySelector("p")).toHaveTextContent("Aug 24, 2026");
    await expect(panel).toHaveTextContent("Reach per day");
    await expect(panel).toHaveTextContent("3.0x typical");
    await expect(callout.style.visibility).toBe("hidden");
    await userEvent.unhover(hit);
    await waitFor(() => expect(callout.style.visibility).toBe(""));
  },
};

/** Near the edges the callout takes the other side; with no room beside or above there is none. */
export const CalloutEdges: Story = {
  render: () => <CalloutEdgesReference />,
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 4);
    const callouts = [...canvasElement.querySelectorAll<HTMLElement>("[data-chart-callout]")];
    await waitFor(() =>
      expect(callouts.map((callout) => callout.dataset.calloutSide)).toEqual(["end", "start", "above", "none"]),
    );
    await expect(callouts[3]!.style.visibility).toBe("hidden");
    await expectCalloutsClearStandout(callouts);

    // Above: entirely over the bar's pin, clear of every bar, inside the plot.
    const above = rectOf(callouts[2]!);
    const card = callouts[2]!.closest("[data-narrow-chart]")!;
    const pin = rectOf(card.querySelector("[data-chart-pin='3']")!);
    await expect(above.bottom).toBeLessThanOrEqual(pin.top);
    for (const bar of card.querySelectorAll("[data-chart-bars] rect")) {
      await expect(overlaps(above, rectOf(bar))).toBe(false);
    }
    const svg = rectOf(card.querySelector("svg[role='group']")!);
    await expect(above.left).toBeGreaterThanOrEqual(svg.left);
    await expect(above.right).toBeLessThanOrEqual(svg.right);
  },
};

const plainConfig: ChartSeriesConfig = { reach: chartBarSeriesEntry("Reach per day") };
const plainData = Array.from({ length: 10 }, (_, index) => ({
  date: new Date(2026, 7, 1 + index),
  reach: 1000 + index * 300,
}));

/** `pin` keeps the pin row free whether or not a day has a pin, so pins arriving move no bar. */
export const ReservedPinRow: Story = {
  render: () => (
    <div className="flex w-[40rem] flex-col gap-4">
      <Chart.Cartesian data={plainData} config={plainConfig} animate="none" pin={() => null} aria-label="No pins yet" />
      <Chart.Cartesian
        data={plainData}
        config={plainConfig}
        animate="none"
        pin={(point) => (point.reach === 3700 ? { src: null, type: "image" } : null)}
        aria-label="With pins"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 2);
    const [empty, pinned] = [...canvasElement.querySelectorAll<SVGSVGElement>("svg[role='group']")];
    const tops = (chart: SVGSVGElement) =>
      [...chart.querySelectorAll<SVGRectElement>("[data-chart-bars] rect")].map((bar) => bar.getAttribute("y"));
    await expect(tops(pinned!)).toEqual(tops(empty!));
    const tallest = Math.min(...tops(empty!).map(Number));
    await expect(tallest).toBeGreaterThanOrEqual(38);
  },
};

/** `pinMode="dot"`: wide weekly slots still take 6px dots, no pictures or badges, and only the dot's row is kept free. */
export const WeeklyDotPins: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <WeeklyPinsDemo />
      <div className="w-[40rem]">
        <Chart.Cartesian data={plainData} config={plainConfig} animate="none" pin={() => null} aria-label="Auto pins" />
      </div>
      <div className="w-[40rem]">
        <Chart.Cartesian
          data={plainData}
          config={plainConfig}
          animate="none"
          pin={() => null}
          pinMode="dot"
          aria-label="Dot pins"
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await chartReady(canvasElement, 3);
    const weekly = canvasElement.querySelector<SVGSVGElement>("svg[aria-label^='Reach per week']")!;
    const slot = weekly.querySelector<SVGRectElement>("[data-bar-slot='0']")!;
    await expect(Number(slot.getAttribute("width")) + 2).toBeGreaterThan(28);
    const layer = weekly.parentElement!.querySelector<HTMLElement>("[data-chart-pins]")!;
    await expect(layer).toHaveAttribute("data-chart-pins", "dot");
    const dots = [...layer.querySelectorAll<HTMLElement>("[data-chart-pin]")];
    await expect(dots).toHaveLength(7);
    for (const dot of dots) {
      await expect(Math.round(dot.getBoundingClientRect().width)).toBe(6);
    }
    await expect(layer.querySelector("[data-chart-pin-image], [data-chart-pin-fallback]")).toBeNull();
    await expect(layer).not.toHaveTextContent("3");

    // The dot's row (10px) is kept free, not the picture's (38px).
    const tallest = (label: string) =>
      Math.min(
        ...[...canvasElement.querySelectorAll<SVGRectElement>(`svg[aria-label='${label}'] [data-chart-bars] rect`)].map(
          (bar) => Number(bar.getAttribute("y")),
        ),
      );
    await expect(tallest("Auto pins")).toBeGreaterThanOrEqual(38);
    await expect(tallest("Dot pins")).toBeGreaterThanOrEqual(10);
    await expect(tallest("Dot pins")).toBeLessThan(tallest("Auto pins"));
  },
};

/** How many pins lie under the open tooltip; each of them must be painted under it. */
async function pinsUnderTooltip(root: HTMLElement): Promise<number> {
  const panel = await waitFor(() => {
    const element = tooltipPanel();
    expect(element).not.toBeNull();
    return element!;
  });
  // Pins and tooltip let the pointer through, and so does `elementFromPoint`: switched on while it looks.
  const style = document.createElement("style");
  style.textContent = "[data-tooltip-side] *, [data-chart-pin], [data-chart-pin] * { pointer-events: auto !important; }";
  document.head.append(style);
  try {
    const box = rectOf(panel);
    let under = 0;
    for (const pin of root.querySelectorAll("[data-chart-pin]")) {
      const { left, right, top, bottom } = rectOf(pin);
      const x = (left + right) / 2;
      const y = (top + bottom) / 2;
      if (x <= box.left || x >= box.right || y <= box.top || y >= box.bottom) continue;
      under += 1;
      expect(panel.contains(document.elementFromPoint(x, y)), `pin ${pin.getAttribute("data-chart-pin")}`).toBe(true);
    }
    return under;
  } finally {
    style.remove();
  }
}

/** Opens every bar's tooltip, by mouse and then by keyboard; some pins must lie under it both ways. */
async function expectTooltipOverPins(root: HTMLElement, mode: "dot" | "picture") {
  await chartReady(root);
  await waitFor(() => expect(root.querySelector(`[data-chart-pins='${mode}']`)).not.toBeNull());
  const slots = [...root.querySelectorAll<SVGRectElement>("[data-bar-slot]")];
  const hit = root.querySelector("svg[role='group'] rect[fill='transparent']:not([data-bar-slot])")!;
  let byMouse = 0;
  for (const slot of slots) {
    const box = slot.getBoundingClientRect();
    const coords = { clientX: box.left + box.width / 2, clientY: box.top + box.height * 0.7 };
    await userEvent.pointer({ target: hit, coords });
    byMouse += await pinsUnderTooltip(root);
  }
  await expect(byMouse).toBeGreaterThan(0);
  await userEvent.unhover(hit);

  let byKeyboard = 0;
  slots.find((slot) => slot.getAttribute("tabindex") === "0")!.focus();
  await userEvent.keyboard("{Home}");
  for (let index = 0; index < slots.length; index++) {
    byKeyboard += await pinsUnderTooltip(root);
    await userEvent.keyboard("{ArrowRight}");
  }
  await expect(byKeyboard).toBeGreaterThan(0);
  await userEvent.keyboard("{Escape}");
}

/** The tooltip lies over the dots of a weekly chart. */
export const TooltipOverDots: Story = {
  render: () => (
    <div className="w-[45rem]">
      <WeeklyPinsDemo />
    </div>
  ),
  play: ({ canvasElement }) => expectTooltipOverPins(canvasElement, "dot"),
};

/** The tooltip lies over the pictures of a daily chart. */
export const TooltipOverPictures: Story = {
  render: () => (
    <div className="w-[45rem]">
      <PostPinsDemo days={7} />
    </div>
  ),
  play: ({ canvasElement }) => expectTooltipOverPins(canvasElement, "picture"),
};
