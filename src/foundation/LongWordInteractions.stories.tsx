import { useLayoutEffect, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { Notice } from "../components/molecules/Notice/Notice";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";
import { Popover } from "../components/organisms/Popover/Popover";

/**
 * A word longer than its line wraps inside its box: the Combobox empty and Suggest lines, an AlertDialog notice at
 * 320px with 200% text, a small Popover's title at 200% text; a long handle breaks after a dot or an underscore. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Long words",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" as const },
  phone390: { name: "Phone 390", styles: { width: "390px", height: "780px" }, type: "mobile" as const },
};

/** The colour check runs after the play: wait until the overlay's fade-in is over. */
async function waitForOpaque(element: Element) {
  await waitFor(
    () => {
      for (let node: Element | null = element; node != null; node = node.parentElement) {
        expect(getComputedStyle(node).opacity).toBe("1");
      }
    },
    { timeout: 3000 },
  );
}


const longWord = "Supercalifragilisticexpialidocious";

function RootFont32({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <>{children}</>;
}

/** Every text box inside `box` ends inside it (no text runs past its edge). */
async function expectTextInside(box: Element, textHost: Element) {
  const outer = box.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(textHost);
  for (const rect of range.getClientRects()) {
    await expect(rect.right).toBeLessThanOrEqual(outer.right + 0.5);
    await expect(rect.left).toBeGreaterThanOrEqual(outer.left - 0.5);
  }
}

export const ComboboxLongWord: Story = {
  name: "Combobox at 390: a 34-letter word wraps in the empty line and the Suggest row",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <Combobox
      label="Tags"
      options={[
        { value: "food", label: "Food" },
        { value: "suggest", label: `Suggest “${longWord}”`, action: true },
      ]}
      emptyText={`No tag matches “${longWord}”`}
    />
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("combobox", { name: "Tags" });
    await userEvent.type(field, longWord);
    const body = within(document.body);
    const line = await body.findByText(`No tag matches “${longWord}”`, { selector: "p" });
    const panel = line.closest("[data-dropdown-panel]") ?? (line.parentElement?.parentElement as Element);
    await expectTextInside(panel, line);
    const suggest = body.getByText(`Suggest “${longWord}”`);
    await expectTextInside(panel, suggest);
  },
};

export const AlertDialogNoticeAt200: Story = {
  name: "AlertDialog at 320 and a 32px root: the error's words stay inside the red box",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <RootFont32>
      <AlertDialog
        open
        onOpenChange={() => undefined}
        title="Delete pitch?"
        description="This removes it for everyone."
        notice={
          <Notice tone="error" live>
            Couldn&apos;t delete. Check your connection and try again.
          </Notice>
        }
        confirmLabel="Delete"
        confirmRole="destructive"
        onConfirm={() => undefined}
      />
    </RootFont32>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole("alertdialog");
    await waitForOpaque(dialog);
    const notice = dialog.querySelector("[data-alert-dialog-notice] > *") as HTMLElement;
    await waitFor(() => expect(notice).not.toBeNull());
    for (const text of notice.querySelectorAll("p, span, div")) await expectTextInside(notice, text);
    // Readable: every ordinary word stays on one line (it broke into one or two letters a line).
    const copy = [...notice.querySelectorAll("*")].flatMap((element) => [...element.childNodes]).filter((node) => node.nodeType === Node.TEXT_NODE);
    for (const node of copy) {
      for (const word of (node.textContent ?? "").matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const lines = new Set([...range.getClientRects()].filter((box) => box.width > 1).map((box) => Math.round(box.top)));
        expect(lines.size, word[0]).toBeLessThanOrEqual(1);
      }
    }
  },
};

export const PopoverTitleAt200: Story = {
  name: "Popover sm at a 32px root: a long word in the title breaks before the close",
  render: () => (
    <RootFont32>
      <Popover defaultOpen>
        <Popover.Trigger render={<Button role="secondary">Open</Button>} />
        <Popover.Content size="sm" title={`Share ${longWord}`}>
          Anyone with the link can view it.
        </Popover.Content>
      </Popover>
    </RootFont32>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog");
    const title = within(dialog).getByRole("heading");
    const close = within(dialog).getByRole("button", { name: "Close" });
    await waitFor(() => {
      const range = document.createRange();
      range.selectNodeContents(title);
      const closeLeft = close.getBoundingClientRect().left;
      for (const rect of range.getClientRects()) expect(rect.right).toBeLessThanOrEqual(closeLeft + 0.5);
    });
  },
};

const dotted = "@thesunday.supper_club.austin_tx";
const underscored = "@mayasceramics_portland_oregon";

/** The lines the text of an element, or a text node, is drawn on. */
function linesOf(element: Node): string[] {
  const lines: string[] = [];
  let top: number | null = null;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = element.nodeType === Node.TEXT_NODE ? element : walker.nextNode(); node != null; node = walker.nextNode()) {
    for (let at = 0; at < node.textContent!.length; at += 1) {
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + 1);
      const box = [...range.getClientRects()].find((rect) => rect.width > 0);
      if (box != null && (top == null || Math.abs(box.top - top) > 4)) {
        lines.push("");
        top = box.top;
      }
      if (lines.length > 0) lines[lines.length - 1] += node.textContent![at];
    }
  }
  return lines;
}

/** Each line but the last ends in a space, a dot or an underscore, so no word is cut in the middle. */
async function expectWholeWords(element: Node) {
  const lines = linesOf(element);
  for (const line of lines.slice(0, -1)) await expect(line, lines.join(" | ")).toMatch(/[\s._]$/);
  return lines;
}

function copied(element: Node) {
  const selection = getSelection()!;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
  const text = selection.toString();
  selection.removeAllRanges();
  return text;
}

export const NoticeHandle: Story = {
  name: "Notice at 320: a long handle breaks after a dot or an underscore; a word that fits stays whole",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <div className="flex flex-col gap-4">
      {/* A set width: Linux draws a scrollbar, which takes some of the window's. */}
      <div className="flex w-60 flex-col gap-4">
        <Notice title={`${dotted} stopped updating`} dismissible />
        <Notice title={`We can’t read ${underscored} today`} />
      </div>
      <Notice title="Shared with supper_club_atx. Version 3.5 is on pitchkit.so" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [first, second, short] = [...canvasElement.querySelectorAll("p")];
    // "tx" is not left on a line of its own.
    await expect(await expectWholeWords(first!)).toEqual(["@thesunday.", "supper_club.", "austin_tx ", "stopped updating"]);
    await expect((await expectWholeWords(second!)).length).toBeGreaterThan(1);
    // Room for the word on a line of its own: it goes there whole, as it did.
    await expect(linesOf(short!).filter((line) => line.includes("supper_club_atx."))).toHaveLength(1);
    for (const [title, text] of [
      [first!, `${dotted} stopped updating`],
      [second!, `We can’t read ${underscored} today`],
    ] as const) {
      await expect(title.textContent).toBe(text);
      await expect(copied(title)).toBe(text);
    }
  },
};

export const MoreMenuHandle: Story = {
  name: "MoreMenu at 320 and a 32px root: a long handle breaks after a dot or an underscore, its name unchanged",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    <RootFont32>
      <MoreMenu
        aria-label="Account menu"
        avatar={{ name: "Demo" }}
        onAction={() => undefined}
        groups={[
          {
            label: "Accounts",
            items: [
              { id: "demo", label: "@demo", selected: true },
              { id: "supper", label: dotted, description: `Reconnect ${dotted} in Account.`, selected: false },
            ],
          },
        ]}
      />
    </RootFont32>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account menu" }));
    const row = await within(document.body).findByRole("menuitemradio", {
      name: /^@thesunday\.supper_club\.austin_tx ?, ?Reconnect @thesunday\.supper_club\.austin_tx in Account\.$/,
    });
    const [label, , description] = [...row.querySelector("span:not([aria-hidden])")!.childNodes];
    await expect((await expectWholeWords(label!)).length).toBeGreaterThan(1);
    await expect((await expectWholeWords(description!)).length).toBeGreaterThan(1);
    await expect(copied(label!)).toBe(dotted);
    // A short label is the plain text it was.
    const short = within(document.body).getByRole("menuitemradio", { name: "@demo" });
    await expect(short.querySelector("wbr")).toBeNull();
  },
};
