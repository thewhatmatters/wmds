import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * An open **Dialog**, **AlertDialog** or **Sheet** at rest keeps one layout (what scrolls, and the close's strip),
 * at every height, also where the text size gives heights that are not whole px. Window sizes and a scrollbar that
 * takes room, in Chromium and WebKit: `npm run check:overlay-rest`.
 */
const meta = {
  title: "Internal/Interactions/Overlay layout at rest",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
type Kind = "dialog" | "alert" | "sheet";

const lines = Array.from({ length: 12 }, (_, index) => `Line ${index + 1}: what the kit shows and where it comes from.`);

function Fixture({ kind, title = "Edit profile" }: { kind: Kind; title?: string }) {
  const content = lines.map((line) => <p key={line}>{line}</p>);
  const shared = { open: true, onOpenChange: () => undefined };
  if (kind === "alert") return <AlertDialog {...shared} title={title} confirmLabel="Save" showClose onConfirm={() => undefined}>{content}</AlertDialog>;
  if (kind === "sheet") {
    return (
      <Sheet {...shared}>
        <Sheet.Content size="lg" title={title} description="What brands see." footer={<Button size="sm">Save</Button>}>{content}</Sheet.Content>
      </Sheet>
    );
  }
  return (
    <Dialog {...shared}>
      <Dialog.Content title={title} phone="card">
        <Dialog.Body>{content}</Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  );
}

const scroller = () => document.querySelector<HTMLElement>("[data-sheet-scroll], [data-dialog-scroll]")!;
const panel = () => scroller().parentElement!;
const mode = () => scroller().dataset.sheetScroll ?? scroller().dataset.dialogScroll;
const layout = () => `${mode()}${panel().hasAttribute("data-close-strip") ? " with strip" : ""}`;
/** After the frame is painted. */
const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

/** The layout of each of `count` painted frames, as changes. */
async function changes(count: number) {
  let last = layout();
  let found = 0;
  for (let index = 0; index < count; index += 1) {
    await frame();
    if (layout() !== last) found += 1;
    last = layout();
  }
  return found;
}

/** Changes that come back to the same sizes within half a second count as a loop. */
async function settled() {
  for (let index = 0; index < 35; index += 1) await frame();
}

async function height(px: number) {
  panel().style.height = `${px}px`;
  // One change may follow, in the first frames.
  for (let index = 0; index < 3; index += 1) await frame();
}

async function withText(percent: number, run: () => Promise<void>) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = `${percent}%`;
  try {
    await run();
  } finally {
    root.style.fontSize = before;
  }
}

async function opened() {
  await waitFor(() => expect(scroller()).not.toBeNull());
  await waitFor(() => {
    for (let node: HTMLElement | null = scroller(); node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
  }, { timeout: 3000 });
}

const steady = (kind: Kind): Story => ({
  render: () => <Fixture kind={kind} />,
  play: async () => {
    await opened();
    for (const percent of [100, 109, 112.5, 171]) {
      await withText(percent, async () => {
        // The height at which it switches, then every px around it.
        let [low, high] = [100, 600];
        while (high - low > 1) {
          const middle = (low + high) >> 1;
          await height(middle);
          if (mode() === "panel") low = middle;
          else high = middle;
        }
        await settled();
        for (let px = high + 2; px >= low - 2; px -= 1) {
          await height(px);
          expect(await changes(6), `${percent}% text, ${px}px high: layout changes at rest`).toBe(0);
          expect(mode(), `${percent}% text, ${px}px high`).toBe(px <= low ? "panel" : "body");
        }
      });
    }
  },
});
export const DialogSteady: Story = { name: "dialog: at rest at every height around the switch, at text sizes with broken px", ...steady("dialog") };
export const AlertDialogSteady: Story = { name: "alert dialog: at rest at every height around the switch, at text sizes with broken px", ...steady("alert") };
export const SheetSteady: Story = { name: "sheet: at rest at every height around the switch, at text sizes with broken px", ...steady("sheet") };

/**
 * Something inside takes more height while the whole panel scrolls (a part that fits itself to a narrower width), which
 * gives each layout a reason for the other one. It rests on one of them, and still follows a real change.
 */
const partFollowsLayout = (kind: Kind): Story => ({
  render: () => (
    <>
      <style>{`
        [data-dialog-scroll]:not([data-dialog-scroll="panel"]) > :is(footer, [data-dialog-footer]),
        [data-sheet-scroll]:not([data-sheet-scroll="panel"]) > footer { min-height: 240px; }
      `}</style>
      <Fixture kind={kind} />
    </>
  ),
  play: async () => {
    await opened();
    await height(340);
    // It may look at both, once.
    await settled();
    expect(await changes(40), "layout changes at rest").toBe(0);
    // Other heights: every one is noticed.
    for (const [px, expected] of [[540, "body"], [160, "panel"], [540, "body"], [160, "panel"]] as const) {
      await height(px);
      await waitFor(() => expect(mode(), `${px}px high`).toBe(expected));
      await settled();
      expect(await changes(6), `${px}px high: layout changes at rest`).toBe(0);
    }
  },
});
export const DialogPartFollowsLayout: Story = { name: "dialog: a part that changes with the layout can't switch it back and forth", ...partFollowsLayout("dialog") };
export const AlertDialogPartFollowsLayout: Story = { name: "alert dialog: a part that changes with the layout can't switch it back and forth", ...partFollowsLayout("alert") };
export const SheetPartFollowsLayout: Story = { name: "sheet: a part that changes with the layout can't switch it back and forth", ...partFollowsLayout("sheet") };
