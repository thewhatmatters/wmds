import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Button,
  buttonLayouts,
  buttonRoles,
  buttonStatusHoldMs,
  getNextButtonStatus,
  type ButtonRole,
  type ButtonStatus,
} from "./Button";
import { typographyClass } from "../../../lib/typography";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

const meta = {
  title: "Components/Button/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    role: { control: "select", options: [...buttonRoles] },
    layout: { control: "select", options: [...buttonLayouts] },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    status: { control: "select", options: ["idle", "loading", "success", "error"] },
    count: { control: "number" },
    disableOnError: { control: "boolean" },
    disabled: { control: "boolean" },
    icon: { control: false },
    onClick: { action: "clicked" },
  },
  args: {
    children: "Label",
    role: "primary",
    size: "md",
    disabled: false,
  },
  parameters: {
    docs: {
      ...storyMetaDocsDefaults().docs,
      description: {
        component: `
## Usage

**Prescribed patterns** — pick one story, copy the code. Not a composable slot API.

| Pattern | Props |
|---------|--------|
| **Action** | \`role\` + label |
| **Row** | \`layout="row"\` + \`role="ghost"\` — flat full-width detail / settings lines |
| **Nav** | \`layout="nav"\` + \`selected\` — inset pill rows; compose in **NavList** only |
| **With icon** | \`icon\` (Lucide) + \`role\` |
| **Outline mono** | \`role="outline"\` + \`mono\` + \`endIcon\` — hairline pill, mono uppercase label, accent arrow square |
| **Plain end arrow** | \`endIcon\` + \`endIconAppearance="plain"\` — the glyph alone after the label, in the label's colour |
| **With count** | \`count\` + \`role\` (inbox / notifications) |
| **Form send / async** | \`status\` + optional \`statusLabels\` |
| **Copy** | \`icon\` + \`status\` — the icon morphs into the check; hold with \`buttonStatusHoldMs\` |
| **Link** | \`render={<a href />}\` — Button chrome on a real anchor (nav links, header CTAs). With \`status\` it stays that link while it waits |
| **External link** | \`render={<a href />}\` + \`external\` — the trailing external icon, same tab (Links K9). Add \`newTab\` for a new tab, a safe \`rel\` and a spoken "opens in a new tab" |
| **On navy** | \`role="inverse"\` filled, \`role="inverse-outline"\` hairline — paste **Components/CopyField → Pattern — on a navy field** |

Pill-shaped by default (\`layout="pill"\`). **Row layout** is flat full-width — for TaskRows detail lines and settings rows. **Roles:** \`primary\` (main CTA), \`secondary\`, \`ghost\`, \`destructive\`, \`inverse\` (surface fill and brand text, for a brand-blue field), \`outline\` (hairline border, transparent fill), \`inverse-outline\` (on-brand hairline, transparent fill, for that same navy field). \`mono\` sets a mono uppercase label. \`endIcon\` adds a trailing accent square; \`endIconAppearance="plain"\` draws the glyph alone. No semantic color variants — success/error live on \`status\` morph only.

## Best practices

- **Do** copy a named story below — don't mix \`status\` with \`count\`, \`endIcon\`, or \`mono\`.
- **Do** use \`status\` for every send, with real words (\`statusLabels={{ loading: "Sending…" }}\`). The pill keeps one size through every state, stays focusable, and ignores repeat presses while loading (Loading states Y8). In a form, success hands over to the confirmation screen and doesn't return to idle; errors go to the **ErrorSummary**.
- **Do** name the button's own action while it waits: "Connecting…" on Connect account, "Approving…" on Approve, "Disconnecting…" on Disconnect. "Saving…" is only for a save.
- **Do** expect the edge to stay while the pill waits: \`outline\` and \`inverse-outline\` keep their border, \`secondary\` and \`inverse\` their faint shadow edge. On success and error the shadow edge stays too; a border keeps its width, so the size stays, but is not drawn around the green or red pill.
- **Do** choose what sets that size. With a status at rest (\`status="idle"\` and \`statusLabels\`) the pill is as wide as its longest status, so the words always show. With a \`status\` only while it waits, it keeps the size it rests in: the words show where they fit beside the spinner, and a short button ("Save") shows the spinner alone. Screen readers hear the words either way.
- **Do** use \`status\` for form submit and async feedback; with \`icon\`, the status glyph morphs out of the icon. A polite status beside the pill announces every label but idle, so a status button says nothing when it mounts or swaps in.
- **Do** set \`external\` on a link to another site, and \`newTab\` only when leaving would lose the reader's work — never hand-write \`target\`, \`rel\`, or "(opens in a new tab)".
- **Do** set \`phone="md"\` on a small button inside a card: below 640px it takes the whole 44px size. Not in a card's header.
- **Do** keep rows of \`xs\` buttons 16px apart and rows of \`sm\` buttons 8px apart: on touch each takes taps in an unseen area 44px high.
- **Do** use \`count\` only for numeric notification badges on nav actions.
- **Don't** pass arbitrary nodes — no slots, no \`className\` for colors.
- **Don't** invent new button looks in app code — extend WMDS via ADR.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MultiStateBadge: Story = {
  name: "Pattern — submit / async",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Primary pattern for form submit and async actions. Control `status` from parent state after API response.",
        },
      },
      wmdsLayout: "centered",
      backgrounds: { default: "dark" },
    },
    `
import { useState } from "react";
import { Button, getNextButtonStatus, type ButtonStatus } from "@thewhatmatters/wmds";

export function SubmitForm() {
  const [status, setStatus] = useState<ButtonStatus>("idle");

  return (
    <Button status={status} onClick={() => setStatus(getNextButtonStatus(status))}>
      Send my request
    </Button>
  );
}
    `,
  ),
  render: function SubmitPattern() {
    const [status, setStatus] = useState<ButtonStatus>("idle");

    return (
      <Button
        status={status}
        onClick={() => setStatus(getNextButtonStatus(status))}
      >
        Send my request
      </Button>
    );
  },
};

export const PrimaryAction: Story = {
  name: "Pattern — primary action",
  parameters: storyCopySource(`
import { Button } from "@thewhatmatters/wmds";

<Button role="primary">Save changes</Button>
  `),
  args: { role: "primary", children: "Save changes" },
};

export const SecondaryAction: Story = {
  name: "Pattern — secondary action",
  parameters: storyCopySource(`
import { Button } from "@thewhatmatters/wmds";

<Button role="secondary">Cancel</Button>
  `),
  args: { role: "secondary", children: "Cancel" },
};

export const OutlineMono: Story = {
  name: "Pattern — outline mono",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Hairline outline, transparent fill, mono uppercase label, and a trailing accent square. size sm. endIcon is a Lucide glyph. The gallery intro action is Button role secondary, not this pattern.",
        },
      },
    },
    `
import { ArrowRight } from "lucide-react";
import { Button } from "@thewhatmatters/wmds";

<Button role="outline" size="sm" mono endIcon={<ArrowRight />}>
  See our work
</Button>
    `,
  ),
  args: {
    role: "outline",
    size: "sm",
    mono: true,
    children: "See our work",
  },
  render: (args) => (
    <Button {...args} endIcon={<ArrowRight />}>
      See our work
    </Button>
  ),
};

export const PlainEndArrow: Story = {
  name: "Pattern — plain end arrow",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`endIconAppearance=\"plain\"` draws `endIcon` as the glyph alone after the label: the label's colour, the leading `icon` size for the button's `size`, the pill's 8px gap. The default `square` keeps the accent square (**Pattern — outline mono**). Here on a link to another page in the app.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";
import { ArrowRight } from "lucide-react";

export function SeeKitLink({ name, href }: { name: string; href: string }) {
  return (
    <Button role="secondary" render={<a href={href} />} endIcon={<ArrowRight />} endIconAppearance="plain">
      {\`See \${name}\u2019s kit\`}
    </Button>
  );
}
`,
  ),
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button role="secondary" render={<a href="#noor" />} endIcon={<ArrowRight />} endIconAppearance="plain">
        {`See Noor\u2019s kit`}
      </Button>
      <Button role="primary" size="sm" endIcon={<ArrowRight />} endIconAppearance="plain">
        Continue
      </Button>
      <Button role="ghost" size="xs" endIcon={<ArrowRight />} endIconAppearance="plain">
        All posts
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = [...canvasElement.querySelectorAll<HTMLElement>("[data-end-icon='plain']")];
    await expect(buttons.length).toBe(3);
    for (const button of buttons) {
      // No accent square: the glyph's wrapper has no fill, and the glyph takes the label's colour.
      await expect(button.querySelector(".bg-accent")).toBeNull();
      const glyph = button.querySelector<SVGElement>("svg")!;
      await expect(getComputedStyle(glyph).color).toBe(getComputedStyle(button).color);
      // After the label.
      const label = button.querySelector("span:not([aria-hidden])")!;
      await expect(glyph.getBoundingClientRect().left).toBeGreaterThan(label.getBoundingClientRect().right);
    }
    // md: the leading icon size (16px).
    await expect(Math.round(buttons[0]!.querySelector("svg")!.getBoundingClientRect().width)).toBe(16);
  },
};

export const InverseAction: Story = {
  name: "Pattern — inverse action",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "White pill with brand text. Use it on a brand-navy field (**FooterReveal**). Brand text (`#011272`) on white (`#ffffff`) reports **15.8:1**. **FooterReveal** passes `type=\"button\"` and `onCtaClick`. Compose `render={<a href />}` when this control navigates.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

<Button role="inverse" size="lg">Start a project</Button>
    `,
  ),
  args: { role: "inverse", size: "lg", children: "Start a project" },
};

export const GhostAction: Story = {
  name: "Pattern — ghost action",
  parameters: storyCopySource(`
import { Button } from "@thewhatmatters/wmds";

<Button role="ghost">Learn more</Button>
  `),
  args: { role: "ghost", children: "Learn more" },
};

export const LinkRender: Story = {
  name: "Pattern — link",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Navigation that looks like an action: compose Button chrome onto a real anchor with `render`. Pill layout only; `disabled` becomes `aria-disabled`. Used by **SiteNav** links and header CTAs. Prose links stay **TextLink**.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

export function HeaderLinks() {
  return (
    <>
      <Button role="ghost" size="sm" render={<a href="/docs" />}>Docs</Button>
      <Button size="sm" render={<a href="/signup" />}>Get started</Button>
    </>
  );
}
    `,
  ),
  render: () => (
    <div className="flex items-center gap-2">
      <Button role="ghost" size="sm" render={<a href="#docs" />}>
        Docs
      </Button>
      <Button role="ghost" size="sm" render={<a href="#platform" />} aria-current="page">
        Platform
      </Button>
      <Button size="sm" render={<a href="#signup" />}>
        Get started
      </Button>
      <Button role="secondary" size="sm" disabled render={<a href="#soon" />}>
        Coming soon
      </Button>
    </div>
  ),
};

export const CopyButton: Story = {
  name: "Pattern — copy button",
  render: function CopyButtonRender() {
    const [status, setStatus] = useState<ButtonStatus>("idle");

    useEffect(() => {
      if (status !== "success" && status !== "error") return;
      const timer = window.setTimeout(() => setStatus("idle"), buttonStatusHoldMs);
      return () => window.clearTimeout(timer);
    }, [status]);

    async function copy() {
      try {
        await navigator.clipboard.writeText("# How we scope a brand sprint");
        setStatus("success");
      } catch {
        setStatus("error");
      }
    }

    return (
      <Button
        role="secondary"
        size="sm"
        icon={<Copy />}
        status={status}
        statusLabels={{ success: "Copied", error: "Couldn't copy" }}
        onClick={copy}
      >
        Copy for LLM
      </Button>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Copies text and confirms it. The Copy glyph morphs into the check and the label into \"Copied\"; a refused clipboard shows \"Couldn't copy\". Either holds for `buttonStatusHoldMs` (2s), then the button returns. A polite status beside the button reads the result; it is empty while idle.",
        },
      },
    },
    `
import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { Button, buttonStatusHoldMs, type ButtonStatus } from "@thewhatmatters/wmds";

export function CopyButton({ text, label }: { text: string; label: string }) {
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
      icon={<Copy />}
      status={status}
      statusLabels={{ success: "Copied", error: "Couldn't copy" }}
      onClick={copy}
    >
      {label}
    </Button>
  );
}
`,
  ),
};

export const ExternalLink: Story = {
  name: "Pattern — external link",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button role="secondary" size="sm" external render={<a href="https://x.com/intent/post?url=https%3A%2F%2Fwhatmatters.so" />}>
        Twitter/X
      </Button>
      <Button
        role="secondary"
        size="sm"
        external
        render={<a href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwhatmatters.so" />}
      >
        LinkedIn
      </Button>
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A pill link to another site. `external` shows the trailing icon **TextLink** uses and keeps the same tab (Links K9; `externalIcon={false}` drops the icon). `newTab` opts in to a new tab, a safe `rel` and the spoken \"(opens in a new tab)\".",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        role="secondary"
        size="sm"
        external
        render={<a href={"https://x.com/intent/post?url=" + encodedUrl + "&text=" + encodedTitle} />}
      >
        Twitter/X
      </Button>
      <Button
        role="secondary"
        size="sm"
        external
        render={<a href={"https://www.linkedin.com/sharing/share-offsite/?url=" + encodedUrl} />}
      >
        LinkedIn
      </Button>
    </div>
  );
}
`,
  ),
};

export const RowLayout: Story = {
  name: "Pattern — row",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Flat full-width ghost row for detail lines (TaskRows.Detail) and settings lists. Mutually exclusive with `icon`, `count`, and `status`.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

export function DueDateRow({ onOpenDatePicker }: { onOpenDatePicker: () => void }) {
  return (
    <Button role="ghost" layout="row" type="button" onClick={onOpenDatePicker}>
      <span>Due date</span>
      <span>Sep 12</span>
    </Button>
  );
}
    `,
  ),
  render: () => (
    <div className="max-w-md rounded-lg border border-border bg-surface p-3">
      <Button role="ghost" layout="row" type="button" onClick={() => undefined}>
        <span className={typographyClass("caption") + " text-muted"}>Due date</span>
        <span className={typographyClass("caption")}>Sep 12</span>
      </Button>
      <Button role="ghost" layout="row" type="button" onClick={() => undefined}>
        <span className={typographyClass("caption") + " text-muted"}>Assignee</span>
        <span className={typographyClass("caption")}>Alex</span>
      </Button>
    </div>
  ),
};

export const RowHug: Story = {
  name: "Pattern — row (hug)",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "\`width=\"hug\"\` sizes a ghost row to its content with a tight gap — an inline disclosure trigger such as **Thought for 4s** with a chevron. \`layout=\"row\"\` only; the default \`fill\` spans the container.",
        },
      },
    },
    `
import { ChevronDown } from "lucide-react";
import { Button } from "@thewhatmatters/wmds";

export function ThoughtToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <Button role="ghost" layout="row" width="hug" type="button" aria-expanded={open} onClick={onToggle}>
      <span>Thought for 4s</span>
      <ChevronDown className="size-4 stroke-current" strokeWidth={2} aria-hidden />
    </Button>
  );
}
    `,
  ),
  render: function RowHugRender() {
    const [open, setOpen] = useState(false);
    return (
      <Button role="ghost" layout="row" width="hug" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>Thought for 4s</span>
        <ChevronDown className="size-4 stroke-current" strokeWidth={2} aria-hidden />
      </Button>
    );
  },
};

export const SuggestionPills: Story = {
  name: "Pattern — suggestion pills",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Full-width follow-up suggestions: \`role=\"outline\"\` with \`emphasis=\"quiet\"\` (the \`border-border\` hairline) and \`align=\"start\"\` (left-aligned label). Width is layout, so \`className=\"w-full\"\` is fine.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

export function FollowUps({ items, onPick }: { items: string[]; onPick: (item: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <Button key={item} role="outline" emphasis="quiet" align="start" size="md" type="button" className="w-full" onClick={() => onPick(item)}>
          {item}
        </Button>
      ))}
    </div>
  );
}
    `,
  ),
  render: () => (
    <div className="flex max-w-md flex-col gap-2">
      {["What would the first release include?", "How long does a project like this take?", "Can you show similar work?"].map((item) => (
        <Button key={item} role="outline" emphasis="quiet" align="start" size="md" type="button" className="w-full" onClick={() => undefined}>
          {item}
        </Button>
      ))}
    </div>
  ),
};

export const DestructiveAction: Story = {
  name: "Pattern — destructive action",
  parameters: storyCopySource(`
import { Button } from "@thewhatmatters/wmds";

<Button role="destructive">Delete account</Button>
  `),
  args: { role: "destructive", children: "Delete account" },
};

export const WithIcon: Story = {
  name: "Pattern — with icon",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story: "Leading Lucide icon reinforces the label. Icon choice is app-specific; sizing is automatic.",
        },
      },
    },
    `
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@thewhatmatters/wmds";

export function ItemActions() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button role="primary" icon={<Plus strokeWidth={2} />}>
        New item
      </Button>
      <Button role="secondary" icon={<Pencil strokeWidth={2} />}>
        Edit
      </Button>
      <Button role="destructive" icon={<Trash2 strokeWidth={2} />}>
        Delete
      </Button>
    </div>
  );
}
    `,
  ),
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button role="primary" icon={<Plus strokeWidth={2} />}>
        New item
      </Button>
      <Button role="secondary" icon={<Pencil strokeWidth={2} />}>
        Edit
      </Button>
      <Button role="destructive" icon={<Trash2 strokeWidth={2} />}>
        Delete
      </Button>
    </div>
  ),
};

export const WithCount: Story = {
  name: "Pattern — with count",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story: "Trailing numeric count for inbox / notification nav actions only.",
        },
      },
    },
    `
import { Button } from "@thewhatmatters/wmds";

<Button role="primary" count={3}>
  Inbox
</Button>
    `,
  ),
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button role="primary" count={3}>
        Inbox
      </Button>
      <Button role="secondary" count={12}>
        Messages
      </Button>
    </div>
  ),
};

export const StatusStates: Story = {
  name: "Reference — status states",
  parameters: {
    docs: {
      description: {
        story: "Visual reference for each `status` value — use Pattern — submit / async in production.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button status="idle">Send my request</Button>
      <Button status="loading">Send my request</Button>
      <Button status="success">Send my request</Button>
      <Button status="error">Send my request</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Loading keeps the button's own fill at full strength: busy, not disabled (Y8).
    const sending = canvasElement.querySelector<HTMLElement>('button[data-status="loading"]')!;
    expect(sending).toHaveAttribute("aria-busy", "true");
    expect(getComputedStyle(sending).opacity).toBe("1");
  },
};

const waitingWords = [
  { role: "primary", label: "Connect account", loading: "Connecting…" },
  { role: "primary", label: "Approve", loading: "Approving…" },
  { role: "outline", label: "Disconnect", loading: "Disconnecting…" },
  { role: "secondary", label: "Save changes", loading: "Saving…" },
  { role: "secondary", label: "Save", loading: "Saving…" },
] as const;

export const WaitingWords: Story = {
  name: "Reference — the waiting word is the button's own action",
  parameters: {
    docs: {
      description: {
        story:
          "Each button at rest, and the same button while it waits. The word names its own action; \"Saving…\" is only for a save. The size and the edge stay. Where the word does not fit the spinner is alone, and the word is still the button's name and is announced.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      {waitingWords.map(({ role, label, loading }) => (
        <div key={label} className="flex items-center gap-4">
          <Button role={role}>{label}</Button>
          <WaitingButton role={role} loading={loading}>
            {label}
          </WaitingButton>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const waiting = () => [...canvasElement.querySelectorAll<HTMLElement>("[data-status=loading]")];
    await waitFor(() => expect(waiting()).toHaveLength(waitingWords.length), { timeout: 5000 });
    const rows = waiting();
    for (const [index, { loading }] of waitingWords.entries()) {
      expect(rows[index]).toHaveAccessibleName(loading);
      expect(rows[index].nextElementSibling).toHaveTextContent(loading);
      expect(rows[index].offsetWidth).toBe((rows[index].previousElementSibling as HTMLElement).offsetWidth);
    }
    // The accessibility check after the story reads colours: let the last fade end.
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
};

const statusLinks = [
  { label: "Connect account", end: "success", words: "Connected" },
  { label: "Connect calendar", end: "error", words: "Not connected" },
] as const;

export const LinkWithStatus: Story = {
  name: "Reference — a link with a status",
  parameters: {
    docs: {
      description: {
        story:
          "`render={<a href />}` with a `status` that starts on the press. The first press follows the link. The link then waits, succeeds or fails and rests again as the same element, so the focus stays on it. While it waits a press does nothing. The first one ends in success, the second in an error.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {statusLinks.map(({ label, end, words }) => (
        <StatusLink key={label} end={end} words={words}>
          {label}
        </StatusLink>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    // Every press that gets through and would follow the link. The page stays where it is.
    let followed = 0;
    const count = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      followed += 1;
      event.preventDefault();
    };
    window.addEventListener("click", count);
    try {
      for (const { label, end, words } of statusLinks) {
        const link = within(canvasElement).getByRole("link", { name: label });
        const width = link.offsetWidth;
        const same = () => {
          expect(link.isConnected).toBe(true);
          expect(link).toHaveFocus();
          expect(link.offsetWidth).toBe(width);
          expect(link.tabIndex).toBe(0);
        };
        followed = 0;
        link.focus();
        await userEvent.keyboard("{Enter}");
        expect(followed).toBe(1);
        await waitFor(() => expect(link).toHaveAttribute("data-status", "loading"));
        expect(await within(canvasElement).findByRole("link", { name: "Connecting…" })).toBe(link);
        expect(link).toHaveAttribute("aria-busy", "true");
        expect(link).toHaveAttribute("aria-disabled", "true");
        same();
        await userEvent.keyboard("{Enter}");
        await userEvent.click(link);
        expect(followed).toBe(1);
        await waitFor(() => expect(link).toHaveAttribute("data-status", end), { timeout: 5000 });
        // One label fades into the next, and both are there for a moment.
        await waitFor(() => expect(link).toHaveAccessibleName(words), { timeout: 5000 });
        expect(link).not.toHaveAttribute("aria-busy");
        expect(link).not.toHaveAttribute("aria-disabled");
        same();
        await waitFor(() => expect(link).not.toHaveAttribute("data-status"), { timeout: 5000 });
        await waitFor(() => expect(link).toHaveAccessibleName(label), { timeout: 5000 });
        same();
      }
    } finally {
      window.removeEventListener("click", count);
    }
    // The accessibility check after the story reads colours: let the last fade end.
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
};

/** Takes its status on the press, as a link to a slow page does, then ends and rests again. */
function StatusLink({ end, words, children }: { end: "success" | "error"; words: string; children: string }) {
  const [status, setStatus] = useState<ButtonStatus>();
  useEffect(() => {
    if (status == null) return;
    const timer = window.setTimeout(() => setStatus(status === "loading" ? end : undefined), buttonStatusHoldMs);
    return () => window.clearTimeout(timer);
  }, [status, end]);
  return (
    <Button
      render={<a href="#connect" />}
      status={status}
      statusLabels={{ loading: "Connecting…", [end]: words }}
      onClick={() => setStatus("loading")}
    >
      {children}
    </Button>
  );
}

/** Rests first, then waits, as in an app: the button keeps the size it rests in. */
function WaitingButton({ role, loading, children }: { role: ButtonRole; loading: string; children: string }) {
  const [waits, setWaits] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaits(true), 50);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <Button role={role} status={waits ? "loading" : undefined} statusLabels={{ loading }}>
      {children}
    </Button>
  );
}

export const Sizes: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story: "`xs` 28px (a card's header), `sm` 36px (inside a card), `md` 44px (a dialog, a phone), `lg` 48px (the one main action). Side padding 12, 14, 18 and 28px; text 12, 14, 14 and 16px. On touch `xs` and `sm` take taps 44px high. `phone=\"md\"` draws the whole 44px size below 640px. Beside other controls: **Foundations → Cluster**.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WrapInNarrowButton: Story = {
  name: "Reference — a label that wraps in a narrow button",
  parameters: {
    docs: {
      description: {
        story:
          "`wrap`: in a narrow button (a phone at 200% text) the side padding gives way and the label wraps between words, centred, instead of breaking inside a word or being cut, in balanced lines. The size's height stays the least height. Both at 176px. At 200% text the default's side padding grows with the text and leaves a word too little room, so it breaks inside the word; `wrap` gives up the padding first (the interaction test at 320px checks it).",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-start gap-4">
      <div className="w-44">
        <Button size="lg">Work with Demo Studio</Button>
      </div>
      <div className="w-44">
        <Button size="lg" wrap>
          Work with Demo Studio
        </Button>
      </div>
    </div>
  ),
};

export const WrapStatusInNarrowButton: Story = {
  name: "Reference — a status label that wraps in a narrow button",
  parameters: {
    docs: {
      description: {
        story:
          "`wrap` with `status`: every status label wraps between words, and the button keeps one size through all of them (the tallest label's). A status with a word that does not fit beside its spinner, check or cross shows that glyph alone, centred; the button is still named by the words, and they are announced. All at 128px. In a button wide enough for its labels, `wrap` changes nothing.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-start gap-4">
      {(["idle", "loading", "success", "error"] as const).map((status) => (
        <div key={status} className="w-32">
          <Button
            size="lg"
            wrap
            status={status}
            statusLabels={{ loading: "Sending your code…", success: "Code sent", error: "Try again" }}
            className="w-full"
          >
            Email me a code
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  name: "Reference — disabled",
  render: () => (
    <div className="flex flex-col items-start gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled disabledReason="Add a date to send the request">
          Send request
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {buttonRoles
          .filter((role) => !role.startsWith("inverse"))
          .map((role) => (
            <Button key={role} role={role} disabled>
              {role}
            </Button>
          ))}
      </div>
      {/* The inverse roles sit on the brand field. */}
      <div className="flex flex-wrap gap-2 rounded-[var(--radius-surface)] bg-brand p-4">
        <Button role="inverse" disabled>
          inverse
        </Button>
        <Button role="inverse-outline" disabled>
          inverse-outline
        </Button>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Avoid it: prefer an enabled button that explains the error on submit. When one is needed, `disabled` keeps the button in the tab order (`aria-disabled`), ignores presses, and dims it to 70% with no hover or press feedback; every role's label stays at 3:1 or more. `disabledReason` shows why beside it and is read with it.",
      },
    },
  },
};

export const TokenCheck: Story = {
  name: "Reference — primary token",
  args: { role: "primary", children: "Send my request" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /send my request/i });
    await expect(getComputedStyle(button).backgroundColor).toBe("rgb(57, 72, 92)");
  },
};
