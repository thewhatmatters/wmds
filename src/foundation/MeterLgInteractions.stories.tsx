import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Meter, meterSizes } from "../components/atoms/Meter/Meter";
import { contrastRatio } from "../lib/contrast";

/**
 * Meter `size="lg"` and `pulsing`: the 8px rounded bar at 320, 390 and 1440 in light and dark; the pulse on the fill
 * only (never the track), off under reduced motion, and the fill and the written figure keep their colours; the fill
 * at least 3:1 on its track in both themes at every size. Run via
 * `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Meter lg and pulse",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen", wmdsLayout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone320: { name: "Phone 320", styles: { width: "320px", height: "900px" }, type: "mobile" as const },
  phone390: { name: "Phone 390", styles: { width: "390px", height: "900px" }, type: "mobile" as const },
  desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" as const },
};

const heights = { xs: 2, sm: 4, md: 6, lg: 8 } as const;

/** Per theme: every size, then the goal bar pulsing and still, side by side in the markup. */
function Specimen() {
  return (
    <div className="grid gap-6">
      {(["light", "dark"] as const).map((theme) => (
        <div key={theme} data-theme={theme} data-specimen={theme} className="grid gap-4 bg-body p-4 text-fg">
          {meterSizes.map((size) => (
            <Meter key={size} value={64} size={size} label={`${theme} ${size}`} data-case={size} />
          ))}
          {([true, false] as const).map((pulsing) => (
            <div key={String(pulsing)} className="flex flex-col gap-2" data-goal={pulsing ? "pulsing" : "still"}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="type-label text-fg">Follower goal</span>
                <span className="type-supporting tabular-nums text-muted" data-figure="">
                  97 of 100 followers
                </span>
              </span>
              <Meter
                value={97}
                size="lg"
                pulsing={pulsing}
                label={`${theme} goal ${pulsing ? "pulsing" : "still"}`}
                valueText="97 of 100 followers"
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const box = (element: Element) => element.getBoundingClientRect();

/** Any CSS colour (color-mix, alpha) painted over `under`, read back as opaque hex through a 1×1 canvas. */
function paint(layers: { color: string; alpha?: number }[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  for (const { color, alpha = 1 } of layers) {
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
  }
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** The alpha (0–255) of a CSS colour, read through a 1×1 canvas. */
function paintAlpha(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3];
}

/** The page colour behind an element: the nearest ancestor with an opaque background. */
function ground(element: Element) {
  for (let node: Element | null = element; node != null; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    // Opaque only: a translucent fill (the track itself) is not the ground.
    if (paintAlpha(color) === 255) return color;
  }
  return "#ffffff";
}

async function expectSizes(canvasElement: HTMLElement, width: number) {
  await expect(window.innerWidth).toBe(width);
  for (const theme of ["light", "dark"]) {
    const scope = canvasElement.querySelector<HTMLElement>(`[data-specimen='${theme}']`)!;
    for (const size of meterSizes) {
      const track = scope.querySelector<HTMLElement>(`[data-case='${size}']`)!;
      const fill = track.querySelector<HTMLElement>("[data-meter-fill]")!;
      // xs / sm / md unchanged; lg is 8px.
      await expect(box(track).height).toBeCloseTo(heights[size], 1);
      await expect(box(fill).height).toBeCloseTo(heights[size], 1);
      if (size === "lg") {
        // Fully rounded track and fill, a solid fill, no knob (the fill is the only child).
        await expect(parseFloat(getComputedStyle(track).borderTopLeftRadius)).toBeGreaterThanOrEqual(4);
        await expect(parseFloat(getComputedStyle(fill).borderTopRightRadius)).toBeGreaterThanOrEqual(4);
        await expect(track.children).toHaveLength(1);
        await expect(getComputedStyle(fill).backgroundImage).toBe("none");
        await expect(box(fill).width).toBeCloseTo(box(track).width * 0.64, 0);
      }
    }
  }
}

/**
 * Fill against track, at rest, at least 3:1 in light and dark for every size — over the page and over the theme's
 * surface (a Meter on a Card). The ratios land in `data-contrast` on each track ("page / surface").
 */
export const FillOnTrackAtLeast3: Story = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Specimen />,
  play: async ({ canvasElement }) => {
    for (const theme of ["light", "dark"]) {
      const scope = canvasElement.querySelector<HTMLElement>(`[data-specimen='${theme}']`)!;
      const grounds = [ground(scope), getComputedStyle(scope).getPropertyValue("--color-background-surface").trim()];
      for (const size of meterSizes) {
        const track = scope.querySelector<HTMLElement>(`[data-case='${size}']`)!;
        const fill = track.querySelector<HTMLElement>("[data-meter-fill]")!;
        const ratios = grounds.map((under) =>
          contrastRatio(
            paint([{ color: under }, { color: getComputedStyle(fill).backgroundColor }]),
            paint([{ color: under }, { color: getComputedStyle(track).backgroundColor }]),
          ),
        );
        track.dataset.contrast = ratios.map((ratio) => ratio.toFixed(2)).join(" / ");
        for (const ratio of ratios) await expect(ratio).toBeGreaterThanOrEqual(3);
      }
    }
  },
};

export const LgAt320: Story = {
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Specimen />,
  play: async ({ canvasElement }) => expectSizes(canvasElement, 320),
};

export const LgAt390: Story = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Specimen />,
  play: async ({ canvasElement }) => expectSizes(canvasElement, 390),
};

export const LgAt1440: Story = {
  globals: { viewport: { value: "desktop1440", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Specimen />,
  play: async ({ canvasElement }) => expectSizes(canvasElement, 1440),
};

/** Every rule in the page's stylesheets, media blocks opened. */
function allRules() {
  const rules: CSSRule[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of list) {
      rules.push(rule);
      if ("cssRules" in rule && (rule as CSSGroupingRule).cssRules != null) walk((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules);
    } catch {
      // A cross-origin sheet: not ours.
    }
  }
  return rules;
}

/**
 * The pulse is on the fill's layer only, never the track; the fill and the written figure keep their colours; at
 * its peak the fill has more contrast on its track than at rest, never less; reduced motion stops it.
 */
export const PulseOnFillOnly: Story = {
  render: () => <Specimen />,
  play: async ({ canvasElement }) => {
    for (const theme of ["light", "dark"]) {
      const scope = canvasElement.querySelector<HTMLElement>(`[data-specimen='${theme}']`)!;
      const [pulsing, still] = ["pulsing", "still"].map((name) => {
        const row = scope.querySelector<HTMLElement>(`[data-goal='${name}']`)!;
        const track = row.querySelector<HTMLElement>("[data-meter]")!;
        return {
          track,
          fill: track.querySelector<HTMLElement>("[data-meter-fill]")!,
          figure: row.querySelector<HTMLElement>("[data-figure]")!,
        };
      });
      // The fill's layer runs the pulse; the track, its layers and the fill itself do not move.
      const layer = getComputedStyle(pulsing.fill, "::after");
      await waitFor(() => expect(layer.animationName).toBe("wmds-meter-pulse"));
      await expect(layer.animationIterationCount).toBe("infinite");
      await expect(getComputedStyle(pulsing.fill).animationName).toBe("none");
      await expect(getComputedStyle(pulsing.track).animationName).toBe("none");
      await expect(getComputedStyle(pulsing.track, "::before").animationName).toBe("none");
      await expect(getComputedStyle(pulsing.track, "::after").animationName).toBe("none");
      await expect(getComputedStyle(still.fill, "::after").animationName).toBe("none");
      // The layer covers the fill alone.
      await expect(layer.position).toBe("absolute");
      await expect(pulsing.fill.contains(pulsing.track)).toBe(false);
      // Same colours with and without the pulse: track, fill, the written figure.
      await expect(getComputedStyle(pulsing.track).backgroundColor).toBe(getComputedStyle(still.track).backgroundColor);
      await expect(getComputedStyle(pulsing.fill).backgroundColor).toBe(getComputedStyle(still.fill).backgroundColor);
      await expect(getComputedStyle(pulsing.figure).color).toBe(getComputedStyle(still.figure).color);
      // Fill contrast on its track: at rest, and at the pulse's peak (the layer at its strongest).
      const page = ground(pulsing.track);
      const track = paint([{ color: page }, { color: getComputedStyle(pulsing.track).backgroundColor }]);
      const fill = paint([{ color: page }, { color: getComputedStyle(pulsing.fill).backgroundColor }]);
      const peakStrength = parseFloat(getComputedStyle(pulsing.fill).getPropertyValue("--meter-pulse-strength")) || 0.28;
      const peak = paint([
        { color: page },
        { color: getComputedStyle(pulsing.fill).backgroundColor },
        { color: layer.backgroundColor, alpha: peakStrength },
      ]);
      const rest = contrastRatio(fill, track);
      pulsing.track.dataset.contrast = `${rest.toFixed(2)} → ${contrastRatio(peak, track).toFixed(2)}`;
      await expect(contrastRatio(peak, track)).toBeGreaterThanOrEqual(rest);
    }
    // Reduced motion: the stylesheet stops the layer's animation.
    const reduced = allRules().filter(
      (rule) =>
        rule instanceof CSSMediaRule &&
        rule.conditionText.includes("prefers-reduced-motion: reduce") &&
        rule.cssText.includes("meter-pulse"),
    );
    // Chrome serialises `animation: none` as its longhands, so read the name off each inner rule.
    const stopped = reduced.some((rule) =>
      [...(rule as CSSMediaRule).cssRules].some(
        (inner) =>
          inner instanceof CSSStyleRule &&
          inner.selectorText.includes("meter-pulse") &&
          inner.style.getPropertyValue("animation-name") === "none",
      ),
    );
    await expect(stopped).toBe(true);
  },
};
