import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Input } from "../components/atoms/Input/Input";
import { Switch } from "../components/atoms/Switch/Switch";

/**
 * Input `prefix` / `suffix` and the Switch touch tap area. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Input affix",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function shellOf(input: HTMLElement): HTMLElement {
  return input.closest<HTMLElement>("[data-input-shell]")!;
}

/** Any CSS colour as [r, g, b] through a canvas, so oklch and color-mix resolve too. */
function rgb(color: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

function contrast(a: string, b: string): number {
  const luminance = (color: string) => {
    const [r, g, bl] = rgb(color).map((channel) => {
      const value = channel / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The colour a `bg-*` / `border-*` utility resolves to here. */
function tokenColor(className: string, property: "backgroundColor" | "borderTopColor"): string {
  const probe = document.createElement("span");
  probe.className = `${className} border`;
  document.body.append(probe);
  const color = getComputedStyle(probe)[property];
  probe.remove();
  return color;
}

/** A translucent fill painted over the colour behind it, as an opaque rgb() string. */
function over(fill: string, behind: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = behind;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = fill;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function mutedColor(): string {
  const probe = document.createElement("span");
  probe.className = "text-muted";
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

function RateFixture({ onValue }: { onValue?: (value: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-80 flex-col gap-6">
      <Input
        label="Day rate"
        description="What brands pay for one day."
        inputMode="decimal"
        prefix="$"
        prefixLabel="dollars"
        suffix="/day"
        suffixLabel="per day"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onValue?.(event.target.value);
        }}
      />
      <Input label="Markup" suffix="%" suffixLabel="percent" defaultValue="140" status="error" message="Keep it under 100%." />
      <Input label="Disabled" prefix="$" prefixLabel="dollars" defaultValue="900" disabled />
      <Input label="Short" prefix="$" prefixLabel="dollars" width="5ch" defaultValue="12500" />
      <Input label="Plain" />
    </div>
  );
}

export const AffixLayoutAndName: Story = {
  name: "Prefix before, suffix after, inside the pill; the name is the label, the unit is the description",
  render: () => <RateFixture />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Day rate" });
    const shell = shellOf(input);
    const prefix = shell.querySelector<HTMLElement>("[data-input-prefix]")!;
    const suffix = shell.querySelector<HTMLElement>("[data-input-suffix]")!;
    expect(prefix).toHaveAttribute("aria-hidden", "true");
    expect(suffix).toHaveAttribute("aria-hidden", "true");
    const box = shell.getBoundingClientRect();
    expect(prefix.getBoundingClientRect().right).toBeLessThanOrEqual(input.getBoundingClientRect().left + 0.5);
    expect(suffix.getBoundingClientRect().left).toBeGreaterThanOrEqual(input.getBoundingClientRect().right - 0.5);
    for (const part of [prefix, suffix, input]) {
      const rect = part.getBoundingClientRect();
      expect(rect.left).toBeGreaterThanOrEqual(box.left);
      expect(rect.right).toBeLessThanOrEqual(box.right);
    }
    // 4px between the affix and the value; 44px tall at md.
    expect(Math.round(input.getBoundingClientRect().left - prefix.getBoundingClientRect().right)).toBe(4);
    expect(Math.round(box.height)).toBe(44);
    expect(input).toHaveAccessibleName("Day rate");
    expect(input).toHaveAccessibleDescription(/^dollars, per day/);
    expect(input).toHaveAccessibleDescription("dollars, per day What brands pay for one day.");
    // Without an affix the field is the pill itself, as before.
    const plain = canvas.getByRole("textbox", { name: "Plain" });
    expect(plain.closest("[data-input-shell]")).toBeNull();
    expect(plain.className).toContain("border-border-control");
  },
};

export const AffixPressAndValue: Story = {
  name: "A press on the affix focuses the field; the value is the digits only",
  render: function PressRender() {
    const [values, setValues] = useState<string[]>([]);
    return (
      <>
        <RateFixture onValue={(value) => setValues((list) => [...list, value])} />
        <output data-testid="values">{values.join("|")}</output>
      </>
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Day rate" }) as HTMLInputElement;
    const shell = shellOf(input);
    // The affix takes no presses: a press on it lands on the pill, which focuses the field.
    const pressOn = async (part: HTMLElement) => {
      const rect = part.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      expect(document.elementFromPoint(x, y)).toBe(shell);
      await userEvent.pointer({ keys: "[MouseLeft]", target: shell, coords: { clientX: x, clientY: y } });
    };
    await pressOn(shell.querySelector<HTMLElement>("[data-input-prefix]")!);
    await waitFor(() => expect(input).toHaveFocus());
    expect(input.value).toBe("");
    await userEvent.keyboard("450");
    expect(input.value).toBe("450");
    expect(canvas.getByTestId("values")).toHaveTextContent("4|45|450");
    input.blur();
    await pressOn(shell.querySelector<HTMLElement>("[data-input-suffix]")!);
    await waitFor(() => expect(input).toHaveFocus());
    expect(input.selectionStart).toBe(3);
    expect(input.value).toBe("450");
  },
};

export const AffixRingAndColour: Story = {
  name: "Keyboard focus rings the pill (status colour); the affix stays muted, 4.5:1 on the field",
  render: () => <RateFixture />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Day rate" });
    const shell = shellOf(input);
    const prefix = shell.querySelector<HTMLElement>("[data-input-prefix]")!;
    const muted = mutedColor();
    const rest = getComputedStyle(shell).boxShadow;
    expect(getComputedStyle(prefix).color).toBe(muted);
    expect(contrast(getComputedStyle(prefix).color, getComputedStyle(shell).backgroundColor)).toBeGreaterThanOrEqual(4.5);
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveFocus());
    await waitFor(() => expect(getComputedStyle(shell).boxShadow).not.toBe(rest));
    await userEvent.keyboard("450");
    expect(getComputedStyle(prefix).color).toBe(muted);
    // The error field's ring is the error ring, drawn on its pill.
    const markup = canvas.getByRole("textbox", { name: "Markup" });
    const markupShell = shellOf(markup);
    const markupRest = getComputedStyle(markupShell).boxShadow;
    markup.focus();
    await waitFor(() => expect(getComputedStyle(markupShell).boxShadow).not.toBe(markupRest));
    expect(markupShell.className).toContain("focus-within:ring-error-focus-ring");
    expect(getComputedStyle(markupShell.querySelector<HTMLElement>("[data-input-suffix]")!).color).toBe(muted);
  },
};

export const AffixDisabledAndWidth: Story = {
  name: "Disabled dims the pill; width counts the affix",
  render: () => <RateFixture />,
  play: async ({ canvas }) => {
    const disabled = canvas.getByRole("textbox", { name: "Disabled" });
    const shell = shellOf(disabled);
    expect(getComputedStyle(shell).opacity).toBe("0.5");
    expect(getComputedStyle(shell.querySelector<HTMLElement>("[data-input-prefix]")!).pointerEvents).toBe("none");
    const short = canvas.getByRole("textbox", { name: "Short" }) as HTMLInputElement;
    expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth);
  },
};

export const AffixDark: Story = {
  name: "Dark: the affix is 4.5:1 on the field",
  globals: { theme: "dark" },
  render: () => (
    <div data-theme="dark" className="bg-body p-6">
      <RateFixture />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", { name: "Day rate" });
    const shell = shellOf(input);
    const prefix = shell.querySelector<HTMLElement>("[data-input-prefix]")!;
    expect(contrast(getComputedStyle(prefix).color, getComputedStyle(shell).backgroundColor)).toBeGreaterThanOrEqual(4.5);
  },
};

/** The declarations the stylesheet gives `pointer-coarse:<token>` under (pointer: coarse), as CSS text: `inset-block` or `inset-inline`. */
function coarseDeclarations(token: string): string | null {
  const visit = (rules: CSSRuleList, coarse: boolean): string | null => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && coarse && rule.selectorText.includes(CSS.escape(`pointer-coarse:${token}`))) {
        return rule.style.cssText;
      }
      if (rule instanceof CSSGroupingRule) {
        const inCoarse = coarse || (rule instanceof CSSMediaRule && rule.conditionText.includes("pointer: coarse"));
        const found = visit(rule.cssRules, inCoarse);
        if (found != null) return found;
      }
    }
    return null;
  };
  for (const sheet of Array.from(document.styleSheets)) {
    const found = visit(sheet.cssRules, false);
    if (found != null) return found;
  }
  return null;
}

function SwitchFixture() {
  return (
    <div className="flex flex-col gap-6">
      <Switch size="xs" label="Small with a label" />
      <Switch size="xs" label="Small, label hidden" labelHidden />
      <Switch size="sm" label="Medium, label hidden" labelHidden />
    </div>
  );
}

export const SwitchTouchTapArea: Story = {
  name: "Switch: 44 × 44px tap area on touch, centred on the track; mouse unchanged",
  render: () => <SwitchFixture />,
  play: async ({ canvas }) => {
    // The box is the track (32 × 28 small, 40 × 36 medium), so the row ends on the track.
    for (const [name, w, h] of [
      ["Small with a label", 32, 28],
      ["Small, label hidden", 32, 28],
      ["Medium, label hidden", 40, 36],
    ] as const) {
      const input = canvas.getByRole("switch", { name });
      const hit = input.parentElement!;
      // Mouse: the input fills the hit box, as before.
      expect(Math.round(input.getBoundingClientRect().width)).toBe(w);
      expect(Math.round(hit.getBoundingClientRect().height)).toBe(h);
      // Touch: every coarse rule the input carries, from the stylesheet, applied by hand. Its size is explicit, so
      // nothing is set by hand that WebKit would not do itself (it never stretches a checkbox between insets).
      const tokens = input.className.split(/\s+/).filter((name) => name.startsWith("pointer-coarse:"));
      expect(tokens.length).toBeGreaterThan(0);
      for (const token of tokens) {
        const declarations = coarseDeclarations(token.slice("pointer-coarse:".length));
        expect(declarations, token).not.toBeNull();
        input.style.cssText += declarations!;
      }
      const area = input.getBoundingClientRect();
      const track = hit.getBoundingClientRect();
      expect(Math.round(area.width)).toBe(44);
      expect(Math.round(area.height)).toBe(44);
      expect(Math.abs(area.left + area.width / 2 - (track.left + track.width / 2))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(area.top + area.height / 2 - (track.top + track.height / 2))).toBeLessThanOrEqual(0.5);
      // A tap just inside the layer, above the box (7px for xs, 3px for sm), lands on the switch and toggles it.
      const before = (input as HTMLInputElement).checked;
      const target = document.elementFromPoint(track.left + track.width / 2, track.top - ((44 - h) / 2 - 1));
      expect(target).toBe(input);
      await userEvent.click(input);
      expect((input as HTMLInputElement).checked).toBe(!before);
      input.removeAttribute("style");
    }
    // The row keeps its height.
    const row = canvas.getByRole("switch", { name: "Small with a label" }).closest("label")!;
    expect(Math.round(row.getBoundingClientRect().height)).toBe(28);
  },
};

export const SwitchSettingsRowTouch: Story = {
  name: "Switch layout=settings: on touch the whole row is 44px high and toggles; 36px with a mouse",
  render: () => (
    <div className="flex w-72 flex-col gap-6">
      <Switch layout="settings" label="Weekly digest" />
      <Switch layout="settings" size="xs" label="Small" />
      <Switch layout="settings" label="Offline copy" description="Keeps a copy on this phone." />
    </div>
  ),
  play: async ({ canvas }) => {
    const declarations = coarseDeclarations("min-h-[44px]");
    expect(declarations).not.toBeNull();
    for (const [name, mouse] of [["Weekly digest", 36], ["Small", 28], [/^Offline copy/, 36]] as const) {
      const input = canvas.getByRole("switch", { name }) as HTMLInputElement;
      const row = input.closest("label")!;
      expect(Math.round(row.getBoundingClientRect().height)).toBe(mouse);
      expect(row).toHaveClass("pointer-coarse:min-h-[44px]");
      row.style.cssText += declarations!;
      const box = row.getBoundingClientRect();
      expect(box.height).toBeGreaterThanOrEqual(44);
      // The row's far corner, on the label's side: a tap there toggles it.
      const target = document.elementFromPoint(box.left + 2, box.top + 1) as HTMLElement;
      expect(target.closest("label")).toBe(row);
      const before = input.checked;
      await userEvent.click(target);
      expect(input.checked).toBe(!before);
      row.removeAttribute("style");
    }
  },
};

export const SwitchSettingsLongWord: Story = {
  name: "Switch layout=settings: a word wider than the label's room breaks, it never runs under the switch",
  render: () => (
    <div className="w-32">
      <Switch layout="settings" label="Enable notifications" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("switch", { name: "Enable notifications" });
    const text = document.createRange();
    text.selectNodeContents(canvas.getByText("Enable notifications"));
    expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(input.parentElement!.getBoundingClientRect().left);
  },
};

function OffSwitchPage({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme === "dark" ? "dark" : undefined} data-testid="page" className="bg-body p-6">
      <Switch label="Weekly digest" />
    </div>
  );
}

function offTrackContrast(root: HTMLElement) {
  const input = within(root).getByRole("switch", { name: "Weekly digest" });
  const track = input.nextElementSibling as HTMLElement;
  const page = within(root).getByTestId("page");
  return contrast(getComputedStyle(track).borderTopColor, getComputedStyle(page).backgroundColor);
}

export const SwitchOffTrackLight: Story = {
  name: "Switch off: the track's edge is 3:1 on the page (light)",
  render: () => <OffSwitchPage theme="light" />,
  play: async ({ canvasElement }) => {
    expect(offTrackContrast(canvasElement)).toBeGreaterThanOrEqual(3);
  },
};

export const SwitchOffTrackDark: Story = {
  name: "Switch off: the track's edge is 3:1 on the page (dark)",
  render: () => <OffSwitchPage theme="dark" />,
  play: async ({ canvasElement }) => {
    expect(offTrackContrast(canvasElement)).toBeGreaterThanOrEqual(3);
  },
};

function MutedSpecimen() {
  return (
    <div data-muted-surface="" className="flex w-[22rem] flex-col gap-4 bg-surface p-4">
      <Input label="Reel rate" prefix="$" prefixLabel="dollars" defaultValue="450" muted />
      <Input label="Note" defaultValue="Usage rights extra" muted />
      <Input label="Story rate" prefix="$" prefixLabel="dollars" defaultValue="180" />
    </div>
  );
}

async function checkMuted(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  for (const name of ["Reel rate", "Note"]) {
    const input = canvas.getByRole("textbox", { name }) as HTMLInputElement;
    const fill = input.closest<HTMLElement>("[data-input-shell]") ?? input;
    const shell = getComputedStyle(fill);
    const ink = getComputedStyle(input).color;
    const surface = getComputedStyle(canvasElement.querySelector("[data-muted-surface]")!).backgroundColor;
    // The WMDS fill token (#efefef on white in light), not the page colour; the muted ink.
    await expect(shell.backgroundColor).toBe(tokenColor("bg-neutral", "backgroundColor"));
    await expect(shell.backgroundColor).not.toBe(tokenColor("bg-body", "backgroundColor"));
    await expect(ink).toBe(mutedColor());
    const painted = over(shell.backgroundColor, surface);
    // The value reads at 4.5:1 on the fill as painted over the surface.
    await expect(contrast(ink, painted)).toBeGreaterThanOrEqual(4.5);
    // The edge stays the control border, 3:1 on the surface around the field.
    await expect(shell.borderTopColor).toBe(tokenColor("border-border-control", "borderTopColor"));
    await expect(shell.borderTopWidth).toBe("1px");
    await expect(contrast(shell.borderTopColor, surface)).toBeGreaterThanOrEqual(3);
    // Focusable and editable, not disabled.
    await expect(input).not.toBeDisabled();
    await expect(input).not.toHaveAttribute("aria-disabled");
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await userEvent.type(input, "0");
    await expect(input.value.endsWith("0")).toBe(true);
  }
  // A field that is on keeps the surface fill and the text colour.
  const on = canvas.getByRole("textbox", { name: "Story rate" });
  await expect(getComputedStyle(on).color).not.toBe(mutedColor());
}

export const MutedLight: Story = {
  name: "Input muted (light): the fill token, the ink at 4.5:1, the edge at 3:1, focusable and editable",
  render: () => <MutedSpecimen />,
  play: async ({ canvasElement }) => checkMuted(canvasElement),
};

export const MutedDark: Story = {
  name: "Input muted (dark): the fill token, the ink at 4.5:1, the edge at 3:1, focusable and editable",
  globals: { theme: "dark" },
  render: () => <MutedSpecimen />,
  play: async ({ canvasElement }) => checkMuted(canvasElement),
};

const phoneViewports = {
  phone320: { name: "Phone 320", styles: { width: "320px", height: "720px" }, type: "mobile" as const },
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
  desktop1440: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" as const },
};

/** The PitchKit Rates widths: 100px at 320, 112px at 390, 136px from 530 (the whole pill). */
const rateWidth = "clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)";

function OuterWidthRow() {
  return (
    <div className="flex flex-wrap gap-3 p-4">
      <Input label="Reel" prefix="$" prefixLabel="dollars" fieldWidth={rateWidth} defaultValue="450" inputMode="decimal" />
      <Input label="Growth" prefix="+" suffix="%" suffixLabel="percent" fieldWidth={rateWidth} defaultValue="12" inputMode="decimal" />
      <Input label="Retainer" prefix="$" suffix="/mo" suffixLabel="per month" fieldWidth={rateWidth} defaultValue="900" inputMode="decimal" />
      <Input label="Plain" fieldWidth={rateWidth} defaultValue="7" inputMode="decimal" />
      <div data-wide-box="" className="w-[200px]">
        <Input label="Wide" suffix="%" fieldWidth="120rem" defaultValue="5" inputMode="decimal" />
      </div>
    </div>
  );
}

async function checkOuterWidth(canvasElement: HTMLElement, expected: number) {
  const canvas = within(canvasElement);
  const shellBox = (name: string) => {
    const input = canvas.getByLabelText(name);
    const shell = shellOf(input) ?? input;
    return { input, shell, box: shell.getBoundingClientRect() };
  };
  const near = (value: number) => Math.abs(value - expected) <= 0.5;
  await waitFor(() => expect(near(shellBox("Reel").box.width)).toBe(true));
  for (const name of ["Reel", "Growth", "Retainer", "Plain"]) {
    const { input, shell, box } = shellBox(name);
    // The whole pill is the length; the affixes sit inside it, the value keeps room.
    await expect(near(box.width)).toBe(true);
    for (const affix of shell.querySelectorAll<HTMLElement>("[data-input-prefix], [data-input-suffix]")) {
      const a = affix.getBoundingClientRect();
      await expect(a.left).toBeGreaterThanOrEqual(box.left);
      await expect(a.right).toBeLessThanOrEqual(box.right);
    }
    await expect(input.getBoundingClientRect().width).toBeGreaterThan(0);
    await expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth + 1);
  }
  // Never wider than the container.
  const wide = shellBox("Wide").box.width;
  await expect(wide).toBe(canvasElement.querySelector("[data-wide-box]")!.getBoundingClientRect().width);
}

export const OuterWidthAt320: Story = {
  name: "Input fieldWidth at 320: every pill 100px with its affixes inside",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: phoneViewports } },
  render: () => <OuterWidthRow />,
  play: async ({ canvasElement }) => checkOuterWidth(canvasElement, 100),
};

export const OuterWidthAt390: Story = {
  name: "Input fieldWidth at 390: every pill 112px with its affixes inside",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: phoneViewports } },
  render: () => <OuterWidthRow />,
  play: async ({ canvasElement }) => checkOuterWidth(canvasElement, 112),
};

export const OuterWidthAt1440: Story = {
  name: "Input fieldWidth at 1440: every pill 136px with its affixes inside",
  globals: { viewport: { value: "desktop1440", isRotated: false } },
  parameters: { viewport: { options: phoneViewports } },
  render: () => <OuterWidthRow />,
  play: async ({ canvasElement }) => checkOuterWidth(canvasElement, 136),
};

function StatusIconRow() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <Input label="With icon" prefix="$" defaultValue="0" status="error" aria-describedby="rate-error" />
      <Input label="Without icon" prefix="$" fieldWidth="6.25rem" defaultValue="0" status="error" statusIcon={false} aria-describedby="rate-error" />
      <Input label="Plain without icon" defaultValue="0" status="error" statusIcon={false} aria-describedby="rate-error" />
      <Input label="Loading without icon" defaultValue="0" loading statusIcon={false} />
      <p id="rate-error">Enter a rate above 0.</p>
    </div>
  );
}

export const StatusIconOff: Story = {
  name: "Input statusIcon={false}: no icon, the error edge stays, loading still spins",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: phoneViewports } },
  render: () => <StatusIconRow />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const withIcon = shellOf(canvas.getByLabelText("With icon"));
    const without = shellOf(canvas.getByLabelText("Without icon"));
    await expect(withIcon.querySelector("svg")).not.toBeNull();
    await expect(without.querySelector("svg")).toBeNull();
    // The edge keeps the status colour.
    await expect(getComputedStyle(without).borderTopColor).toBe(getComputedStyle(withIcon).borderTopColor);
    await expect(canvas.getByLabelText("Without icon")).toHaveAttribute("aria-invalid", "true");
    const plain = canvas.getByLabelText("Plain without icon");
    await expect(plain.parentElement!.querySelector("svg")).toBeNull();
    await expect(getComputedStyle(plain).borderTopColor).toBe(getComputedStyle(withIcon).borderTopColor);
    // Loading is not a status icon: the spinner and its words stay.
    const loading = canvas.getByLabelText("Loading without icon");
    await expect(loading).toHaveAttribute("aria-busy", "true");
    // The spinner waits 400ms before it draws (Loading states Y7).
    await waitFor(() => expect(loading.parentElement!.querySelector("svg")).not.toBeNull(), { timeout: 2000 });
  },
};
