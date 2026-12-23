import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import type { ButtonStatus } from "../components/atoms/Button/buttonStatusStyles";
import { Field } from "../components/molecules/Field/Field";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import { Notice } from "../components/molecules/Notice/Notice";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { onTouch } from "../storybook/onTouch";
import { phaseBus } from "./phaseBus";

const { usePhase, send, reset } = phaseBus<ButtonStatus>("wmds-save-phase", "idle");

/**
 * **Dialog.Footer** and **AlertDialog** on a small phone at 200% text: every label stays inside its button and every
 * word on its line. At 100% the row is as before. The buttons are 44px high at every width.
 */
const meta = {
  title: "Internal/Interactions/Dialog footer",
  tags: ["test", "!dev", "!autodocs"],
  beforeEach: reset,
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
        large: { name: "430 × 932", styles: { width: "430px", height: "932px" }, type: "mobile" },
        desk: { name: "1440 × 900", styles: { width: "1440px", height: "900px" }, type: "desktop" },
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
  label?: ReactNode;
  /** Fills the screen below 640px. */
  full?: boolean;
  /** Fields in the body. */
  fields?: number;
  cancel?: boolean;
  /** The app changes the label itself while it saves, as well as the status. */
  pending?: string;
  /** The alert's Cancel. */
  keep?: string;
  /** The alert as a bottom sheet on phones. */
  sheet?: boolean;
  /** A third action before Cancel. */
  extra?: string;
  /** The save goes through its phases: as the footer's `primary`, or a **Button** `status` of the app's own. */
  saves?: "primary" | "status";
}

type Story = StoryObj<FixtureProps>;

function Fixture({ alert = false, start = false, disabled = false, label = "Save", full = false, fields = 0, cancel = true, pending, keep, sheet = false, extra, saves }: FixtureProps) {
  const [open, setOpen] = useState(true);
  const [phase, setPhase] = usePhase();
  const shownLabel = pending != null && phase === "loading" ? pending : label;
  if (alert) {
    return (
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Connect Instagram again?"
        description="Your kit keeps the numbers it has until then."
        confirmLabel={saves != null && typeof shownLabel === "string" ? shownLabel : "Disconnect"}
        confirmStatus={saves != null && phase === "loading" ? "loading" : undefined}
        cancelLabel={keep}
        placement={sheet ? "sheet-on-mobile" : undefined}
        showClose
        onConfirm={() => (saves != null ? setPhase("loading") : setOpen(false))}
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
                <IconButton role="ghost" aria-label="Previous" icon={<ChevronLeft />} />
                <IconButton role="ghost" aria-label="Next" icon={<ChevronRight />} />
              </>
            ) : undefined
          }
          cancel={cancel}
          primary={
            saves === "status"
              ? undefined
              : {
                  label: shownLabel,
                  // Saved: nothing is left to save, so the button is off, with its reason.
                  disabled: disabled || (saves != null && phase === "success"),
                  disabledReason: disabled ? "Add a rate first" : saves != null ? "Nothing has changed yet" : undefined,
                  onClick: saves != null ? () => setPhase("loading") : undefined,
                  status: saves != null && phase === "loading" ? "loading" : undefined,
                }
          }
        >
          {saves === "status" ? (
            <Button status={phase} onClick={() => setPhase("loading")} statusLabels={{ loading: "Saving…", error: "Not saved", success: "Saved" }}>
              {shownLabel}
            </Button>
          ) : null}
          {extra != null ? (
            <Button role="ghost">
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

const story = (name: string, viewport: "small" | "phone" | "large" | "wide" | "desk", args: FixtureProps, play: () => Promise<void>): Story => ({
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
const PHASES = ["idle", "loading", "error", "loading", "success"] as const;

/** From rest to saving to failed, again, and saved: both buttons keep place and size, and the form its scroll height. */
const savesInPlace = (expectAlone: boolean) => async () => {
  await at200(async () => {
    const body = overlay().querySelector<HTMLElement>("[data-dialog-body], [data-alert-dialog-body]")!;
    const alert = overlay().getAttribute("role") === "alertdialog";
    const measure = () => ({
      buttons: [...footer().querySelectorAll("button")].map((node) => {
        const box = node.getBoundingClientRect();
        return [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10);
      }),
      form: [body.clientHeight, body.scrollHeight],
      panel: [body.parentElement!.scrollHeight, body.parentElement!.clientHeight],
    });
    const rest = measure();
    expect(rest.buttons).toHaveLength(2);
    for (const phase of PHASES) {
      send(phase);
      // On the way as well as at the end.
      const end = performance.now() + 600;
      while (performance.now() < end) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        expect(measure().buttons, phase).toEqual(rest.buttons);
      }
      expect(measure(), phase).toEqual(rest);
      const save = footer().querySelector<HTMLElement>("button[data-status]");
      // The status is there: standing still does not pass. A footer's primary has one only while it saves.
      if (phase === "loading") expect(save).not.toBeNull();
      if (save != null) expect(save.dataset.status).toBe(phase);
      if (save == null || phase === "idle") continue;
      const words = { loading: alert ? "Sending…" : "Saving…", error: "Not saved", success: "Saved", idle: "" }[phase];
      // Named and announced by its words, drawn or not.
      expect(within(footer()).getByRole("button", { name: words })).toBe(save);
      expect(footer().querySelector("[role=status]")).toHaveTextContent(words);
      const glyph = save.querySelector("svg")!.getBoundingClientRect();
      const box = save.getBoundingClientRect();
      const alone = Math.abs(glyph.left + glyph.width / 2 - (box.left + box.width / 2)) < 1;
      if (phase === "loading") expect(alone, "spinner alone, centred").toBe(expectAlone);
      expect(Math.abs(glyph.top + glyph.height / 2 - (box.top + box.height / 2))).toBeLessThan(1);
      if (!alone) labelWhole(save, words);
    }
  });
};

/** Two spans, one of them shown: a shorter label on a phone, as an app writes it. */
const twoSpans = (
  <>
    <span className="max-md:hidden">Create and copy link</span>
    <span className="md:hidden">Create link</span>
  </>
);

/**
 * Saves with Enter from the end of the form, is refused, saves again and is done: the same element keeps the focus,
 * nothing scrolls, and both buttons keep place and size, at every width.
 */
const savesWithEnter = (text: 100 | 200) => async () => {
  const run = async () => {
    const scrollers = [...overlay().querySelectorAll<HTMLElement>("*")].filter((node) => /auto|scroll/.test(getComputedStyle(node).overflowY));
    const buttons = () => [...footer().querySelectorAll("button")];
    const save = buttons().find((node) => !/Cancel|Keep/.test(node.textContent!))!;
    save.focus({ preventScroll: true });
    for (const node of scrollers) node.scrollTop = node.scrollHeight;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const measure = () => ({
      boxes: buttons().map((node) => {
        const box = node.getBoundingClientRect();
        return [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10);
      }),
      scroll: scrollers.map((node) => [Math.round(node.scrollTop), node.scrollHeight, node.clientHeight]),
    });
    const rest = measure();
    // Never past the row, at rest too.
    const edge = footer().getBoundingClientRect().left + parseFloat(getComputedStyle(footer()).paddingLeft);
    for (const [left, , width] of rest.boxes) {
      expect(left).toBeGreaterThanOrEqual(edge - 0.2);
      expect(left + width).toBeLessThanOrEqual(edge + rowWidth() + 0.2);
    }
    const holds = async (step: string) => {
      const end = performance.now() + 500;
      while (performance.now() < end) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const now = measure();
        expect(now.scroll, step).toEqual(rest.scroll);
        expect(now.boxes, step).toEqual(rest.boxes);
        expect(document.activeElement, step).toBe(save);
        expect(save.isConnected, step).toBe(true);
      }
    };
    for (const end of ["idle", "error", "success"] as const) {
      await userEvent.keyboard("{Enter}");
      await holds("saving");
      expect(save).toHaveAttribute("aria-busy", "true");
      send(end);
      await holds(end);
      expect(save).not.toHaveAttribute("aria-busy", "true");
    }
  };
  await (text === 200 ? at200(run) : run());
};

const longForm = { full: true, fields: 12, saves: "primary" } as const;
export const EnterFull320 = story("Enter, 320 at 200%, form at its end: focus, scroll and buttons stay", "small", longForm, savesWithEnter(200));
export const EnterFull390 = story("Enter, 390 at 200%, form at its end: focus, scroll and buttons stay", "phone", longForm, savesWithEnter(200));
export const EnterFull1440 = story("Enter, 1440: focus, scroll and buttons stay", "desk", longForm, savesWithEnter(100));
export const EnterCard320 = story("Enter, card at 320, 200%, the panel at its end", "small", { fields: 12, saves: "primary" }, savesWithEnter(200));
export const EnterElements320 = story("Enter, 320 at 200%, a label made of elements", "small", { ...longForm, label: twoSpans }, savesWithEnter(200));
export const EnterElements390 = story("Enter, 390 at 200%, a label made of elements", "phone", { ...longForm, label: twoSpans }, savesWithEnter(200));
export const EnterElements1440 = story("Enter, 1440, a label made of elements: longer than Saving…, so nothing changes size", "desk", { ...longForm, label: twoSpans }, savesWithEnter(100));
export const EnterAlert320 = story("Enter, alert dialog at 320, 200%", "small", { alert: true, saves: "primary" }, savesWithEnter(200));
export const EnterAlert390 = story("Enter, alert dialog at 390, 200%", "phone", { alert: true, saves: "primary" }, savesWithEnter(200));
export const EnterAlert1440 = story("Enter, alert dialog at 1440", "desk", { alert: true, saves: "primary" }, savesWithEnter(100));
export const EnterAlertLong320 = story("Enter, alert dialog at 320, 200%, a label on two lines", "small", { alert: true, saves: "primary", label: "Disconnect Instagram" }, savesWithEnter(200));
/** An app that changes the label itself while it saves: the longer text must not widen the button. */
const word = { saves: "primary", label: "Disconnect", pending: "Disconnecting…" } as const;
const sheet = { ...word, alert: true, sheet: true, keep: "Keep connected" } as const;
export const EnterSheetWord320 = story("Enter, alert sheet at 320, Disconnect turns into Disconnecting…", "small", sheet, savesWithEnter(100));
export const EnterSheetWordLarge320 = story("Enter, alert sheet at 320, 200%, Disconnect turns into Disconnecting…", "small", sheet, savesWithEnter(200));
export const EnterSheetWord1440 = story("Enter, alert sheet at 1440, Disconnect turns into Disconnecting…", "desk", sheet, savesWithEnter(100));
export const EnterAlertWord320 = story("Enter, alert dialog at 320, Disconnect turns into Disconnecting…", "small", { ...word, alert: true }, savesWithEnter(100));
export const EnterAlertWordLarge320 = story("Enter, alert dialog at 320, 200%, Disconnect turns into Disconnecting…", "small", { ...word, alert: true }, savesWithEnter(200));
export const EnterAlertPlain320 = story("Enter, alert dialog at 320, 200%, Disconnect stays the label", "small", { alert: true, saves: "primary", label: "Disconnect" }, savesWithEnter(200));
export const EnterWord320 = story("Enter, card at 320, Disconnect turns into Disconnecting…", "small", { ...word, fields: 12 }, savesWithEnter(100));
export const EnterWordLarge320 = story("Enter, 320 at 200%, Disconnect turns into Disconnecting…", "small", { ...longForm, ...word }, savesWithEnter(200));
export const EnterStatusWord320 = story("Enter, card at 320, a Button with status, Disconnect turns into Disconnecting…", "small", { ...word, fields: 12, saves: "status" }, savesWithEnter(100));
export const EnterStatusWordLarge320 = story("Enter, 320 at 200%, a Button with status, Disconnect turns into Disconnecting…", "small", { ...longForm, ...word, saves: "status" }, savesWithEnter(200));
export const EnterStatus320 = story("Enter, 320 at 200%, a Button with status", "small", { ...longForm, saves: "status" }, savesWithEnter(200));
export const EnterStatusElements320 = story("Enter, 320 at 200%, a Button with status and a label made of elements", "small", { ...longForm, saves: "status", label: twoSpans }, savesWithEnter(200));
export const EnterStatusLong320 = story("Enter, 320 at 200%, a Button with status and a label on two lines", "small", { ...longForm, saves: "status", label: "Disconnect Instagram" }, savesWithEnter(200));
export const EnterStatus1440 = story("Enter, 1440, a Button with status", "desk", { ...longForm, saves: "status" }, savesWithEnter(100));

function labelWhole(save: HTMLElement, words: string) {
  const label = [...save.querySelectorAll<HTMLElement>("span")].find((node) => node.childElementCount === 0 && node.textContent === words)!;
  const [text, box] = [label.getBoundingClientRect(), save.getBoundingClientRect()];
  expect(text.left).toBeGreaterThanOrEqual(box.left);
  expect(text.right).toBeLessThanOrEqual(box.right);
  expect(text.bottom).toBeLessThanOrEqual(box.bottom);
}

export const SavingFull320 = story("full screen at 320, 200%: saving moves nothing, the spinner is alone", "small", { full: true, fields: 12, saves: "primary" }, savesInPlace(true));
export const SavingFull390 = story("full screen at 390, 200%: saving moves nothing", "phone", { full: true, fields: 12, saves: "primary" }, savesInPlace(true));
export const SavingCard390 = story("card at 390, 200%: saving moves nothing", "phone", { fields: 12, saves: "primary" }, savesInPlace(true));
export const SavingCard320 = story("card at 320, 200%, stacked: saving moves nothing, the words fit", "small", { fields: 12, saves: "primary" }, savesInPlace(false));
export const SavingLongLabel = story("full screen at 320, 200%, a long label: saving moves nothing, the words fit", "small", { full: true, fields: 12, saves: "primary", label: "Disconnect Instagram" }, savesInPlace(false));
export const SavingAlert320 = story("alert dialog at 320, 200%: the confirm keeps its place and size", "small", { alert: true, saves: "primary" }, savesInPlace(true));
export const SavingAlert390 = story("alert dialog at 390, 200%: the confirm keeps its place and size", "phone", { alert: true, saves: "primary" }, savesInPlace(false));
export const SavingAlert430 = story("alert dialog at 430, 200%: the confirm keeps its place and size", "large", { alert: true, saves: "primary" }, savesInPlace(false));
export const StatusFull320 = story("full screen at 320, 200%: a Button with status keeps its place and size", "small", { full: true, fields: 12, saves: "status" }, savesInPlace(true));
export const StatusFull390 = story("full screen at 390, 200%: a Button with status keeps its place and size", "phone", { full: true, fields: 12, saves: "status" }, savesInPlace(true));

/** At 100% the words show beside the spinner, as before. */
export const SavingNormal = story("320 at 100%: Saving… beside the spinner, as before", "small", { full: true, fields: 12, saves: "primary" }, async () => {
  send("loading");
  await new Promise((resolve) => setTimeout(resolve, 600));
  const save = footer().querySelector<HTMLElement>("button[data-status=loading]")!;
  const label = [...save.querySelectorAll<HTMLElement>("span")].find((node) => node.childElementCount === 0 && node.textContent === "Saving…")!;
  const [glyph, text] = [save.querySelector("svg")!.getBoundingClientRect(), label.getBoundingClientRect()];
  // From the middle of the spinner: it turns, so its box grows and shrinks. 8px of glyph, 8px of gap.
  expect(text.left - glyph.left - glyph.width / 2).toBeCloseTo(16, 0);
  expect(Math.abs(text.top + text.height / 2 - glyph.top - glyph.height / 2)).toBeLessThan(1);
});

/**
 * The words show wherever they fitted before the buttons got the 18px sides and 8px gap of the 44px size. In a card at
 * 320 "Not saved" has 2px to spare; the button's padding and width are those of the size.
 */
const showsWords = (text: 100 | 200, phases: ReadonlyArray<"loading" | "error" | "success">) => async () => {
  const run = async () => {
    for (const phase of phases) {
      send(phase);
      await new Promise((resolve) => setTimeout(resolve, 600));
      const save = footer().querySelector<HTMLElement>(`button[data-status=${phase}]`)!;
      const words = { loading: "Saving…", error: "Not saved", success: "Saved" }[phase];
      const label = [...save.querySelectorAll<HTMLElement>("span")].find((node) => node.childElementCount === 0 && node.textContent === words)!;
      const [glyph, drawn, box] = [save.querySelector("svg")!, label, save].map((node) => node.getBoundingClientRect());
      // On the glyph's line: a label that does not fit falls to the next one, out of sight.
      expect(Math.abs(drawn.top + drawn.height / 2 - glyph.top - glyph.height / 2), words).toBeLessThan(2);
      // Clear of the edge, and glyph and words centred together.
      expect(box.right - drawn.right, words).toBeGreaterThanOrEqual(text === 200 ? 8 : 14);
      expect(glyph.left + glyph.width / 2 - box.left - 8 * (text / 100) - (box.right - drawn.right), words).toBeCloseTo(0, -1);
      if (text === 100) expect(parseFloat(getComputedStyle(save).paddingLeft)).toBe(18);
    }
  };
  await (text === 200 ? at200(run) : run());
};
export const WordsCard320 = story("card at 320, 100%: Saving…, Not saved and Saved show beside their glyphs", "small", { ...word, fields: 12, saves: "status" }, showsWords(100, ["loading", "error", "success"]));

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

export const Touch = story("1024 on touch: the row is 44px high, as with a mouse, and no button carries a layer", "wide", { start: true }, async () => {
  const buttons = [...footer().querySelectorAll("button")];
  expect(buttons).toHaveLength(4);
  const heights = () => buttons.map((node) => node.getBoundingClientRect().height);
  expect(heights()).toEqual([44, 44, 44, 44]);
  await onTouch(() => {
    expect(heights()).toEqual([44, 44, 44, 44]);
    for (const node of buttons) expect(["none", "normal"]).toContain(getComputedStyle(node, "::after").content);
  });
});

/** A save fails: the app puts the message at the top of the form and scrolls it into view, focus on the button. */
function FailedSave() {
  const [failed, setFailed] = useState(false);
  return (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content title="New pitch" phone="full">
        <Dialog.Body>
          {/* An app's wrapper with no box of its own, as PitchKit has: the dialog must still see the message come. */}
          <div className="contents">
            <form className="flex flex-col gap-4">
          {failed ? (
            <div ref={(node) => node?.scrollIntoView({ block: "nearest" })}>
              <Notice tone="error" live="alert">
                That didn’t save. Check your connection and try again.
              </Notice>
            </div>
          ) : null}
          {Array.from({ length: 4 }, (_, index) => (
            <Field key={index} label={`Field ${index + 1}`} htmlFor={`field-${index}`}>
              <Input id={`field-${index}`} aria-label={`Field ${index + 1}`} />
            </Field>
          ))}
            </form>
          </div>
        </Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Create link", onClick: () => setFailed(true) }} />
      </Dialog.Content>
    </Dialog>
  );
}

export const ErrorMessageWhole: StoryObj = {
  name: "full screen at 320 × 568, 200%: a failed save's whole message shows, over nothing and under nothing",
  globals: { viewport: { value: "small", isRotated: false } },
  render: () => <FailedSave />,
  play: async () => {
    await shown();
    await at200(async () => {
      const save = button("Create link");
      save.focus();
      await userEvent.keyboard("{Enter}");
      const alert = await within(overlay()).findByRole("alert");
      await waitFor(() => {
        const box = alert.getBoundingClientRect();
        for (const x of [0.02, 0.5, 0.98]) {
          for (const y of [0.04, 0.5, 0.96]) {
            const top = document.elementFromPoint(box.left + box.width * x, box.top + box.height * y);
            expect(top != null && (alert.contains(top) || top.contains(alert)), `${x} ${y}`).toBe(true);
          }
        }
      });
      expect(document.activeElement).toBe(save);
      // The buttons are under the form, a scroll away.
      save.scrollIntoView({ block: "nearest" });
      expect(save.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    });
  },
};
