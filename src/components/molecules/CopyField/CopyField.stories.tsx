import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../atoms/Button/Button";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { CopyField, copyFieldStates } from "./CopyField";

const sampleKey = "wm_test_4f8c2a91e0b7";

const meta = {
  title: "Components/CopyField",
  component: CopyField,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md px-8 py-6">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    state: { control: "select", options: [undefined, ...copyFieldStates] },
    label: { control: "text" },
    value: { control: "text" },
    copyLabel: { control: "text" },
    copiedLabel: { control: "text" },
    fallbackHint: { control: "text" },
  },
  args: {
    label: "API key",
    value: sampleKey,
    state: undefined,
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

Read-only value the visitor copies — an API key on an unlock page. The pill is **PromptBar**'s shell. **Input** (\`inline\`, \`mono\`, \`readOnly\`) is the value; **Button** \`role="secondary"\` \`size="sm"\` sits at the trailing end, the way PromptBar seats send. A long value truncates in the track. It does not run under the button.

**Narrow places:** when a value that is cut would get less than 8rem beside the button in a field under 13rem wide (a phone at large text), the button goes under it at the full width and the value shows whole, on as many lines as it needs. It is the same field: a press on the value focuses and selects all of it, Cmd/Ctrl+C copies it, and the blocked-clipboard hint works the same. The page's scripts measure it, so server HTML shows the row until they run.

| Pattern | Props |
|---------|--------|
| **Copy key** | \`label\` + \`value\`. The button reads "Copy key" |
| **Copied** | After a successful Clipboard API write, the button reads "Copied" for 2s (\`buttonStatusHoldMs\`), then returns |
| **Short link** | \`displayValue\` is what the field shows; \`value\` is what is copied, from the button and from Cmd/Ctrl+C on the whole field |
| **Nothing to copy yet** | \`disabled\` + \`disabledReason\`. The reason opens on hover, keyboard focus and a tap |
| **Clipboard blocked** | The value is selected, \`execCommand('copy')\` is tried, and the hint reads "Press Cmd/Ctrl+C to copy." |

\`state\` pins "copied" or "fallback" for a specimen. Omit it in the app.

## Anatomy

\`\`\`
CopyField
├── label — type-label, color inherited (a \`text-on-brand\` parent paints it)
├── PromptBar shell
│   ├── Input (inline, mono, readOnly) — type-code value, truncates; in a narrow place it lies unseen over the drawn lines
│   └── Button (secondary, sm) — Copy icon, then the status check; a polite status beside it
└── hint — polite status, only when the clipboard is blocked
\`\`\`

With a \`displayValue\`, screen readers hear "Copies https://pitchkit.app/k/noor" with the field and the button. \`copyDescription\` replaces those words: another language, or a masked key that should not be read out ("Copies the whole key").

Disabled, the button is \`aria-disabled\` and stays in the tab order, so the reason can be reached; the value is dimmed and can't be selected.

The button is a real button, so Enter and Space copy. The value is selected on focus, so Cmd/Ctrl+C copies it from the field too.

## Best practices

- **Do** pass the key as \`value\` and leave \`state\` unset.
- **Do** give \`label\` or \`aria-label\`.
- **Do** use \`displayValue\` only when the short and the full address open the same page. Show an address in full when shortening it would hide something, such as a tracking part.
- **Do** say what makes it work in \`disabledReason\` ("Connect Instagram to share your kit").
- **Don't** log the value. The field never writes it to the console.
- **Don't** restyle the shell with \`className\` — it is layout only.
- **Don't** add a button color. The action inside the pill is **Button** \`role="secondary"\`.
- **Do** on a navy field wrap the section in \`bg-brand text-on-brand\`. The label and hint inherit. Actions beside the field are **Button** \`role="inverse"\` and \`role="inverse-outline"\`. Paste **Pattern — on a navy field**. Don't put \`data-theme="dark"\` on that section.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof CopyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CopyKey: Story = {
  name: "Pattern — copy key",
  args: {
    label: "API key",
    value: sampleKey,
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A read-only key with Copy key seated inside the pill. A click copies the value. A long key truncates and stays clear of the button. The button is in the tab order.",
        },
      },
    },
    `
import { CopyField } from "@thewhatmatters/wmds";

export function UnlockKey({ apiKey }: { apiKey: string }) {
  return <CopyField label="API key" value={apiKey} />;
}
`,
  ),
};

export const Copied: Story = {
  name: "Pattern — copied",
  args: {
    label: "API key",
    value: sampleKey,
    state: "copied",
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The confirmation. The button's polite status announces Copied. It holds for 2s, then the label returns to Copy key. `state=\"copied\"` pins that appearance.",
        },
      },
    },
    `
import { CopyField } from "@thewhatmatters/wmds";

export function UnlockKeyCopied({ apiKey }: { apiKey: string }) {
  return <CopyField label="API key" value={apiKey} state="copied" />;
}
`,
  ),
};

const kitUrl = "https://pitchkit.app/k/noor";
const kitShort = "pitchkit.app/k/noor";

export const ShortLink: Story = {
  name: "Pattern — short link, full address copied",
  args: { label: "Your kit link", value: kitUrl, displayValue: kitShort, copyLabel: "Copy link" },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The field shows `displayValue`; the button and Cmd/Ctrl+C copy `value`. Screen readers hear \"Copies https://pitchkit.app/k/noor\" with the field and the button.",
        },
      },
    },
    `
import { CopyField } from "@thewhatmatters/wmds";

export function KitLink({ handle }: { handle: string }) {
  return (
    <CopyField
      label="Your kit link"
      value={\`https://pitchkit.app/k/\${handle}\`}
      displayValue={\`pitchkit.app/k/\${handle}\`}
      copyLabel="Copy link"
    />
  );
}
`,
  ),
};

export const DisabledWithReason: Story = {
  name: "Pattern — disabled with a reason",
  args: {
    label: "Your kit link",
    value: kitUrl,
    displayValue: kitShort,
    copyLabel: "Copy link",
    disabled: true,
    disabledReason: "Connect Instagram to share your kit",
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Nothing to copy yet. The button is `aria-disabled`: still in the tab order, and a press copies nothing. The reason is a **Tooltip** on it: hover, Tab to it, or tap it. Screen readers hear the reason with the button.",
        },
      },
    },
    `
import { CopyField } from "@thewhatmatters/wmds";

export function KitLinkUntilLive({ handle, live }: { handle: string; live: boolean }) {
  return (
    <CopyField
      label="Your kit link"
      value={\`https://pitchkit.app/k/\${handle}\`}
      displayValue={\`pitchkit.app/k/\${handle}\`}
      copyLabel="Copy link"
      disabled={!live}
      disabledReason="Connect Instagram to share your kit"
    />
  );
}
`,
  ),
};

export const ClipboardBlocked: Story = {
  name: "Pattern — clipboard blocked",
  args: {
    label: "API key",
    value: sampleKey,
    state: "fallback",
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The Clipboard API was missing or blocked. The value is selected, execCommand('copy') was tried, and a polite hint tells the visitor to press Cmd/Ctrl+C. `state=\"fallback\"` pins that appearance.",
        },
      },
    },
    `
import { CopyField } from "@thewhatmatters/wmds";

export function UnlockKeyBlocked({ apiKey }: { apiKey: string }) {
  return <CopyField label="API key" value={apiKey} state="fallback" />;
}
`,
  ),
};

export const OnNavy: Story = {
  name: "Pattern — on a navy field",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The unlock page sits on brand navy. The section is `bg-brand text-on-brand`, so the label and hint inherit white. The pill stays a surface, and the key stays dark on it. Continue is **Button** `role=\"inverse\"`. Back is `role=\"inverse-outline\"` (on-brand hairline). Do not set `data-theme=\"dark\"` here — the dark surface is about 1:1 on this navy, so the pill and a secondary button disappear.",
        },
      },
    },
    `
import { Button, CopyField } from "@thewhatmatters/wmds";

export function UnlockOnBrand({
  apiKey,
  onContinue,
  onSecondary,
}: {
  apiKey: string;
  onContinue: () => void;
  onSecondary: () => void;
}) {
  return (
    <section className="flex w-full flex-col gap-4 bg-brand px-6 py-8 text-on-brand">
      <CopyField label="API key" value={apiKey} />
      <div className="flex flex-wrap gap-2">
        <Button role="inverse" type="button" onClick={onContinue}>
          Continue
        </Button>
        <Button role="inverse-outline" type="button" onClick={onSecondary}>
          Back
        </Button>
      </div>
    </section>
  );
}
`,
  ),
  render: function OnNavyRender() {
    return (
      <section className="flex w-full flex-col gap-4 bg-brand px-6 py-8 text-on-brand">
        <CopyField label="API key" value={sampleKey} />
        <div className="flex flex-wrap gap-2">
          <Button role="inverse" type="button" onClick={() => undefined}>
            Continue
          </Button>
          <Button role="inverse-outline" type="button" onClick={() => undefined}>
            Back
          </Button>
        </div>
      </section>
    );
  },
};

/** Shows, as text, what the polite status regions say — what a screen reader reads, one line per change. */
function AnnouncementLog() {
  const [lines, setLines] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current?.parentElement;
    if (root == null) return undefined;
    const observer = new MutationObserver((records) => {
      const added = records
        .filter((record) => (record.target as Element).closest?.('[role="status"]') != null)
        .flatMap((record) => [...record.addedNodes].map((node) => node.textContent?.trim() ?? ""))
        .filter(Boolean);
      if (added.length > 0) setLines((previous) => [...previous, ...added].slice(-6));
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="mt-4">
      <p className="type-supporting m-0">Announced: {lines.length > 0 ? lines.join(" · ") : "nothing yet"}</p>
    </div>
  );
}

export const Announcements: Story = {
  name: "Reference — what is announced",
  render: () => (
    <div>
      <CopyField label="API key" value={sampleKey} />
      <AnnouncementLog />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Copy twice: \"Copied\" is announced each time, politely, from the status beside the button, and the hold restarts. The button's name stays \"Copy key\". When the clipboard is refused or missing (a page served over plain http has no `navigator.clipboard`), nothing says \"Copied\": the value is selected and the hint is announced instead.",
      },
    },
  },
};
