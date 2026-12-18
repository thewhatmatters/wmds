import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { TopPostCell, samplePosts } from "../components/organisms/HoverCard/HoverCard.stories";

const meta = {
  title: "Internal/Interactions/HoverCard",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Specimen() {
  const [sheets, setSheets] = useState(0);
  const [first, second] = samplePosts;

  return (
    <div className="flex min-h-[640px] flex-col items-start gap-4">
      <Button role="outline">Before</Button>
      <TopPostCell post={first!} onOpenSheet={() => setSheets((count) => count + 1)} />
      <TopPostCell post={second!} />
      <Button role="outline">After</Button>
      <p data-testid="sheets">{sheets}</p>
    </div>
  );
}

const body = () => within(document.body);

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function trigger(canvas: ReturnType<typeof within>, caption: string) {
  return canvas.getByRole("button", { name: new RegExp(caption) });
}

export const HoverOpensAfterDelay: Story = {
  name: "HoverCard — hover opens after a delay, stays open over the card",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const cell = trigger(canvas, "Five breakfast tacos");
    await userEvent.hover(cell);
    await wait(120);
    await expect(body().queryByRole("dialog", { name: "Post preview" })).toBeNull();
    const card = await body().findByRole("dialog", { name: "Post preview" }, { timeout: 1500 });
    await expect(cell).toHaveAttribute("aria-expanded", "true");
    await expect(cell).toHaveAttribute("aria-controls", card.id);

    // The pointer moves onto the card: it stays, and its link can be pressed.
    await userEvent.unhover(cell);
    await userEvent.hover(card);
    await wait(400);
    await expect(body().getByRole("dialog", { name: "Post preview" })).toBeVisible();
    await expect(within(card).getByRole("link", { name: /Open on Instagram/ })).toBeVisible();

    await userEvent.unhover(card);
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull(), { timeout: 2000 });
  },
};

export const FocusOpensEscCloses: Story = {
  name: "HoverCard — keyboard focus opens, Tab reaches the link, Escape closes",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const cell = trigger(canvas, "Five breakfast tacos");
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await expect(cell).toHaveFocus();
    const card = await body().findByRole("dialog", { name: "Post preview" }, { timeout: 1500 });

    // Tab enters the card, at its link.
    await userEvent.tab();
    const link = within(card).getByRole("link", { name: /Open on Instagram/ });
    await expect(link).toHaveFocus();

    // Shift+Tab goes back to the trigger with the card still open.
    await userEvent.tab({ shift: true });
    await expect(cell).toHaveFocus();
    await expect(body().getByRole("dialog")).toBeInTheDocument();

    // Escape from inside the card closes it and puts focus on the trigger.
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    await expect(cell).toHaveFocus();
  },
};

export const TabPastTheCard: Story = {
  name: "HoverCard — Tab past the card moves on and closes it",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const cell = trigger(canvas, "Five breakfast tacos");
    await userEvent.click(canvas.getByRole("button", { name: "Before" }));
    await userEvent.tab();
    await body().findByRole("dialog", { name: "Post preview" }, { timeout: 1500 });
    await userEvent.tab();
    await userEvent.tab();
    await expect(trigger(canvas, "Sheet-pan shawarma")).toHaveFocus();
    await waitFor(() => expect(cell).toHaveAttribute("aria-expanded", "false"));
  },
};

export const ClickAndEnterOpen: Story = {
  name: "HoverCard — click and Enter open at once; a tap does not",
  render: () => <Specimen />,
  play: async ({ canvas }) => {
    const cell = trigger(canvas, "Five breakfast tacos");

    // Enter on the focused trigger: open at once (no delay), the app's onClick still runs.
    cell.focus();
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Enter}");
    await expect(body().getByRole("dialog", { name: "Post preview" })).toBeInTheDocument();
    await expect(canvas.getByTestId("sheets")).toHaveTextContent("1");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());

    // A tap: the card stays shut; the cell's onClick (a Sheet in the app) runs.
    const other = trigger(canvas, "Sheet-pan shawarma");
    other.blur();
    fireEvent.pointerDown(cell, { pointerType: "touch" });
    fireEvent.click(cell);
    await wait(500);
    await expect(body().queryByRole("dialog")).toBeNull();
    await expect(canvas.getByTestId("sheets")).toHaveTextContent("2");
  },
};
