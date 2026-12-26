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

const handleTitles = [
  `${dotted} stopped updating`,
  "We can’t read @mayasceramicsandglazes_portland today",
  "We can’t read @the.sunday_club today",
];

export const NoticeHandle: Story = {
  name: "Notice at 390 and 320: a long handle breaks after a dot or an underscore, the words after it go on in the line",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => (
    // Set widths, a phone's less 40px a side: Linux draws a scrollbar, which takes some of the window's.
    <div className="flex flex-col gap-4">
      <div data-width="390" className="flex w-[310px] flex-col gap-4">
        <Notice tone="error" title={handleTitles[0]} dismissible />
        <Notice tone="error" title={handleTitles[1]} />
        <Notice tone="error" title={handleTitles[2]} />
      </div>
      <div data-width="320" className="flex w-[240px] flex-col gap-4">
        <Notice tone="error" title={handleTitles[2]} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const at390 = within(canvasElement.querySelector<HTMLElement>('[data-width="390"]')!);
    const at320 = within(canvasElement.querySelector<HTMLElement>('[data-width="320"]')!);
    await document.fonts.ready;
    // Each title is found by its own text: nothing is around the handle.
    const [first, second, third] = handleTitles.map((text) => at390.getByText(text));
    await expect(linesOf(first!)).toEqual(["@thesunday.supper_club.", "austin_tx stopped updating"]);
    await expect(linesOf(second!)).toEqual(["We can’t read ", "@mayasceramicsandglazes_", "portland today"]);
    await expect(linesOf(third!)).toEqual(["We can’t read @the.sunday_club ", "today"]);
    await expect(linesOf(at320.getByText(handleTitles[2]!))).toEqual(["We can’t read @the.", "sunday_club today"]);
    for (const [index, title] of [first!, second!, third!].entries()) {
      await expect(title.textContent).toBe(handleTitles[index]);
      await expect(copied(title)).toBe(handleTitles[index]);
    }
  },
};

const shortEnd = "@thesunday.supper_club.lisa_tx";

/** The open menu at a set width: its own follows the window, and a story may be opened in one of any width. */
function setMenuWidth(menu: HTMLElement, width: number) {
  const panel = menu.closest<HTMLElement>("[data-dropdown-panel]")!;
  for (const side of ["width", "min-width", "max-width"]) panel.style.setProperty(side, `${width}px`, "important");
}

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
              { id: "demo", label: "@demo", description: `Reconnect ${dotted}`, selected: true },
              { id: "supper", label: shortEnd, selected: false },
            ],
          },
        ]}
      />
    </RootFont32>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account menu" }));
    // As in a window of 320px.
    setMenuWidth(await within(document.body).findByRole("menu"), 304);
    const labelled = await within(document.body).findByRole("menuitemradio", { name: shortEnd });
    const described = within(document.body).getByRole("menuitemradio", {
      name: /^@demo ?, ?Reconnect @thesunday\.supper_club\.austin_tx$/,
    });
    const label = within(labelled).getByText(shortEnd);
    const labelLines = await expectWholeWords(label);
    await expect(labelLines.length).toBeGreaterThan(1);
    // "lisa_" fits on the second line and "lisa_tx" doesn't: "tx" is not left on a line of its own.
    await expect(labelLines.at(-1)).not.toBe("tx");
    await expect(copied(label)).toBe(shortEnd);
    const description = within(described).getByText(`Reconnect ${dotted}`);
    await expect((await expectWholeWords(description)).length).toBeGreaterThan(1);
    // A short label is the plain text it was.
    await expect(described.querySelector("span:not([aria-hidden])")!.firstChild!.textContent).toBe("@demo");
  },
};

const stopped = `${dotted} stopped updating`;
const cannotRead = "We can’t read @mayasceramicsandglazes_portland today";
const reconnect = `Reconnect ${dotted} in Account.`;

export const MoreMenuHandleAmongWords: Story = {
  name: "MoreMenu: a long handle among other words stays whole when it fits on the line; other rows wrap as they did",
  render: () => (
    <MoreMenu
      aria-label="Account menu"
      avatar={{ name: "Demo" }}
      onAction={() => undefined}
      groups={[
        {
          label: "Accounts",
          items: [
            { id: "stopped", label: stopped, selected: true },
            { id: "read", label: cannotRead, selected: false },
            { id: "described", label: "@demo", description: reconnect, selected: false },
            { id: "alone", label: dotted, description: dotted, selected: false },
            { id: "words", label: "Disconnect this account", description: "It stops updating.", selected: false },
          ],
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Account menu" }));
    const menu = await within(document.body).findByRole("menu");
    await document.fonts.ready;
    setMenuWidth(menu, 296);
    const row = (index: number) => within(menu).getAllByRole("menuitemradio")[index]!;
    await expect(linesOf(within(row(0)).getByText(stopped))[0]!.trimEnd()).toBe(dotted);
    await expect(linesOf(within(row(1)).getByText(cannotRead))).toEqual([
      "We can’t read ",
      "@mayasceramicsandglazes_portland ",
      "today",
    ]);
    const description = within(row(2)).getByText(reconnect);
    await expect(linesOf(description)[0]!.trimEnd()).toBe(`Reconnect ${dotted}`);
    await expect(copied(description)).toBe(reconnect);
    await expect(row(2)).toHaveAccessibleName(
      expect.stringMatching(/^@demo ?, ?Reconnect @thesunday\.supper_club\.austin_tx in Account\.$/),
    );

    // The lines of a handle alone, and of words without one, are still evened out.
    const wrapping = (element: Element) => getComputedStyle(element).getPropertyValue("text-wrap");
    const [label, description3] = within(row(3)).getAllByText(dotted);
    await expect([label!, description3!].map(wrapping)).toEqual(["pretty", "pretty"]);
    await expect(wrapping(within(row(4)).getByText("Disconnect this account"))).toBe("pretty");
    await expect(wrapping(within(row(4)).getByText("It stops updating."))).toBe("pretty");
  },
};
