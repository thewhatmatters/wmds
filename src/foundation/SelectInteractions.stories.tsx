import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileText, Feather, LayoutGrid, Moon, Sun } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Select, type SelectOption } from "../components/molecules/Select/Select";

/**
 * Browser interaction tests for **Select** placement and the trigger icon — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Select",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "fullscreen",
    viewport: {
      options: {
        mobile: { name: "390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
        narrow320: { name: "320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const themes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} data-testid="icon-pitchkit" /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} data-testid="icon-soft" /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} data-testid="icon-paper" /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} data-testid="icon-studio" /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} data-testid="icon-report" /> },
  { value: "plain", label: "Plain" },
];

function ThemeBar({ place }: { place: "bottom" | "top" }) {
  const [theme, setTheme] = useState("pitchkit");
  return (
    <div className={place === "bottom" ? "fixed inset-x-4 bottom-6 flex" : "fixed inset-x-4 top-6 flex"}>
      <Select aria-label="Kit theme" size="lg" className="min-w-0 flex-1" options={themes} value={theme} onValueChange={setTheme} />
    </div>
  );
}

/** The min-height the stylesheet gives `pointer-coarse:min-h-11` under (pointer: coarse). */
function coarseRowMinHeight(): string | null {
  const visit = (rules: CSSRuleList, coarse: boolean): string | null => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && coarse && rule.selectorText.includes("pointer-coarse\\:min-h-11")) {
        return rule.style.getPropertyValue("min-height").trim();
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

async function opensAboveInBottomBar(canvasElement: HTMLElement) {
  const trigger = within(canvasElement).getByRole("combobox", { name: "Kit theme" });
  // The bar sits 24px above the bottom of the screen, and the whole pill takes a press.
  await expect(Math.round(window.innerHeight - (trigger.parentElement as HTMLElement).getBoundingClientRect().bottom)).toBe(24);
  await expect(trigger.getBoundingClientRect().height).toBe((trigger.parentElement as HTMLElement).clientHeight);

  await userEvent.click(trigger);
  const list = await waitFor(() => within(document.body).getByRole("listbox"));
  await waitFor(() => expect(list).toHaveAttribute("data-side", "top"));
  // The pill (the trigger's shell) is what the list sits against.
  const triggerBox = (trigger.parentElement as HTMLElement).getBoundingClientRect();
  const listBox = list.getBoundingClientRect();
  expect(listBox.bottom).toBeLessThanOrEqual(triggerBox.top);
  // Against the trigger, and inside the screen.
  expect(listBox.bottom).toBeGreaterThan(triggerBox.top - 12);
  expect(listBox.top).toBeGreaterThanOrEqual(0);
  expect(listBox.right).toBeLessThanOrEqual(window.innerWidth);
  // On a touch screen every option is at least 44px tall (the Dropdown touch rule): the rows carry it, and
  // the stylesheet holds it under (pointer: coarse). This browser has a mouse, so the rule is checked, not applied.
  for (const option of within(list).getAllByRole("option")) {
    expect(option.className).toContain("pointer-coarse:min-h-11");
  }
  expect(coarseRowMinHeight()).toBe("calc(var(--spacing) * 11)");
  // Every row shows: six options fit in the room above.
  expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight + 1);

  // Keyboard and focus are the same as opening below: focus stays on the trigger, ↓ moves, Enter picks.
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await userEvent.keyboard("{ArrowDown}");
  const active = trigger.getAttribute("aria-activedescendant");
  expect(active).not.toBeNull();
  expect(document.getElementById(active ?? "")).toHaveTextContent("Soft");
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(within(document.body).queryByRole("listbox")).toBeNull());
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveTextContent("Soft");
}

export const OpensAboveAt390: Story = {
  name: "bottom bar at 390: the list opens above the trigger; keyboard unchanged",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <ThemeBar place="bottom" />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBeLessThanOrEqual(400);
    await opensAboveInBottomBar(canvasElement);
  },
};

export const OpensAboveAt320: Story = {
  name: "bottom bar at 320: the list opens above the trigger; keyboard unchanged",
  globals: { viewport: { value: "narrow320", isRotated: false } },
  render: () => <ThemeBar place="bottom" />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBeLessThanOrEqual(330);
    await opensAboveInBottomBar(canvasElement);
  },
};

export const OpensBelowWithRoom: Story = {
  name: "with room below the list opens under the trigger",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <ThemeBar place="top" />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("combobox", { name: "Kit theme" });
    await userEvent.click(trigger);
    const list = await waitFor(() => within(document.body).getByRole("listbox"));
    await waitFor(() => expect(list).toHaveAttribute("data-side", "bottom"));
    expect(list.getBoundingClientRect().top).toBeGreaterThanOrEqual(trigger.getBoundingClientRect().bottom);
    await userEvent.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  },
};

export const TriggerIcon: Story = {
  name: "the trigger shows the selected option's icon before its label",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <ThemeBar place="top" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Kit theme" });
    const icon = () => trigger.querySelector<HTMLElement>('[data-slot="select-trigger-start"]');

    // PitchKit's icon, before the label, hidden from screen readers (the label names the choice).
    const start = icon();
    expect(start).not.toBeNull();
    expect(start).toHaveAttribute("aria-hidden", "true");
    expect(within(trigger).getByTestId("icon-pitchkit")).toBeInTheDocument();
    const label = within(trigger).getByText("PitchKit");
    expect(start?.getBoundingClientRect().right ?? 0).toBeLessThanOrEqual(label.getBoundingClientRect().left);
    expect(start?.getBoundingClientRect().width).toBe(16);

    // Picking another option swaps the icon.
    await userEvent.click(trigger);
    await userEvent.click(within(document.body).getByRole("option", { name: "Studio" }));
    await waitFor(() => expect(within(trigger).getByTestId("icon-studio")).toBeInTheDocument());
    expect(within(trigger).queryByTestId("icon-pitchkit")).toBeNull();

    // An option with no start: the label alone.
    await userEvent.click(trigger);
    await userEvent.click(within(document.body).getByRole("option", { name: "Plain" }));
    await waitFor(() => expect(trigger).toHaveTextContent("Plain"));
    expect(icon()).toBeNull();
  },
};

/** Any CSS colour to [r, g, b], composited over `over`, through a canvas pixel. */
function rgbOf(css: string, over = "#ffffff"): number[] {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = over;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function contrastOf(a: number[], b: number[]) {
  const luminance = (color: number[]) => {
    const [r, g, bl] = color.map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

/** The colour of the first box-shadow layer that paints: a spread above 0 and an alpha above 0. */
function shadowColor(shadow: string) {
  const layers = [...shadow.matchAll(/((?:rgba?|oklch|oklab|color)\([^)]*\))\s+[-\d.]+px\s+[-\d.]+px\s+[-\d.]+px\s+([-\d.]+)px/g)];
  const painted = layers.find(([, color, spread]) => Number(spread) > 0 && !/,\s*0\)$|\/\s*0\)$/.test(color!));
  return painted?.[1] ?? "transparent";
}

function SoftAndOutline() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {(["light", "dark"] as const).map((scheme) => (
        <section key={scheme} data-theme={scheme} data-testid={scheme} className="flex flex-col gap-4 bg-body p-4 text-fg">
          <Select aria-label={`Outline ${scheme}`} options={themes} defaultValue="pitchkit" />
          <div className="rounded-[var(--radius-surface)] bg-surface p-2" data-testid={`${scheme}-bar`}>
            <Select appearance="soft" aria-label={`Soft ${scheme}`} options={themes} defaultValue="pitchkit" />
          </div>
          <div className="flex flex-col gap-2 rounded-[var(--radius-surface)] bg-surface p-4" data-testid={`${scheme}-card`}>
            <p>Paid usage, perpetual</p>
            <p>Paid usage, 12 months</p>
            <p>Whitelisting, 30 days</p>
          </div>
        </section>
      ))}
    </div>
  );
}

export const SoftTrigger: Story = {
  name: "appearance soft: a filled pill, no border or chevron, still a 44px listbox trigger; a 3:1 focus ring on keyboard focus only",
  render: () => <SoftAndOutline />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const scheme of ["light", "dark"] as const) {
      const soft = canvas.getByRole("combobox", { name: `Soft ${scheme}` });
      const outline = canvas.getByRole("combobox", { name: `Outline ${scheme}` });
      const softShell = soft.parentElement!;
      const outlineShell = outline.parentElement!;
      // Defaults unchanged: the outline pill keeps its border and chevron.
      await expect(getComputedStyle(outlineShell).borderTopWidth).toBe("1px");
      await expect(outline.querySelectorAll("svg")).toHaveLength(2);
      // Soft: no border, no shadow, the muted fill; the leading icon, no chevron.
      const shell = getComputedStyle(softShell);
      await expect(shell.borderTopWidth).toBe("0px");
      await expect(shell.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
      await expect(soft.querySelectorAll("svg")).toHaveLength(1);
      await expect(soft.querySelector('[data-slot="select-trigger-start"] svg')).not.toBeNull();
      await expect(Math.round(softShell.getBoundingClientRect().height)).toBe(44);
      // It still announces a list.
      await expect(soft).toHaveAttribute("aria-haspopup", "listbox");
      await expect(soft).toHaveAttribute("aria-expanded", "false");
      // Keyboard focus (Tab from the outline select) draws the inset ring: 3:1 on the fill and on the bar around it.
      outline.focus();
      await userEvent.tab();
      await expect(soft).toHaveFocus();
      const bar = rgbOf(getComputedStyle(canvas.getByTestId(`${scheme}-bar`)).backgroundColor);
      const fill = rgbOf(getComputedStyle(softShell).backgroundColor, `rgb(${bar.join(",")})`);
      // The ring fades in on the fast tier: wait for it to settle.
      await waitFor(
        () => {
          const ring = shadowColor(getComputedStyle(softShell).boxShadow);
          expect(contrastOf(rgbOf(ring, `rgb(${fill.join(",")})`), fill)).toBeGreaterThanOrEqual(3);
          expect(contrastOf(rgbOf(ring, `rgb(${bar.join(",")})`), bar)).toBeGreaterThanOrEqual(3);
        },
        { timeout: 2000 },
      );
      // Open: aria-expanded follows, and the menu's edge holds 3:1 on the white card and on its own fill.
      // A tap or click opens the menu without the ring: it is for keyboard focus only.
      soft.blur();
      await userEvent.click(soft);
      await waitFor(() => expect(soft).toHaveAttribute("aria-expanded", "true"));
      await new Promise((resolve) => setTimeout(resolve, 300));
      // The ring follows :focus-visible, not focus or the open menu: a real tap or click leaves it off (a test's
      // synthetic click can't clear the browser's keyboard modality, so assert the pairing).
      const ringOn = shadowColor(getComputedStyle(softShell).boxShadow) !== "transparent";
      await expect(ringOn).toBe(soft.matches(":focus-visible"));
      await expect(softShell.className).not.toMatch(/focus-within:|data-\[open=true\]:/);
      const menu = await within(document.body).findByRole("listbox");
      const card = rgbOf(getComputedStyle(canvas.getByTestId(`${scheme}-card`)).backgroundColor);
      const panel = rgbOf(getComputedStyle(menu).backgroundColor, `rgb(${card.join(",")})`);
      const edge = rgbOf(getComputedStyle(menu).borderTopColor, `rgb(${panel.join(",")})`);
      await expect(getComputedStyle(menu).borderTopWidth).toBe("1px");
      await expect(contrastOf(edge, card)).toBeGreaterThanOrEqual(3);
      await expect(contrastOf(edge, panel)).toBeGreaterThanOrEqual(3);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(soft).toHaveAttribute("aria-expanded", "false"));
      soft.blur();
    }
  },
};
