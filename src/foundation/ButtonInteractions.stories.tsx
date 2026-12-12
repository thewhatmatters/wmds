import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy } from "lucide-react";
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test";
import { Button, buttonStatusHoldMs, type ButtonStatus } from "../components/atoms/Button/Button";

/**
 * Browser interaction tests for **Button** `status` with `icon` (the copy pattern) and `external` —
 * run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Button",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<ButtonStatus>("idle");

  useEffect(() => {
    if (status !== "success" && status !== "error") return;
    const timer = window.setTimeout(() => setStatus("idle"), buttonStatusHoldMs);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <Button
      role="secondary"
      size="sm"
      icon={<Copy data-testid="copy-glyph" />}
      status={status}
      statusLabels={{ success: "Copied", error: "Couldn't copy" }}
      onClick={copy}
    >
      Copy for LLM
    </Button>
  );
}

/** The label spans are fully faded in — no morph in flight for the accessibility scan to catch. */
function expectLabelSettled(button: HTMLElement) {
  for (const label of button.querySelectorAll<HTMLElement>("span.inline-block")) {
    expect(getComputedStyle(label).opacity).toBe("1");
  }
}

export const CopyConfirms: Story = {
  name: "a copy button keeps its icon, confirms, and returns",
  render: () => <CopyButton text="# Post" />,
  play: async ({ canvas, canvasElement }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    try {
      const button = canvas.getByRole("button", { name: "Copy for LLM" });
      expect(button).not.toHaveAttribute("aria-live");
      expect(canvasElement.querySelector("[data-testid='copy-glyph']")).not.toBeNull();

      await userEvent.click(button);
      expect(writeText).toHaveBeenCalledWith("# Post");
      await waitFor(() => {
        expect(button).toHaveAttribute("data-status", "success");
        expect(button).toHaveTextContent("Copied");
        expect(canvas.getByRole("status")).toHaveTextContent("Copied");
      });
      // The Copy glyph has morphed into the check.
      await waitFor(() => {
        expect(canvasElement.querySelector("[data-testid='copy-glyph']")).toBeNull();
      });

      await waitFor(
        () => {
          expect(button).toHaveAttribute("data-status", "idle");
          expect(button).toHaveTextContent("Copy for LLM");
          expect(canvasElement.querySelector("[data-testid='copy-glyph']")).not.toBeNull();
          expectLabelSettled(button);
        },
        { timeout: buttonStatusHoldMs + 3000 },
      );
    } finally {
      writeText.mockRestore();
    }
  },
};

export const CopyFails: Story = {
  name: "a refused clipboard says so",
  render: () => <CopyButton text="# Post" />,
  play: async ({ canvas }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    try {
      const button = canvas.getByRole("button", { name: "Copy for LLM" });
      await userEvent.click(button);
      await waitFor(() => {
        expect(button).toHaveAttribute("data-status", "error");
        expect(button).toHaveTextContent("Couldn't copy");
      });
      // Settle back to idle before the accessibility scan.
      await waitFor(
        () => {
          expect(button).toHaveAttribute("data-status", "idle");
          expect(button.textContent).toBe("Copy for LLM");
          expectLabelSettled(button);
        },
        { timeout: buttonStatusHoldMs + 3000 },
      );
    } finally {
      writeText.mockRestore();
    }
  },
};

export const ExternalLink: Story = {
  name: "an external link button stays in the tab; newTab opts in and says so",
  render: () => (
    <div className="flex gap-2">
      <Button role="secondary" size="sm" external newTab render={<a href="https://www.linkedin.com/" />}>
        LinkedIn
      </Button>
      <Button role="secondary" size="sm" external externalIcon={false} render={<a href="https://x.com/" />}>
        Twitter/X
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const linkedin = canvas.getByRole("link", { name: "LinkedIn (opens in a new tab)" });
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
    expect(linkedin.querySelector("svg")).not.toBeNull();

    // Links K9: `external` alone keeps the same tab.
    const x = canvas.getByRole("link", { name: "Twitter/X" });
    expect(x).not.toHaveAttribute("target");
    expect(x.querySelector("svg")).toBeNull();
  },
};

const saveSpy = fn();

function SaveButton({ onSave }: { onSave: () => void }) {
  const [status, setStatus] = useState<ButtonStatus>("idle");
  return (
    <Button
      role="primary"
      size="sm"
      status={status}
      onClick={() => {
        onSave();
        setStatus("loading");
      }}
    >
      Save
    </Button>
  );
}

export const LoadingKeepsFocus: Story = {
  name: "a loading button keeps keyboard focus and ignores presses",
  render: () => <SaveButton onSave={saveSpy} />,
  play: async ({ canvas }) => {
    saveSpy.mockClear();
    const button = canvas.getByRole("button", { name: "Save" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(button).toHaveAttribute("data-status", "loading"));
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(saveSpy).toHaveBeenCalledTimes(1);
  },
};

function SendButton({ onSend }: { onSend: () => void }) {
  const [status, setStatus] = useState<ButtonStatus>("idle");
  return (
    <Button
      role="primary"
      status={status}
      statusLabels={{ loading: "Sending…", success: "Sent", error: "Try again" }}
      onClick={() => {
        onSend();
        setStatus("loading");
        setTimeout(() => setStatus("success"), 600);
      }}
    >
      Send
    </Button>
  );
}

export const SendKeepsWidth: Story = {
  name: "Send: one width through every state, repeat presses ignored, the label announced (Loading states Y8)",
  args: { onSend: fn() } as never,
  render: (args) => <SendButton onSend={(args as unknown as { onSend: () => void }).onSend} />,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Send" });
    const idleWidth = button.offsetWidth;
    // Not a live region itself; its status region is empty while idle.
    await expect(button).not.toHaveAttribute("aria-live");
    const announcer = canvas.getByRole("status");
    await expect(announcer).toBeEmptyDOMElement();
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAccessibleName("Sending…"));
    await expect(announcer).toHaveTextContent("Sending…");
    await expect(button.offsetWidth).toBe(idleWidth);
    await expect(button).toHaveAttribute("aria-busy", "true");
    // Still focusable, and a second press while sending does nothing.
    await expect(button).not.toBeDisabled();
    button.focus();
    await expect(button).toHaveFocus();
    // Busy buttons take no pointer events; a keyboard or script press goes through the click guard.
    button.click();
    await expect((args as unknown as { onSend: ReturnType<typeof fn> }).onSend).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(button).toHaveAccessibleName("Sent"));
    await expect(announcer).toHaveTextContent("Sent");
    await expect(button.offsetWidth).toBe(idleWidth);
  },
};

function SwapIn() {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <Button role="secondary" onClick={() => setShown(true)}>
        Show sign in
      </Button>
      {shown ? (
        <Button status="idle" statusLabels={{ idle: "Sign in", loading: "Signing in…" }}>
          Sign in
        </Button>
      ) : null}
    </div>
  );
}

export const SilentOnMount: Story = {
  name: "a status button says nothing when it mounts or swaps in while idle",
  render: () => <SwapIn />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show sign in" }));
    const button = await canvas.findByRole("button", { name: "Sign in" });
    expect(button).not.toHaveAttribute("aria-live");
    expect(button.closest("[aria-live]")).toBeNull();
    // The only live region it brings is its status, and that is empty.
    const live = canvasElement.querySelectorAll("[aria-live], [role='status'], [role='alert']");
    expect([...live].every((region) => (region.textContent ?? "") === "")).toBe(true);
  },
};
