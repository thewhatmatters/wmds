import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { buttonStatusHoldMs } from "../components/atoms/Button/Button";
import { CopyField, copyFieldFallbackHint } from "../components/molecules/CopyField/CopyField";

const meta = {
  title: "Internal/Interactions/CopyField",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const key = "wm_test_4f8c2a91e0b7";

function Specimen() {
  return (
    <div className="w-[min(28rem,90vw)]">
      <CopyField label="API key" value={key} />
    </div>
  );
}

/** Replace the clipboard for one test; `undefined` is a page without the Clipboard API (plain http). */
function stubClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText == null ? undefined : { writeText },
  });
  return () => {
    if (original != null) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  };
}

/** Every text added inside a live region, in order — what a screen reader is given to read. */
function recordAnnouncements(root: HTMLElement) {
  const said: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if ((record.target as Element).closest?.('[role="status"]') == null) continue;
      for (const node of record.addedNodes) {
        const text = node.textContent?.trim();
        if (text) said.push(text);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  return { said, stop: () => observer.disconnect() };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const AnnouncedEachCopy: Story = {
  name: "CopyField — Copied is announced once per copy; the name stays Copy key",
  render: () => <Specimen />,
  play: async ({ canvas, canvasElement }) => {
    const copied: string[] = [];
    const restore = stubClipboard(async (text) => {
      copied.push(text);
    });
    const log = recordAnnouncements(canvasElement);
    try {
      const button = canvas.getByRole("button", { name: "Copy key" });
      const announcer = canvasElement.querySelector("[data-button-status-announcer]")!;
      expect(announcer).toHaveAttribute("role", "status");

      await userEvent.click(button);
      await waitFor(() => expect(button).toHaveAttribute("data-status", "success"));
      expect(button).toHaveTextContent("Copied");
      expect(button).toHaveAccessibleName("Copy key");
      expect(announcer).toHaveTextContent("Copied");
      await waitFor(() => expect(log.said).toEqual(["Copied"]));

      // A second copy during the hold: announced again, and the hold starts over.
      await wait(buttonStatusHoldMs / 2);
      await userEvent.click(button);
      await waitFor(() => expect(log.said).toEqual(["Copied", "Copied"]));
      expect(copied).toEqual([key, key]);
      await wait(buttonStatusHoldMs / 2 + 300);
      expect(button).toHaveAttribute("data-status", "success");
      expect(button).toHaveAccessibleName("Copy key");

      await waitFor(() => expect(button).toHaveAttribute("data-status", "idle"), { timeout: buttonStatusHoldMs + 1000 });
      expect(announcer).toHaveTextContent("");
      expect(button).toHaveAccessibleName("Copy key");
      // Let the fill animate back to idle before the accessibility scan reads its contrast.
      await wait(800);
    } finally {
      log.stop();
      restore();
    }
  },
};

export const RefusedIsNotCopied: Story = {
  name: "CopyField — a refused copy announces the hint, never Copied",
  render: () => <Specimen />,
  play: async ({ canvas, canvasElement }) => {
    const restore = stubClipboard(() => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError")));
    const execCommand = document.execCommand;
    document.execCommand = () => false;
    const log = recordAnnouncements(canvasElement);
    try {
      const button = canvas.getByRole("button", { name: "Copy key" });
      await userEvent.click(button);
      const hint = await canvas.findByText(copyFieldFallbackHint);
      expect(hint).toBeVisible();
      expect(button).toHaveAttribute("data-status", "idle");
      expect(button).toHaveAccessibleName("Copy key");
      const field = canvas.getByRole("textbox", { name: "API key" });
      expect(field).toHaveFocus();
      expect([field as HTMLInputElement].map((input) => input.value.slice(input.selectionStart!, input.selectionEnd!))).toEqual([key]);
      await waitFor(() => expect(log.said).toEqual([copyFieldFallbackHint]));

      // A second refused copy is announced again.
      await userEvent.click(button);
      await waitFor(() => expect(log.said).toEqual([copyFieldFallbackHint, copyFieldFallbackHint]));
      expect(log.said).not.toContain("Copied");
    } finally {
      log.stop();
      document.execCommand = execCommand;
      restore();
    }
  },
};

export const NoClipboardApi: Story = {
  name: "CopyField — no Clipboard API (plain http): the hint, never Copied",
  render: () => <Specimen />,
  play: async ({ canvas, canvasElement }) => {
    const restore = stubClipboard(undefined);
    const execCommand = document.execCommand;
    let tried = 0;
    document.execCommand = () => {
      tried += 1;
      return false;
    };
    const log = recordAnnouncements(canvasElement);
    try {
      const button = canvas.getByRole("button", { name: "Copy key" });
      await userEvent.click(button);
      await canvas.findByText(copyFieldFallbackHint);
      expect(tried).toBe(1);
      expect(button).toHaveAttribute("data-status", "idle");
      await waitFor(() => expect(log.said).toEqual([copyFieldFallbackHint]));
    } finally {
      log.stop();
      document.execCommand = execCommand;
      restore();
    }
  },
};

export const CopiedDark: Story = {
  name: "CopyField — copied, dark (axe)",
  globals: { theme: "dark" },
  render: () => (
    <div className="w-[min(28rem,90vw)]">
      <CopyField label="API key" value={key} state="copied" />
    </div>
  ),
};

const url = "https://pitchkit.app/k/noor";
const short = "pitchkit.app/k/noor";
const reason = "Connect Instagram to share your kit";
const tip = () => document.querySelector<HTMLElement>("[role='tooltip']");

/** What Cmd/Ctrl+C puts on the clipboard from the field as it is selected; `null` leaves it to the browser. */
function copiedFrom(field: HTMLInputElement) {
  const event = new ClipboardEvent("copy", { bubbles: true, cancelable: true, clipboardData: new DataTransfer() });
  field.dispatchEvent(event);
  return event.defaultPrevented ? event.clipboardData!.getData("text/plain") : null;
}

export const DisplayValue: Story = {
  name: "CopyField — shows displayValue, copies value, and says so",
  render: () => (
    <div className="w-[min(28rem,90vw)]">
      <CopyField label="Your kit link" value={url} displayValue={short} copyLabel="Copy link" />
    </div>
  ),
  play: async ({ canvas }) => {
    const copied: string[] = [];
    const restore = stubClipboard(async (text) => {
      copied.push(text);
    });
    try {
      const field = canvas.getByRole<HTMLInputElement>("textbox", { name: "Your kit link" });
      const button = canvas.getByRole("button", { name: "Copy link" });
      expect(field).toHaveValue(short);
      expect(field).toHaveAccessibleDescription(`Copies ${url}`);
      expect(button).toHaveAccessibleDescription(`Copies ${url}`);
      await userEvent.click(button);
      await waitFor(() => expect(copied).toEqual([url]));
      await waitFor(() => expect(button).toHaveTextContent("Copied"));

      field.focus();
      await waitFor(() => expect(field.selectionEnd).toBe(short.length));
      expect(copiedFrom(field)).toBe(url);
      field.setSelectionRange(0, 8);
      expect(copiedFrom(field)).toBeNull();
      await waitFor(() => expect(button).toHaveAttribute("data-status", "idle"), { timeout: buttonStatusHoldMs + 1000 });
      await wait(800);
    } finally {
      restore();
    }
  },
};

export const DisplayValueRefused: Story = {
  name: "CopyField — a refused clipboard with a displayValue still copies value",
  render: () => (
    <div className="w-[min(28rem,90vw)]">
      <CopyField label="Key" value={key} displayValue="wm_test_…e0b7" copyDescription="Copies the whole key" />
    </div>
  ),
  play: async ({ canvas }) => {
    const restore = stubClipboard(undefined);
    const execCommand = document.execCommand;
    const field = canvas.getByRole<HTMLInputElement>("textbox", { name: "Key" });
    const copied: (string | null)[] = [];
    document.execCommand = () => {
      copied.push(copiedFrom(field));
      return true;
    };
    try {
      const button = canvas.getByRole("button", { name: "Copy key" });
      expect(button).toHaveAccessibleDescription("Copies the whole key");
      await userEvent.click(button);
      await canvas.findByText(copyFieldFallbackHint);
      expect(copied).toEqual([key]);
      expect(field).toHaveAccessibleDescription(`Copies the whole key ${copyFieldFallbackHint}`);
    } finally {
      document.execCommand = execCommand;
      restore();
    }
  },
};

function UntilLive() {
  const [live, setLive] = useState(false);
  return (
    <div className="flex w-[min(28rem,90vw)] flex-col gap-4">
      <CopyField label="Your kit link" value={url} displayValue={short} copyLabel="Copy link" disabled={!live} disabledReason={reason} />
      <input type="checkbox" aria-label="Live" checked={live} onChange={(event) => setLive(event.target.checked)} />
    </div>
  );
}

export const Disabled: Story = {
  name: "CopyField — disabled: the reason on focus, hover and a tap; nothing copied; the focus stays when it goes live",
  render: () => <UntilLive />,
  play: async ({ canvas }) => {
    const copied: string[] = [];
    const restore = stubClipboard(async (text) => {
      copied.push(text);
    });
    try {
      const button = canvas.getByRole("button", { name: "Copy link" });
      expect(canvas.getByRole("textbox", { name: "Your kit link" })).toBeDisabled();
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveAccessibleDescription(reason);

      // Keyboard: the button is the first stop, and shows why.
      await userEvent.tab();
      expect(button).toHaveFocus();
      await waitFor(() => expect(tip()).toHaveTextContent(reason));
      await userEvent.keyboard("{Enter} ");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(tip()).toBeNull());

      // Mouse.
      await userEvent.hover(button);
      await waitFor(() => expect(tip()).toHaveTextContent(reason), { timeout: 2000 });
      await userEvent.click(button);
      await userEvent.unhover(button);
      await waitFor(() => expect(tip()).toBeNull());

      // Touch: a tap opens it, a tap elsewhere closes it.
      fireEvent.pointerUp(button, { pointerType: "touch" });
      await waitFor(() => expect(tip()).toHaveTextContent(reason));
      expect(within(tip()!).queryByRole("button")).toBeNull();
      fireEvent.pointerDown(document.body, { pointerType: "touch" });
      await waitFor(() => expect(tip()).toBeNull());
      expect(copied).toEqual([]);

      // Goes live while it has the focus.
      button.focus();
      fireEvent.click(canvas.getByRole("checkbox", { name: "Live" }));
      await waitFor(() => expect(button).not.toHaveAttribute("aria-disabled"));
      expect(button).toHaveFocus();
      expect(button).toHaveAccessibleDescription(`Copies ${url}`);
      await waitFor(() => expect(tip()).toBeNull());
      await userEvent.click(button);
      await waitFor(() => expect(copied).toEqual([url]));
      await waitFor(() => expect(button).toHaveAttribute("data-status", "idle"), { timeout: buttonStatusHoldMs + 1000 });
      await wait(800);
    } finally {
      restore();
    }
  },
};
