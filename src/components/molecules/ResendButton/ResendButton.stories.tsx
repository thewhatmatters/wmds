import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { ResendButton } from "./ResendButton";

const meta = {
  title: "Components/ResendButton",
  component: ResendButton,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md px-4 py-6 md:px-8">
        <Story />
      </div>
    ),
  ],
  args: {
    seconds: 60,
    onResend: () => new Promise((resolve) => window.setTimeout(resolve, 900)),
  },
  argTypes: {
    seconds: { control: { type: "number", min: 0, max: 120 } },
    pending: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

The resend line under a one-time code field (**CodeInput**). It counts down — "Resend code in 0:58" — and then becomes a **Button** that sends a new code. After a resend the wait starts again.

| Pattern | Props |
|---------|--------|
| **Resend** | \`seconds\` (default 60) + \`onResend\`. Return a promise: the button shows "Sending…" until it settles; on success the wait restarts, on failure the button stays for a retry |
| **Controlled pending** | \`pending\` while a server action runs; when it turns \`false\` the wait restarts |
| **Rate limit** | \`lockedUntil\` (a \`Date\`, or \`true\` when the end is unknown) replaces the line with "Resend available at 4:05 PM" / "in about an hour"; past the time the button comes back |
| **Restart** | change \`restartKey\` to start the wait again (e.g. after "Send a new code" elsewhere) |

## Anatomy

\`\`\`
ResendButton — 44px row
├── wait line — Lucide Clock (ButtonIcon) + "Resend code in 0:58", muted, tabular figures
│   (or the rate-limit line)
├── Button — ghost, md (44px), Lucide RotateCw; status "loading" while sending
└── status — sr-only, polite: "You can resend the code now." once, when the wait ends
\`\`\`

## Accessibility

- The countdown is **not** a live region — nothing is read every second. The end of the wait is announced once.
- The button keeps focus while sending (\`aria-disabled\`, not \`disabled\`). When the wait starts again and the button leaves, focus moves to the wait line instead of dropping to the page.
- The server render shows the full wait; the clock starts after hydration.

## Best practices

- **Do** say what happened somewhere visible after a resend ("New code sent to …") — the app owns that line.
- **Do** clear the code field after a resend: older codes stop working.
- **Do** pass the server's reset time to \`lockedUntil\`; pass \`true\` when it isn't known.
- **Don't** announce the countdown, or wrap it in your own live region.
- **Don't** restyle it with \`className\` — it is layout only.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof ResendButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const resendSource = `
import { ResendButton } from "@thewhatmatters/wmds";

export function ResendCode({
  resetAt,
  onResend,
}: {
  /** The server's rate-limit reset time; null when resends are allowed. */
  resetAt: Date | null;
  onResend: () => Promise<void>;
}) {
  return <ResendButton seconds={60} onResend={onResend} lockedUntil={resetAt} />;
}
`;

export const ResendPattern: Story = {
  name: "Pattern — resend code",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Counts down from 60 seconds, then offers Resend code. `onResend` returns a promise: the button shows Sending… until it settles, then the wait starts again. `lockedUntil` takes the server's rate-limit reset time.",
        },
      },
    },
    resendSource,
  ),
};

export const StatesReference: Story = {
  name: "Reference — states",
  parameters: {
    docs: {
      description: {
        story: "Waiting, ready (`seconds={0}`), sending (`pending`), and the rate limit with a known and an unknown end.",
      },
    },
  },
  render: function StatesRender() {
    const [lockedUntil] = useState(() => new Date(Date.now() + 42 * 60 * 1000));
    const noop = () => undefined;
    return (
      <div className="flex flex-col gap-4">
        <ResendButton seconds={58} onResend={noop} />
        <ResendButton seconds={0} onResend={noop} />
        <ResendButton seconds={0} pending onResend={noop} />
        <ResendButton onResend={noop} lockedUntil={lockedUntil} />
        <ResendButton onResend={noop} lockedUntil />
      </div>
    );
  },
};
