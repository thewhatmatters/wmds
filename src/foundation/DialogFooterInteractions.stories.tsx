import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Field } from "../components/molecules/Field/Field";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * **Dialog.Footer** and **AlertDialog** on a small phone at 200% text: every label stays inside its button and every
 * word on its line. At 100% the row is as before. On touch the 36px buttons take taps 44px tall (real taps in both
 * browsers: `npm run check:touch-targets`).
 */
const meta = {
  title: "Internal/Interactions/Dialog footer",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
        wide: { name: "1024 × 768", styles: { width: "1024px", height: "768px" }, type: "desktop" },
      },
    },
  },
} satisfies Meta;

export default meta;

interface FixtureProps {
  alert?: boolean;
  start?: boolean;
  disabled?: boolean;
  label?: string;
  /** Fills the screen below 640px. */
  full?: boolean;
  /** Fields in the body. */
  fields?: number;
  cancel?: boolean;
  /** A third action before Cancel. */
  extra?: string;
}

type Story = StoryObj<FixtureProps>;

function Fixture({ alert = false, start = false, disabled = false, label = "Save", full = false, fields = 0, cancel = true, extra }: FixtureProps) {
  const [open, setOpen] = useState(true);
  if (alert) {
    return (
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Connect Instagram again?"
        description="Your kit keeps the numbers it has until then."
        confirmLabel="Disconnect"
        showClose
        onConfirm={() => setOpen(false)}
      />
    );
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Content title="Rates" phone={full ? "full" : "card"}>
        <Dialog.Body>
          <p className="m-0">Brands see these.</p>
          {Array.from({ length: fields }, (_, index) => (
            <Field key={index} label={`Rate ${index + 1}`} htmlFor={`rate-${index}`}>
              <Input id={`rate-${index}`} aria-label={`Rate ${index + 1}`} />
            </Field>
          ))}
        </Dialog.Body>
        <Dialog.Footer
          start={
            start ? (
              <>
                <IconButton size="sm" role="ghost" aria-label="Previous" icon={<ChevronLeft />} />
                <IconButton size="sm" role="ghost" aria-label="Next" icon={<ChevronRight />} />
              </>
            ) : undefined
          }
          cancel={cancel}
          primary={{ label, disabled, disabledReason: disabled ? "Add a rate first" : undefined }}
        >
          {extra != null ? (
            <Button size="sm" role="ghost">
              {extra}
            </Button>
          ) : null}
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}

const overlay = () => document.querySelector<HTMLElement>("[role=dialog], [role=alertdialog]")!;
const footer = () => overlay().querySelector<HTMLElement>("footer")!;
const button = (name: string) => [...footer().querySelectorAll("button")].find((node) => node.textContent === name)!;

/** The drawn text's box, one rect per line. */
function textLines(node: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()].filter((rect) => rect.width > 0);
}

function labelInside(node: HTMLElement) {
  const box = node.getBoundingClientRect();
  // A word wider than the room between the paddings may run into them, never up to the edge.
  for (const line of textLines(node.querySelector("span")!)) {
    expect(line.left).toBeGreaterThanOrEqual(box.left + 12);
    expect(line.right).toBeLessThanOrEqual(box.right - 12);
    expect(line.top).toBeGreaterThanOrEqual(box.top);
    expect(line.bottom).toBeLessThanOrEqual(box.bottom);
  }
  // A pill, not a circle.
  expect(box.width).toBeGreaterThan(box.height * 1.2);
}

/** Every word of the element is drawn on one line. */
function wordsWhole(element: HTMLElement) {
  const text = element.firstChild as Text;
  for (const match of text.data.matchAll(/\S+/g)) {
    const range = document.createRange();
    range.setStart(text, match.index);
    range.setEnd(text, match.index + match[0].length);
    expect(new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size, match[0]).toBe(1);
  }
}

async function shown() {
  await waitFor(() => expect(overlay()).not.toBeNull());
  await waitFor(() => {
    for (let node: HTMLElement | null = overlay(); node != null; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  }, { timeout: 3000 });
  await new Promise((resolve) => setTimeout(resolve, 300));
}

async function at200(run: () => Promise<void> | void) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = "200%";
  try {
    await new Promise((resolve) => setTimeout(resolve, 100));
    await run();
  } finally {
    root.style.fontSize = before;
  }
}

const story = (name: string, viewport: "small" | "phone" | "wide", args: FixtureProps, play: () => Promise<void>): Story => ({
  name,
  args,
  globals: { viewport: { value: viewport, isRotated: false } },
  render: (props) => <Fixture {...props} />,
  play: async () => {
    await shown();
    await play();
  },
});

const stacked = (last: string) => () =>
  at200(() => {
    const [top, under] = [button("Cancel"), button(last)];
    labelInside(top);
    labelInside(under);
    expect(under.getBoundingClientRect().top).toBeGreaterThan(top.getBoundingClientRect().bottom);
    expect(under.getBoundingClientRect().width).toBeCloseTo(top.getBoundingClientRect().width, 0);
    const box = footer().getBoundingClientRect();
    const style = getComputedStyle(footer());
    expect(top.getBoundingClientRect().width).toBeCloseTo(box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), 0);
  });

/** The width the actions share: the footer less its padding. */
const rowWidth = () => {
  const style = getComputedStyle(footer());
  return footer().getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
};

/** Side by side: equal halves of the row, both labels whole and on one line. */
const sideBySide = (last: string) => () =>
  at200(() => {
    const [first, second] = [button("Cancel"), button(last)];
    for (const node of [first, second]) {
      labelInside(node);
      expect(textLines(node.querySelector("span")!)).toHaveLength(1);
    }
    const [left, right] = [first.getBoundingClientRect(), second.getBoundingClientRect()];
    expect(left.top).toBe(right.top);
    expect(left.width).toBeCloseTo(right.width, 0);
    expect(left.width + right.width + (right.left - left.right)).toBeCloseTo(rowWidth(), 0);
    // In view, whatever the form's length.
    expect(right.bottom).toBeLessThanOrEqual(window.innerHeight);
  });

export const Large320 = story("card at 320, 200%: Cancel does not fit half the row, so they go under each other", "small", {}, stacked("Save"));
export const Large390 = story("card at 390, 200%: Cancel and Save fit their halves and stay side by side", "phone", {}, sideBySide("Save"));
export const LargeFull320 = story("full screen at 320, 200%: side by side, and Save stays in view under a long form", "small", { full: true, fields: 12 }, sideBySide("Save"));
export const LargeFull320Long = story("full screen at 320, 200%: a longer label does not fit its half, so they stack", "small", { full: true, label: "Disconnect Instagram" }, stacked("Disconnect Instagram"));
export const LargeFull320Disabled = story("full screen at 320, 200%: a disabled primary with a reason takes the same half", "small", { full: true, disabled: true }, sideBySide("Save"));
export const LargeOne = story("full screen at 320, 200%: one action takes the row", "small", { full: true, cancel: false }, () =>
  at200(() => {
    labelInside(button("Save"));
    expect(button("Save").getBoundingClientRect().width).toBeCloseTo(rowWidth(), 0);
  }),
);
export const LargeThree = story("full screen at 320, 200%: three actions, no label cut", "small", { full: true, extra: "Clear" }, () =>
  at200(() => {
    for (const name of ["Clear", "Cancel", "Save"]) labelInside(button(name));
    const [clear, cancel, save] = ["Clear", "Cancel", "Save"].map((name) => button(name).getBoundingClientRect());
    expect(clear.top).toBe(cancel.top);
    expect(save.top).toBeGreaterThan(cancel.bottom);
    expect(save.width).toBeCloseTo(rowWidth(), 0);
  }),
);
export const LargeLongLabel = story("320 at 200%: a long label wraps inside its button", "small", { label: "Save and send" }, stacked("Save and send"));
export const LargeDisabled = story("320 at 200%: a disabled primary with a reason is as wide", "small", { disabled: true }, stacked("Save"));
export const LargeStart = story("320 at 200%: with previous and next, the actions take a row of their own", "small", { start: true }, async () => {
  await stacked("Save")();
  await at200(() => {
    const next = footer().querySelector("[aria-label=Next]")!.getBoundingClientRect();
    expect(button("Cancel").getBoundingClientRect().top).toBeGreaterThanOrEqual(next.bottom);
  });
});

/** At 100% nothing changes: one row, equal shares of 44px. */
const oneRow = async () => {
  const [cancel, save] = [button("Cancel").getBoundingClientRect(), button("Save").getBoundingClientRect()];
  expect(cancel.top).toBe(save.top);
  expect(cancel.height).toBe(44);
  expect(save.height).toBe(44);
  expect(cancel.width).toBeCloseTo(save.width, 0);
  expect(save.left - cancel.right).toBeCloseTo(8, 0);
};
export const Normal320 = story("320 at 100%: one row, as before", "small", {}, oneRow);
export const Normal320Start = story("320 at 100% with previous and next: one row, as before", "small", { start: true }, oneRow);

export const AlertLarge = story("alert dialog, 320 at 200%: Dialog's 16px sides, words and labels whole", "small", { alert: true }, () =>
  at200(() => {
    const title = overlay().querySelector("h2")!;
    wordsWhole(title);
    labelInside(button("Cancel"));
    labelInside(button("Disconnect"));
    const panel = title.closest("[data-dialog-scroll]")!.parentElement!.getBoundingClientRect();
    expect(button("Cancel").getBoundingClientRect().left - panel.left).toBeCloseTo(32, 0);
  }),
);
export const AlertNormal = story("alert dialog, 320 at 100%: 24px sides, as before", "small", { alert: true }, async () => {
  const panel = overlay().querySelector("[data-dialog-scroll]")!.parentElement!.getBoundingClientRect();
  expect(button("Cancel").getBoundingClientRect().left - panel.left).toBeCloseTo(24, 0);
});

/** Runs with every `(pointer: coarse)` rule on: the test browser has a mouse. */
async function onTouch(run: () => void) {
  const changed: Array<[MediaList, string]> = [];
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.includes("pointer: coarse")) {
        changed.push([rule.media, rule.media.mediaText]);
        rule.media.mediaText = rule.media.mediaText.replace("(pointer: coarse)", "(min-width: 0px)");
      }
      if ("cssRules" in rule) visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
  try {
    expect(changed.length).toBeGreaterThan(0);
    run();
  } finally {
    for (const [media, text] of changed) media.mediaText = text;
  }
}

export const Touch = story("1024 on touch: the 36px buttons take taps 44px tall, drawn the same", "wide", { start: true }, async () => {
  const buttons = [...footer().querySelectorAll("button")];
  expect(buttons).toHaveLength(4);
  const boxes = buttons.map((node) => node.getBoundingClientRect());
  const above = (index: number, by: number) => {
    const box = boxes[index];
    return document.elementFromPoint(box.left + box.width / 2, by < 0 ? box.top + by : box.bottom + by);
  };
  buttons.forEach((node, index) => {
    expect(boxes[index].height).toBe(36);
    // With a mouse: only its own box.
    expect(node.contains(above(index, -3))).toBe(false);
  });
  await onTouch(() => {
    buttons.forEach((node, index) => {
      expect(node.contains(above(index, -3))).toBe(true);
      expect(node.contains(above(index, 3))).toBe(true);
      expect(node.getBoundingClientRect().height).toBe(36);
    });
  });
});
