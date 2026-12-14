import { useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Share } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { StickyHeader, type StickyHeaderState } from "./StickyHeader";

export interface KitStripProps {
  name: string;
  address: string;
  state?: StickyHeaderState;
  onStateChange?: (state: StickyHeaderState) => void;
  onCopy?: () => void;
  onShare?: () => void;
}

/** The kit strip used by the stories and **AppShell → Pattern — kit rail**. */
export function KitStrip({ name, address, state, onStateChange, onCopy, onShare }: KitStripProps) {
  return (
    <StickyHeader
      as="aside"
      aria-label="Your kit"
      state={state}
      onStateChange={onStateChange}
      expanded={
        <div className="flex flex-col gap-4 px-4 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="type-heading-3 m-0 truncate text-fg">{name}&apos;s kit</p>
              <p className="type-supporting m-0 truncate">Live at {address}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button role="primary" size="md" icon={<Copy strokeWidth={2} />} onClick={onCopy}>
              Copy kit link
            </Button>
            <Button role="secondary" size="md" icon={<Share strokeWidth={2} />} onClick={onShare}>
              Share
            </Button>
          </div>
        </div>
      }
      collapsed={
        <div className="flex w-full min-w-0 items-center gap-3 px-4">
          <Avatar name={name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="type-label m-0 truncate text-fg">{name}</p>
            <p className="type-supporting m-0 truncate">Live at {address}</p>
          </div>
          <IconButton role="ghost" size="md" icon={<Copy strokeWidth={2} />} aria-label="Copy kit link" onClick={onCopy} />
          <IconButton role="ghost" size="md" icon={<Share strokeWidth={2} />} aria-label="Share" onClick={onShare} />
        </div>
      }
    />
  );
}

function Filler({ count = 14 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-6" data-testid="sticky-header-content">
      <h1 className="type-heading-2 m-0 text-fg">Today</h1>
      {Array.from({ length: count }, (_, index) => (
        <p key={index} className="type-body m-0 text-muted">
          Week {index + 1}: three posts, 4.1% engagement, two brands opened your kit.
        </p>
      ))}
    </div>
  );
}

/** A phone-sized scrolling frame for the specimens. */
function Frame({ children, label = "Kit page" }: { children: ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      className="h-[560px] w-full max-w-[390px] overflow-y-auto rounded-[var(--radius-surface)] border border-border bg-surface"
    >
      {children}
    </div>
  );
}

const meta = {
  title: "Components/StickyHeader",
  component: StickyHeader,
  tags: ["autodocs"],
  excludeStories: ["KitStrip"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

A header that collapses to one compact pinned row as the page scrolls: the \`expanded\` content scrolls away and the \`collapsed\` row (60px by default) stays at the top. Use it for a phone strip over an app page — a profile with its actions — where the full header is too tall to keep pinned. It's not the app title bar (**PageHeader**) and not the marketing header (**SiteNav**).

| Prop | Does |
|------|------|
| \`expanded\` | The full header at the top of the page. Omit it for a header that is always the collapsed row |
| \`collapsed\` | The pinned row — a few words and one or two **IconButton**s |
| \`collapseAt\` | px the header scrolls before it collapses. Default and maximum: the expanded height less the row |
| \`state\` / \`onStateChange\` | Controlled state; \`collapsed\` at the top of the page shows the row alone (another tab, where the full header doesn't apply) |
| \`scrollContainer\` | The scroller. Default: the nearest scrolling ancestor, else the page |
| \`collapsedHeight\` | Row height, px — default \`60\` |
| \`surface\` | \`surface\` (default, a raised page) or \`body\` |
| \`as\` | \`div\` (default), \`header\`, \`section\`, \`aside\` — with \`aria-label\` it is a landmark |

## Anatomy

\`\`\`
StickyHeader (one box, its height never changes — sticky top = −(expanded − row))
├── sentinel        1px, where the header collapses (IntersectionObserver)
├── expanded        scrolls away; inert and transparent once collapsed
└── collapsed row   over the bottom edge, pinned; inert and transparent while expanded
\`\`\`

Because the box keeps its height, nothing below it moves when it collapses: no jump, no scroll-anchoring loop at the threshold. Sizes are layout pixels, and the threshold is an IntersectionObserver edge, so it stays right inside a scaled frame.

## Best practices

- **Do** repeat the key action in both parts (Copy link) under the same name — focus moves to its twin when the parts swap. When the names differ, give both the same \`data-sticky-key\`.
- **Do** give it \`as="aside"\` and an \`aria-label\` when it is a summary of something (a kit, a profile); \`header\` only for a page's own banner.
- **Do** keep the collapsed row to one line: a name, a status line, and 44px **IconButton**s.
- **Don't** put a form or a growing list in the expanded part — it scrolls away.
- **Don't** animate it yourself: the parts crossfade on the fast motion tier, and swap at once under reduced motion.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof StickyHeader>;

export default meta;
type Story = StoryObj<typeof StickyHeader>;

export const KitStripPattern: Story = {
  name: "Pattern — collapsing profile strip",
  render: () => (
    <Frame>
      <KitStrip name="Maya Chen" address="kit.example/maya" />
      <Filler />
    </Frame>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Scroll the frame: the strip's avatar, address and two buttons scroll away and one 60px row stays pinned, with Copy and Share as 44px **IconButton**s. Focus on Copy kit link stays on Copy kit link.",
        },
      },
    },
    `"use client";

import { Copy, Share } from "lucide-react";
import { Avatar, Button, IconButton, StickyHeader } from "@thewhatmatters/wmds";

export interface KitStripProps {
  name: string;
  address: string;
  onCopy: () => void;
  onShare: () => void;
}

export function KitStrip({ name, address, onCopy, onShare }: KitStripProps) {
  return (
    <StickyHeader
      as="aside"
      aria-label="Your kit"
      expanded={
        <div className="flex flex-col gap-4 px-4 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="type-heading-3 m-0 truncate text-fg">{name}&apos;s kit</p>
              <p className="type-supporting m-0 truncate">Live at {address}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button role="primary" size="md" icon={<Copy strokeWidth={2} />} onClick={onCopy}>
              Copy kit link
            </Button>
            <Button role="secondary" size="md" icon={<Share strokeWidth={2} />} onClick={onShare}>
              Share
            </Button>
          </div>
        </div>
      }
      collapsed={
        <div className="flex w-full min-w-0 items-center gap-3 px-4">
          <Avatar name={name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="type-label m-0 truncate text-fg">{name}</p>
            <p className="type-supporting m-0 truncate">Live at {address}</p>
          </div>
          <IconButton role="ghost" size="md" icon={<Copy strokeWidth={2} />} aria-label="Copy kit link" onClick={onCopy} />
          <IconButton role="ghost" size="md" icon={<Share strokeWidth={2} />} aria-label="Share" onClick={onShare} />
        </div>
      }
    />
  );
}`,
  ),
};

export const CollapsedState: Story = {
  name: "State — collapsed (controlled)",
  render: () => (
    <Frame>
      <KitStrip name="Maya Chen" address="kit.example/maya" state="collapsed" />
      <Filler />
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`state=\"collapsed\"` with the page at the top: the row alone, in the flow — for a tab where the full strip doesn't apply.",
      },
    },
  },
};

export const ReportsState: Story = {
  name: "State — reporting the state",
  render: function ReportsStateRender() {
    const [state, setState] = useState<StickyHeaderState>("expanded");
    return (
      <div className="flex w-full flex-col gap-3">
        <p className="type-supporting m-0" aria-live="polite">
          Header is {state}
        </p>
        <Frame>
          <KitStrip name="Maya Chen" address="kit.example/maya" onStateChange={setState} />
          <Filler />
        </Frame>
      </div>
    );
  },
};

export const LongContent: Story = {
  name: "Reference — long name and address",
  render: () => (
    <Frame>
      <KitStrip
        name="Alexandria Montgomery-Okonkwo"
        address="kit.example/alexandria-montgomery-okonkwo-eats"
      />
      <Filler />
    </Frame>
  ),
};
