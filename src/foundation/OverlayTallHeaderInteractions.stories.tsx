import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * A **Sheet**, **Dialog** or **AlertDialog** whose header leaves the body too little room scrolls as one; the close
 * stays. Real touch and keyboard in Chromium and WebKit: `npm run check:overlay-tall-header`.
 */
const meta = {
  title: "Internal/Interactions/Overlay tall header",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" },
        short: { name: "320 × 256", styles: { width: "320px", height: "256px" }, type: "mobile" },
      },
    },
  },
  globals: { viewport: { value: "small", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const TITLE = "Connect Instagram and your live media kit is ready to send";
const DESCRIPTION =
  "Connect once and your kit keeps your numbers, audience and best posts up to date. It is public as soon as you connect.";

const lines = Array.from({ length: 6 }, (_, index) => `Line ${index + 1}: what the kit shows and where it comes from.`);

function Content({ onLast }: { onLast: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4">
      {lines.map((line) => (
        <p key={line} className="m-0">
          {line}
        </p>
      ))}
      <Button onClick={onLast}>Connect</Button>
    </div>
  );
}

interface FixtureProps {
  kind: "sheet" | "sheet-end" | "dialog" | "dialog-full" | "alert";
  title?: string;
  description?: string;
  footer?: boolean;
  showClose?: boolean;
  headerRule?: "always" | "scrolled";
}

function Fixture({ kind, title = TITLE, description = DESCRIPTION, footer = false, showClose = true, headerRule }: FixtureProps) {
  const [open, setOpen] = useState(true);
  const [pressed, setPressed] = useState(0);
  const content = <Content onLast={() => setPressed((count) => count + 1)} />;
  return (
    <>
      <p data-testid="pressed">{pressed}</p>
      {kind === "alert" ? (
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title={title}
          description={description}
          confirmLabel="Disconnect"
          showClose={showClose}
          onConfirm={() => setOpen(false)}
        >
          {content}
        </AlertDialog>
      ) : kind === "sheet" || kind === "sheet-end" ? (
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            side={kind === "sheet" ? "bottom" : "end"}
            size="lg"
            title={title}
            description={description}
            showClose={showClose}
            headerRule={headerRule}
            footer={footer ? <Button size="sm">Save</Button> : undefined}
          >
            {content}
          </Sheet.Content>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title={title} description={description} showClose={showClose} phone={kind === "dialog-full" ? "full" : "card"}>
            <Dialog.Body>{content}</Dialog.Body>
            {footer ? <Dialog.Footer cancel primary={{ label: "Save" }} /> : null}
          </Dialog.Content>
        </Dialog>
      )}
    </>
  );
}

const overlay = () => document.querySelector<HTMLElement>("[role=dialog], [role=alertdialog]")!;
const scroller = () => overlay().querySelector<HTMLElement>("[data-sheet-scroll], [data-dialog-scroll]")!;
const mode = () => scroller().getAttribute("data-sheet-scroll") ?? scroller().getAttribute("data-dialog-scroll");
const bodyPart = () => overlay().querySelector<HTMLElement>("[data-sheet-body], [data-dialog-body], [data-alert-dialog-body]")!;
/** The panel's visible box. */
const panelBox = () => (scroller().hasAttribute("data-sheet-scroll") ? scroller() : scroller().parentElement!).getBoundingClientRect();
const button = (name: string) => within(overlay()).getByRole("button", { name });

async function settled() {
  await waitFor(() => expect(overlay()).not.toBeNull());
  // The enter motion: the panel is where it stays.
  await waitFor(() => {
    for (let node: HTMLElement | null = overlay(); node != null; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  }, { timeout: 3000 });
  let last = -1;
  await waitFor(
    async () => {
      const top = panelBox().top;
      const same = Math.abs(top - last) < 0.01;
      last = top;
      await new Promise((resolve) => setTimeout(resolve, 60));
      expect(same).toBe(true);
    },
    { timeout: 4000 },
  );
}

async function at200(run: () => Promise<void>) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = "200%";
  try {
    await run();
  } finally {
    root.style.fontSize = before;
  }
}

/** Whether the middle of the element is what a tap there would land on. */
function onTop(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return at != null && element.contains(at);
}

async function lastButtonWorks(canvasElement: HTMLElement) {
  const connect = button("Connect");
  connect.scrollIntoView({ block: "nearest" });
  await waitFor(() => expect(onTop(connect)).toBe(true));
  await userEvent.click(connect);
  expect(within(canvasElement).getByTestId("pressed")).toHaveTextContent("1");
}

/** What the browser script opens, one kind at a time. */
export const Specimen: StoryObj<FixtureProps> = {
  name: "specimen",
  args: { kind: "sheet" },
  argTypes: {
    kind: { control: "select", options: ["sheet", "sheet-end", "dialog", "dialog-full", "alert"] },
    title: { control: "text" },
  },
  render: (args) => <Fixture {...args} footer />,
  play: async () => settled(),
};

const reach = (args: FixtureProps, text200: boolean): Story => ({
  render: () => <Fixture {...args} />,
  play: async ({ canvasElement }) => {
    await settled();
    const run = async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      // The title is there at the start, and goes with the rest.
      const title = within(overlay()).getByRole("heading");
      expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(panelBox().top - 1);
      await lastButtonWorks(canvasElement);
      expect(scroller().scrollTop).toBeGreaterThan(0);
      if (args.showClose !== false) {
        // The close is in its corner, on top of what scrolls.
        const close = overlay().querySelector<HTMLElement>("button[aria-label^=Close]")!;
        await new Promise((resolve) => setTimeout(resolve, 60));
        expect(onTop(close)).toBe(true);
        expect(close.getBoundingClientRect().right).toBeLessThanOrEqual(panelBox().right + 1);
      }
    };
    if (text200) await at200(run);
    else await run();
  },
});

export const SheetAt200: Story = { name: "sheet: 320 × 568 at 200% text", ...reach({ kind: "sheet" }, true) };
export const SheetNoCloseAt200: Story = {
  name: "sheet with no close: 320 × 568 at 200% text",
  ...reach({ kind: "sheet", showClose: false }, true),
};
export const SheetEndFooterAt200: Story = {
  name: "side sheet with a footer: 320 × 568 at 200% text",
  ...reach({ kind: "sheet-end", footer: true }, true),
};
export const DialogAt200: Story = { name: "dialog: 320 × 568 at 200% text", ...reach({ kind: "dialog", footer: true }, true) };
export const DialogFullAt200: Story = {
  name: "full-screen dialog: 320 × 568 at 200% text",
  ...reach({ kind: "dialog-full", footer: true }, true),
};
export const AlertDialogAt200: Story = { name: "alert dialog: 320 × 568 at 200% text", ...reach({ kind: "alert" }, true) };

const short = { globals: { viewport: { value: "short", isRotated: false } } };
export const SheetShort: Story = { name: "sheet: 320 × 256 at 100% text", ...short, ...reach({ kind: "sheet" }, false) };
export const DialogShort: Story = {
  name: "dialog: 320 × 256 at 100% text",
  ...short,
  ...reach({ kind: "dialog", footer: true }, false),
};

export const RoomEnough: Story = {
  name: "with room for the body the header and the footer stay fixed",
  render: () => <Fixture kind="dialog" title="Connect" description="Once." footer />,
  play: async () => {
    await settled();
    expect(mode()).toBe("body");
    const title = within(overlay()).getByRole("heading");
    const before = title.getBoundingClientRect().top;
    bodyPart().scrollTop = 80;
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(bodyPart().scrollTop).toBe(80);
    expect(title.getBoundingClientRect().top).toBe(before);
    expect(overlay().querySelector("[data-dialog-header]")).toHaveAttribute("data-ruled");
  },
};

const steady = (kind: "sheet" | "dialog"): Story => ({
  render: () => <Fixture kind={kind} footer />,
  play: async () => {
    await settled();
    expect(mode()).toBe("body");
    const line = within(overlay()).getByText(lines[1]!);
    const connect = button("Connect");
    const close = button(kind === "sheet" ? "Close sheet" : "Close");
    connect.focus({ preventScroll: true });
    bodyPart().scrollTop = 40;
    const lineTop = line.getBoundingClientRect().top;
    const closeBox = close.getBoundingClientRect();
    const panel = overlay().querySelector<HTMLElement>("[data-dialog-size]") ?? scroller().parentElement!;
    const room = panel.getBoundingClientRect();
    // Less height, from the bottom, as a window or a keyboard takes it. (The panel is pinned at its top here.)
    panel.style.position = "fixed";
    panel.style.top = `${room.top}px`;
    panel.style.left = `${room.left}px`;
    panel.style.width = `${room.width}px`;
    panel.style.maxHeight = "none";
    panel.style.height = `${room.height}px`;
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(mode()).toBe("body");
    expect(line.getBoundingClientRect().top).toBeCloseTo(lineTop, 0);

    panel.style.height = `${room.height - bodyPart().clientHeight + 40}px`;
    await waitFor(() => expect(mode()).toBe("panel"));
    expect(line.getBoundingClientRect().top).toBeCloseTo(lineTop, 0);
    expect(connect).toHaveFocus();
    expect(close.getBoundingClientRect().left).toBeCloseTo(closeBox.left, 0);
    expect(close.getBoundingClientRect().top).toBeCloseTo(closeBox.top, 0);

    panel.style.height = `${room.height}px`;
    await waitFor(() => expect(mode()).toBe("body"));
    expect(line.getBoundingClientRect().top).toBeCloseTo(lineTop, 0);
    expect(connect).toHaveFocus();
    panel.removeAttribute("style");
  },
});

export const SheetSteady: Story = {
  name: "sheet: losing and getting back the room moves neither the text, the close nor the focus",
  ...steady("sheet"),
};
export const DialogSteady: Story = {
  name: "dialog: losing and getting back the room moves neither the text, the close nor the focus",
  ...steady("dialog"),
};

export const BodyKeepsFocus: Story = {
  name: "dialog: focus on the scrolling body stays through the change",
  render: () => <Fixture kind="dialog" footer />,
  play: async () => {
    await settled();
    bodyPart().focus();
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      expect(bodyPart()).toHaveFocus();
    });
    await waitFor(() => expect(mode()).toBe("body"));
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(bodyPart()).toHaveFocus();
  },
};

export const ScrolledRule: Story = {
  name: "sheet headerRule=scrolled: no line under a header that scrolls away",
  render: () => <Fixture kind="sheet" headerRule="scrolled" />,
  play: async () => {
    await settled();
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      scroller().scrollTop = 60;
      await new Promise((resolve) => setTimeout(resolve, 80));
      expect(getComputedStyle(overlay().querySelector("hr")!).borderBottomColor).toBe("rgba(0, 0, 0, 0)");
    });
  },
};

/** An app's sheet as it is in the wild: no close, a larger title, and its own insets on the column's first and last rows. */
const APP_SHEET = [
  "gap-0! pb-0!",
  "[&>div:first-child]:px-0 [&>div:first-child]:pt-2 [&_hr[aria-hidden]]:hidden",
  "[&>div:first-child>[role=presentation]]:px-5 [&>div:first-child>[role=presentation]]:pb-0",
  "[&>div:last-child]:px-0 [&>div:last-child]:pb-0",
].join(" ");

export const AppInsets: Story = {
  name: "sheet with an app's own insets: 320 × 568 at 200% text",
  render: function AppInsetsRender() {
    const [pressed, setPressed] = useState(0);
    return (
      <>
        <p data-testid="pressed">{pressed}</p>
        <Sheet open onOpenChange={() => undefined} dismissOnBackdrop={false} dismissOnEscape={false}>
          <Sheet.Content
            size="lg"
            showClose={false}
            className={APP_SHEET}
            title={<span className="block text-[1.375rem] font-semibold leading-[1.2]">Build your live media kit</span>}
            description={
              <span className="mt-1 block text-sm">
                {DESCRIPTION} It shows your sign-in email until you change or hide it.
              </span>
            }
          >
            <div className="px-5 pt-3">
              <Content onLast={() => setPressed((count) => count + 1)} />
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await settled();
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      expect(within(overlay()).getByRole("heading").getBoundingClientRect().top).toBeGreaterThanOrEqual(panelBox().top);
      await lastButtonWorks(canvasElement);
    });
  },
};
