import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "../components/atoms/Badge/Badge";
import { Button } from "../components/atoms/Button/Button";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";

const meta = {
  title: "Internal/Interactions/Badge tooltip",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const PROVIDER_DELAY = 300;

function TypeChipFixture() {
  return (
    <Tooltip.Provider delay={PROVIDER_DELAY}>
      <div className="flex items-center gap-6">
        <Button role="secondary">Before</Button>
        <div className="relative size-40 rounded-[var(--radius-card-body)] bg-muted-surface">
          <Badge
            iconOnly
            size="md"
            emphasis="surface"
            icon={<Copy />}
            label="Carousel"
            tooltip
            className="absolute end-2 top-2"
          />
        </div>
        <Button role="secondary">After</Button>
        <p>Elsewhere</p>
      </div>
    </Tooltip.Provider>
  );
}

function openTip() {
  return document.querySelector<HTMLElement>('[role="tooltip"]');
}

async function settle(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export const NoTabStop: Story = {
  name: "Badge tooltip — the chip adds no tab stop",
  render: () => <TypeChipFixture />,
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("img", { name: "Carousel" });
    await expect(chip).not.toHaveAttribute("tabindex");
    await expect(chip.tabIndex).toBe(-1);
    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await settle(PROVIDER_DELAY + 200);
    await expect(openTip()).toBeNull();
  },
};

export const TouchDoesNotOpen: Story = {
  name: "Badge tooltip — a touch pointer doesn't open it",
  render: () => <TypeChipFixture />,
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("img", { name: "Carousel" });
    await userEvent.pointer({ keys: "[TouchA]", target: chip });
    await settle(PROVIDER_DELAY + 300);
    await expect(openTip()).toBeNull();
    // A touch press held on the chip doesn't open it either.
    await userEvent.pointer([{ keys: "[TouchA>]", target: chip }]);
    await settle(PROVIDER_DELAY + 300);
    await expect(openTip()).toBeNull();
    await userEvent.pointer([{ keys: "[/TouchA]", target: chip }]);
  },
};

export const MouseHoverOpensAfterDelay: Story = {
  name: "Badge tooltip — a mouse hover opens it after the provider delay, below and end-aligned",
  render: () => <TypeChipFixture />,
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("img", { name: "Carousel" });
    const started = performance.now();
    await userEvent.hover(chip);
    await expect(openTip()).toBeNull();
    const tip = await waitFor(
      () => {
        const element = openTip();
        expect(element).toBeVisible();
        return element!;
      },
      { timeout: PROVIDER_DELAY + 1500 },
    );
    await expect(performance.now() - started).toBeGreaterThanOrEqual(PROVIDER_DELAY - 50);
    await expect(tip).toHaveTextContent("Carousel");
    // Below the chip, its end edge on the chip's end edge, no arrow.
    const chipBox = chip.getBoundingClientRect();
    const tipBox = tip.getBoundingClientRect();
    await expect(tipBox.top).toBeGreaterThanOrEqual(chipBox.bottom);
    await expect(Math.abs(tipBox.right - chipBox.right)).toBeLessThanOrEqual(1);
    await expect(tip.querySelector("[data-side]:not([role='tooltip'])")).toBeNull();

    await userEvent.unhover(chip);
    await waitFor(() => expect(openTip()).toBeNull());
  },
};

export const NameReadOnce: Story = {
  name: "Badge tooltip — the accessibility tree reads the name once",
  render: () => <TypeChipFixture />,
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("img", { name: "Carousel" });
    await userEvent.hover(chip);
    await waitFor(() => expect(openTip()).toBeVisible(), { timeout: PROVIDER_DELAY + 1500 });
    const page = within(document.body);
    // One named image; the open tip is not in the tree and does not describe the chip.
    await expect(page.getAllByRole("img", { name: "Carousel" })).toHaveLength(1);
    await expect(page.queryAllByRole("tooltip")).toHaveLength(0);
    await expect(openTip()).toHaveAttribute("aria-hidden", "true");
    await expect(chip).not.toHaveAttribute("aria-describedby");
    await expect(page.queryAllByText("Carousel").filter((node) => !node.closest("[aria-hidden='true']"))).toHaveLength(0);
    await userEvent.unhover(chip);
  },
};
