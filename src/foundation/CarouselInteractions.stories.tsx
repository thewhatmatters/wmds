import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MotionConfig } from "motion/react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Band } from "../components/atoms/Band/Band";
import { Button } from "../components/atoms/Button/Button";
import { Card } from "../components/molecules/Card/Card";
import { cardLayoutBodyOccupantRadiusClasses } from "../components/molecules/Card/cardStyles";
import { Carousel, type CarouselProgressPlacement } from "../components/organisms/Carousel/Carousel";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * Browser interaction tests for **Carousel** — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Carousel",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const tiles = [
  { id: "plan", src: "/hero-tiles/plan.svg", alt: "Weekly plan on a lime tile" },
  { id: "focus", src: "/hero-tiles/focus.svg", alt: "Blue focus card" },
  { id: "week", src: "/hero-tiles/week.svg", alt: "Abstract shapes for the week" },
  { id: "note", src: "/hero-tiles/note.svg", alt: "A pale note about what matters" },
  { id: "plan-2", src: "/hero-tiles/plan.svg", alt: "A second weekly plan" },
];

const onLinkClick = fn();

function Harness({
  label = "Selected work",
  count = tiles.length,
  linked = false,
  progress = "center",
}: {
  label?: string;
  count?: number;
  linked?: boolean;
  progress?: CarouselProgressPlacement;
}) {
  return (
    <div className="w-[56rem]">
      <Carousel aria-label={label} itemWidth={40} progress={progress}>
        {tiles.slice(0, count).map((tile) => {
          const card = (
            <Card variant="outlined" shape="rounded">
              <Card.Body>
                <img
                  className={`aspect-[4/3] w-full object-cover ${cardLayoutBodyOccupantRadiusClasses}`}
                  src={tile.src}
                  alt={tile.alt}
                />
              </Card.Body>
            </Card>
          );
          return (
            <Carousel.Item key={tile.id}>
              {linked ? (
                <a
                  href={`#${tile.id}`}
                  className="block"
                  onClick={(event) => {
                    event.preventDefault();
                    onLinkClick(tile.id);
                  }}
                >
                  {card}
                </a>
              ) : (
                card
              )}
            </Carousel.Item>
          );
        })}
      </Carousel>
    </div>
  );
}

function parts(canvasElement: HTMLElement) {
  const viewport = canvasElement.querySelector<HTMLElement>("[data-carousel-viewport]");
  const progress = canvasElement.querySelector<HTMLElement>("[data-carousel-progress]");
  const thumb = canvasElement.querySelector<HTMLElement>("[data-carousel-progress-thumb]");
  if (viewport == null || progress == null || thumb == null) throw new Error("Carousel parts are missing");
  const items = [...canvasElement.querySelectorAll<HTMLElement>("[data-carousel-item]")];
  return { viewport, progress, thumb, items };
}

function pointer(target: Element, type: "pointerdown" | "pointermove" | "pointerup", x: number, y: number) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
      clientX: x,
      clientY: y,
    }),
  );
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Resolves with the scroll position once the row has stopped moving and held still for `quietMs`. */
async function settledScroll(viewport: HTMLElement, quietMs = 150): Promise<number> {
  const started = performance.now();
  let last = viewport.scrollLeft;
  let since = started;
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    const now = performance.now();
    if (viewport.scrollLeft !== last || "moving" in viewport.dataset) {
      last = viewport.scrollLeft;
      since = now;
    } else if (now - since >= quietMs) {
      return last;
    }
    if (now - started > 8000) throw new Error("The row did not come to rest");
  }
}

/** Which item's leading edge sits on the row's leading edge, or -1. */
function restingItem(viewport: HTMLElement, items: HTMLElement[]): number {
  const edge = viewport.getBoundingClientRect().left;
  return items.findIndex((item) => Math.abs(item.getBoundingClientRect().left - edge) <= 1.5);
}

const maxScroll = (viewport: HTMLElement) => viewport.scrollWidth - viewport.clientWidth;

/** At rest the row has an item on its leading edge, or it is at its end. */
function isResting(viewport: HTMLElement, items: HTMLElement[]): boolean {
  return restingItem(viewport, items) >= 0 || Math.abs(viewport.scrollLeft - maxScroll(viewport)) <= 1.5;
}

/** Paints `colors` over each other and returns the resulting relative luminance. */
function luminance(...colors: string[]): number {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (context == null) throw new Error("No canvas");
  for (const color of colors) {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
  }
  const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export const Keys: Story = {
  name: "the row is a labelled region; arrows move one item, Home and End go to the ends",
  render: () => <Harness />,
  play: async ({ canvas, canvasElement }) => {
    const region = canvas.getByRole("region", { name: "Selected work" });
    const { viewport, progress, thumb, items } = parts(canvasElement);
    expect(region).toBe(viewport);

    // Each item says its place.
    expect(within(region).getAllByRole("group")).toHaveLength(5);
    expect(within(region).getByRole("group", { name: "1 of 5" })).toBe(items[0]);
    expect(within(region).getByRole("group", { name: "5 of 5" })).toBe(items[4]);

    // The scrubber is for pointers: hidden from assistive tech, and not a tab stop.
    expect(progress).toHaveAttribute("aria-hidden", "true");
    expect(progress.querySelector("[tabindex], a, button, input")).toBeNull();
    expect(progress.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);

    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));
    expect(viewport.scrollLeft).toBe(0);
    expect(restingItem(viewport, items)).toBe(0);
    const track = thumb.parentElement;
    if (track == null) throw new Error("Scrubber track is missing");
    expect(thumb.getBoundingClientRect().left).toBeCloseTo(track.getBoundingClientRect().left, 0);

    await userEvent.tab();
    expect(viewport).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await settledScroll(viewport);
    expect(restingItem(viewport, items)).toBe(1);

    await userEvent.keyboard("{ArrowRight}");
    await settledScroll(viewport);
    expect(restingItem(viewport, items)).toBe(2);

    await userEvent.keyboard("{ArrowLeft}");
    await settledScroll(viewport);
    expect(restingItem(viewport, items)).toBe(1);

    await userEvent.keyboard("{End}");
    expect(await settledScroll(viewport)).toBeCloseTo(maxScroll(viewport), 0);
    // At the end, the filled part reaches the end of its track.
    expect(thumb.getBoundingClientRect().right).toBeCloseTo(track.getBoundingClientRect().right, 0);
    // Right at the end stays put.
    await userEvent.keyboard("{ArrowRight}");
    expect(await settledScroll(viewport)).toBeCloseTo(maxScroll(viewport), 0);

    await userEvent.keyboard("{Home}");
    expect(await settledScroll(viewport)).toBe(0);
    expect(restingItem(viewport, items)).toBe(0);

    // Nothing here scrolls the page sideways.
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
};

export const Drag: Story = {
  name: "a drag moves the row and the scrubber together, settles on an item, and never clicks a link",
  render: () => <Harness linked />,
  play: async ({ canvas, canvasElement }) => {
    onLinkClick.mockClear();
    const { viewport, thumb, items } = parts(canvasElement);
    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));

    const link = canvas.getByRole("link", { name: "Blue focus card" });
    const image = within(link).getByRole("img");
    const start = image.getBoundingClientRect();
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    const thumbStart = thumb.getBoundingClientRect().left;

    pointer(image, "pointerdown", x, y);
    // A press that has not moved is not a drag yet.
    pointer(image, "pointermove", x - 2, y);
    expect(viewport).not.toHaveAttribute("data-dragging");
    expect(viewport.scrollLeft).toBe(0);

    pointer(image, "pointermove", x - 10, y);
    expect(viewport).toHaveAttribute("data-dragging");
    for (let step = 1; step <= 6; step += 1) {
      pointer(viewport, "pointermove", x - 10 - step * 25, y);
      // In step: the row and the filled part have both moved before the next frame.
      expect(viewport.scrollLeft).toBeCloseTo(step * 25, 0);
      expect(thumb.getBoundingClientRect().left).toBeGreaterThan(thumbStart);
      await nextFrame();
    }

    pointer(viewport, "pointerup", x - 160, y);
    expect(viewport).not.toHaveAttribute("data-dragging");
    // The click the browser sends after a drag does not reach the link.
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(onLinkClick).not.toHaveBeenCalled();

    // It glides on and rests with an item on the row's leading edge (or at the row's end).
    const rest = await settledScroll(viewport);
    expect(rest).toBeGreaterThan(0);
    expect(isResting(viewport, items)).toBe(true);
    expect(restingItem(viewport, items)).not.toBe(0);

    // A plain click still follows a link.
    const rowEdges = viewport.getBoundingClientRect();
    const visible = canvas.getAllByRole("link").find((candidate) => {
      const box = candidate.getBoundingClientRect();
      return box.left >= rowEdges.left - 1 && box.right <= rowEdges.right + 1;
    });
    if (visible == null) throw new Error("No link is fully in view");
    await userEvent.click(visible);
    expect(onLinkClick).toHaveBeenCalledTimes(1);

    // A dragged row past its start comes back to rest at the start.
    viewport.focus();
    await userEvent.keyboard("{Home}");
    await settledScroll(viewport);
    pointer(viewport, "pointerdown", x, y);
    pointer(viewport, "pointermove", x + 10, y);
    pointer(viewport, "pointermove", x + 120, y);
    expect(viewport.scrollLeft).toBe(0);
    pointer(viewport, "pointerup", x + 120, y);
    expect(await settledScroll(viewport)).toBe(0);
    expect(restingItem(viewport, items)).toBe(0);

    // Tabbing to a link out of view brings it in.
    const lastLink = canvas.getByRole("link", { name: "A second weekly plan" });
    lastLink.focus();
    await settledScroll(viewport);
    const linkBox = lastLink.getBoundingClientRect();
    const rowBox = viewport.getBoundingClientRect();
    expect(linkBox.left).toBeGreaterThanOrEqual(rowBox.left - 1);
    expect(linkBox.right).toBeLessThanOrEqual(rowBox.right + 1);
  },
};

export const Scrub: Story = {
  name: "dragging the filled part scrubs the row; a press on the track moves it there",
  render: () => <Harness />,
  play: async ({ canvasElement }) => {
    const { viewport, progress, thumb, items } = parts(canvasElement);
    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));
    const track = thumb.parentElement;
    if (track == null) throw new Error("Scrubber track is missing");

    // The filled part is as wide as the share of the row in view.
    const trackBox = track.getBoundingClientRect();
    const thumbBox = thumb.getBoundingClientRect();
    expect(thumbBox.width / trackBox.width).toBeCloseTo(viewport.clientWidth / viewport.scrollWidth, 1);

    const travel = trackBox.width - thumbBox.width;
    const max = maxScroll(viewport);
    const x = thumbBox.left + thumbBox.width / 2;
    // Anywhere in the 44px hit area counts, not only the slim track.
    const y = progress.getBoundingClientRect().top + 4;

    pointer(progress, "pointerdown", x, y);
    expect(progress).toHaveAttribute("data-scrubbing");
    for (let step = 1; step <= 5; step += 1) {
      pointer(progress, "pointermove", x + step * 10, y);
      // In step, both ways: the row is where the filled part says, before the next frame.
      expect(viewport.scrollLeft).toBeCloseTo(((step * 10) / travel) * max, -1);
      expect(thumb.getBoundingClientRect().left - trackBox.left).toBeCloseTo(step * 10, 0);
      await nextFrame();
    }
    // It stops at the end of the track.
    pointer(progress, "pointermove", x + 2000, y);
    expect(viewport.scrollLeft).toBeCloseTo(max, 0);
    pointer(progress, "pointermove", x + 50, y);

    pointer(progress, "pointerup", x + 50, y);
    expect(progress).not.toHaveAttribute("data-scrubbing");
    await settledScroll(viewport);
    expect(isResting(viewport, items)).toBe(true);

    // A press on the track, away from the filled part, moves the row there.
    pointer(progress, "pointerdown", trackBox.right - 2, y);
    pointer(progress, "pointerup", trackBox.right - 2, y);
    expect(await settledScroll(viewport)).toBeCloseTo(max, 0);
    pointer(progress, "pointerdown", trackBox.left + 2, y);
    pointer(progress, "pointerup", trackBox.left + 2, y);
    expect(await settledScroll(viewport)).toBe(0);
  },
};

export const EverythingFits: Story = {
  name: "when every item fits, the scrubber hides and the row leaves the tab order",
  render: () => <Harness count={2} />,
  play: async ({ canvas, canvasElement }) => {
    const { viewport, progress } = parts(canvasElement);
    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "false"));
    expect(getComputedStyle(progress).visibility).toBe("hidden");
    // Its space stays, so the page under it does not move when the row starts to overflow.
    expect(progress.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    expect(viewport).not.toHaveAttribute("tabindex");
    expect(canvas.getByRole("group", { name: "2 of 2" })).toBeVisible();
  },
};

export const NoScrubber: Story = {
  name: 'progress="none" leaves the scrubber out',
  render: () => <Harness progress="none" />,
  play: async ({ canvas, canvasElement }) => {
    expect(canvasElement.querySelector("[data-carousel-progress]")).toBeNull();
    const viewport = canvas.getByRole("region", { name: "Selected work" });
    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));
    viewport.focus();
    await userEvent.keyboard("{End}");
    expect(await settledScroll(viewport)).toBeCloseTo(maxScroll(viewport), 0);
  },
};

export const RightToLeft: Story = {
  name: "right to left: the row starts at the right and the arrows swap",
  render: () => (
    <div dir="rtl">
      <Harness />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { viewport, thumb, items } = parts(canvasElement);
    await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));
    const track = thumb.parentElement;
    if (track == null) throw new Error("Scrubber track is missing");
    const rowBox = viewport.getBoundingClientRect();
    expect(items[0].getBoundingClientRect().right).toBeCloseTo(rowBox.right, 0);
    expect(thumb.getBoundingClientRect().right).toBeCloseTo(track.getBoundingClientRect().right, 0);

    viewport.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await settledScroll(viewport);
    expect(items[1].getBoundingClientRect().right).toBeCloseTo(rowBox.right, 0);
    expect(thumb.getBoundingClientRect().right).toBeLessThan(track.getBoundingClientRect().right - 1);

    await userEvent.keyboard("{ArrowRight}");
    await settledScroll(viewport);
    expect(items[0].getBoundingClientRect().right).toBeCloseTo(rowBox.right, 0);

    await userEvent.keyboard("{End}");
    await settledScroll(viewport);
    expect(thumb.getBoundingClientRect().left).toBeCloseTo(track.getBoundingClientRect().left, 0);
  },
};

export const ScrubberContrast: Story = {
  name: "the filled part stands out from its track and the page, in light and dark",
  render: () => (
    <div className="flex flex-col gap-6">
      <div data-testid="light" className="bg-body p-4">
        <Harness label="Selected work, light" />
      </div>
      <div data-testid="dark" data-theme="dark" className="bg-body p-4">
        <Harness label="Selected work, dark" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const theme of ["light", "dark"]) {
      const surface = canvas.getByTestId(theme);
      const { viewport, thumb } = parts(surface);
      await waitFor(() => expect(viewport).toHaveAttribute("data-overflowing", "true"));
      const track = thumb.parentElement;
      if (track == null) throw new Error("Scrubber track is missing");
      const page = getComputedStyle(surface).backgroundColor;
      const trackTone = luminance(page, getComputedStyle(track).backgroundColor);
      const thumbTone = luminance(page, getComputedStyle(thumb).backgroundColor);
      // WCAG 1.4.11: 3:1 for the part that carries the state.
      expect(contrast(thumbTone, trackTone)).toBeGreaterThanOrEqual(3);
      expect(contrast(thumbTone, luminance(page))).toBeGreaterThanOrEqual(3);
    }
  },
};

function DriftHarness() {
  return (
    // Motion on, whatever the test browser's own setting: the drift is what's under test.
    <MotionConfig reducedMotion="never">
      <div className="w-[56rem]">
        <Carousel aria-label="Client quotes" itemWidth={40} autoplay={{ speed: 240 }} cursor={<span>drag</span>}>
          {tiles.map((tile) => (
            <Carousel.Item key={tile.id}>
              <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  );
}

export const Autoplay: Story = {
  name: "autoplay drifts, holds on hover and focus, and pauses",
  render: () => <DriftHarness />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("region", { name: "Client quotes" });
    // It drifts on its own.
    await waitFor(() => expect(row.scrollLeft).toBeGreaterThan(40), { timeout: 3000 });

    // A pointer over the row holds it.
    await userEvent.hover(row);
    const held = row.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(Math.abs(row.scrollLeft - held)).toBeLessThanOrEqual(2);
    await userEvent.unhover(row);
    await waitFor(() => expect(Math.abs(row.scrollLeft - held)).toBeGreaterThan(20), { timeout: 3000 });

    // The Pause button stops it (WCAG 2.2.2), and says Play while it's stopped.
    const pause = canvas.getByRole("button", { name: "Pause" });
    await userEvent.click(pause);
    await userEvent.unhover(row);
    // Focus on the button holds the drift too; move focus away to check the pause itself holds it.
    pause.blur();
    const stopped = row.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(Math.abs(row.scrollLeft - stopped)).toBeLessThanOrEqual(2);
    await expect(canvas.getByRole("button", { name: "Play" })).toBeInTheDocument();

    // The follow badge is decorative.
    const badge = canvasElement.querySelector("[data-carousel-cursor]");
    await expect(badge?.getAttribute("aria-hidden")).toBe("true");
  },
};

export const AutoplayReducedMotion: Story = {
  name: "autoplay never runs under reduced motion",
  render: () => (
    <MotionConfig reducedMotion="always">
      <div className="w-[56rem]">
        <Carousel aria-label="Client quotes" itemWidth={40} autoplay>
          {tiles.map((tile) => (
            <Carousel.Item key={tile.id}>
              <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("region", { name: "Client quotes" });
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect(row.scrollLeft).toBe(0);
    await expect(canvas.queryByRole("button", { name: "Pause" })).toBeNull();
  },
};

export const AutoplayLoop: Story = {
  name: "loop repeats the items seamlessly and wraps back",
  render: () => (
    <MotionConfig reducedMotion="never">
      <div className="w-[56rem]">
        <Carousel aria-label="Client quotes" itemWidth={40} autoplay={{ speed: 900 }} loop>
          {tiles.map((tile) => (
            <Carousel.Item key={tile.id}>
              <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("region", { name: "Client quotes" });
    // The copy is hidden from assistive tech and out of the tab order; only the originals are named items.
    const clones = canvasElement.querySelectorAll("[data-carousel-clone]");
    await expect(clones).toHaveLength(tiles.length);
    for (const clone of clones) {
      await expect(clone.getAttribute("aria-hidden")).toBe("true");
      await expect(clone.hasAttribute("inert")).toBe(true);
    }
    await expect(canvas.getAllByRole("group")).toHaveLength(tiles.length);
    // A loop has no end: no scrubber.
    await expect(canvasElement.querySelector("[data-carousel-progress]")).toBeNull();
    // It drifts one way and wraps back past one set: the position drops at least once.
    let wrapped = false;
    let last = row.scrollLeft;
    const start = performance.now();
    while (!wrapped && performance.now() - start < 5000) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      if (row.scrollLeft < last - 50) wrapped = true;
      last = row.scrollLeft;
    }
    await expect(wrapped).toBe(true);
  },
};

export const AutoplayPauseOnFocus: Story = {
  name: "pause: on-focus keeps the Pause button out of sight until a keyboard user reaches it",
  render: () => (
    <MotionConfig reducedMotion="never">
      <div className="w-[56rem]">
        <button type="button">Before</button>
        <Carousel aria-label="Client quotes" itemWidth={40} autoplay={{ speed: 60, pause: "on-focus" }} loop>
          {tiles.map((tile) => (
            <Carousel.Item key={tile.id}>
              <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pause = canvas.getByRole("button", { name: "Pause" });
    // Out of sight: its wrapper is clipped to a 1px box, so it takes no room under the row.
    const box = pause.parentElement as HTMLElement;
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    // Still reachable from the keyboard (WCAG 2.2.2): Tab past the row lands on it, and it shows.
    canvas.getByRole("button", { name: "Before" }).focus();
    for (let step = 0; step < 4 && document.activeElement !== pause; step += 1) await userEvent.tab();
    await expect(document.activeElement).toBe(pause);
    await waitFor(() => expect(box.getBoundingClientRect().width).toBeGreaterThan(20));
    // And it stops the drift.
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Play" })).toBeInTheDocument();
  },
};

export const Velocity: Story = {
  name: "--carousel-velocity follows the row's movement and settles to 0",
  render: () => (
    <MotionConfig reducedMotion="never">
      <div className="w-[56rem]">
        {/* Snap off, so a programmatic scroll stays where it's put. */}
        <Carousel aria-label="Velocity row" itemWidth={40} snap={false}>
          {tiles.map((tile) => (
            <Carousel.Item key={tile.id}>
              <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("region", { name: "Velocity row" });
    const root = canvasElement.querySelector<HTMLElement>("[data-carousel]")!;
    const read = () => Number(root.style.getPropertyValue("--carousel-velocity") || 0);
    // Paced by frames, not timers: a scroll event fires once a frame, and the spring moves once a frame, so on a slow
    // machine timer steps coalesce into one event and the loop ends before the spring has moved.
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    let peak = 0;
    for (let step = 1; step <= 8; step++) {
      row.scrollLeft = step * 30;
      await frame();
      await frame();
      peak = Math.max(peak, read());
    }
    // The spring trails the scroll: keep reading for a few frames after the last move.
    for (let i = 0; i < 20 && peak <= 0.2; i++) {
      await frame();
      peak = Math.max(peak, read());
    }
    // Moving toward the end reads positive.
    await expect(peak).toBeGreaterThan(0.2);
    await waitFor(() => expect(read()).toBe(0), { timeout: 1000 });
  },
};

export const LoopContained: Story = {
  name: "loop, bleed and follow cursor never widen the page",
  parameters: { wmdsLayout: "fullscreen" },
  render: () => (
    <MotionConfig reducedMotion="never">
      <Band aria-label="Quotes">
        <div className="col-span-full">
          <Carousel aria-label="Looping quotes" autoplay={{ speed: 900 }} loop bleed cursor={<span className="type-label">Drag</span>}>
            {tiles.map((tile) => (
              <Carousel.Item key={tile.id}>
                <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
              </Carousel.Item>
            ))}
          </Carousel>
        </div>
      </Band>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const page = canvasElement.ownerDocument.documentElement;
    const row = within(canvasElement).getByRole("region", { name: "Looping quotes" });
    await waitFor(() => expect(row.dataset.overflowing).toBe("true"));
    // The copy of the items sits inside the scroller: the page never gets wider than the window
    // while the row drifts and wraps.
    const start = performance.now();
    while (performance.now() - start < 1500) {
      await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    // The follow badge at the page's right edge is cut off rather than pushing the page wider,
    // and it still centres on the pointer.
    const box = row.getBoundingClientRect();
    const move = (clientX: number) =>
      row.dispatchEvent(
        new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX, clientY: box.top + box.height / 2 }),
      );
    move(box.left + box.width / 2);
    const badge = canvasElement.querySelector<HTMLElement>("[data-carousel-cursor]");
    await waitFor(() => expect(badge?.hasAttribute("data-shown")).toBe(true));
    const placed = badge!.getBoundingClientRect();
    await expect(Math.abs(placed.left + placed.width / 2 - (box.left + box.width / 2))).toBeLessThan(2);
    move(page.clientWidth - 1);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

const indexChanges = fn();

export const Controls: Story = {
  name: "controls: Previous and Next step one item and are aria-disabled at the ends",
  render: () => (
    <div className="w-[34rem]">
      <Carousel aria-label="What you get" itemWidth={84} progress="start" counter controls onIndexChange={indexChanges}>
        {["Your numbers, live", "Rates beside your numbers", "One link per pitch"].map((title) => (
          <Carousel.Item key={title}>
            <Card variant="muted" padding="md" className="h-48">
              <Card.Body>
                <p className="type-heading-3">{title}</p>
              </Card.Body>
            </Card>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    indexChanges.mockClear();
    const viewport = canvasElement.querySelector<HTMLElement>("[data-carousel-viewport]")!;
    const items = [...canvasElement.querySelectorAll<HTMLElement>("[data-carousel-item]")];
    const previous = canvas.getByRole("button", { name: "Previous" });
    const next = canvas.getByRole("button", { name: "Next" });

    await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
    expect(next).not.toHaveAttribute("aria-disabled");
    expect(canvas.getByText("1 of 3")).toBeInTheDocument();

    await userEvent.click(next);
    await settledScroll(viewport);
    expect(restingItem(viewport, items)).toBe(1);
    await waitFor(() => expect(canvas.getByText("2 of 3")).toBeInTheDocument());
    expect(previous).not.toHaveAttribute("aria-disabled");

    // Keyboard: Next keeps focus, and at the end it is aria-disabled but still focused.
    next.focus();
    await userEvent.keyboard("{Enter}");
    await settledScroll(viewport);
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"));
    expect(next).toHaveFocus();
    expect(Math.abs(viewport.scrollLeft - maxScroll(viewport))).toBeLessThanOrEqual(1.5);
    await waitFor(() => expect(canvas.getByText("3 of 3")).toBeInTheDocument());

    // A press on a disabled Next does nothing.
    await userEvent.keyboard("{Enter}");
    await settledScroll(viewport);
    expect(Math.abs(viewport.scrollLeft - maxScroll(viewport))).toBeLessThanOrEqual(1.5);

    await userEvent.click(previous);
    await settledScroll(viewport);
    expect(restingItem(viewport, items)).toBe(1);
    await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled"));
    expect(indexChanges).toHaveBeenCalledWith(1, 3);
  },
};

export const ControlsReducedMotion: Story = {
  name: "controls move the row at once under reduced motion",
  render: () => (
    <MotionConfig reducedMotion="always">
      <div className="w-[34rem]">
        <Carousel aria-label="What you get" itemWidth={84} controls>
          {["One", "Two", "Three"].map((title) => (
            <Carousel.Item key={title}>
              <Card variant="muted" padding="md" className="h-40">
                <Card.Body>
                  <p className="type-heading-3">{title}</p>
                </Card.Body>
              </Card>
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    </MotionConfig>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvasElement.querySelector<HTMLElement>("[data-carousel-viewport]")!;
    const items = [...canvasElement.querySelectorAll<HTMLElement>("[data-carousel-item]")];
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    // No glide: the row is on the second item in the same frame.
    expect(restingItem(viewport, items)).toBe(1);
    expect("moving" in viewport.dataset).toBe(false);
  },
};

const stepTitles = ["Connect your account", "Pick what to show", "Share your link"];

/** Direct **Carousel.Item** children: the counter counts them. */
function stepCards() {
  return stepTitles.map((title) => (
    <Carousel.Item key={title}>
      <Card variant="muted" padding="md" className="h-40">
        <Card.Body>
          <p className="type-heading-3">{title}</p>
        </Card.Body>
      </Card>
    </Carousel.Item>
  ));
}

/** Next, then Previous: the row goes back to the first item, the counter says so, and Previous is aria-disabled. */
async function nextThenPrevious(scope: HTMLElement) {
  const region = within(scope);
  const viewport = scope.querySelector<HTMLElement>("[data-carousel-viewport]")!;
  const items = [...scope.querySelectorAll<HTMLElement>("[data-carousel-item]")];
  const previous = region.getByRole("button", { name: "Previous" });
  const next = region.getByRole("button", { name: "Next" });
  await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));

  await userEvent.click(next);
  await settledScroll(viewport);
  expect(restingItem(viewport, items)).toBe(1);
  await waitFor(() => expect(region.getByText("2 of 3")).toBeInTheDocument());
  expect(previous).not.toHaveAttribute("aria-disabled");

  await userEvent.click(previous);
  await settledScroll(viewport);
  expect(viewport.scrollLeft).toBeLessThanOrEqual(1);
  expect(restingItem(viewport, items)).toBe(0);
  await waitFor(() => expect(region.getByText("1 of 3")).toBeInTheDocument());
  await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
}

export const ControlsInDialog: Story = {
  name: "controls in a Dialog: Previous goes back to the first item after the panel scales in",
  render: function ControlsInDialogRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Connect Instagram</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title="Connect Instagram" size="md">
            <Carousel aria-label="How it works" itemWidth={84} progress="none" counter controls>
              {stepCards()}
            </Carousel>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Connect Instagram" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Connect Instagram" });
    // The panel scales in from 0.96; let it come to rest so the steps (and the a11y scan after them) see it there.
    const panel = dialog.firstElementChild as HTMLElement;
    await waitFor(() => {
      expect(getComputedStyle(dialog).opacity).toBe("1");
      expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(getComputedStyle(panel).transform);
    });
    await nextThenPrevious(dialog);
  },
};

export const ControlsInScaledParent: Story = {
  name: "controls in a parent that scales in: Previous goes back to the first item",
  render: function ControlsInScaledParentRender() {
    const [scaled, setScaled] = useState(true);
    useEffect(() => {
      const timer = window.setTimeout(() => setScaled(false), 50);
      return () => window.clearTimeout(timer);
    }, []);
    return (
      <div
        data-testid="scaled-parent"
        data-scaled={scaled ? "" : undefined}
        className="w-[34rem] origin-center transition-transform duration-150"
        style={{ transform: scaled ? "scale(0.96)" : "scale(1)" }}
      >
        <Carousel aria-label="How it works" itemWidth={84} progress="none" counter controls>
          {stepCards()}
        </Carousel>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const parent = canvas.getByTestId("scaled-parent");
    await waitFor(() => {
      expect("scaled" in parent.dataset).toBe(false);
      expect(getComputedStyle(parent).transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
    });
    await nextThenPrevious(parent);
  },
};

export const ControlsLargeText: Story = {
  name: "Previous / Next — at 200% text on a phone the buttons go under the scrubber and the count",
  render: () => (
    <div style={{ width: 224 }}>
      <Carousel aria-label="What you get" itemWidth={88} progress="start" counter controls>
        {tiles.slice(0, 3).map((tile) => (
          <Carousel.Item key={tile.id}>
            <img className="aspect-[4/3] w-full object-cover" src={tile.src} alt={tile.alt} />
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    const box = (part: string) => canvasElement.querySelector(`[data-carousel-${part}]`)!.getBoundingClientRect();
    try {
      // At normal text everything is on one line.
      await waitFor(() => expect(box("counter").width).toBeGreaterThan(0));
      expect(box("counter").right).toBeLessThanOrEqual(box("previous").left);
      expect(Math.abs(box("progress").top - box("previous").top)).toBeLessThan(2);

      root.style.fontSize = "200%";
      await waitFor(() => expect(box("previous").height).toBe(88));
      expect(box("progress").width, "the scrubber keeps room to drag").toBeGreaterThanOrEqual(96);
      expect(box("counter").left).toBeGreaterThanOrEqual(box("progress").right);
      expect(box("previous").top, "the buttons are under the count").toBeGreaterThanOrEqual(box("counter").bottom);
      expect(box("next").right).toBeLessThanOrEqual(canvasElement.querySelector("[data-carousel-viewport]")!.getBoundingClientRect().right + 1);
    } finally {
      root.style.fontSize = before;
    }
  },
};

function PressForm({ form, controls, counter, progress, drift }: { form: string; controls?: boolean; counter?: boolean; progress?: CarouselProgressPlacement; drift?: "visible" | "on-focus" }) {
  return (
    <div className="w-[20rem]" data-form={form}>
      <Carousel
        aria-label={form}
        itemWidth={80}
        progress={progress}
        controls={controls}
        counter={counter}
        autoplay={drift ? { speed: 1, pause: drift } : false}
        loop={drift != null}
      >
        {tiles.slice(0, 3).map((tile) => (
          <Carousel.Item key={tile.id}>
            <Card variant="surface" className="h-24">
              <Card.Body>{tile.alt}</Card.Body>
            </Card>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}

/** What a press lands on, near the top, in the middle and near the bottom of a part under the slides. */
function expectWholePress(form: HTMLElement, selector: string) {
  const part = form.querySelector<HTMLElement>(selector)!;
  part.scrollIntoView({ block: "center" });
  const box = part.getBoundingClientRect();
  expect(box.height, `${form.dataset.form} ${selector} is drawn`).toBeGreaterThan(12);
  for (const y of [box.top + 2, box.top + box.height / 2, box.bottom - 2]) {
    const hit = document.elementFromPoint(box.left + box.width / 2, y);
    expect(part.contains(hit), `${form.dataset.form}: ${selector} takes a press ${Math.round(y - box.top)}px from its top`).toBe(true);
  }
}

export const WholePressUnderTheSlides: Story = {
  name: "everything under the slides takes a press over its whole height, the room for the slides' shadow included",
  render: () => (
    <MotionConfig reducedMotion="never">
      <div className="flex flex-col gap-10">
        <PressForm form="arrows" progress="start" counter controls />
        <PressForm form="arrows alone" progress="none" controls />
        <PressForm form="scrubber" />
        <PressForm form="scrubber and count" counter />
        <PressForm form="count" progress="none" counter />
        <PressForm form="pause" drift="visible" />
        <PressForm form="pause on focus" drift="on-focus" />
      </div>
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const form = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-form="${name}"]`)!;
    for (const name of ["arrows", "arrows alone"]) {
      const row = form(name).querySelector<HTMLElement>("[data-carousel-viewport]")!;
      const next = form(name).querySelector<HTMLElement>("[data-carousel-next]")!;
      const previous = form(name).querySelector<HTMLElement>("[data-carousel-previous]")!;
      await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
      expectWholePress(form(name), "[data-carousel-next]");
      // A press 2px under the arrow's top edge moves the row, on whatever is really there.
      const box = next.getBoundingClientRect();
      await userEvent.click(document.elementFromPoint(box.left + box.width / 2, box.top + 2)!);
      await waitFor(() => expect(row.scrollLeft).toBeGreaterThan(50));
      // On the middle slide both arrows are on (a dimmed one was never covered).
      await waitFor(() => expect(previous).not.toHaveAttribute("aria-disabled"));
      expectWholePress(form(name), "[data-carousel-previous]");
    }
    expectWholePress(form("arrows"), "[data-carousel-progress]");
    expectWholePress(form("arrows"), "[data-carousel-counter]");
    expectWholePress(form("scrubber"), "[data-carousel-progress]");
    expectWholePress(form("scrubber and count"), "[data-carousel-counter]");
    expectWholePress(form("count"), "[data-carousel-counter]");
    await waitFor(() => expect(form("pause").querySelector("[data-carousel-drift-control]")).not.toBeNull());
    expectWholePress(form("pause"), "[data-carousel-drift-control]");
    // Out of sight until the keyboard reaches it; then the pointer can press all of it too.
    const hidden = form("pause on focus");
    hidden.querySelector<HTMLElement>("[data-carousel-viewport]")!.focus();
    await userEvent.tab();
    expect(hidden.querySelector("[data-carousel-drift-control]")).toHaveFocus();
    await waitFor(() => expect(hidden.querySelector("[data-carousel-drift-control]")!.parentElement!.offsetHeight).toBeGreaterThan(20));
    expectWholePress(hidden, "[data-carousel-drift-control]");
  },
};
