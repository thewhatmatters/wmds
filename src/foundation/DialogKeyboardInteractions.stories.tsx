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
