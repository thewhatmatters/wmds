import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import { Tab } from "../components/organisms/Tab/Tab";

/** The Tab key and a **Tab.Group** with no selected tab. Run via `npm run test:interactions`. */
const onValueChange = fn();

function Pages({ initial, disabled = [] }: { initial: string; disabled?: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <button type="button">Before</button>
      <Tab.Group
        aria-label="Pages"
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
      >
        {["Overview", "Pitches", "Rates"].map((label) => (
          <Tab key={label} value={label.toLowerCase()} disabled={disabled.includes(label)}>
            {label}
          </Tab>
        ))}
      </Tab.Group>
      <button type="button">After</button>
    </div>
  );
}

const meta = {
  title: "Internal/Interactions/Tab with nothing selected",
  component: Pages,
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
  beforeEach: () => {
    onValueChange.mockClear();
  },
} satisfies Meta<typeof Pages>;

export default meta;
type Story = StoryObj<typeof meta>;
type Canvas = Parameters<NonNullable<Story["play"]>>[0]["canvas"];

/** Tab from the control before the group reaches `name` alone, then leaves the group; Shift+Tab comes back to it. */
async function expectOneStop(canvas: Canvas, name: string) {
  const tab = canvas.getByRole("tab", { name });
  canvas.getByRole("button", { name: "Before" }).focus();
  await userEvent.tab();
  await expect(tab).toHaveFocus();
  await userEvent.tab();
  await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect(tab).toHaveFocus();
  // Reaching a tab selects nothing.
  await expect(onValueChange).not.toHaveBeenCalled();
}

const selected = (canvas: Canvas) =>
  canvas.getAllByRole("tab").filter((tab) => tab.getAttribute("aria-selected") === "true").map((tab) => tab.textContent);

export const NothingSelected: Story = {
  args: { initial: "" },
  play: async ({ canvas }) => {
    await expectOneStop(canvas, "Overview");
    await expect(selected(canvas)).toEqual([]);
    // The arrows go on from there, and select the tab they reach, as they do from a selected tab.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Pitches" })).toHaveFocus();
    await expect(onValueChange.mock.calls).toEqual([["pitches"]]);
    await expect(selected(canvas)).toEqual(["Pitches"]);
  },
};

export const FirstTabDisabled: Story = {
  args: { initial: "", disabled: ["Overview"] },
  play: async ({ canvas }) => {
    await expectOneStop(canvas, "Pitches");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Rates" })).toHaveFocus();
    await expect(onValueChange.mock.calls).toEqual([["rates"]]);
  },
};

/** The page is none of the tabs: an account page under the app's tabs. */
export const ValueMatchesNoTab: Story = {
  args: { initial: "account" },
  play: async ({ canvas }) => {
    await expectOneStop(canvas, "Overview");
    await expect(selected(canvas)).toEqual([]);
  },
};

export const NormalSelection: Story = {
  args: { initial: "pitches" },
  play: async ({ canvas }) => {
    await expectOneStop(canvas, "Pitches");
    await expect(canvas.getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    await userEvent.keyboard("{ArrowRight}");
    await expect(onValueChange.mock.calls).toEqual([["rates"]]);
    await expect(canvas.getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
  },
};
