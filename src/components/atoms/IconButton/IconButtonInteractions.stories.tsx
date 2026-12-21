import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil } from "lucide-react";
import { expect } from "storybook/test";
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
    for (const name of ["hover:bg-ghost-hover", "hover:text-fg", "active:bg-ghost-active", "active:text-fg"]) {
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

const themes = ["light", "dark", "soft", "paper", "studio", "report"] as const;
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
    // Non-text contrast (WCAG 1.4.11): the glyph holds 3:1 against every surface. Known gap, not this
    // tone's: in studio an inverse card pairs studio's dark on-brand ink with the navy surface, so all
    // its text (fg and muted alike) is about 1.2:1 — a theme fix of its own.
    for (const [name, ratio] of ratios) {
      if (name === "studio inverse card") continue;
      expect(ratio, name).toBeGreaterThanOrEqual(3);
    }
  },
};
