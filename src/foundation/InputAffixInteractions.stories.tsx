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

/** The inset the stylesheet gives `pointer-coarse:-inset-*` under (pointer: coarse), applied by hand: this browser has a mouse. */
function coarseInset(token: string): string | null {
  const visit = (rules: CSSRuleList, coarse: boolean): string | null => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && coarse && rule.selectorText.includes(`pointer-coarse\\:${token}`)) {
        return rule.style.getPropertyValue("inset").trim();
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
      <Switch size="sm" label="Small with a label" />
      <Switch size="sm" label="Small, label hidden" labelHidden />
      <Switch size="md" label="Medium, label hidden" labelHidden />
    </div>
  );
}

export const SwitchTouchTapArea: Story = {
  name: "Switch: 44 × 44px tap area on touch, centred on the track; mouse unchanged",
  render: () => <SwitchFixture />,
  play: async ({ canvas }) => {
    for (const [name, token, box] of [
      ["Small with a label", "-inset-2", 28],
      ["Small, label hidden", "-inset-2", 28],
      ["Medium, label hidden", "-inset-1", 36],
    ] as const) {
      const input = canvas.getByRole("switch", { name });
      const hit = input.parentElement!;
      // Mouse: the input fills the hit box, as before.
      expect(Math.round(input.getBoundingClientRect().width)).toBe(box);
      expect(Math.round(hit.getBoundingClientRect().height)).toBe(box);
      expect(input.className).toContain(`pointer-coarse:${token}`);
      // Touch: the stylesheet's coarse rule, applied by hand.
      const inset = coarseInset(token);
      expect(inset).not.toBeNull();
      input.style.inset = inset!;
      input.style.width = "auto";
      input.style.height = "auto";
      const area = input.getBoundingClientRect();
      const track = hit.getBoundingClientRect();
      expect(Math.round(area.width)).toBe(44);
      expect(Math.round(area.height)).toBe(44);
      expect(Math.abs(area.left + area.width / 2 - (track.left + track.width / 2))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(area.top + area.height / 2 - (track.top + track.height / 2))).toBeLessThanOrEqual(0.5);
      // A tap just inside the layer, above the box (7px for sm, 3px for md), lands on the switch and toggles it.
      const before = (input as HTMLInputElement).checked;
      const target = document.elementFromPoint(track.left + track.width / 2, track.top - ((44 - box) / 2 - 1));
      expect(target).toBe(input);
      await userEvent.click(input);
      expect((input as HTMLInputElement).checked).toBe(!before);
      input.style.inset = "";
      input.style.width = "";
      input.style.height = "";
    }
    // The row keeps its height.
    const row = canvas.getByRole("switch", { name: "Small with a label" }).closest("label")!;
    expect(Math.round(row.getBoundingClientRect().height)).toBe(28);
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
