import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { Input } from "../components/atoms/Input/Input";
import { Notice } from "../components/molecules/Notice/Notice";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * An overlay whose header and footer take more than half of it scrolls as one, and keeps one layout while an error
 * comes and goes and while a phone keyboard is open.
 */
const meta = {
  title: "Internal/Interactions/Overlay half room",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
        small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const lines = Array.from({ length: 12 }, (_, index) => `Line ${index + 1}: what the kit shows and where it comes from.`);
const scroller = () => document.querySelector<HTMLElement>("[data-dialog-scroll]")!;
const mode = () => scroller().dataset.dialogScroll;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Every mode the overlay shows during `run` and just after, the first one included. */
async function modesDuring(run: () => Promise<void> | void) {
  const seen = [mode()];
  const observer = new MutationObserver(() => {
    if (mode() !== seen.at(-1)) seen.push(mode());
  });
  observer.observe(scroller(), { attributes: true });
  await run();
  await wait(400);
  observer.disconnect();
  return seen;
}

function DeleteKit() {
  const [failed, setFailed] = useState(false);
  return (
    <AlertDialog
      open
      onOpenChange={() => undefined}
      title="Delete this kit?"
      description="Brands who have the link can't open it any more. Your posts and numbers stay on Instagram."
      confirmLabel="Delete kit"
      onConfirm={() => setFailed(!failed)}
      notice={failed ? <Notice tone="error" title="Couldn't delete the kit" live>Check your connection and try again.</Notice> : undefined}
    >
      {lines.map((line) => <p key={line}>{line}</p>)}
    </AlertDialog>
  );
}

export const LargeText: Story = {
  name: "390 × 844 at 200% text: scrolls as one, and an error that comes and goes changes nothing",
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <DeleteKit />,
  play: async () => {
    const dialog = await within(document.body).findByRole("alertdialog");
    expect(mode()).not.toBe("panel");
    try {
      document.documentElement.style.fontSize = "200%";
      await waitFor(() => expect(mode()).toBe("panel"));
      const confirm = within(dialog).getByRole("button", { name: "Delete kit" });
      expect(await modesDuring(() => confirm.click())).toEqual(["panel"]);
      expect(within(dialog).getByRole("alert")).toBeInTheDocument();
      expect(await modesDuring(() => confirm.click())).toEqual(["panel"]);
    } finally {
      document.documentElement.style.fontSize = "";
    }
  },
};

/** Stands in for `window.visualViewport`: a test browser has no phone keyboard. */
function fakeKeyboard() {
  const fake = Object.assign(new EventTarget(), { height: window.innerHeight, width: window.innerWidth, offsetTop: 0, offsetLeft: 0, scale: 1, pageTop: 0, pageLeft: 0 });
  Object.defineProperty(window, "visualViewport", { configurable: true, get: () => fake });
  return {
    async covers(px: number) {
      fake.height = window.innerHeight - px;
      fake.dispatchEvent(new Event("resize"));
      await wait(80);
    },
    restore: () => {
      delete (window as { visualViewport?: unknown }).visualViewport;
    },
  };
}

function EditProfile({ error = false }: { error?: boolean }) {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content title="Edit profile">
        <Dialog.Body>
          {error ? <Notice tone="error" title="Couldn't save" live>Instagram said no. Check that your account is a professional account and try again.</Notice> : null}
          {["Name", "Email", "Company", "Link", "Budget"].map((label) => <Input key={label} label={label} />)}
        </Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  );
}

const keyboardStory = (error: boolean, most: number): Story => ({
  globals: { viewport: { value: "small", isRotated: false } },
  render: function KeyboardRender() {
    const [ready, setReady] = useState(false);
    // The keyboard stands in before the dialog opens and reads it.
    return <><button type="button" onClick={() => setReady(true)}>Open</button>{ready ? <EditProfile error={error} /> : null}</>;
  },
  play: async ({ canvasElement }) => {
    const keyboard = fakeKeyboard();
    try {
      within(canvasElement).getByRole("button", { name: "Open" }).click();
      const dialog = await within(document.body).findByRole("dialog");
      within(dialog).getByRole("textbox", { name: "Name" }).focus();
      await wait(300);
      expect(mode()).toBe("body");
      const opened = await modesDuring(async () => {
        for (const px of [100, 200, 300]) await keyboard.covers(px);
      });
      expect(opened.length - 1).toBeLessThanOrEqual(most);
      // The suggestion strip over the keyboard comes and goes.
      expect(await modesDuring(async () => {
        for (const px of [256, 300, 256, 300]) await keyboard.covers(px);
      })).toHaveLength(1);
      expect((await modesDuring(() => keyboard.covers(0))).at(-1)).toBe("body");
    } finally {
      keyboard.restore();
    }
  },
});

export const Keyboard: Story = { ...keyboardStory(false, 0), name: "320 × 568, a form and a keyboard: the body scrolls all the time" };
export const KeyboardWithError: Story = { ...keyboardStory(true, 1), name: "320 × 568, a form with an error and a keyboard: one change, and none while the suggestion strip comes and goes" };
