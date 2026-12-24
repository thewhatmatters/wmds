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

const rows: { name: string; description?: string; status?: ConnectionStatus; error?: string }[] = [
  { name: "Instagram", description: "Needs a professional account." },
  { name: "Instagram", description: "Needs a professional account.", status: "connected" },
  { name: "Instagram", status: "pending" },
  { name: "Instagram", status: "error", error: "Instagram didn’t let us connect. Check that it is a professional account and try again." },
  { name: "Google Business Profile", description: "Shows your opening hours." },
  { name: "Weltfotografenvereinigung", description: "Shows your portfolio.", status: "connected" },
];

/** Every row in a column of `width`, on its own: a row chooses by its own room. */
function Rows({ width }: { width: number }) {
  return (
    <div style={{ width }}>
      <ConnectionList aria-label="Connect an account">
        {rows.map((row, index) => <ConnectionList.Item key={index} icon={<Camera />} {...row} />)}
      </ConnectionList>
    </div>
  );
}

export const Specimen: StoryObj<{ width: number }> = {
  name: "specimen: rows in a column",
  args: { width: 448 },
  render: ({ width }) => <Rows width={width} />,
};

/** No word lies under the action or outside the row, and nothing sticks out of the list. */
function checkRows(root: HTMLElement) {
  for (const row of root.querySelectorAll<HTMLElement>("li")) {
    const label = row.textContent!;
    const action = row.querySelector("button")!.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    expect(action.right, label).toBeLessThanOrEqual(box.right + 1);
    expect(action.left, label).toBeGreaterThanOrEqual(box.left - 1);
    for (const text of row.querySelectorAll("[data-connection-text]")) {
      const range = document.createRange();
      range.selectNodeContents(text);
      for (const line of range.getClientRects()) {
        if (line.width <= 1) continue; // "Error: ", for screen readers only
        expect(line.right, label).toBeLessThanOrEqual(box.right + 1);
        const apart = line.right <= action.left + 0.5 || line.left >= action.right - 0.5 || line.bottom <= action.top + 0.5 || line.top >= action.bottom - 0.5;
        expect(apart, `${label}: clear of the action`).toBe(true);
      }
    }
  }
}

export const LargeText: Story = {
  name: "ConnectionList — at 200% text the action goes under a name it would cover, by the row's own room",
  render: () => <>{[448, 360, 288].map((width) => <Rows key={width} width={width} />)}</>,
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    // The 448px list: the Connect page's.
    const shapes = () => canvasElement.querySelector("ul")!.querySelectorAll("[data-fit]").length;
    await waitFor(() => checkRows(canvasElement));
    expect(shapes()).toBe(0);
    const name = () => canvasElement.querySelector("[data-connection-text]")!.getBoundingClientRect().height;
    const small = name();
    try {
      root.style.fontSize = "200%";
      await waitFor(() => {
        expect(name()).toBeGreaterThan(small * 1.5);
        checkRows(canvasElement);
      });
      expect(shapes()).toBeGreaterThan(0);
    } finally {
      root.style.fontSize = "";
    }
    await waitFor(() => expect(shapes()).toBe(0));
  },
};
