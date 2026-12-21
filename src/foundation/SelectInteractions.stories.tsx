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
