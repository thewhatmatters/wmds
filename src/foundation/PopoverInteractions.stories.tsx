import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";
import { Popover } from "../components/organisms/Popover/Popover";
import { SharePopover } from "../components/organisms/Popover/Popover.stories";

const meta = {
  title: "Internal/Interactions/Popover",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Specimen() {
  return (
    <div className="flex min-h-[480px] flex-col items-start gap-6">
      <SharePopover address="https://kit.example/maya" />
      <Button role="outline">Elsewhere</Button>
    </div>
  );
}


async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 400));
}

async function open(canvas: ReturnType<typeof within>) {
  const trigger = canvas.getByRole("button", { name: "Share" });
  await userEvent.click(trigger);
  const dialog = await within(document.body).findByRole("dialog", { name: "Share your kit" });
  return { trigger, dialog };
}

export const KeyboardAndFocus: Story = {
  name: "Popover — opens from the keyboard, focus moves in and returns on Escape",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = await within(document.body).findByRole("dialog", { name: "Share your kit" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(dialog).toHaveAccessibleDescription("Anyone with the link sees your live kit.");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    // Non-modal: no aria-modal, the page is not inert.
    expect(dialog).not.toHaveAttribute("aria-modal", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const OutsidePressAndClose: Story = {
  name: "Popover — a press outside or Close dismisses it",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger } = await open(canvas);
    await userEvent.click(canvas.getByRole("button", { name: "Elsewhere" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());

    const second = await open(canvas);
    await userEvent.click(within(second.dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  },
};

export const StaysInViewport: Story = {
  name: "Popover — anchored under its trigger, inside the viewport",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger, dialog } = await open(canvas);
    await settle();
    const box = dialog.getBoundingClientRect();
    const anchor = trigger.getBoundingClientRect();
    expect(Math.round(box.top - anchor.bottom)).toBe(8);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const PhoneSheet: Story = {
  name: "Popover — phone=\"sheet\" is a bottom Sheet below 640px",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const { trigger, dialog } = await open(canvas);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await settle();
    // Pinned to the bottom edge.
    expect(Math.round(dialog.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(window.innerHeight - 1);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const DarkOpen: Story = {
  name: "Popover — dark, open (axe)",
  globals: { theme: "dark" },
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    await open(canvas);
    await settle();
  },
};

/** A press held as a person holds it: down, 100ms, up (the click follows the release). */
async function heldPress(target: Element) {
  // One session, so the release belongs to the press.
  const user = userEvent.setup();
  await user.pointer({ keys: "[MouseLeft>]", target });
  await new Promise((resolve) => setTimeout(resolve, 100));
  await user.pointer({ keys: "[/MouseLeft]", target });
}

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
};

function SavedVersions({ bottom = false, phone }: { bottom?: boolean; phone?: "sheet" }) {
  const [chosen, setChosen] = useState("none");
  return (
    <div className={bottom ? "flex min-h-[calc(100vh-4rem)] flex-col justify-end" : "flex min-h-[480px] flex-col"}>
      <Popover phone={phone}>
        <Popover.Trigger render={<Button role="outline">Versions</Button>} />
        <Popover.Content title="Saved versions" side={bottom ? "top" : "bottom"}>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {["Monday", "Tuesday"].map((day) => (
              <li key={day} className="flex items-center justify-between gap-3">
                <span>{day}</span>
                <MoreMenu
                  aria-label={`${day} actions`}
                  items={[
                    { id: `${day}-restore`, label: "Restore" },
                    { id: `${day}-rename`, label: "Rename" },
                    { id: `${day}-duplicate`, label: "Duplicate" },
                    { id: `${day}-share`, label: "Share" },
                    { id: `${day}-delete`, label: "Delete" },
                  ]}
                  onAction={setChosen}
                />
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover>
      <p data-testid="chosen">{chosen}</p>
    </div>
  );
}

export const MenuInside: Story = {
  name: "Popover — a menu inside opens at its trigger; Escape and a press outside close the menu, not the popover",
  render: () => <SavedVersions />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Versions" }));
    const dialog = await page.findByRole("dialog", { name: "Saved versions" });
    await settle();
    const kebab = within(dialog).getByRole("button", { name: "Monday actions" });
    await userEvent.click(kebab);
    const menu = await page.findByRole("menu", { name: "Monday actions" });
    // Placed from the screen, at the trigger: its top 4px under the kebab, its end on the kebab's end.
    const box = menu.closest("[data-dropdown-panel]")!.getBoundingClientRect();
    const trigger = kebab.getBoundingClientRect();
    await expect(Math.round(box.top - trigger.bottom)).toBe(4);
    await expect(Math.abs(box.right - trigger.right)).toBeLessThan(2);
    // Escape closes the menu only.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(kebab).toHaveFocus();
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    // A held press outside while the menu is open closes the menu only, and focus goes back to the kebab.
    await userEvent.click(kebab);
    await page.findByRole("menu", { name: "Monday actions" });
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Restore" })).toHaveFocus());
    await heldPress(canvas.getByTestId("chosen"));
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    await waitFor(() => expect(kebab).toHaveFocus());
    // A held press on the panel's own background: the menu closes, the popover stays, focus on the kebab.
    await userEvent.click(kebab);
    await page.findByRole("menu", { name: "Monday actions" });
    await heldPress(within(dialog).getByText("Monday"));
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    await waitFor(() => expect(kebab).toHaveFocus());
    // A row in the menu is chosen and the popover stays.
    await userEvent.click(kebab);
    await userEvent.click(await page.findByRole("menuitem", { name: "Rename" }));
    await waitFor(() => expect(canvas.getByTestId("chosen")).toHaveTextContent("Monday-rename"));
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    // With no menu open, Escape closes the popover as before.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};

export const MenuInsideFlipsUp: Story = {
  name: "Popover — near the bottom of the screen, a menu inside opens above its trigger",
  render: () => <SavedVersions bottom />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Versions" }));
    const dialog = await page.findByRole("dialog", { name: "Saved versions" });
    await settle();
    const kebab = within(dialog).getByRole("button", { name: "Tuesday actions" });
    // Bring the row close to the bottom edge.
    const room = window.innerHeight - kebab.getBoundingClientRect().bottom;
    await expect(room).toBeLessThan(180);
    await userEvent.click(kebab);
    const menu = await page.findByRole("menu", { name: "Tuesday actions" });
    await waitFor(() => {
      const box = menu.closest("[data-dropdown-panel]")!.getBoundingClientRect();
      expect(Math.round(kebab.getBoundingClientRect().top - box.bottom)).toBe(4);
    });
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Escape}");
    // Gone, not only out of sight: a closed popover stays in the page for a frame at opacity 0, and the accessibility
    // check after the story reads its focus guards there.
    await waitFor(() => expect(page.queryByRole("menu", { hidden: true })).toBeNull());
    await waitFor(() => expect(page.queryByRole("dialog", { hidden: true })).toBeNull());
  },
};

export const MenuInsidePhoneSheet: Story = {
  name: "Popover as a phone sheet — Escape and a held press on the scrim close the menu, not the sheet",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <SavedVersions phone="sheet" />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Versions" }));
    const sheet = await page.findByRole("dialog", { name: "Saved versions" });
    await waitFor(() => expect(getComputedStyle(sheet.closest("[role=dialog]")!).opacity).toBe("1"), { timeout: 3000 });
    await settle();
    const kebab = within(sheet).getByRole("button", { name: "Monday actions" });
    await userEvent.click(kebab);
    await page.findByRole("menu", { name: "Monday actions" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    await expect(kebab).toHaveFocus();
    // The scrim: above the sheet, at the top of the screen.
    await userEvent.click(kebab);
    await page.findByRole("menu", { name: "Monday actions" });
    const scrim = document.elementFromPoint(195, 20)!;
    await heldPress(scrim);
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(page.getByRole("dialog", { name: "Saved versions" })).toBeInTheDocument();
    // With no menu open the scrim closes the sheet as before.
    await heldPress(document.elementFromPoint(195, 20)!);
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};

export const MenuOutsidePanels: Story = {
  name: "MoreMenu outside any panel — a held press outside closes it and focus goes back to the trigger",
  render: function MenuOutsideRender() {
    return (
      <div className="flex min-h-[320px] flex-col items-start gap-6">
        <MoreMenu aria-label="Page actions" items={[{ id: "a", label: "Rename" }, { id: "b", label: "Delete" }]} />
        <p data-testid="blank">Blank text</p>
        <Button role="outline">Elsewhere</Button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const page = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Page actions" });
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
    await heldPress(canvas.getByTestId("blank"));
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    // A press on a control takes the focus there.
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "Elsewhere" }));
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(canvas.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  },
};
