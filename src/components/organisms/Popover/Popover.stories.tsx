import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail, QrCode, Share } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { CopyField } from "../../molecules/CopyField/CopyField";
import { Select } from "../../molecules/Select/Select";
import { MoreMenu } from "../MoreMenu/MoreMenu";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { Popover, popoverAlignments, popoverSides } from "./Popover";

export interface SharePopoverProps {
  address: string;
  defaultOpen?: boolean;
}

/** The share popover used by the stories and **AppShell → Pattern — kit rail**. */
export function SharePopover({ address, defaultOpen }: SharePopoverProps) {
  return (
    <Popover phone="sheet" defaultOpen={defaultOpen}>
      <Popover.Trigger
        render={
          <Button role="secondary" size="md" icon={<Share strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Popover.Content title="Share your kit" description="Anyone with the link sees your live kit.">
        <div className="flex flex-col gap-3">
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid gap-2">
            <Button
              role="outline"
              emphasis="quiet"
              align="start"
              icon={<Mail strokeWidth={2} />}
              render={<a href={"mailto:?body=" + encodeURIComponent(address)} />}
            >
              Send by email
            </Button>
            <Button role="outline" emphasis="quiet" align="start" icon={<QrCode strokeWidth={2} />}>
              Show a QR code
            </Button>
          </div>
        </div>
      </Popover.Content>
    </Popover>
  );
}

const meta = {
  title: "Components/Popover",
  component: Popover,
  tags: ["autodocs"],
  excludeStories: ["SharePopover"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

A small panel of any content anchored to the control that opens it — a share panel, a short form, a few related actions with a field. Non-modal: the page stays usable. Opening moves focus into it; Escape, a press outside, or the close button closes it and gives focus back to the trigger.

| Need | Use |
|------|-----|
| A list of actions or options | **Dropdown** / **MoreMenu** / **Select** |
| A short label on hover or focus | **Tooltip** |
| Anything else beside its trigger (a field, buttons, text) | **Popover** |
| A task that blocks the page | **Dialog** |
| A side panel | **Panel** / **Sheet** |

## Anatomy

\`\`\`
Popover                      open / defaultOpen / onOpenChange, phone
├── Popover.Trigger render   Button or IconButton — aria-expanded, aria-haspopup="dialog"
└── Popover.Content          role="dialog", named by title (or aria-label)
    ├── header               title · description · close IconButton (Card header rhythm)
    └── body                 children — scrolls when taller than the room left
\`\`\`

\`side\` (\`bottom\` default) and \`align\` (\`start\` default) place it; it flips and shifts to stay 16px inside the viewport. \`size\` \`sm\` / \`md\` / \`lg\` is 18 / 22 / 28rem, never wider than the viewport less 32px.

**Hung from another element:** \`anchor\` takes the element to measure from in place of the trigger, such as the row the trigger sits in. Keep it in state (\`ref={setRow}\`). Focus still goes back to the trigger, and the phone sheet doesn't use it.

**Several triggers, one popover:** put more than one **Popover.Trigger** in a **Popover**. A press on another trigger keeps it open; a press on the one that opened it closes it. Focus goes back to the trigger pressed last. Copy **SegmentedControl → Pattern — locked options with a note**.

**A long text:** the body scrolls when it is taller than the room left. While it scrolls and holds no control, it is a tab stop named by the title, so a keyboard can scroll it; the close button still has the first focus. When the text fits, the stop is gone.

## On a phone

\`phone="sheet"\` presents the same content as a bottom **Sheet** below \`sm\` (640px): the trigger, title, description and children are the same, the **Sheet** adds the scrim and the focus trap. The sheet has a line under its header; \`headerRule="scrolled"\` leaves it out until content is scrolled under the header, for rows that bring their own line at the top. Leave \`phone\` at \`popover\` for a small panel that fits on a phone.

## Best practices

- **Do** give it a \`title\` — it names the dialog. Without one, pass \`aria-label\`.
- **Do** keep the close button (\`showClose\`, on by default): touch screen readers have no Escape.
- **Do** compose the trigger from **Button** or **IconButton** through \`render\`.
- **Don't** nest a popover in a popover, or put a page's main task in one.
- **Don't** open it on hover — it holds controls.

## WebKit and accessibility checks

The popup sits between two visually hidden focus guards that keep Tab order right across the portal: Tab past the last control goes on to the control after the trigger and closes it; Shift+Tab from the first goes back to the trigger. On Apple's WebKit the guards carry \`role="button"\` with no name, on purpose — VoiceOver's cursor has to land on them to be sent back into the popup — so axe in WebKit reports \`aria-command-name\` on each guard (Chromium hides them, and passes). Don't remove or hide the guards: focus return and Tab out of the popover depend on them. In a WebKit axe gate, turn off only \`aria-command-name\` for \`[data-base-ui-focus-guard][role="button"]\` and keep every other rule on, as WMDS's own Storybook does. \`npm run check:overlays-webkit\` (with Storybook running) checks the keyboard paths in Chromium and WebKit and counts the guard findings.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof Popover>;

export const SharePattern: Story = {
  name: "Pattern — share popover",
  render: () => <SharePopover address="https://kit.example/maya" />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Share opens a popover with the link in a **CopyField** and two row actions. Below 640px it is a bottom **Sheet** with the same content.",
        },
      },
    },
    `"use client";

import { Mail, QrCode, Share } from "lucide-react";
import { Button, CopyField, Popover } from "@thewhatmatters/wmds";

export interface SharePopoverProps {
  address: string;
}

export function SharePopover({ address }: SharePopoverProps) {
  return (
    <Popover phone="sheet">
      <Popover.Trigger
        render={
          <Button role="secondary" size="md" icon={<Share strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Popover.Content title="Share your kit" description="Anyone with the link sees your live kit.">
        <div className="flex flex-col gap-3">
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid gap-2">
            <Button
              role="outline"
              emphasis="quiet"
              align="start"
              icon={<Mail strokeWidth={2} />}
              render={<a href={"mailto:?body=" + encodeURIComponent(address)} />}
            >
              Send by email
            </Button>
            <Button role="outline" emphasis="quiet" align="start" icon={<QrCode strokeWidth={2} />}>
              Show a QR code
            </Button>
          </div>
        </div>
      </Popover.Content>
    </Popover>
  );
}`,
  ),
};

export const OpenState: Story = {
  name: "State — open",
  render: () => (
    <div className="min-h-[420px]">
      <SharePopover address="https://kit.example/maya" defaultOpen />
    </div>
  ),
};

export const MenusInside: Story = {
  name: "Reference — menus inside",
  parameters: {
    docs: {
      description: {
        story:
          "A **Select** and a **MoreMenu** inside the panel (a **Combobox** too) open at their trigger and flip above it near the bottom of the screen. While one is open, Escape and a press outside close the menu and leave the popover open — on a phone (`phone=\"sheet\"`) Escape and a press on the scrim leave the sheet open; with no menu open they close it as before. After a press outside, the focus goes back to the menu's trigger unless the press lands on a control.",
      },
    },
  },
  render: () => (
    <div className="min-h-[420px]">
      <Popover defaultOpen phone="sheet">
        <Popover.Trigger render={<Button role="outline">Versions</Button>} />
        <Popover.Content title="Saved versions">
          <Select
            label="Sort by"
            size="sm"
            value="newest"
            options={[
              { value: "newest", label: "Newest first" },
              { value: "oldest", label: "Oldest first" },
            ]}
          />
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
            {["Monday, 10:42", "Tuesday, 16:05"].map((label) => (
              <li key={label} className="flex items-center justify-between gap-3">
                <span>{label}</span>
                <MoreMenu
                  aria-label={`${label} actions`}
                  items={[
                    { id: "restore", label: "Restore" },
                    { id: "rename", label: "Rename" },
                    { id: "delete", label: "Delete" },
                  ]}
                />
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover>
    </div>
  ),
};

export const IconTrigger: Story = {
  name: "Example — icon trigger, no header",
  render: function IconTriggerRender() {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex min-h-[260px] justify-end">
        <Popover open={open} onOpenChange={setOpen}>
          <Popover.Trigger
            render={<IconButton role="ghost" size="md" icon={<QrCode strokeWidth={2} />} aria-label="QR code" />}
          />
          <Popover.Content aria-label="QR code" align="end" size="sm" showClose={false}>
            <p className="m-0">Point a phone camera at the code to open the kit.</p>
            <Button role="secondary" size="sm" className="mt-3" onClick={() => setOpen(false)}>
              Done
            </Button>
          </Popover.Content>
        </Popover>
      </div>
    );
  },
};

export const Placement: Story = {
  name: "Reference — sides and alignment",
  render: () => (
    <div className="grid min-h-[520px] place-items-center">
      <p className="type-supporting m-0">
        Sides: {popoverSides.join(", ")}. Alignments: {popoverAlignments.join(", ")}.
      </p>
      <Popover defaultOpen>
        <Popover.Trigger render={<Button role="outline">Anchored on top, centred</Button>} />
        <Popover.Content title="Top, centre" side="top" align="center" size="sm">
          <p className="m-0">It flips below when there isn&apos;t room above.</p>
        </Popover.Content>
      </Popover>
    </div>
  ),
};

export const Anchored: Story = {
  name: "Reference — hung from another element, two triggers",
  parameters: {
    docs: {
      description: {
        story:
          "Both buttons open the same popover, which hangs from the end of the box around them (`anchor`, `align=\"end\"`). Without `anchor` it would hang from the button pressed.",
      },
    },
  },
  render: function AnchoredRender() {
    const [row, setRow] = useState<HTMLDivElement | null>(null);
    return (
      <div className="min-h-[260px]">
        <Popover>
          <div ref={setRow} className="flex w-full max-w-md gap-2 rounded-[var(--radius-surface)] border border-border p-2">
            <Popover.Trigger render={<Button role="outline">First</Button>} />
            <Popover.Trigger render={<Button role="outline">Second</Button>} />
          </div>
          <Popover.Content title="One note for both" anchor={row} align="end" size="sm">
            <p className="m-0">Focus goes back to the button that opened it.</p>
          </Popover.Content>
        </Popover>
      </div>
    );
  },
};

export const BetweenControls: Story = {
  name: "Reference — keyboard between other controls",
  render: () => (
    <div className="flex min-h-[420px] flex-wrap items-start gap-3">
      <Button role="outline">Before</Button>
      <SharePopover address="https://kit.example/maya" />
      <Button role="outline">After</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Open Share, then Tab through it: past the last control focus goes on to After and the popover closes; Shift+Tab from the first control goes back to Share. Escape closes it and returns focus to Share.",
      },
    },
  },
};
