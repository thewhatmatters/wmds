import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { TextLink } from "../components/atoms/TextLink/TextLink";
import { Sheet } from "../components/organisms/Sheet/Sheet";

const meta = {
  title: "Internal/Interactions/SheetOutside",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Relative luminance of a computed `rgb()` colour. */
function luminance(color: string): number {
  const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((part) => {
    const value = Number(part) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

function GateSheet({ side = "bottom" }: { side?: "bottom" | "end" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open gate</Button>
      <Sheet open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
        <Sheet.Content side={side} size="sm" title="Build your live media kit" showClose={false}>
          <Button onClick={() => setOpen(false)}>Connect</Button>
        </Sheet.Content>
        <Sheet.Outside as="nav" aria-label="Account and help">
          <TextLink href="#privacy">Privacy</TextLink>
          <TextLink href="#support">Support</TextLink>
          <TextLink href="#delete">Delete your data</TextLink>
        </Sheet.Outside>
      </Sheet>
    </>
  );
}

async function openGate(canvas: ReturnType<typeof within>) {
  await userEvent.click(canvas.getByRole("button", { name: "Open gate" }));
  const body = within(document.body);
  const dialog = await body.findByRole("dialog", { name: "Build your live media kit" });
  const panel = dialog.firstElementChild as HTMLElement;
  // Let the overlay fade and the panel slide finish, so the checks (and the a11y scan) see them at rest.
  await waitFor(() => {
    expect(getComputedStyle(dialog.parentElement!).opacity).toBe("1");
    expect(getComputedStyle(panel).transform).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
  const nav = await within(dialog).findByRole("navigation", { name: "Account and help" });
  return { dialog, panel, nav };
}

export const OutsideInTrap: Story = {
  name: "Sheet.Outside — above a bottom sheet, in its focus trap, readable on the scrim",
  render: () => <GateSheet />,
  play: async ({ canvas }) => {
    const { dialog, panel, nav } = await openGate(canvas);
    const connect = within(dialog).getByRole("button", { name: "Connect" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["Privacy", "Support", "Delete your data"]);

    // On the scrim, 12px above the panel, centred; outside the panel's box.
    const navBox = nav.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    expect(panel.contains(nav)).toBe(false);
    expect(Math.round(panelBox.top - navBox.bottom)).toBe(12);
    expect(Math.abs(navBox.left + navBox.width / 2 - window.innerWidth / 2)).toBeLessThanOrEqual(1);
    // Each link is a 44px-tall hit area at the caption size (12px type, unchanged).
    for (const link of links) {
      expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      expect(getComputedStyle(link).fontSize).toBe("12px");
    }

    // Tab order: Connect → Privacy → Support → Delete your data → back to Connect.
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    connect.focus();
    await userEvent.tab();
    expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    expect(links[2]).toHaveFocus();
    await userEvent.tab();
    expect(connect).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(links[2]).toHaveFocus();

    // The pill's ink on its ground passes AA.
    expect(contrast(getComputedStyle(nav).backgroundColor, getComputedStyle(links[0]!).color)).toBeGreaterThanOrEqual(4.5);
  },
};

export const OutsidePressKeepsSheet: Story = {
  name: "Sheet.Outside — a press on the pill is not a press on the scrim",
  render: function DismissibleRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open gate</Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content size="sm" title="Build your live media kit">
            <p>Connect once.</p>
          </Sheet.Content>
          <Sheet.Outside as="nav" aria-label="Account and help">
            <TextLink href="#privacy">Privacy</TextLink>
          </Sheet.Outside>
        </Sheet>
      </>
    );
  },
  play: async ({ canvas }) => {
    const { dialog, nav } = await openGate(canvas);
    const ground = nav.getBoundingClientRect();
    // The pill's own padding, beside the link: still the sheet's.
    await userEvent.pointer({ keys: "[MouseLeft]", target: nav, coords: { clientX: ground.left + 4, clientY: ground.top + 4 } });
    expect(dialog.isConnected).toBe(true);
    // The scrim beside the pill still dismisses: the slot passes presses through to the dialog column.
    expect(getComputedStyle(nav.parentElement!).pointerEvents).toBe("none");
    await userEvent.pointer({ keys: "[MouseLeft]", target: dialog, coords: { clientX: 4, clientY: ground.top + 4 } });
    await waitFor(() => expect(dialog.isConnected).toBe(false));
  },
};

export const OutsideUnderSideSheet: Story = {
  name: "Sheet.Outside — under a side sheet's panel; without it the panel fills the column",
  render: () => <GateSheet side="end" />,
  play: async ({ canvas }) => {
    const { dialog, panel, nav } = await openGate(canvas);
    expect(panel.contains(nav)).toBe(false);
    expect(nav.getBoundingClientRect().top).toBeGreaterThanOrEqual(panel.getBoundingClientRect().bottom + 11);
    expect(window.innerHeight - nav.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(19);
    // The dialog column is the sheet's width; the panel spans it.
    expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(dialog.getBoundingClientRect().width));
  },
};

export const NoOutsideUnchanged: Story = {
  name: "Sheet without Outside — the panel meets the window's bottom and the slot takes no room",
  render: function PlainRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open gate</Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content size="sm" title="Build your live media kit">
            <p>Connect once.</p>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open gate" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Build your live media kit" });
    const panel = dialog.firstElementChild as HTMLElement;
    await waitFor(() => expect(Math.round(panel.getBoundingClientRect().bottom)).toBe(window.innerHeight));
    const slot = dialog.querySelector<HTMLElement>("[data-sheet-outside]")!;
    expect(slot.getBoundingClientRect().height).toBe(0);
    expect(Math.round(dialog.getBoundingClientRect().top)).toBe(Math.round(panel.getBoundingClientRect().top));
  },
};
