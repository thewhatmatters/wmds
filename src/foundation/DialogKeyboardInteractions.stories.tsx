import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MotionConfig } from "motion/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Input } from "../components/atoms/Input/Input";
import { Combobox, type ComboboxOption } from "../components/molecules/Combobox/Combobox";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * A centred **Dialog** above a phone keyboard, and a **Combobox** in it. Headless browsers have no
 * on-screen keyboard, so these stories stand a fake `window.visualViewport` in for the real one: a
 * keyboard is the visual viewport shrinking while the layout viewport (`innerHeight`) stays.
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog keyboard",
  tags: ["test", "!dev", "!autodocs"],
  // A phone: 390 × 844.
  globals: { viewport: { value: "mobile", isRotated: false } },
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type FakeViewport = EventTarget & { height: number; width: number; offsetTop: number; offsetLeft: number; scale: number; pageTop: number; pageLeft: number };

/** Stands in for `window.visualViewport` until `restore()`. */
function fakeVisualViewport() {
  const fake = Object.assign(new EventTarget(), {
    height: window.innerHeight,
    width: window.innerWidth,
    offsetTop: 0,
    offsetLeft: 0,
    scale: 1,
    pageTop: 0,
    pageLeft: 0,
  }) as FakeViewport;
  Object.defineProperty(window, "visualViewport", { configurable: true, get: () => fake });
  return {
    set(next: Partial<Pick<FakeViewport, "height" | "offsetTop" | "scale">>) {
      Object.assign(fake, next);
      fake.dispatchEvent(new Event("resize"));
    },
    /** The visible area moves without changing size (the page scrolled under a keyboard): a `scroll` event. */
    scrollTo(offsetTop: number) {
      fake.offsetTop = offsetTop;
      fake.pageTop = offsetTop;
      fake.dispatchEvent(new Event("scroll"));
    },
    restore() {
      delete (window as { visualViewport?: unknown }).visualViewport;
    },
  };
}

const logos: ComboboxOption[] = [
  { value: "first-letter", label: "First letter", pinned: true },
  ...["Sephora", "Chase", "Nike", "Glossier", "Patagonia", "Spotify", "Sweetgreen", "Allbirds", "Aesop", "Away"].map((label) => ({
    value: label.toLowerCase(),
    label,
  })),
];

function AddBrand() {
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState("first-letter");
  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Add a brand
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Add a brand">
          <Dialog.Body>
            <Input label="Brand name" defaultValue="Luna Bakery" />
            <Input label="Result" description="+12% CTR · 3.2x ROAS · 1.4M views · Sold out in 48h · Series A launch" placeholder="Optional short phrase" />
            <Combobox label="Logo" options={logos} value={logo} onValueChange={setLogo} />
          </Dialog.Body>
          <Dialog.Footer cancel primary={{ label: "Add brand", onClick: () => setOpen(false) }} />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

const body = () => within(document.body);
const cardTop = () => Math.round(body().getByRole("dialog").querySelector("[data-dialog-size]")!.getBoundingClientRect().top);
const settle = () => new Promise((resolve) => setTimeout(resolve, 700));

async function openAndFocusLogo(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Add a brand" }));
  const dialog = await body().findByRole("dialog", { name: "Add a brand" });
  await settle();
  const field = within(dialog).getByRole("combobox", { name: "Logo" });
  await userEvent.click(field);
  return { dialog, field };
}

export const KeyboardMovesCard: Story = {
  name: "keyboard open: the card moves to 16px from the top and the list opens below the field; back when it closes",
  render: () => <AddBrand />,
  play: async ({ canvasElement }) => {
    const viewport = fakeVisualViewport();
    try {
      const { field } = await openAndFocusLogo(canvasElement);
      const centred = cardTop();
      expect(centred).toBeGreaterThan(16);

      const visible = window.innerHeight - 336;
      viewport.set({ height: visible });
      await settle();
      expect(cardTop()).toBe(16);
      const card = body().getByRole("dialog").querySelector<HTMLElement>("[data-dialog-size]")!;
      expect(card.getBoundingClientRect().bottom).toBeLessThanOrEqual(visible - 16 + 1);

      // The list sits below the field, inside what is visible, and covers neither the field nor its label.
      await userEvent.clear(field);
      await userEvent.type(field, "se");
      const list = await body().findByRole("listbox", { name: "Logo" });
      const panel = list.closest<HTMLElement>("[data-dropdown-panel]")!;
      await waitFor(() => expect(panel).toHaveAttribute("data-side", "bottom"));
      const fieldBox = field.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      expect(panelBox.top).toBeGreaterThanOrEqual(fieldBox.bottom);
      expect(panelBox.bottom).toBeLessThanOrEqual(visible);
      expect(panelBox.height).toBeGreaterThanOrEqual(90);

      // Typing never moves the card.
      const top = cardTop();
      await userEvent.type(field, "p");
      await userEvent.keyboard("{Backspace}");
      expect(cardTop()).toBe(top);

      // The keyboard closes: centred again.
      viewport.set({ height: window.innerHeight });
      await settle();
      expect(cardTop()).toBe(centred);
      await userEvent.keyboard("{Escape}");
    } finally {
      viewport.restore();
    }
  },
};

export const NotForZoomResizeOrBars: Story = {
  name: "pinch zoom, a short window and a browser bar sliding away leave the card centred",
  render: () => <AddBrand />,
  play: async ({ canvasElement }) => {
    const viewport = fakeVisualViewport();
    try {
      await openAndFocusLogo(canvasElement);
      const centred = cardTop();
      // Pinch zoom: the visual viewport shrinks with the scale.
      viewport.set({ height: window.innerHeight / 2, scale: 2 });
      await settle();
      expect(cardTop()).toBe(centred);
      viewport.set({ height: window.innerHeight, scale: 1 });
      // A browser bar sliding away: a small difference.
      viewport.set({ height: window.innerHeight - 60 });
      await settle();
      expect(cardTop()).toBe(centred);
      // A window resized short: both viewports are the same height.
      viewport.set({ height: window.innerHeight });
      window.dispatchEvent(new Event("resize"));
      await settle();
      expect(cardTop()).toBe(centred);
      expect(body().getByRole("dialog").closest("[data-dialog-keyboard]")).toBeNull();
      await userEvent.keyboard("{Escape}");
    } finally {
      viewport.restore();
    }
  },
};

export const NoTextField: Story = {
  name: "a short visual viewport with focus on a button is no keyboard",
  render: () => <AddBrand />,
  play: async ({ canvasElement }) => {
    const viewport = fakeVisualViewport();
    try {
      await userEvent.click(within(canvasElement).getByRole("button", { name: "Add a brand" }));
      const dialog = await body().findByRole("dialog", { name: "Add a brand" });
      await settle();
      within(dialog).getByRole("button", { name: "Cancel" }).focus();
      const centred = cardTop();
      viewport.set({ height: window.innerHeight - 336 });
      await settle();
      expect(cardTop()).toBe(centred);
    } finally {
      viewport.restore();
    }
  },
};

export const ReducedMotion: Story = {
  name: "reduced motion: the card moves at once, no slide",
  render: () => (
    <MotionConfig reducedMotion="always">
      <AddBrand />
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const viewport = fakeVisualViewport();
    try {
      await openAndFocusLogo(canvasElement);
      viewport.set({ height: window.innerHeight - 336 });
      await waitFor(() => expect(cardTop()).toBe(16), { timeout: 100, interval: 10 });
      const box = body().getByRole("dialog").querySelector<HTMLElement>("[data-dialog-size]")!.parentElement!;
      expect(box.style.transition).toBe("");
      expect(box.style.top).toBe("");
      await userEvent.keyboard("{Escape}");
    } finally {
      viewport.restore();
    }
  },
};

/** Resolves just after the next `wmds:floating-reposition` has been handled (and its update committed). */
const afterReposition = () =>
  new Promise<void>((resolve) => window.addEventListener("wmds:floating-reposition", () => resolve(), { once: true }));

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

/** The open list's panel, and how far its top sits under the field's bottom. */
function listGap(field: HTMLElement) {
  const panel = body().getByRole("listbox", { name: "Logo" }).closest<HTMLElement>("[data-dropdown-panel]")!;
  return Math.round(panel.getBoundingClientRect().top - field.getBoundingClientRect().bottom);
}

async function openList() {
  if (body().queryByRole("listbox", { name: "Logo" }) == null) await userEvent.keyboard("{ArrowDown}");
  await body().findByRole("listbox", { name: "Logo" });
  await nextFrame();
}

type ListMove = "jump" | "steps" | "keyboard";

/**
 * How motion is reduced: `none` (motion on), `config` (a `MotionConfig reducedMotion="always"` around the dialog),
 * or `system` — the browser really reports `prefers-reduced-motion: reduce`, so the page's own CSS for it applies too
 * (`global.css` turns every transition into a 0.01ms one). `system` needs the test run's media switch.
 */
type Reduce = "none" | "config" | "system";

const emulateReducedMotion = (value: "reduce" | "no-preference") =>
  (globalThis as { __wmdsEmulateReducedMotion?: (value: "reduce" | "no-preference") => Promise<void> }).__wmdsEmulateReducedMotion?.(value);

/** The open list stays under the field while the card moves: the visible area jumps, creeps, or a keyboard opens and closes. */
function listFollowsCard(move: ListMove, reduce: Reduce): Story {
  const reduced = reduce !== "none";
  const label = { none: "", config: "reduced motion: ", system: "system reduced motion: " }[reduce];
  return {
    name: `${label}the open list follows the card (${move})`,
    render: () =>
      reduce === "system" ? (
        <AddBrand />
      ) : (
        <MotionConfig reducedMotion={reduced ? "always" : "never"}>
          <AddBrand />
        </MotionConfig>
      ),
    play: async ({ canvasElement }) => {
      const viewport = fakeVisualViewport();
      if (reduce === "system") await emulateReducedMotion("reduce");
      try {
        if (reduce === "system" && "__wmdsEmulateReducedMotion" in globalThis) {
          expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
        }
        const { field } = await openAndFocusLogo(canvasElement);
        const visible = window.innerHeight - 336;
        if (move === "keyboard") {
          // The list is open before the keyboard rises; it follows the card's slide up, then back down.
          await openList();
          const gap = listGap(field);
          viewport.set({ height: visible });
          if (reduced) {
            // No slide: from the first frame drawn after it, the card is at its new place and so is the list.
            await nextFrame();
            expect(cardTop()).toBe(16);
            expect(listGap(field)).toBe(gap);
          }
          await settle();
          expect(cardTop()).toBe(16);
          expect(listGap(field)).toBe(gap);
          viewport.set({ height: window.innerHeight });
          if (reduced) {
            await nextFrame();
            expect(listGap(field)).toBe(gap);
          }
          if (!reduced) {
            // The card slides back down (on `top`), and the list keeps to the field on the way.
            const box = body().getByRole("dialog").querySelector<HTMLElement>("[data-dialog-size]")!.parentElement!;
            await nextFrame();
            expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(false);
            expect(box.style.transition).toContain("top");
            // Each frame of the slide places the list again before that frame paints: read it just after.
            const tops = new Set<number>();
            for (let frame = 0; frame < 4; frame += 1) {
              await afterReposition();
              tops.add(cardTop());
              expect(Math.abs(listGap(field) - gap)).toBeLessThanOrEqual(1);
            }
            expect(tops.size).toBeGreaterThan(1);
          }
          await settle();
          expect(listGap(field)).toBe(gap);
        } else {
          viewport.set({ height: visible });
          await settle();
          await openList();
          const gap = listGap(field);
          const top = cardTop();
          if (move === "jump") {
            viewport.scrollTo(60);
            await nextFrame();
            await nextFrame();
            expect(cardTop()).toBe(top + 60);
            expect(listGap(field)).toBe(gap);
          } else {
            for (let step = 1; step <= 12; step += 1) {
              viewport.scrollTo(step * 5);
              await nextFrame();
            }
            await nextFrame();
            expect(cardTop()).toBe(top + 60);
            expect(listGap(field)).toBe(gap);
          }
        }
        await userEvent.keyboard("{Escape}");
      } finally {
        viewport.restore();
        if (reduce === "system") await emulateReducedMotion("no-preference");
      }
    },
  };
}

export const ListFollowsJump = listFollowsCard("jump", "none");
export const ListFollowsSteps = listFollowsCard("steps", "none");
export const ListFollowsKeyboard = listFollowsCard("keyboard", "none");
export const ListFollowsJumpReduced = listFollowsCard("jump", "config");
export const ListFollowsStepsReduced = listFollowsCard("steps", "config");
export const ListFollowsKeyboardReduced = listFollowsCard("keyboard", "config");
export const ListFollowsJumpSystemReduced = listFollowsCard("jump", "system");
export const ListFollowsStepsSystemReduced = listFollowsCard("steps", "system");
export const ListFollowsKeyboardSystemReduced = listFollowsCard("keyboard", "system");
