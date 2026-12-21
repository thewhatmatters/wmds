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
    // Said under the field in live text, once.
    const tooLong = canvas.getByText("1 character too long. Shorten it to save.");
    expect(tooLong).toBeVisible();
    expect(tooLong).toHaveAttribute("aria-live", "polite");
    expect(field).toHaveAccessibleDescription("15 of 14 1 character too long. Shorten it to save.");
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
    expect(field).toHaveFocus();
    expect(root).not.toHaveAttribute("aria-busy");
    // The failure is said under the open field, as live text, and describes the field.
    const said = canvas.getByText("Couldn't save. Try again.");
    expect(said).toHaveAttribute("aria-live", "polite");
    expect(field).toHaveAccessibleDescription("Couldn't save. Try again.");
    await waitFor(() => expect(states).toEqual(["editing", "saving", "error"]));
    // Escape after a failure: the saved text comes back, nothing is kept.
    await userEvent.keyboard("{Escape}");
    await canvas.findByRole("button", { name: "Intro: Slow food." });
  },
};

const box = (element: Element) => element.getBoundingClientRect();
const pad = (element: Element) => {
  const style = getComputedStyle(element);
  return [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat);
};

export const TextStaysPut: Story = {
  name: "the text sits in the same place at rest and editing, with equal room on all four sides",
  render: () => (
    <div className="flex flex-col gap-10">
      <Harness initial="Slow food from Austin." multiline maxLength={160} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const wrapper = canvasElement.querySelector('[data-testid="wrapper"]')!;
    const read = canvas.getByRole("button", { name: /^Intro:/ });
    const [rt, rr, rb, rl] = pad(read);
    // Four equal insets at rest (the well), and the text's top-left at the wrapper's top-left.
    expect(new Set([rt, rr, rb, rl]).size).toBe(1);
    expect(rt).toBe(8);
    const restText = { x: box(read).left + rl, y: box(read).top + rt };
    const restHeight = box(read).height;
    expect(Math.abs(restText.x - box(wrapper).left)).toBeLessThan(0.5);
    expect(Math.abs(restText.y - box(wrapper).top)).toBeLessThan(0.5);

    await userEvent.click(read);
    const field = canvas.getByRole("textbox", { name: "Intro" });
    const [ft, fr, fb, fl] = pad(field);
    expect([ft, fr, fb, fl]).toEqual([rt, rr, rb, rl]);
    const editText = { x: box(field).left + fl, y: box(field).top + ft };
    expect(Math.abs(editText.x - restText.x)).toBeLessThan(0.5);
    expect(Math.abs(editText.y - restText.y)).toBeLessThan(0.5);
    // No extra room under the last line: the box is the text's lines plus the inset, top and bottom.
    const lineHeight = parseFloat(getComputedStyle(field).lineHeight);
    const contentHeight = box(field).height - ft - fb;
    expect(Math.abs(contentHeight - lineHeight)).toBeLessThan(1);
    expect(Math.abs(box(field).height - restHeight)).toBeLessThan(1);
  },
};

export const LimitOnlyHasNoAmber: Story = {
  name: "a field with only a limit counts from 80% in the muted tone, then turns to error — never amber",
  render: () => <Harness initial={"a".repeat(7)} maxLength={10} />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /^Intro: a+$/ }));
    const field = canvas.getByRole("textbox", { name: "Intro" });
    expect(canvas.queryByText(/of 10/)).toBeNull();
    await userEvent.keyboard("a");
    const muted = getComputedStyle(canvas.getByText("8 of 10")).color;
    await userEvent.keyboard("aa");
    expect(getComputedStyle(canvas.getByText("10 of 10")).color).toBe(muted);
    await userEvent.keyboard("aaa");
    const counter = canvas.getByText("13 of 10");
    const error = getComputedStyle(canvas.getByText("3 characters too long. Shorten it to save.")).color;
    expect(getComputedStyle(counter).color).toBe(error);
    expect(error).not.toBe(muted);
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(canvas.queryByText(/still saves/)).toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(saves).not.toHaveBeenCalled();
  },
};

export const EscapeRestoresExactly: Story = {
  name: "Escape cancels and puts back the text exactly as it was, line breaks included",
  render: () => <Harness initial={"Line one.\nLine two."} multiline />,
  play: async ({ canvas }) => {
    saves.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: /^Intro:/ }));
    await userEvent.keyboard("{Backspace}{Backspace}{Backspace} changed{Shift>}{Enter}{/Shift}more");
    await userEvent.keyboard("{Escape}");
    expect(saves).not.toHaveBeenCalled();
    const read = await canvas.findByRole("button", { name: /^Intro:/ });
    expect(read.textContent).toBe("Intro: Line one.\nLine two.");
    await waitFor(() => expect(read).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    expect((canvas.getByRole("textbox", { name: "Intro" }) as HTMLTextAreaElement).value).toBe("Line one.\nLine two.");
  },
};

/** Hover changes nothing by default; `hoverHint` adds only colour and the text cursor, never a box change. */
export const HoverHintIsOptIn: Story = {
  render: () => (
    <div className="flex max-w-[36rem] flex-col gap-6">
      <div className="type-lead text-fg">
        <InlineEdit label="Plain" value="Hover changes nothing." onSave={() => undefined} />
      </div>
      <div className="type-lead text-fg">
        <InlineEdit label="Hinted" hoverHint value="Hover shows the well." onSave={() => undefined} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByRole("button", { name: /^Plain:/ });
    const hinted = canvas.getByRole("button", { name: /^Hinted:/ });
    // Default: no hover rule at all, and the ordinary cursor.
    expect([...plain.classList].some((name) => name.startsWith("hover:"))).toBe(false);
    expect(getComputedStyle(plain).cursor).toBe("default");
    expect(getComputedStyle(plain).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // hoverHint: the well on hover and the text cursor.
    expect(hinted.classList.contains("hover:bg-ghost-hover")).toBe(true);
    expect(getComputedStyle(hinted).cursor).toBe("text");
    // Same box either way: the hint adds no size, padding or margin.
    const keys = ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "marginTop", "marginLeft", "borderTopWidth"] as const;
    for (const key of keys) expect(getComputedStyle(hinted)[key]).toBe(getComputedStyle(plain)[key]);
  },
};
