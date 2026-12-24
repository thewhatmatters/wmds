import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, waitFor } from "storybook/test";
import { TextLink } from "../components/atoms/TextLink/TextLink";

/** A disabled **TextLink**: goes nowhere, and says why. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/TextLink disabled",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const reason = "Connect Instagram to open your kit";
const tip = () => document.querySelector<HTMLElement>("[role='tooltip']");
const pressed = fn();

function UntilLive() {
  const [live, setLive] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <p className="type-body text-fg">
        <TextLink href="#kit" newTab onClick={pressed} disabled={!live} disabledReason={reason}>
          Open my kit
        </TextLink>
      </p>
      <input type="checkbox" aria-label="Live" checked={live} onChange={(event) => setLive(event.target.checked)} />
    </div>
  );
}

export const Disabled: Story = {
  name: "TextLink disabled: the reason on focus, hover and a tap; goes nowhere; the focus stays when it goes live",
  render: () => <UntilLive />,
  play: async ({ canvas }) => {
    pressed.mockClear();
    const hash = window.location.hash;
    const link = canvas.getByRole("link", { name: "Open my kit" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("href");
    expect(link).not.toHaveAttribute("target");
    expect(link).toHaveAccessibleDescription(reason);
    const rest = getComputedStyle(link).textDecorationColor;

    await userEvent.tab();
    expect(link).toHaveFocus();
    await waitFor(() => expect(tip()).toHaveTextContent(reason));
    await userEvent.keyboard("{Enter}{Escape}");
    await waitFor(() => expect(tip()).toBeNull());

    await userEvent.hover(link);
    await waitFor(() => expect(tip()).toHaveTextContent(reason), { timeout: 2000 });
    expect(getComputedStyle(link).textDecorationColor).toBe(rest);
    await userEvent.click(link);
    await userEvent.unhover(link);
    await waitFor(() => expect(tip()).toBeNull());

    fireEvent.pointerUp(link, { pointerType: "touch" });
    await waitFor(() => expect(tip()).toHaveTextContent(reason));
    fireEvent.pointerDown(document.body, { pointerType: "touch" });
    await waitFor(() => expect(tip()).toBeNull());
    expect(pressed).not.toHaveBeenCalled();
    expect(window.location.hash).toBe(hash);

    link.focus();
    fireEvent.click(canvas.getByRole("checkbox", { name: "Live" }));
    await waitFor(() => expect(link).toHaveAttribute("href", "#kit"));
    expect(canvas.getByRole("link", { name: /Open my kit/ })).toBe(link);
    expect(link).toHaveFocus();
    expect(link).not.toHaveAttribute("aria-disabled");
    expect(link).not.toHaveAttribute("aria-describedby");
    await waitFor(() => expect(tip()).toBeNull());
  },
};
