import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * A **Sheet**, **Dialog** or **AlertDialog** whose header leaves the body too little room scrolls as one; the close
 * stays, in a strip of its own that nothing scrolls under. Real touch and keyboard in Chromium and WebKit: `npm run check:overlay-tall-header`.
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
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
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

/**
 * How the app places focus on open: not at all, on its last button with `autoFocus`, with its own `focus()` two frames
 * after the open (after ours), or with **Dialog** `initialFocus`. `button-*` and `notice-*`: its own `focus()` on that
 * button or on a notice (`tabindex="-1"`) at once, one frame or two frames after the open.
 */
type AppFocus = "none" | "auto" | "call" | "prop" | "button-now" | "button-1" | "button-2" | "notice-now" | "notice-1" | "notice-2";

const LONG_NOTICE =
  "Instagram said no. Your account has to be a professional account, and the Facebook page it is linked to has to be one you manage. Open Instagram, go to Settings, then Account type, switch to a professional account and link the page. Come back here and connect again. Your kit keeps the numbers it has until then, and brands still see them. If you run the account with someone else, ask them to connect it from their own phone.";

function Content({ onLast, appFocus = "none", longNotice = false }: { onLast: () => void; appFocus?: AppFocus; longNotice?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const [what, when] = (appFocus === "call" ? "button-2" : appFocus).split("-");
    if (when == null) return undefined;
    const move = () => ref.current?.querySelector<HTMLElement>(what === "notice" ? "[data-notice]" : "button")?.focus();
    let left = when === "now" ? 0 : Number(when);
    let frame = 0;
    const step = () => {
      if (left === 0) return move();
      left -= 1;
      frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [appFocus]);
  return (
    <div ref={ref} className="flex flex-col items-start gap-4">
      {lines.map((line) => (
        <p key={line} className="m-0">
          {line}
        </p>
      ))}
      {appFocus.startsWith("notice") ? (
        <p data-notice="" tabIndex={-1} className="m-0">
          {longNotice ? LONG_NOTICE : "Instagram disconnected."}
        </p>
      ) : null}
      <Button id="connect" autoFocus={appFocus === "auto"} onClick={onLast}>
        Connect
      </Button>
      <span className="sr-only">Opens Instagram</span>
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
  appFocus?: AppFocus;
  /** The notice is taller than the panel. */
  longNotice?: boolean;
  /** A title, a line and the buttons: nothing else in the body. */
  short?: boolean;
  /** Starts closed, with a button that opens it. */
  closed?: boolean;
}

function Fixture({ kind, title = TITLE, description = DESCRIPTION, footer = false, showClose = true, headerRule, appFocus, longNotice, short = false, closed = false }: FixtureProps) {
  const [open, setOpen] = useState(!closed);
  const [pressed, setPressed] = useState(0);
  const content = short ? null : <Content appFocus={appFocus} longNotice={longNotice} onLast={() => setPressed((count) => count + 1)} />;
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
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
          <Dialog.Content title={title} description={description} showClose={showClose} phone={kind === "dialog-full" ? "full" : "card"} initialFocus={appFocus === "prop" ? "#connect" : undefined}>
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
    longNotice: { control: "boolean" },
    short: { control: "boolean" },
    appFocus: { control: "select", options: ["none", "auto", "call", "prop", "button-now", "button-1", "button-2", "notice-now", "notice-1", "notice-2"] },
    closed: { control: "boolean" },
  },
  render: (args) => <Fixture {...args} footer />,
  play: async ({ args }) => (args.closed ? undefined : settled()),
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

const opensOnTitle = (args: FixtureProps, by: "press" | "key" = "press"): Story => ({
  render: () => <Fixture {...args} closed />,
  play: async ({ canvasElement }) => {
    await at200(async () => {
      const opener = within(canvasElement).getByRole("button", { name: "Open" });
      if (by === "key") {
        opener.focus();
        await userEvent.keyboard("{Enter}");
      } else await userEvent.click(opener);
      await settled();
      // An app's own focus() has come and gone by now.
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(mode()).toBe("panel");
      const title = within(overlay()).getByRole("heading");
      expect(title).toHaveFocus();
      expect(scroller().scrollTop).toBe(0);
      expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(panelBox().top);
      // The title is not a control: no ring, however the overlay was opened. The controls keep theirs.
      const drawn = (element: Element) => {
        const { outlineStyle, boxShadow } = getComputedStyle(element);
        return outlineStyle !== "none" || [...boxShadow.matchAll(/(-?[\d.]+)px/g)].some(([, px]) => Number(px) !== 0);
      };
      expect(drawn(title)).toBe(false);

      // Backwards from the title: the last stop. Forwards from there: round to the first. Neither leaves.
      await userEvent.tab({ shift: true });
      expect(overlay()).toContainElement(document.activeElement as HTMLElement);
      expect(title).not.toHaveFocus();
      const last = document.activeElement;
      await waitFor(() => expect(drawn(last!)).toBe(true));
      await userEvent.tab();
      expect(overlay()).toContainElement(document.activeElement as HTMLElement);
      if (args.showClose !== false) expect(document.activeElement).not.toBe(last);
      // The title was only a place to start from.
      expect(title).not.toHaveAttribute("tabindex");
      expect(getComputedStyle(title).outlineStyle).toBe("none");

      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(document.querySelector("[role=dialog], [role=alertdialog]")).toBeNull());
      // `autoFocus` moves focus before an overlay without a trigger part can read where it was.
      if (args.appFocus !== "auto") expect(opener).toHaveFocus();
    });
  },
});

export const SheetOpensOnTitle: Story = { name: "sheet opened at 200% text: at the top, on its title", ...opensOnTitle({ kind: "sheet" }) };
export const SheetOpensOnTitleAppFocus: Story = {
  name: "sheet opened at 200% text, the app focuses a button itself: at the top, on its title",
  ...opensOnTitle({ kind: "sheet", showClose: false, appFocus: "call" }),
};
export const SheetOpensOnTitleAutoFocus: Story = {
  name: "sheet opened at 200% text, a button with autoFocus: at the top, on its title",
  ...opensOnTitle({ kind: "sheet", appFocus: "auto" }),
};
export const DialogOpensOnTitle: Story = {
  name: "dialog opened at 200% text: at the top, on its title",
  ...opensOnTitle({ kind: "dialog", footer: true }),
};
export const DialogOpensOnTitleInitialFocus: Story = {
  name: "dialog opened at 200% text with initialFocus: at the top, on its title",
  ...opensOnTitle({ kind: "dialog", footer: true, appFocus: "prop" }),
};
export const AlertDialogOpensOnTitle: Story = {
  name: "alert dialog opened at 200% text: at the top, on its title, not on Cancel",
  ...opensOnTitle({ kind: "alert" }),
};
const onPhone = { globals: { viewport: { value: "phone", isRotated: false } } };
export const AlertDialogOnPhoneByKey: Story = {
  name: "alert dialog opened by a key, 390 × 844 at 200% text: at the top, on its title, with no ring",
  ...opensOnTitle({ kind: "alert" }, "key"),
  ...onPhone,
};
export const ShortAlertDialogOnPhoneByKey: Story = {
  name: "short alert dialog opened by a key, 390 × 844 at 200% text: at the top, on its title, with no ring",
  ...opensOnTitle({ kind: "alert", short: true }, "key"),
  ...onPhone,
};

/** The text grows just after the open, as when a font comes in: the panel begins to scroll as one while it opens. */
export const AlertDialogGrowsWhileOpening: Story = {
  name: "alert dialog that begins to scroll as one while it opens: at the top, on its title, not on Cancel",
  ...onPhone,
  render: () => <Fixture kind="alert" closed />,
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole("button", { name: "Open" });
    opener.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(button("Cancel")).toHaveFocus());
    expect(mode()).not.toBe("panel");
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      const title = within(overlay()).getByRole("heading");
      await waitFor(() => expect(title).toHaveFocus());
      expect(scroller().scrollTop).toBe(0);
      expect(getComputedStyle(title).outlineStyle).toBe("none");
      await settled();
    });
  },
};

/** What holds the scroller hides its overflow and must have none: `scrollIntoView` would scroll it, close and all. */
const cardStays = (kind: FixtureProps["kind"]): Story => ({
  render: () => <Fixture kind={kind} footer />,
  play: async () => {
    await settled();
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      const card = scroller().parentElement!;
      const close = within(overlay()).getByRole("button", { name: /^Close/ }).getBoundingClientRect().top;
      expect(overlay().querySelector(".sr-only")).not.toBeNull();
      expect(card.scrollHeight).toBe(card.clientHeight);
      button("Connect").scrollIntoView({ block: "center" });
      await new Promise((resolve) => setTimeout(resolve, 80));
      expect(card.scrollTop).toBe(0);
      expect(within(overlay()).getByRole("button", { name: /^Close/ }).getBoundingClientRect().top).toBe(close);
    });
  },
});
export const SheetCardStays: Story = { name: "sheet with hidden text low in the body: only the inner box scrolls", ...cardStays("sheet") };
export const DialogCardStays: Story = { name: "dialog with hidden text low in the body: only the inner box scrolls", ...cardStays("dialog") };
export const AlertDialogCardStays: Story = { name: "alert dialog with hidden text low in the body: only the inner box scrolls", ...cardStays("alert") };

/** The app moves focus itself: at once, one frame and two frames after the open. */
const appMovesFocus = (kind: FixtureProps["kind"], what: "button" | "notice", longNotice = false): Story => ({
  render: () => (
    <>
      {(["now", "1", "2"] as const).map((when) => (
        <section key={when} aria-label={when}>
          <Fixture kind={kind} closed appFocus={`${what}-${when}`} longNotice={longNotice} />
        </section>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    await at200(async () => {
      for (const when of ["now", "1", "2"]) {
        const section = within(canvasElement).getByRole("region", { name: when });
        await userEvent.click(within(section).getByRole("button", { name: "Open" }));
        await settled();
        // Past the later scroll, and past the time the title is held.
        await new Promise((resolve) => setTimeout(resolve, 600));
        expect(mode()).toBe("panel");
        const title = within(overlay()).getByRole("heading");
        if (what === "notice") {
          const notice = overlay().querySelector<HTMLElement>("[data-notice]")!;
          expect(notice, when).toHaveFocus();
          if (longNotice) {
            expect(notice.offsetHeight).toBeGreaterThan(scroller().clientHeight);
            // 4px under the strip, for its focus ring. The panel is still scaling in when it is placed, so a few px either way.
            const top = notice.getBoundingClientRect().top - scroller().getBoundingClientRect().top;
            expect(top, `${when}: starts under the strip`).toBeGreaterThan(-1);
            expect(top, `${when}: starts under the strip`).toBeLessThan(8);
            const first = notice.getBoundingClientRect();
            expect(notice.contains(document.elementFromPoint(first.left + 4, first.top + 8)), `${when}: its first line is in view`).toBe(true);
          } else expect(onTop(notice), when).toBe(true);
          expect(title).not.toHaveAttribute("tabindex");
        } else {
          expect(title, when).toHaveFocus();
          expect(scroller().scrollTop, when).toBe(0);
        }
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(document.querySelector("[role=dialog], [role=alertdialog]")).toBeNull());
      }
    });
  },
});

export const SheetNoticeKeepsFocus: Story = { name: "sheet at 200% text: a notice the app focuses keeps the focus, in view", ...appMovesFocus("sheet", "notice") };
export const DialogNoticeKeepsFocus: Story = { name: "dialog at 200% text: a notice the app focuses keeps the focus, in view", ...appMovesFocus("dialog", "notice") };
export const AlertDialogNoticeKeepsFocus: Story = { name: "alert dialog at 200% text: a notice the app focuses keeps the focus, in view", ...appMovesFocus("alert", "notice") };
export const SheetButtonGivesWay: Story = { name: "sheet at 200% text: a button the app focuses gives way to the title", ...appMovesFocus("sheet", "button") };
export const DialogButtonGivesWay: Story = { name: "dialog at 200% text: a button the app focuses gives way to the title", ...appMovesFocus("dialog", "button") };
export const AlertDialogButtonGivesWay: Story = { name: "alert dialog at 200% text: a button the app focuses gives way to the title", ...appMovesFocus("alert", "button") };

export const FixedHeaderFocusAsBefore: Story = {
  name: "with a fixed header the first focus is the app's or ours, as before",
  render: () => <Fixture kind="sheet" title="Connect" description="Once." closed appFocus="call" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Open" }));
    await settled();
    await waitFor(() => expect(button("Connect")).toHaveFocus());
    expect(mode()).not.toBe("panel");
  },
};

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
    // Within a pixel, there and back: the header's height is not whole px, a scroll offset may have to be.
    const stays = () => expect(Math.abs(line.getBoundingClientRect().top - lineTop)).toBeLessThanOrEqual(1.01);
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
    stays();

    panel.style.height = `${room.height - bodyPart().clientHeight + 40}px`;
    await waitFor(() => expect(mode()).toBe("panel"));
    stays();
    expect(connect).toHaveFocus();
    // Into its strip: the same side, 8px from the top.
    expect(close.getBoundingClientRect().left).toBeCloseTo(closeBox.left, 0);
    expect(close.getBoundingClientRect().top - panel.getBoundingClientRect().top).toBeCloseTo(8, 0);

    panel.style.height = `${room.height}px`;
    await waitFor(() => expect(mode()).toBe("body"));
    stays();
    expect(connect).toHaveFocus();
    expect(close.getBoundingClientRect().top).toBeCloseTo(closeBox.top, 0);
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
export const SheetLongNotice: Story = { name: "sheet at 200% text: a notice taller than the panel opens at its first line", ...appMovesFocus("sheet", "notice", true) };
export const DialogLongNotice: Story = { name: "dialog at 200% text: a notice taller than the panel opens at its first line", ...appMovesFocus("dialog", "notice", true) };
export const AlertDialogLongNotice: Story = { name: "alert dialog at 200% text: a notice taller than the panel opens at its first line", ...appMovesFocus("alert", "notice", true) };

/** Fixed header, only the body scrolls. */
const longNoticeInBody = (kind: FixtureProps["kind"]): Story => ({
  globals: { viewport: { value: "phone", isRotated: false } },
  parameters: { viewport: { options: { phone: { name: "390 × 1300", styles: { width: "390px", height: "1300px" }, type: "mobile" } } } },
  render: () => (
    <>
      {(["now", "1", "2"] as const).map((when) => (
        <section key={when} aria-label={when}>
          <Fixture kind={kind} title="Connect" footer closed longNotice appFocus={`notice-${when}`} />
        </section>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    await at200(async () => {
      for (const when of ["now", "1", "2"]) {
        await userEvent.click(within(within(canvasElement).getByRole("region", { name: when })).getByRole("button", { name: "Open" }));
        await settled();
        await new Promise((resolve) => setTimeout(resolve, 600));
        expect(mode()).toBe("body");
        const notice = overlay().querySelector<HTMLElement>("[data-notice]")!;
        expect(notice, when).toHaveFocus();
        expect(notice.offsetHeight).toBeGreaterThan(bodyPart().clientHeight);
        // 4px under the header: the room a focus ring has.
        expect(Math.abs(notice.getBoundingClientRect().top - bodyPart().getBoundingClientRect().top - 4), when).toBeLessThan(2);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(document.querySelector("[role=dialog], [role=alertdialog]")).toBeNull());
      }
    });
  },
});
export const SheetLongNoticeInBody: Story = { name: "sheet with a fixed header: a notice taller than the body opens at its first line", ...longNoticeInBody("sheet") };
export const DialogLongNoticeInBody: Story = { name: "dialog with a fixed header: a notice taller than the body opens at its first line", ...longNoticeInBody("dialog") };
export const AlertDialogLongNoticeInBody: Story = { name: "alert dialog with a fixed header: a notice taller than the body opens at its first line", ...longNoticeInBody("alert") };

/** The strip at the panel's top: only the close, the same height at any text size, and nothing gets under it. */
const strip = (kind: FixtureProps["kind"], close: number): Story => ({
  render: () => <Fixture kind={kind} footer />,
  play: async () => {
    await settled();
    await at200(async () => {
      await waitFor(() => expect(mode()).toBe("panel"));
      const panel = scroller().parentElement!;
      const button = overlay().querySelector<HTMLElement>("[data-overlay-close]")!;
      const title = within(overlay()).getByRole("heading");
      const read = () => {
        const [box, circle, content] = [panel, button, scroller()].map((element) => element.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
        return { over: circle.top - box.top, under: content.top - circle.bottom, height: circle.height, width: circle.width };
      };
      const box = { over: 8, under: 8, height: close, width: close };
      for (const [name, value] of Object.entries(read())) expect(value, name).toBeCloseTo(box[name as keyof typeof box], 0);
      // The title starts under it, on the full width.
      expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(button.getBoundingClientRect().bottom + 8 - 0.5);
      // The panel's own surface, opaque.
      expect(getComputedStyle(panel).backgroundColor).toMatch(/^rgb\(/);
      scroller().scrollTop = scroller().scrollHeight;
      await new Promise((resolve) => setTimeout(resolve, 60));
      for (const [name, value] of Object.entries(read())) expect(value, `${name}, scrolled`).toBeCloseTo(box[name as keyof typeof box], 0);

      // Forwards and backwards through every stop: each is in view, its ring too.
      for (const shift of [false, true]) {
        for (let stop = 0; stop < 6; stop += 1) {
          await userEvent.tab({ shift });
          await new Promise((resolve) => setTimeout(resolve, 30));
          const active = document.activeElement as HTMLElement;
          expect(overlay()).toContainElement(active);
          if (!scroller().contains(active) || active === button || active === bodyPart()) continue;
          expect(active.getBoundingClientRect().top, `${active.textContent}${shift ? ", backwards" : ""}`).toBeGreaterThanOrEqual(
            scroller().getBoundingClientRect().top + 3.5,
          );
        }
      }
    });
  },
});
export const SheetStrip: Story = { name: "sheet at 200% text: the close has a strip of its own", ...strip("sheet", 36) };
export const DialogStrip: Story = { name: "dialog at 200% text: the close has a strip of its own", ...strip("dialog", 44) };
export const AlertDialogStrip: Story = { name: "alert dialog at 200% text: the close has a strip of its own", ...strip("alert", 44) };

/** While the panel scrolls as one, what scrolls ends at the panel's bottom edge, with the footer's 24px at its end. */
const runsToTheEdge = (props: FixtureProps, placement?: "sheet-on-mobile"): Story => ({
  render: () =>
    placement == null ? (
      <Fixture {...props} />
    ) : (
      <AlertDialog open onOpenChange={() => {}} title={TITLE} description={`${DESCRIPTION} ${LONG_NOTICE}`} confirmLabel="Disconnect" onConfirm={() => {}} placement={placement} />
    ),
  play: async () => {
    const root = document.documentElement;
    root.style.fontSize = "200%";
    try {
      const scroller = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[data-dialog-scroll="panel"]');
        expect(found).not.toBeNull();
        return found!;
      });
      const panel = scroller.parentElement!;
      await waitFor(() => expect(Math.abs(scroller.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom)).toBeLessThan(0.6));
      // Part way, text is drawn on the panel's last line of pixels: no band under it.
      scroller.scrollTop = 40;
      const box = panel.getBoundingClientRect();
      expect(scroller.contains(document.elementFromPoint(box.left + box.width / 2, Math.floor(box.bottom) - 2))).toBe(true);
      // At the end the room under the last button is the one it has when nothing scrolls (once the panel has scaled in).
      const rem = 32;
      await waitFor(() => {
        scroller.scrollTop = scroller.scrollHeight;
        const last = [...scroller.querySelectorAll("footer button")].at(-1)!.getBoundingClientRect();
        expect(panel.getBoundingClientRect().bottom - last.bottom).toBeCloseTo(placement == null ? 1.5 * rem : 0.5 * rem, 0);
      });
      // Faded in, so the accessibility pass reads the real colours.
      await waitFor(() => {
        for (let node: HTMLElement | null = panel; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
      });
    } finally {
      root.style.fontSize = "";
    }
  },
});
export const AlertDialogRunsToTheEdge: Story = { name: "alert dialog at 200% text: what scrolls ends at the panel's edge", ...runsToTheEdge({ kind: "alert" }) };
export const AlertDialogSheetRunsToTheEdge: Story = {
  name: "alert dialog as a bottom sheet at 200% text: what scrolls ends at the panel's edge",
  ...runsToTheEdge({ kind: "alert" }, "sheet-on-mobile"),
};
