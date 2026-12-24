import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";
import { Carousel } from "../components/organisms/Carousel/Carousel";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog, type DialogPhoneMode, type DialogSize } from "../components/organisms/Dialog/Dialog";
import { KitPosts, kitPosts } from "../storybook/KitPostsExample";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/** **Dialog** `container` (a dialog in a theme) and **Dialog.Body** `media` (two columns where one scrolls). */
const meta = {
  title: "Internal/Interactions/Dialog columns",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        desktop: { name: "1440 × 900", styles: { width: "1440px", height: "900px" }, type: "desktop" },
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" },
        side: { name: "844 × 390", styles: { width: "844px", height: "390px" }, type: "mobile" },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A video with no file: a canvas that keeps drawing. */
function LiveVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (video == null) return undefined;
    const canvas = document.createElement("canvas");
    canvas.width = 90;
    canvas.height = 160;
    const context = canvas.getContext("2d");
    let hue = 0;
    const timer = window.setInterval(() => {
      if (context == null) return;
      hue = (hue + 5) % 360;
      context.fillStyle = `hsl(${hue} 60% 50%)`;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }, 40);
    video.srcObject = canvas.captureStream(25);
    video.play().catch(() => undefined);
    return () => window.clearInterval(timer);
  }, []);
  return <video ref={ref} muted playsInline aria-label="Test clip" className="size-full object-contain" />;
}

interface SpecimenArgs {
  text?: "longest" | "long" | "short";
  size?: DialogSize;
  phone?: DialogPhoneMode;
  footer?: boolean;
  description?: boolean;
  title?: string;
}

function ColumnsSpecimen({ text = "long", size = "xl", phone, footer = true, description = false, title = "Reel" }: SpecimenArgs) {
  const [open, setOpen] = useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Content size={size} phone={phone} title={title} initialFocus="dialog" description={description ? "From Instagram" : undefined}>
        <Dialog.Body
          label="Caption"
          media={
            <div className="relative h-[62dvh] overflow-hidden rounded-[var(--radius-card-body)] bg-neutral">
              <LiveVideo />
              <div data-test-strip="" aria-hidden="true" tabIndex={-1} className="absolute inset-x-0 top-0 h-4 overflow-x-auto">
                <div className="h-1 w-[200rem]" />
              </div>
              <button type="button" className="absolute bottom-2 left-2 bg-surface p-2 text-fg">
                Pause
              </button>
            </div>
          }
        >
          <p className="whitespace-pre-line break-words">{text === "longest" ? Array(4).fill(kitPosts[0].caption).join("\n\n") : kitPosts[text === "long" ? 0 : 1].caption}</p>
        </Dialog.Body>
        {footer ? <Dialog.Footer cancel={{ label: "Previous" }} primary={{ label: "Next" }} /> : null}
      </Dialog.Content>
    </Dialog>
  );
}

/** Drawn by `scripts/check-dialog-columns.mjs` in Chromium and WebKit. */
export const Specimen: StoryObj<SpecimenArgs> = {
  args: { text: "long", size: "xl", footer: true, description: false },
  render: (args) => <ColumnsSpecimen {...args} />,
  play: async () => {
    await settled(await dialogIn("Reel"));
  },
};

/** The drawn dialog, by theme. */
export const Drawn: StoryObj<{ theme: string }> = {
  args: { theme: "pitchkit" },
  render: ({ theme }) => <KitPosts theme={theme} posts={kitPosts} />,
};

const dialogIn = (name: string) => within(document.body).findByRole("dialog", { name });
const part = (name: string) => document.querySelector<HTMLElement>(`[data-dialog-${name}]`)!;
const box = (name: string) => part(name).getBoundingClientRect();
const columns = () => document.querySelector("[data-columns]")?.getAttribute("data-columns") ?? null;
const settled = (dialog: HTMLElement) =>
  waitFor(() => {
    for (let node: Element | null = dialog; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
    const panel = dialog.querySelector<HTMLElement>("[data-dialog-size]")!;
    expect(Math.abs(panel.getBoundingClientRect().width - panel.offsetWidth)).toBeLessThan(0.6);
  });

export const Desktop: Story = {
  name: "1440 × 900: only the text scrolls, by keyboard too, and no line is drawn",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ColumnsSpecimen />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    expect(columns()).toBe("half");
    const text = part("text");
    expect(text).toHaveAttribute("tabindex", "0");
    expect(text).toHaveAccessibleName("Caption");
    expect(part("body")).not.toHaveAttribute("tabindex");
    expect(text.scrollHeight).toBeGreaterThan(text.clientHeight);
    const footerTop = box("footer").top;
    text.scrollTop = 200;
    fireEvent.scroll(text);
    expect(box("footer").top).toBe(footerTop);
    expect(part("header")).not.toHaveAttribute("data-ruled");
    expect(part("footer")).not.toHaveAttribute("data-ruled");
    const stops: string[] = [];
    for (let index = 0; index < 6; index += 1) {
      await userEvent.tab();
      stops.push(document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "");
    }
    expect(stops).toEqual(["Close", "Pause", "Caption", "Previous", "Next", "Close"]);
  },
};

export const ShortText: Story = {
  name: "1440 × 900: text that fits is no stop, and the dialog has the same size",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ColumnsSpecimen text="short" />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    expect(part("text")).toHaveAttribute("tabindex", "-1");
    expect(dialog.querySelector<HTMLElement>("[data-dialog-size]")!.offsetHeight).toBe(765);
  },
};

export const Phone: Story = {
  name: "390 × 844: one column, one scroll, the line over the footer",
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <ColumnsSpecimen />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    expect(columns()).toBeNull();
    expect(part("body")).toHaveAttribute("tabindex", "0");
    expect(part("text")).not.toHaveAttribute("tabindex");
    expect(box("text").top - box("media").bottom).toBe(20);
    await waitFor(() => expect(part("footer")).toHaveAttribute("data-ruled"));
  },
};

export const LongWordAtLargeText: Story = {
  name: "390 × 844 at 200% text: a long word in the caption breaks, nothing scrolls sideways",
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <KitPosts theme="pitchkit" posts={kitPosts} />,
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    try {
      await userEvent.click(within(canvasElement).getByRole("button", { name: /^Open post 1/ }));
      const dialog = await dialogIn("Reel");
      await settled(dialog);
      expect(dialog).toHaveTextContent("carrotmuseum.co.uk/history4.html");
      for (const node of dialog.querySelectorAll<HTMLElement>("*")) {
        if (/auto|scroll/.test(getComputedStyle(node).overflowX)) expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth);
      }
    } finally {
      root.style.fontSize = before;
    }
  },
};

export const OnItsSide: Story = {
  name: "844 × 390: fills the window, the footer under the text",
  globals: { viewport: { value: "side", isRotated: false } },
  render: () => <ColumnsSpecimen />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    expect(columns()).toBe("side");
    const media = part("media").firstElementChild!.getBoundingClientRect();
    expect([media.left, media.top, Math.round(media.width), media.bottom]).toEqual([16, 62, 325, 374]);
    expect(box("footer").left).toBeGreaterThanOrEqual(media.right);
    expect(box("text").bottom).toBeLessThanOrEqual(box("footer").top);
  },
};

function ThemedDialog({ own = false }: { own?: boolean }) {
  const [kit, setKit] = useState<HTMLElement | null>(null);
  const [theme, setTheme] = useState("studio");
  const [open, setOpen] = useState(true);
  const [inner, setInner] = useState<"alert" | "sheet" | null>(null);
  return (
    <>
      <main>
        <Button>Behind</Button>
        <div ref={setKit} data-theme={theme} className="bg-body text-fg" style={own ? ({ "--color-background-surface": "rgb(1, 2, 3)" } as React.CSSProperties) : undefined}>
          <Button>In the kit</Button>
          <Dialog open={open} onOpenChange={setOpen} container={kit} unsaved>
            <Dialog.Content title="Post">
              <Dialog.Body>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => setTheme("paper")}>Use paper</Button>
                  <Button onClick={() => setInner("alert")}>Ask</Button>
                  <Button onClick={() => setInner("sheet")}>Side</Button>
                  <Popover>
                    <Popover.Trigger render={<Button>Pop</Button>} />
                    <Popover.Content title="Popover">Text</Popover.Content>
                  </Popover>
                  <Tooltip.Provider>
                    <Tooltip>
                      <Tooltip.Trigger render={<Button>Tip</Button>} />
                      <Tooltip.Content>Tooltip</Tooltip.Content>
                    </Tooltip>
                  </Tooltip.Provider>
                </div>
                <AlertDialog open={inner === "alert"} onOpenChange={() => setInner(null)} title="Sure?" confirmLabel="Yes" onConfirm={() => setInner(null)} />
                <Sheet open={inner === "sheet"} onOpenChange={() => setInner(null)}>
                  <Sheet.Content side="end" title="Sheet">
                    Text
                  </Sheet.Content>
                </Sheet>
              </Dialog.Body>
            </Dialog.Content>
          </Dialog>
        </div>
      </main>
    </>
  );
}

const surfaceOf = (element: HTMLElement) => getComputedStyle(element).getPropertyValue("--color-background-surface").trim();
const surfaceIn = (theme: string) => {
  const probe = document.body.appendChild(document.createElement("div"));
  probe.dataset.theme = theme;
  const value = surfaceOf(probe);
  probe.remove();
  return value;
};

export const Theme: Story = {
  name: "container: the kit's theme, live, for every overlay opened from it",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ThemedDialog />,
  play: async () => {
    const screen = within(document.body);
    const dialog = await dialogIn("Post");
    await settled(dialog);
    const button = (name: string) => within(dialog).getByRole("button", { name, hidden: true });
    expect(surfaceOf(dialog)).toBe(surfaceIn("studio"));
    expect(surfaceOf(dialog)).not.toBe(surfaceOf(document.body));
    // The page behind can't be reached: beside the kit and in it.
    for (const name of ["Behind", "In the kit"]) {
      expect(screen.getByRole("button", { name, hidden: true }).closest("[inert]")).not.toBeNull();
    }
    expect(dialog.closest("[inert]")).toBeNull();

    await userEvent.click(button("Use paper"));
    expect(surfaceOf(dialog)).toBe(surfaceIn("paper"));

    await userEvent.click(button("Ask"));
    const alert = await screen.findByRole("alertdialog", { name: "Sure?" });
    expect(surfaceOf(alert)).toBe(surfaceIn("paper"));
    expect(dialog.closest("[inert]")).not.toBeNull();
    expect(alert.closest("[inert]")).toBeNull();
    await userEvent.click(within(alert).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(dialog.closest("[inert]")).toBeNull();

    await userEvent.click(button("Side"));
    const sheet = await dialogIn("Sheet");
    expect(surfaceOf(sheet)).toBe(surfaceIn("paper"));
    await userEvent.click(within(sheet).getByRole("button", { name: "Close sheet" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Sheet" })).toBeNull());

    await userEvent.click(button("Pop"));
    expect(surfaceOf(await dialogIn("Popover"))).toBe(surfaceIn("paper"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Popover" })).toBeNull());

    await userEvent.hover(button("Tip"));
    await waitFor(() => expect(surfaceOf(screen.getByText("Tooltip"))).toBe(surfaceIn("paper")));
    await userEvent.unhover(button("Tip"));

    // The dialog's own question.
    await userEvent.click(button("Close"));
    const discard = await screen.findByRole("alertdialog", { name: "Discard changes?" });
    expect(surfaceOf(discard)).toBe(surfaceIn("paper"));
    await userEvent.click(within(discard).getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.querySelector("main [inert], main[inert]")).toBeNull();
  },
};

export const OwnVariables: Story = {
  name: "container: an app's own variables",
  render: () => <ThemedDialog own />,
  play: async () => {
    const dialog = await dialogIn("Post");
    await settled(dialog);
    expect(getComputedStyle(dialog.querySelector("[data-dialog-size]")!).backgroundColor).toBe("rgb(1, 2, 3)");
  },
};

/** The two parts drawn side by side with nothing under them, and the description over the text. */
export const NoFooter: Story = {
  name: "1440 × 900: description over the text, no footer",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <ColumnsSpecimen footer={false} description />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    expect(columns()).toBe("half");
    expect(dialog).toHaveAccessibleDescription("From Instagram");
    expect(part("text").firstElementChild).toHaveTextContent("From Instagram");
    const media = part("media").firstElementChild!.getBoundingClientRect();
    expect(Math.abs(media.bottom - box("text").bottom)).toBeLessThan(0.6);
    expect(Math.abs(dialog.querySelector("[data-dialog-size]")!.getBoundingClientRect().bottom - media.bottom - 24)).toBeLessThan(1.1);
  },
};

/** Not a full screen on phones, so not one in a low window either. */
export const PhoneCard: Story = {
  name: '844 × 390: phone="card" stays a card',
  globals: { viewport: { value: "side", isRotated: false } },
  render: () => <ColumnsSpecimen size="lg" phone="card" />,
  play: async () => {
    const dialog = await dialogIn("Reel");
    await settled(dialog);
    const panel = dialog.querySelector("[data-dialog-size]")!.getBoundingClientRect();
    expect(panel.left).toBeGreaterThan(16);
    expect(panel.top).toBeGreaterThan(8);
    expect(columns()).not.toBe("side");
  },
};

function LateContainer() {
  const [kit, setKit] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button onClick={() => setKit(document.querySelector<HTMLElement>("[data-test-kit]"))}>Kit is there</Button>
      <div data-test-kit="" data-theme="studio" />
      <Dialog open onOpenChange={() => undefined} container={kit}>
        <Dialog.Content title="Post">
          <Dialog.Body>Text</Dialog.Body>
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export const WaitsForItsContainer: Story = {
  name: "container: null waits, and shows nowhere else first",
  render: () => <LateContainer />,
  play: async () => {
    const button = await within(document.body).findByRole("button", { name: "Kit is there" });
    expect(document.querySelector("[role=dialog]")).toBeNull();
    // Nothing of the page is held while it waits.
    expect(button.closest("[inert]")).toBeNull();
    await userEvent.click(button);
    const dialog = await dialogIn("Post");
    await settled(dialog);
    expect(dialog.closest("[data-test-kit]")).not.toBeNull();
    expect(button.closest("[inert]")).not.toBeNull();
  },
};

const onSlide = fn();

/** A carousel as the media, opened on a slide; its place is the app's (`slide`), as a card and its dialog share it. */
function SlidesDialog({ start }: { start?: number }) {
  const [slide, setSlide] = useState(start ?? 1);
  const [open, setOpen] = useState(start != null);
  return (
    <>
      {[1, 2].map((index) => (
        <Button
          key={index}
          onClick={() => {
            setSlide(index);
            setOpen(true);
          }}
        >
          {`Open on slide ${index + 1}`}
        </Button>
      ))}
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="xl" title="Carousel" initialFocus="dialog">
          <Dialog.Body
            label="Caption"
            media={
              <div className="relative h-[62dvh] overflow-hidden rounded-[var(--radius-card-body)]">
                <Carousel
                  controls="overlay"
                  aria-label="Three slides"
                  activeIndex={slide}
                  onIndexChange={(index) => {
                    onSlide(index);
                    setSlide(index);
                  }}
                >
                  {["#1f3fd6", "#7f9414", "#161616"].map((color) => (
                    <Carousel.Item key={color}>
                      <div data-slide="" className="size-full" style={{ background: color }} />
                    </Carousel.Item>
                  ))}
                </Carousel>
              </div>
            }
          >
            <p className="whitespace-pre-line break-words">{kitPosts[0].caption}</p>
          </Dialog.Body>
          <Dialog.Footer cancel={{ label: "Previous" }} primary={{ label: "Next" }} />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

const slideAcross = () => {
  const row = document.querySelector("[data-carousel-viewport]")!.getBoundingClientRect();
  return [...document.querySelectorAll("[data-slide]")].findIndex((item) => Math.abs(item.getBoundingClientRect().left - row.left) <= 1);
};

/** Opened on slide 2 and on slide 3: there at once, and still there once everything has settled. */
const opensOnItsSlide = async () => {
  for (const index of [1, 2]) {
    onSlide.mockClear();
    await userEvent.click(await within(document.body).findByRole("button", { name: `Open on slide ${index + 1}` }));
    const dialog = await dialogIn("Carousel");
    await settled(dialog);
    // Past the carousel's own rest, when a wrong slide would be reported.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(slideAcross()).toBe(index);
    expect(document.querySelector("[data-carousel-count]")).toHaveTextContent(`${index + 1} of 3`);
    for (const [reported] of onSlide.mock.calls) expect(reported).toBe(index);
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
  }
};

const slidesA11y = {
  // The arrows scroll the row but sit beside it, so axe can't see that it is reachable (as in **Carousel overlay**).
  a11y: { config: { rules: [{ id: "scrollable-region-focusable", selector: "*:not(select, textarea, [data-carousel-overlay] [data-carousel-viewport])" }] } },
};

/** Drawn by `scripts/check-dialog-columns.mjs`. */
export const Slides: StoryObj<{ start: number }> = {
  args: { start: 1 },
  parameters: slidesA11y,
  render: ({ start }) => <SlidesDialog start={start} />,
  play: async () => {
    await settled(await dialogIn("Carousel"));
  },
};

export const SlidesDesktop: Story = {
  name: "1440 × 900: a carousel opened on slide 2 or 3 stays on it",
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: slidesA11y,
  render: () => <SlidesDialog />,
  play: opensOnItsSlide,
};

export const SlidesPhone: Story = {
  name: "390 × 844: a carousel opened on slide 2 or 3 stays on it",
  globals: { viewport: { value: "phone", isRotated: false } },
  parameters: slidesA11y,
  render: () => <SlidesDialog />,
  play: opensOnItsSlide,
};
