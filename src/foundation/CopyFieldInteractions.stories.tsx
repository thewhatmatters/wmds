import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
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
