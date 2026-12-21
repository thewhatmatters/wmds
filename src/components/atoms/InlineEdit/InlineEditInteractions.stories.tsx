import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { InlineEdit, type InlineEditProps, type InlineEditState } from "./InlineEdit";

/**
 * Browser interaction tests for InlineEdit — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/InlineEdit",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const saves = fn();
const states: InlineEditState[] = [];

function Harness(props: Partial<InlineEditProps> & { initial: string; wrapper?: string; slow?: boolean; reject?: boolean }) {
  const { initial, wrapper = "type-lead text-fg", slow, reject, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <div className="flex max-w-[36rem] flex-col gap-6">
      <button type="button">Before</button>
      <div className={wrapper} data-testid="wrapper">
        <InlineEdit
          label="Intro"
          value={value}
          onSave={async (next) => {
            saves(next);
            if (slow) await new Promise((resolve) => setTimeout(resolve, 150));
            if (reject) throw new Error("offline");
            setValue(next);
          }}
          onStateChange={(state) => states.push(state)}
          {...rest}
        />
      </div>
      <button type="button">After</button>
    </div>
  );
}

const sameType = (a: Element, b: Element) => {
  const x = getComputedStyle(a);
  const y = getComputedStyle(b);
  for (const property of ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "color"] as const) {
    expect(x[property]).toBe(y[property]);
  }
};

export const KeepsTheTextsType: Story = {
  name: "read state and field inherit the surrounding type, with no border and a focus ring",
  render: () => <Harness initial="Slow food from Austin." wrapper="type-display-3 text-muted" />,
  play: async ({ canvas, canvasElement }) => {
    const wrapper = canvasElement.querySelector('[data-testid="wrapper"]')!;
    const read = canvas.getByRole("button", { name: "Intro: Slow food from Austin." });
    expect(read).toHaveAccessibleDescription("Press Enter to edit");
    sameType(read, wrapper);
    // The well hides at rest: no fill, no border.
    expect(getComputedStyle(read).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(read).borderTopWidth).toBe("0px");
    // The text doesn't move: the well's padding is cancelled by a negative margin.
    const textLeft = read.getBoundingClientRect().left + parseFloat(getComputedStyle(read).paddingLeft);
    expect(Math.abs(textLeft - wrapper.getBoundingClientRect().left)).toBeLessThan(0.5);

    await userEvent.click(read);
    const field = canvas.getByRole("textbox", { name: "Intro" });
    expect(field).toHaveFocus();
    sameType(field, wrapper);
    expect(getComputedStyle(field).borderTopWidth).toBe("0px");
    expect(getComputedStyle(field).boxShadow).not.toBe("none");
  },
};

export const EnterSavesEscapeRestores: Story = {
  name: "Enter opens and saves, Escape puts the text back, focus returns to the text",
  render: () => <Harness initial="Slow food." />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.tab();
    await userEvent.tab();
    const read = canvas.getByRole("button", { name: "Intro: Slow food." });
    expect(read).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(read).backgroundColor).not.toBe("rgba(0, 0, 0, 0)"));
    await userEvent.keyboard("{Enter}");
    const field = canvas.getByRole("textbox", { name: "Intro" }) as HTMLInputElement;
    expect(field).toHaveFocus();
    expect(field.selectionStart).toBe(field.value.length);
    await userEvent.keyboard(" Every Sunday.");
    await userEvent.keyboard("{Enter}");
    expect(saves).toHaveBeenCalledWith("Slow food. Every Sunday.");
    const saved = await canvas.findByRole("button", { name: "Intro: Slow food. Every Sunday." });
    await waitFor(() => expect(saved).toHaveFocus());

    // Escape: the typed text goes, nothing saves, focus comes back.
    saves.mockClear();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" Nope");
    await userEvent.keyboard("{Escape}");
    expect(saves).not.toHaveBeenCalled();
    const restored = await canvas.findByRole("button", { name: "Intro: Slow food. Every Sunday." });
    await waitFor(() => expect(restored).toHaveFocus());
  },
};

export const BlurSaves: Story = {
  name: "leaving the field saves a change and leaves focus where it went; no change, no save",
  render: () => <Harness initial="Slow food." multiline />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Intro: Slow food." }));
    await userEvent.tab();
    expect(saves).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Intro: Slow food." }));
    await userEvent.keyboard(" Sundays.");
    await userEvent.click(canvas.getByRole("button", { name: "After" }));
    expect(saves).toHaveBeenCalledWith("Slow food. Sundays.");
    await canvas.findByRole("button", { name: "Intro: Slow food. Sundays." });
    expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
  },
};

export const MultilineGrows: Story = {
  name: "multiline: Shift+Enter adds a line and the field grows; Enter saves",
  render: () => <Harness initial="One line." multiline />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Intro: One line." }));
    const field = canvas.getByRole("textbox", { name: "Intro" });
    expect(field.tagName).toBe("TEXTAREA");
    const before = field.getBoundingClientRect().height;
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}Two lines.");
    await waitFor(() => expect(field.getBoundingClientRect().height).toBeGreaterThan(before + 10));
    expect(getComputedStyle(field).overflowY).toBe("hidden");
    await userEvent.keyboard("{Enter}");
    expect(saves).toHaveBeenCalledWith("One line.\nTwo lines.");
  },
};

export const CounterTargetAndLimit: Story = {
  name: "counter from 80% of the target; warning past it still saves; error past the limit blocks the save",
  render: () => <Harness initial={"a".repeat(7)} target={10} maxLength={14} />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /^Intro: a+$/ }));
    const field = canvas.getByRole("textbox", { name: "Intro" });
    expect(canvas.queryByText(/of 10/)).toBeNull();
    await userEvent.keyboard("a");
    expect(canvas.getByText("8 of 10")).toBeVisible();
    expect(field).toHaveAccessibleDescription("8 of 10");
    // Past the soft target: warning tone, announced once, still saves.
    await userEvent.keyboard("aaa");
    const counter = canvas.getByText("11 of 10");
    await waitFor(() => expect(canvasElementText(field)).toContain("Over 10. It still saves."));
    expect(getComputedStyle(counter).color).not.toBe(getComputedStyle(field).color);
    // Past the hard limit: error tone, the reason, aria-invalid, Enter doesn't save.
    await userEvent.keyboard("aaaa");
    expect(field).toHaveAttribute("aria-invalid", "true");
    // Shown under the field (and announced once from a hidden live region).
    expect(canvas.getAllByText("1 too long. Shorten it to save.")[0]).toBeVisible();
    expect(field).toHaveAccessibleDescription("15 of 14 1 too long. Shorten it to save.");
    await userEvent.keyboard("{Enter}");
    expect(saves).not.toHaveBeenCalled();
    expect(field).toBeInTheDocument();
    // Back under: it saves, past the target.
    await userEvent.keyboard("{Backspace}{Enter}");
    expect(saves).toHaveBeenCalledWith("a".repeat(14));
  },
};

const canvasElementText = (field: Element) => field.closest('[data-slot="inline-edit"]')!.textContent ?? "";

export const BusyAndFailedSave: Story = {
  name: "a slow save is busy; a rejected save keeps the field open with the typed text",
  render: () => <Harness initial="Slow food." slow reject />,
  play: async ({ canvas, canvasElement }) => {
    states.length = 0;
    await userEvent.click(canvas.getByRole("button", { name: "Intro: Slow food." }));
    await userEvent.keyboard(" Sundays.{Enter}");
    const root = canvasElement.querySelector('[data-slot="inline-edit"]')!;
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(canvas.getByRole("textbox", { name: "Intro" })).toHaveAttribute("readonly");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "error"));
    const field = canvas.getByRole("textbox", { name: "Intro" }) as HTMLInputElement;
    expect(field.value).toBe("Slow food. Sundays.");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(root).not.toHaveAttribute("aria-busy");
    await waitFor(() => expect(states).toEqual(["editing", "saving", "error"]));
  },
};
