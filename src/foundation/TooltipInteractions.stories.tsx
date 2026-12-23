import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";

const meta = {
  title: "Internal/Interactions/Tooltip",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const HoverFocusEscapeAndAria: Story = {
  name: "Tooltip — hover, focus, Escape, and ARIA",
  render: () => (
    <Tooltip.Provider delay={0}>
      <Tooltip>
        <Tooltip.Trigger
          render={
            <IconButton
              icon={<Info />}
              aria-label="About scoring"
              title=""
            />
          }
        />
        <Tooltip.Content>How recommendation scoring works</Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "About scoring" });

    await expect(trigger).toHaveAttribute("data-base-ui-tooltip-trigger");
    const tooltipId = trigger.getAttribute("aria-describedby");
    expect(tooltipId).toBeTruthy();
    await userEvent.hover(trigger);
    let hoveredTooltip: HTMLElement | null = null;
    await waitFor(() => {
      hoveredTooltip = trigger.ownerDocument.getElementById(tooltipId!);
      expect(hoveredTooltip).toBeVisible();
    });
    expect(hoveredTooltip).toHaveAttribute("role", "tooltip");
    await expect(hoveredTooltip).toHaveTextContent("How recommendation scoring works");
    await expect(trigger).toHaveAttribute("aria-describedby", tooltipId);

    await userEvent.unhover(trigger);
    await waitFor(() => {
      expect(trigger.ownerDocument.getElementById(tooltipId!)).not.toBeInTheDocument();
    });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await waitFor(() => {
      expect(trigger.ownerDocument.getElementById(tooltipId!)).toBeVisible();
    });

    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(trigger.ownerDocument.getElementById(tooltipId!)).not.toBeInTheDocument();
    });
    await expect(trigger).toHaveFocus();
  },
};

export const ControlledProviderDelay: Story = {
  name: "Tooltip — controlled state and provider delay",
  render: function ControlledProviderDelayExample() {
    const [open, setOpen] = useState(false);

    return (
      <Tooltip.Provider delay={120}>
        <Tooltip open={open} onOpenChange={setOpen}>
          <Tooltip.Trigger
            render={<Button role="secondary">Delay details</Button>}
          />
          <Tooltip.Content>Shared provider delay</Tooltip.Content>
        </Tooltip>
        <output data-testid="tooltip-state">{open ? "open" : "closed"}</output>
      </Tooltip.Provider>
    );
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Delay details" });

    await expect(trigger).toHaveAttribute("data-base-ui-tooltip-trigger");
    const tooltipId = trigger.getAttribute("aria-describedby");
    expect(tooltipId).toBeTruthy();
    await expect(canvas.getByTestId("tooltip-state")).toHaveTextContent("closed");
    await userEvent.hover(trigger);
    await expect(trigger.ownerDocument.getElementById(tooltipId!)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(trigger.ownerDocument.getElementById(tooltipId!)).toBeVisible();
      expect(canvas.getByTestId("tooltip-state")).toHaveTextContent("open");
    });

    await userEvent.unhover(trigger);
    await waitFor(() => {
      expect(trigger.ownerDocument.getElementById(tooltipId!)).not.toBeInTheDocument();
      expect(canvas.getByTestId("tooltip-state")).toHaveTextContent("closed");
    });
  },
};

function DisabledReasonFixture() {
  const [presses, setPresses] = useState(0);
  return (
    <div className="flex flex-col items-center gap-6">
      <Button role="secondary">Save draft</Button>
      <Tooltip.Provider delay={0}>
        <Tooltip openOnTap>
          <Tooltip.Trigger render={<Button disabled onClick={() => setPresses((count) => count + 1)}>Publish</Button>} />
          <Tooltip.Content>Add a cover photo to publish.</Tooltip.Content>
        </Tooltip>
      </Tooltip.Provider>
      <p data-testid="presses">{presses}</p>
      <p>Elsewhere</p>
    </div>
  );
}

export const AriaDisabledButtonReason: Story = {
  name: "Tooltip — an aria-disabled Button shows its reason on hover, tap and focus; presses do nothing",
  render: () => <DisabledReasonFixture />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Publish" });
    const before = canvas.getByRole("button", { name: "Save draft" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    // The pointer reaches the button: hover is not swallowed.
    expect(getComputedStyle(button).pointerEvents).not.toBe("none");
    await userEvent.hover(button);
    const tip = await waitFor(() => {
      const element = document.querySelector('[role="tooltip"]');
      expect(element).toHaveTextContent("Add a cover photo to publish.");
      return element as HTMLElement;
    });
    await waitFor(() => expect(tip).toBeVisible());
    // A press does nothing.
    await userEvent.click(button);
    expect(canvas.getByTestId("presses")).toHaveTextContent("0");
    await userEvent.unhover(button);
    await userEvent.click(canvas.getByText("Elsewhere"));
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toBeNull());

    // Touch: a tap opens it and keeps it; a tap elsewhere closes it.
    await userEvent.pointer({ keys: "[TouchA]", target: button });
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toHaveTextContent("Add a cover photo to publish."));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();
    expect(canvas.getByTestId("presses")).toHaveTextContent("0");
    await userEvent.pointer({ keys: "[TouchA]", target: canvas.getByText("Elsewhere") });
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toBeNull());

    // Keyboard: Tab reaches it (disabled, still a stop) and opens it; Enter does nothing. The Tab key itself, not
    // `focus()`: after a tap only a key makes it keyboard focus in WebKit.
    before.focus();
    await userEvent.tab();
    expect(button).toHaveFocus();
    await waitFor(() => expect(document.querySelector('[role="tooltip"]')).toHaveTextContent("Add a cover photo to publish."));
    await userEvent.keyboard("{Enter}");
    expect(canvas.getByTestId("presses")).toHaveTextContent("0");
  },
};
