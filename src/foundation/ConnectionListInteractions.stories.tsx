import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Calendar, Camera } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ConnectionList, type ConnectionStatus } from "../components/molecules/ConnectionList/ConnectionList";

const meta = {
  title: "Internal/Interactions/ConnectionList",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const disconnected = fn();

export const ConnectCycle: Story = {
  name: "ConnectionList — connect, pending, connected, disconnect",
  render: function CycleRender() {
    const [status, setStatus] = useState<ConnectionStatus>("idle");
    const [release, setRelease] = useState<(() => void) | null>(null);
    return (
      <div className="w-[min(36rem,90vw)]">
        <ConnectionList aria-label="Connect an account">
          <ConnectionList.Item
            icon={<Calendar />}
            name="Google Calendar"
            description="Shows your free times."
            status={status}
            onConnect={() => {
              setStatus("pending");
              setRelease(() => () => setStatus("connected"));
            }}
            onDisconnect={() => {
              disconnected();
              setStatus("idle");
            }}
          />
        </ConnectionList>
        <button type="button" onClick={() => release?.()}>
          Finish
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    disconnected.mockClear();
    const list = canvas.getByRole("list", { name: "Connect an account" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);

    const connect = canvas.getByRole("button", { name: "Connect Google Calendar" });
    await userEvent.click(connect);
    expect(connect).toHaveAttribute("aria-disabled", "true");
    expect(connect).toHaveFocus();
    expect(connect).toHaveTextContent("Connecting…");

    await userEvent.click(canvas.getByRole("button", { name: "Finish" }));
    expect(await canvas.findByText("Connected")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Disconnect Google Calendar" }));
    expect(disconnected).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Connect Google Calendar" })).toBeVisible());
  },
};

export const ErrorState: Story = {
  name: "ConnectionList — error replaces the note and describes the action",
  render: () => (
    <div className="w-[min(36rem,90vw)]">
      <ConnectionList aria-label="Connect an account">
        <ConnectionList.Item
          icon={<Camera />}
          name="Instagram"
          description="Needs a professional account."
          status="error"
          error="Instagram didn’t let us connect. Try again."
          action={({ "aria-describedby": describedBy }) => (
            <button type="button" aria-describedby={describedBy}>
              Connect Instagram
            </button>
          )}
        />
      </ConnectionList>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const alert = canvas.getByRole("alert");
    expect(alert).toHaveTextContent("Instagram didn’t let us connect. Try again.");
    expect(canvas.queryByText("Needs a professional account.")).toBeNull();
    const button = canvas.getByRole("button", { name: "Connect Instagram" });
    expect(button).toHaveAttribute("aria-describedby", alert.id);
    expect(button).toHaveAccessibleDescription(/didn’t let us connect/);
    const list = canvasElement.querySelector("ul")!;
    const errorColor = getComputedStyle(alert).color;
    expect(getComputedStyle(list).borderTopColor).toBe(errorColor);
  },
};
