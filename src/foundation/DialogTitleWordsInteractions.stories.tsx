import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { phoneScrollbars } from "./phoneScrollbars";

/**
 * A word of a **Dialog** or **AlertDialog** title that would break beside the close stays whole: the close takes the
 * first line and the title starts under it. Where no word breaks, the close is beside the title.
 */
const meta = {
  title: "Internal/Interactions/Dialog title words",
  tags: ["test", "!dev", "!autodocs"],
  beforeEach: phoneScrollbars,
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
        tall: { name: "320 × 1400", styles: { width: "320px", height: "1400px" }, type: "mobile" },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Kind = "dialog" | "dialog-full" | "alert" | "alert-sheet";
const kinds: Kind[] = ["dialog", "dialog-full", "alert", "alert-sheet"];
/**
 * At 320 and 200% text the title has 192px. The long words fit it with room to spare: "Notification" (190.2px) is too wide
 * for it on Linux, which rounds the letters' widths, and a word too wide for the panel may break.
 */
const titles = ["Disconnect Instagram?", "Publishing paused", "Edit profile"];
const overlay = () => document.querySelector<HTMLElement>("[role=dialog], [role=alertdialog]")!;
const heading = () => overlay().querySelector<HTMLElement>("h2")!;
const panel = () => overlay().querySelector<HTMLElement>("[data-dialog-scroll]")!.parentElement!;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let show: (next: { kind: Kind; title: string } | null) => void = () => undefined;

function Specimen() {
  const [shown, setShown] = useState<{ kind: Kind; title: string } | null>(null);
  show = setShown;
  const close = () => setShown(null);
  if (shown == null) return <p>Closed</p>;
  return shown.kind.startsWith("dialog") ? (
    <Dialog open onOpenChange={close}>
      <Dialog.Content title={shown.title} phone={shown.kind === "dialog-full" ? "full" : "card"} initialFocus="dialog">
        <Dialog.Body>Brands stop seeing new numbers.</Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ) : (
    <AlertDialog
      open
      onOpenChange={close}
      title={shown.title}
      description="Brands stop seeing new numbers."
      confirmLabel="Yes"
      showClose
      placement={shown.kind === "alert-sheet" ? "sheet-on-mobile" : "center"}
      onConfirm={close}
    />
  );
}

/** The title's lines, as they are drawn. */
function lines() {
  const text = heading().firstChild as Text;
  const out: string[] = [];
  let top: number | null = null;
  for (let index = 0; index < text.length; index += 1) {
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const box = range.getBoundingClientRect();
    if (box.width === 0) continue;
    if (top == null || Math.abs(box.top - top) > 4) out.push("");
    top = box.top;
    out[out.length - 1] += text.data[index]!;
  }
  return out.map((line) => line.trim());
}

/** Every line is whole words of the title. */
function expectWholeWords(title: string, at: string) {
  const words = title.split(" ");
  for (const word of lines().flatMap((line) => line.split(" "))) expect(words, `${at}: ${lines().join(" | ")}`).toContain(word);
  // None runs under the close, or out of the panel.
  const range = document.createRange();
  range.selectNodeContents(heading());
  const close = overlay().querySelector("[data-overlay-close]")!.getBoundingClientRect();
  for (const box of range.getClientRects()) {
    expect(box.right <= close.left + 0.5 || box.top >= close.bottom - 0.5, `${at}: clear of the close`).toBe(true);
    expect(box.right, `${at}: inside the panel`).toBeLessThanOrEqual(panel().getBoundingClientRect().right);
  }
}

async function open(kind: Kind, title: string) {
  show(null);
  await waitFor(() => expect(overlay()).toBeNull());
  show({ kind, title });
  await waitFor(() => expect(overlay()).not.toBeNull());
  await wait(350);
}

async function withText(size: string, run: () => Promise<void>) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = size;
  try {
    await run();
  } finally {
    root.style.fontSize = before;
  }
}

const wholeAt200 = (viewport: string): Story => ({
  globals: { viewport: { value: viewport, isRotated: false } },
  render: () => <Specimen />,
  play: async () => {
    await withText("200%", async () => {
      for (const kind of kinds) {
        for (const title of titles) {
          await open(kind, title);
          expectWholeWords(title, `${kind} "${title}"`);
          // The case is real: "Disconnect" would break beside the close, so the close is on a line of its own.
          if (viewport !== "phone" && title === titles[0]) expect(panel(), `${kind} "${title}"`).toHaveAttribute("data-close-strip");
        }
      }
    });
    show(null);
  },
});
export const Whole320: Story = { name: "320 × 568 at 200% text: words stay whole", ...wholeAt200("small") };
export const Whole390: Story = { name: "390 × 844 at 200% text: words stay whole", ...wholeAt200("phone") };
export const WholeTall: Story = { name: "320 × 1400 at 200% text: words stay whole", ...wholeAt200("tall") };

export const BesideAtNormalText: Story = {
  name: "at normal text size the close is beside the title",
  globals: { viewport: { value: "small", isRotated: false } },
  render: () => <Specimen />,
  play: async () => {
    for (const kind of kinds) {
      for (const title of titles) {
        await open(kind, title);
        expect(panel(), `${kind} ${title}`).not.toHaveAttribute("data-close-strip");
        const close = overlay().querySelector("[data-overlay-close]")!.getBoundingClientRect();
        const line = heading().getBoundingClientRect();
        expect(close.top, `${kind} ${title}`).toBeLessThan(line.top);
        expect(close.bottom).toBeGreaterThan(line.top + 20);
      }
    }
    show(null);
  },
};

export const TooLongAnyway: Story = {
  name: "a word too long for the full width breaks beside the close: moving it would not help",
  globals: { viewport: { value: "tall", isRotated: false } },
  render: () => <Specimen />,
  play: async () => {
    await withText("200%", async () => {
      for (const kind of kinds) {
        await open(kind, "Verantwortungsbewusstsein");
        expect(panel(), kind).not.toHaveAttribute("data-close-strip");
        expect(lines().length, kind).toBeGreaterThan(1);
        const close = overlay().querySelector("[data-overlay-close]")!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(heading());
        for (const box of range.getClientRects()) expect(box.right, kind).toBeLessThanOrEqual(close.left + 0.5);
      }
    });
    show(null);
  },
};

export const FollowsTitleAndWidth: Story = {
  name: "follows the title and the width, and settles at each",
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <Specimen />,
  play: async () => {
    await withText("200%", async () => {
      for (const kind of ["dialog", "alert"] as const) {
        await open(kind, "Edit profile");
        expect(panel()).not.toHaveAttribute("data-close-strip");
        show({ kind, title: "Notification settings" });
        await waitFor(() => expect(panel()).toHaveAttribute("data-close-strip"));
        show({ kind, title: "Edit profile" });
        await waitFor(() => expect(panel()).not.toHaveAttribute("data-close-strip"));
        show({ kind, title: "Notification settings" });
        await waitFor(() => expect(panel()).toHaveAttribute("data-close-strip"));
        const card = panel();
        for (let width = 358; width >= 260; width -= 7) {
          card.style.width = `${width}px`;
          await wait(40);
          const seen = new Set<string>();
          for (let frame = 0; frame < 4; frame += 1) {
            seen.add(`${card.hasAttribute("data-close-strip")} ${Math.round(heading().getBoundingClientRect().top)}`);
            await new Promise((resolve) => requestAnimationFrame(resolve));
          }
          expect(seen.size, `${kind} at ${width}: ${[...seen].join(", ")}`).toBe(1);
          expectWholeWords("Notification settings", `${kind} at ${width}`);
        }
        card.style.width = "";
      }
    });
    show(null);
  },
};
