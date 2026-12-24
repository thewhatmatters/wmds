import type { Meta, StoryObj } from "@storybook/react-vite";
import { Maximize2, Pencil } from "lucide-react";
import { expect } from "storybook/test";
import { Badge } from "../Badge/Badge";
import { Band } from "../Band/Band";
import { Card } from "../../molecules/Card/Card";
import { IconButton } from "./IconButton";

/**
 * Browser interaction tests for IconButton `tone="muted"` — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/IconButton",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** sRGB of any CSS colour, composited over an opaque backdrop. */
function rgb(css: string, over = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = over;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3) as [number, number, number];
}

const toHex = (color: number[]) => `#${color.map((value) => value.toString(16).padStart(2, "0")).join("")}`;

function contrast(a: number[], b: number[]) {
  const luminance = (color: number[]) => {
    const [r, g, bl] = color.map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** The first ancestor (or self) that paints a background. */
function surfaceColor(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const background = getComputedStyle(node).backgroundColor;
    if (background !== "rgba(0, 0, 0, 0)") return background;
  }
  return "#ffffff";
}

export const MutedToneRestAndStates: Story = {
  render: () => (
    <div className="flex items-center gap-2 rounded-[var(--radius-card-shell)] bg-surface p-4">
      <p className="type-supporting text-muted" data-testid="sub">
        Sub text
      </p>
      <IconButton tone="muted" icon={<Pencil />} aria-label="Edit intro" />
      <IconButton icon={<Pencil />} aria-label="Edit intro, default" />
      <IconButton tone="muted" icon={<Pencil />} aria-label="Edit pressed" pressed />
      <IconButton tone="muted" icon={<Pencil />} aria-label="Edit unavailable" disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const muted = canvas.getByRole("button", { name: "Edit intro" });
    const plain = canvas.getByRole("button", { name: "Edit intro, default" });
    // At rest the glyph is the card's sub-text colour; the default ghost keeps its own ink.
    expect(getComputedStyle(muted).color).toBe(getComputedStyle(canvas.getByTestId("sub")).color);
    expect(getComputedStyle(muted).color).not.toBe(getComputedStyle(plain).color);
    expect(muted).toHaveAttribute("data-tone", "muted");
    expect(plain).not.toHaveAttribute("data-tone");
    // md: the 44px box and a 16px glyph, as the default.
    expect(muted.getBoundingClientRect().width).toBe(44);
    expect(muted.getBoundingClientRect().height).toBe(44);
    expect(muted.querySelector("svg")!.getBoundingClientRect().width).toBe(16);
    // Hover and press bring the ink over the ghost fills; focus keeps the shared ring.
    for (const name of ["not-aria-disabled:hover:bg-ghost-hover", "not-aria-disabled:hover:text-fg", "not-aria-disabled:active:bg-ghost-active", "not-aria-disabled:active:text-fg"]) {
      expect(muted.classList.contains(name)).toBe(true);
    }
    expect([...muted.classList].some((name) => name.startsWith("focus-visible:ring"))).toBe(true);
    // Pressed is the toggle's own state, not the muted ink.
    const pressed = canvas.getByRole("button", { name: "Edit pressed" });
    expect(pressed).toHaveAttribute("aria-pressed", "true");
    expect(pressed.classList.contains("text-muted")).toBe(false);
    // Disabled as today: aria-disabled, still focusable, 70% dim.
    const unavailable = canvas.getByRole("button", { name: "Edit unavailable" });
    expect(unavailable).toHaveAttribute("aria-disabled", "true");
    expect(getComputedStyle(unavailable).opacity).toBe("0.7");
  },
};

const themes = ["light", "dark", "soft", "paper", "studio", "report", "pitchkit"] as const;
const surfaces = [
  { name: "page", attrs: {}, className: "bg-body" },
  { name: "card", attrs: {}, className: "bg-surface" },
  { name: "inverse card", attrs: { "data-tone": "inverse", "data-theme": "dark" }, className: "bg-surface" },
] as const;

export const MutedToneContrast: Story = {
  render: () => (
    <div className="grid gap-2">
      {themes.map((theme) => (
        <div key={theme} data-theme={theme} className="flex gap-2 bg-body p-2">
          {surfaces.map((surface) => (
            <div key={surface.name} {...surface.attrs} className={`p-2 ${surface.className}`}>
              <IconButton tone="muted" icon={<Pencil />} aria-label={`${theme} ${surface.name}`} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rows: string[] = [];
    const ratios: Array<[string, number]> = [];
    for (const theme of themes) {
      for (const surface of surfaces) {
        const button = canvas.getByRole("button", { name: `${theme} ${surface.name}` });
        const background = rgb(surfaceColor(button.parentElement!));
        const ink = rgb(getComputedStyle(button).color, toHex(background));
        const ratio = contrast(ink, background);
        rows.push(`${theme} / ${surface.name}: ${toHex(ink)} on ${toHex(background)} = ${ratio.toFixed(2)}`);
        ratios.push([`${theme} ${surface.name}`, ratio]);
      }
    }
    console.info(`[IconButton muted contrast]\n${rows.join("\n")}`);
    // Non-text contrast (WCAG 1.4.11): the glyph holds 3:1 against every surface.
    for (const [name, ratio] of ratios) expect(ratio, name).toBeGreaterThanOrEqual(3);
  },
};

/** The surfaces a muted pencil sits on that are not the page's own: each takes its colour from its scope. */
const inverseSurfaces = [
  { name: "inverse card", render: (child: React.ReactNode) => <Card variant="outlined" tone="inverse" padding="md">{child}</Card> },
  { name: "field card", render: (child: React.ReactNode) => <Card variant="outlined" tone="field" padding="md">{child}</Card> },
  { name: "inverse band", render: (child: React.ReactNode) => <Band tone="inverse" spacing="none">{child}</Band> },
  {
    name: "dark scope",
    render: (child: React.ReactNode) => (
      <div data-theme="dark" className="bg-body p-4 text-fg">
        {child}
      </div>
    ),
  },
] as const;

export const MutedToneOnInverseSurfaces: Story = {
  render: () => (
    <div className="grid gap-2">
      {themes.map((theme) => (
        <div key={theme} data-theme={theme} className="flex flex-wrap gap-2 bg-body p-2 text-fg">
          {inverseSurfaces.map((surface) => (
            <div key={surface.name}>
              {surface.render(<IconButton tone="muted" icon={<Pencil />} aria-label={`${theme} ${surface.name}`} />)}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const rows: string[] = [];
    const ratios: Array<[string, number]> = [];
    for (const theme of themes) {
      for (const surface of inverseSurfaces) {
        const button = canvas.getByRole("button", { name: `${theme} ${surface.name}` });
        const background = rgb(surfaceColor(button.parentElement!));
        const ink = rgb(getComputedStyle(button).color, toHex(background));
        const ratio = contrast(ink, background);
        rows.push(`${theme} / ${surface.name}: ${toHex(ink)} on ${toHex(background)} = ${ratio.toFixed(2)}`);
        ratios.push([`${theme} ${surface.name}`, ratio]);
      }
    }
    console.info(`[IconButton muted contrast, inverse surfaces]\n${rows.join("\n")}`);
    // The glyph takes the surface's own muted ink (the tone's or the scope's), so it holds 3:1 on each.
    for (const [name, ratio] of ratios) expect(ratio, name).toBeGreaterThanOrEqual(3);
    // Still the quiet look: the muted ink, a step under the surface's own text.
    for (const theme of themes) {
      const button = canvas.getByRole("button", { name: `${theme} inverse card` });
      const ink = document.createElement("span");
      ink.className = "text-fg";
      button.after(ink);
      expect(getComputedStyle(button).color, theme).not.toBe(getComputedStyle(ink).color);
      ink.remove();
    }
  },
};

/** The open sign: a 24px circle, 44 × 44px to press with a mouse too, on the same circle as the icon Badge. */
export const OpenSign: Story = {
  render: () => (
    <div className="flex gap-10 bg-neutral p-10">
      <IconButton emphasis="surface" size="2xs" icon={<Maximize2 strokeWidth={2} />} aria-label="Open post 1" title="" />
      <Badge iconOnly size="md" emphasis="surface" label="Reel" icon={<Maximize2 strokeWidth={2} />} />
      <IconButton emphasis="surface" size="2xs" icon={<Maximize2 strokeWidth={2} />} aria-label="Open post 2" title="" disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Open post 1" });
    const sign = canvas.getByRole("img", { name: "Reel" });
    const box = button.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([24, 24]);
    expect(sign.getBoundingClientRect().width).toBe(24);
    for (const property of ["backgroundColor", "color", "borderRadius"] as const) {
      const [a, b] = [getComputedStyle(button)[property], getComputedStyle(sign)[property]];
      if (property === "borderRadius") expect(parseFloat(a)).toBeGreaterThanOrEqual(12);
      else expect(a).toBe(b);
    }
    expect(button.querySelector("svg")!.getBoundingClientRect().width).toBe(sign.querySelector("svg")!.getBoundingClientRect().width);
    const at = (dx: number, dy: number) => document.elementFromPoint(box.left + 12 + dx, box.top + 12 + dy)?.closest("button");
    for (const [dx, dy] of [[-21, 0], [21, 0], [0, -21], [0, 21]]) expect(at(dx, dy)).toBe(button);
    expect(at(24, 0)).not.toBe(button);
    expect(canvas.getByRole("button", { name: "Open post 2" })).toHaveAttribute("aria-disabled", "true");
  },
};
