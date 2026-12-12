import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { TextLink } from "../components/atoms/TextLink/TextLink";
import { Dialog } from "../components/organisms/Dialog/Dialog";

const meta = {
  title: "Internal/Interactions/DialogOutside",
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

export const OutsideInTrap: Story = {
  name: "Dialog.Outside — in the dialog and its focus trap, readable on the scrim",
  render: function OutsideRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open gate</Button>
        <Dialog open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
          <Dialog.Content title="Build your live media kit" showClose={false}>
            <Button onClick={() => setOpen(false)}>Connect</Button>
          </Dialog.Content>
          <Dialog.Outside as="nav" aria-label="Account and help">
            <TextLink href="#privacy">Privacy</TextLink>
            <TextLink href="#support">Support</TextLink>
            <TextLink href="#delete">Delete your data</TextLink>
          </Dialog.Outside>
        </Dialog>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open gate" }));
    const body = within(document.body);
    const dialog = await body.findByRole("dialog", { name: "Build your live media kit" });
    // Let the overlay, the dialog and the panel finish fading in, so the checks (and the a11y scan
    // after them) see them at rest.
    await waitFor(() => {
      for (const element of [dialog.parentElement!, dialog, dialog.firstElementChild as HTMLElement]) {
        expect(getComputedStyle(element).opacity).toBe("1");
      }
    });
    const nav = await within(dialog).findByRole("navigation", { name: "Account and help" });
    const connect = within(dialog).getByRole("button", { name: "Connect" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["Privacy", "Support", "Delete your data"]);

    // Outside the panel's box: under it, pinned near the window's bottom.
    const panel = dialog.querySelector<HTMLElement>("[data-dialog-outside]")!.previousElementSibling as HTMLElement;
    expect(nav.getBoundingClientRect().top).toBeGreaterThanOrEqual(panel.getBoundingClientRect().bottom - 1);
    expect(window.innerHeight - nav.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(19);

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

    // Each link is a 44px-tall hit area at the caption size (12px type, unchanged).
    for (const link of links) {
      expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      expect(getComputedStyle(link).fontSize).toBe("12px");
    }
    expect(nav.getBoundingClientRect().height).toBeLessThanOrEqual(46);

    // The pill's ink on its ground passes AA.
    const pill = nav;
    const ground = getComputedStyle(pill).backgroundColor;
    const ink = getComputedStyle(links[0]!).color;
    expect(contrast(ground, ink)).toBeGreaterThanOrEqual(4.5);
  },
};

export const OutsideButtonTarget: Story = {
  name: "Dialog.Outside — a button child gets the same 44px hit area",
  render: function OutsideButtonRender() {
    const [open, setOpen] = useState(true);
    return (
      <Dialog open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
        <Dialog.Content title="Build your live media kit" showClose={false}>
          <Button onClick={() => setOpen(false)}>Connect</Button>
        </Dialog.Content>
        <Dialog.Outside>
          <button type="button">Sign out</button>
        </Dialog.Outside>
      </Dialog>
    );
  },
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Build your live media kit" });
    await waitFor(() => expect(getComputedStyle(dialog.parentElement!).opacity).toBe("1"));
    const signOut = within(dialog).getByRole("button", { name: "Sign out" });
    expect(signOut.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    expect(getComputedStyle(signOut).fontSize).toBe("12px");
  },
};
