import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ResendButton } from "../components/molecules/ResendButton/ResendButton";

const meta = {
  title: "Internal/Interactions/ResendButton",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const resend = fn();

export const CountdownThenResend: Story = {
  name: "ResendButton — countdown, announce once, resend",
  render: function CountdownRender() {
    return (
      <ResendButton
        seconds={2}
        onResend={() => {
          resend();
          return new Promise((resolve) => window.setTimeout(resolve, 300));
        }}
      />
    );
  },
  play: async ({ canvas, canvasElement }) => {
    resend.mockClear();
    const root = canvasElement.querySelector<HTMLElement>("[data-resend-state]")!;
    const status = canvas.getByRole("status");
    expect(root).toHaveAttribute("data-resend-state", "waiting");
    expect(canvas.getByText(/Resend code in 0:0[12]/)).toBeVisible();
    expect(status).toBeEmptyDOMElement();
    // The countdown line is not a live region.
    expect(canvas.getByText(/Resend code in/).closest("[aria-live],[role='status']")).toBeNull();

    const button = await canvas.findByRole("button", { name: "Resend code" }, { timeout: 4000 });
    expect(status).toHaveTextContent("You can resend the code now.");

    await userEvent.click(button);
    expect(resend).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(resend).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(root).toHaveAttribute("data-resend-state", "waiting"));
    expect(status).toBeEmptyDOMElement();
    // Focus moves to the wait line, not the page.
    await waitFor(() => expect(canvas.getByText(/Resend code in/).closest("p")).toHaveFocus());
  },
};

export const RateLimit: Story = {
  name: "ResendButton — rate limit",
  render: function LockedRender() {
    const [lockedUntil, setLockedUntil] = useState<Date | true | null>(true);
    return (
      <div className="flex flex-col gap-4">
        <ResendButton seconds={0} onResend={() => undefined} lockedUntil={lockedUntil} />
        <button type="button" onClick={() => setLockedUntil(new Date(Date.now() + 1500))}>
          Known end
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    expect(canvas.getByText("Resend available in about an hour")).toBeVisible();
    expect(canvas.queryByRole("button", { name: "Resend code" })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Known end" }));
    expect(canvas.getByText(/Resend available at/)).toBeVisible();
    await within(document.body).findByRole("button", { name: "Resend code" }, { timeout: 4000 });
  },
};
