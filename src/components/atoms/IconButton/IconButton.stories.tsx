import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ImageIcon, Maximize2, Pencil, Plus, Settings, ThumbsDown, ThumbsUp, Trash2, Wrench, X } from "lucide-react";
import { Card, cardTitleClasses } from "../../molecules/Card/Card";
import { Badge } from "../Badge/Badge";
import { Band } from "../Band/Band";
import { Media } from "../Media/Media";
import { IconButton, buttonRoles } from "./IconButton";
import { iconButtonToolbarGroupClasses } from "./iconButtonStyles";
import { withStoryCopySource } from "../../../lib/storyCopySource";

const meta = {
  title: "Components/Button/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  argTypes: {
    role: { control: "select", options: [...buttonRoles] },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    fab: { control: "boolean" },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
    icon: { control: false },
    onClick: { action: "clicked" },
  },
  args: {
    "aria-label": "Settings",
    role: "ghost",
    size: "md",
    fab: false,
    loading: false,
    disabled: false,
    icon: <Settings strokeWidth={2} />,
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

**Prescribed patterns** — icon only, no visible text. If the action is not obvious from the icon, use **Button** with a label instead.

| Pattern | Props |
|---------|--------|
| **Toolbar group** | ghost \`IconButton\`s in the pill shell (\`iconButtonToolbarGroupClasses\`) |
| **FAB** | \`fab\` + \`aria-label\` |
| **With tooltip** | \`title\` (defaults to \`aria-label\`) |
| **Async** | \`loading\` + \`aria-label\` |
| **Toggle** | \`pressed\` + \`aria-label\` — on/off state such as a vote; the pressed fill and a filled glyph while on |
| **Muted edit pencil** | \`tone="muted"\` (ghost) — the glyph in the secondary text colour at rest, the ink on hover and press; an always-visible edit control beside content |
| **On a picture** | \`emphasis="surface"\` — the surface circle and ink of the icon **Badge**, in every theme, with a focus ring that shows on any photo. \`size="2xs"\` is the 24px open sign with a 44 × 44px target; \`sm\` (36px) is **Carousel**'s arrows |
| **Inset dismiss** | \`inset\` + \`size="sm" \\| "md" \\| "lg"\` — removable Chip trailing × |

Circular icon-only hit target; \`md\` is 44×44px (ADR-0003). \`xs\` / \`sm\` / \`md\` are the cluster tiers of the same names — see **Foundations → Cluster** (ADR-0011).

## Best practices

- **Do** make \`aria-label\` specific — "Delete conversation", not just "Delete".
- **Do** set \`title\` when the icon alone is ambiguous for sighted users.
- **Do** set \`phone="md"\` on a small one inside a card: below 640px it is 44px. Not in a card's header.
- **Do** leave at least 8px between an \`xs\` or \`sm\` one and a control that is not its direct neighbour (inside a labelled field, or two or more wrappers deep). On touch its area is up to 8px larger than the button on each side. It stops at the button's edge only beside a control right next to it, or one in a single wrapper.
- **Do** place an open sign (\`size="2xs"\`) 10px in from the picture's corner, so its 44px target ends at the edge, and pass \`title=""\` when its name is a whole sentence.
- **Don't** use a **Badge** as a button: \`iconOnly\` is a sign with no action. The same circle that opens something is this one.
- **Do** use \`ghost\` in dense toolbars.
- **Do** use \`tone="muted"\` for an edit control that is always on screen beside the content it edits, so it doesn't outweigh it. Keep \`size="md"\` (44px) where it is the only way in.
- **Do** keep a toggle's \`aria-label\` the same when it is pressed — \`aria-pressed\` carries the state.
- **Don't** use IconButton when the action needs visible text — use \`Button\`.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Toolbar: Story = {
  name: "Pattern — toolbar group",
  parameters: {
    docs: {
      description: {
        story:
          "Ghost icon buttons in a pill shell — use for compact action clusters (card headers, row actions). Not a separate molecule yet; copy this pattern or ask for `IconButtonGroup` if it ships in three or more places.",
      },
    },
  },
  render: () => (
    <div role="toolbar" aria-label="Item actions" className={iconButtonToolbarGroupClasses}>
      <IconButton icon={<Pencil strokeWidth={2} />} aria-label="Edit item" title="Edit item" />
      <IconButton icon={<Trash2 strokeWidth={2} />} aria-label="Delete conversation" title="Delete conversation" role="ghost" />
      <IconButton icon={<Settings strokeWidth={2} />} aria-label="Open settings" title="Settings" />
    </div>
  ),
};

export const InsetDismiss: Story = {
  name: "Pattern — inset dismiss",
  parameters: {
    docs: {
      description: {
        story:
          "Compact ghost dismiss — pairs with **Chip** `onRemove` (trailing ×). Use `inset` so hit targets match chip innards.",
      },
    },
  },
  render: () => (
    <div className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 shadow-hairline">
      <span className="text-sm text-fg">78701</span>
      <IconButton
        inset
        size="md"
        role="ghost"
        icon={<X strokeWidth={2} />}
        aria-label="Remove 78701"
        title="Remove 78701"
      />
    </div>
  ),
};

export const Fab: Story = {
  name: "Pattern — FAB",
  parameters: {
    docs: {
      description: {
        story: "Floating action button — primary fill with elevated shadow.",
      },
    },
    wmdsLayout: "centered",
  },
  render: () => (
    <IconButton
      fab
      icon={<Plus strokeWidth={2.5} />}
      aria-label="Create item"
      title="Create item"
    />
  ),
};

export const WithTooltip: Story = {
  name: "Pattern — with tooltip",
  parameters: {
    docs: {
      description: {
        story: "`title` provides a native tooltip on hover — use when the icon needs a sighted hint.",
      },
    },
  },
  args: {
    icon: <Wrench strokeWidth={2} />,
    "aria-label": "Configure workspace",
    title: "Configure workspace",
    role: "secondary",
  },
};

export const MutedEditPencil: Story = {
  name: "Pattern — muted edit pencil",
  parameters: {
    docs: {
      description: {
        story:
          "`tone=\"muted\"` on the ghost role draws the glyph in the secondary text colour (the grey of a card's sub text) so an always-visible edit pencil sits quietly beside its content. Hover and press bring the ink and the usual ghost fills; keyboard focus has the ring. `md` keeps the 44px box with a 16px glyph.",
      },
    },
  },
  render: () => (
    <div className="flex max-w-[28rem] flex-col gap-4">
      {[
        { label: "Intro", text: "I make slow food videos from a small kitchen in Austin." },
        { label: "Rates", text: "Reels from $450, stories from $150." },
      ].map((item) => (
        <div key={item.label} className="flex items-start justify-between gap-3 rounded-[var(--radius-card-shell)] bg-surface p-4 shadow-soft-card">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="type-label text-fg">{item.label}</p>
            <p className="type-supporting text-muted">{item.text}</p>
          </div>
          <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit ${item.label.toLowerCase()}`} className="-me-2 -mt-2" />
        </div>
      ))}
    </div>
  ),
};

export const MutedOnSurfaces: Story = {
  name: "Reference — muted tone on surfaces",
  parameters: {
    docs: {
      description: {
        story:
          "The muted pencil on the page, on a card and on an inverse card, beside the default ghost. The secondary text colour holds at least 3:1 against each surface in light, dark and the kit themes.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[
        { name: "Page", attrs: {}, surface: "bg-body" },
        { name: "Card", attrs: {}, surface: "bg-surface shadow-soft-card" },
        { name: "Inverse card", attrs: { "data-tone": "inverse", "data-theme": "dark" }, surface: "bg-surface" },
      ].map((item) => (
        <div key={item.name} {...item.attrs} className={`flex items-center gap-2 rounded-[var(--radius-card-shell)] p-4 text-fg ${item.surface}`} data-surface={item.name}>
          <span className="type-supporting text-muted">{item.name}</span>
          <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit on ${item.name.toLowerCase()}`} />
          <IconButton icon={<Pencil />} aria-label={`Edit on ${item.name.toLowerCase()}, default tone`} />
        </div>
      ))}
    </div>
  ),
};

const inverseSurfaceThemes = [
  { theme: "light", label: "Light" },
  { theme: "dark", label: "Dark" },
  { theme: "paper", label: "Paper" },
  { theme: "studio", label: "Studio" },
  { theme: "report", label: "Report" },
  { theme: "pitchkit", label: "Pitchkit" },
] as const;

export const MutedOnInverseSurfaces: Story = {
  name: "Reference — muted tone on inverse surfaces",
  parameters: {
    docs: {
      description: {
        story:
          "The muted pencil takes its ink from the surface it sits on: an inverse card (Paper's dark Rates card), a field card (Studio's amber Rates card), an inverse **Band** and a `data-theme=\"dark\"` scope, in each theme. It is the surface's muted text colour, a step under its own ink, and holds at least 3:1 against each.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-3">
      {inverseSurfaceThemes.map(({ theme, label }) => (
        <div key={theme} data-theme={theme} className="grid gap-3 bg-body p-4 text-fg md:grid-cols-2 lg:grid-cols-4">
          <Card variant="outlined" tone="inverse" padding="md">
            <div className="flex items-center justify-between gap-2">
              <h3 className={cardTitleClasses}>{label} · inverse card</h3>
              <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit rates, ${label} inverse card`} />
            </div>
          </Card>
          <Card variant="outlined" tone="field" padding="md">
            <div className="flex items-center justify-between gap-2">
              <h3 className={cardTitleClasses}>{label} · field card</h3>
              <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit rates, ${label} field card`} />
            </div>
          </Card>
          <div className="min-w-0 overflow-hidden rounded-[var(--radius-surface-sm)]">
            <Band tone="inverse" spacing="none" as="div" className="h-full">
              <div className="col-span-full flex items-center justify-between gap-2 py-4">
                <span className="type-supporting">{label} · inverse band</span>
                <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit, ${label} inverse band`} />
              </div>
            </Band>
          </div>
          <div data-theme="dark" className="flex items-center justify-between gap-2 rounded-[var(--radius-surface-sm)] bg-body p-4 text-fg">
            <span className="type-supporting">{label} · dark scope</span>
            <IconButton tone="muted" icon={<Pencil />} aria-label={`Edit, ${label} dark scope`} />
          </div>
        </div>
      ))}
    </div>
  ),
};

export const OpenSign: Story = {
  name: "Pattern — open sign on a picture",
  render: () => (
    <div className="relative w-56">
      <Media src="/sample/media-dish.svg" alt="A plated salad" ratio="4/5" />
      <IconButton
        emphasis="surface"
        size="2xs"
        className="absolute bottom-2.5 left-2.5"
        icon={<Maximize2 strokeWidth={2} />}
        aria-label="Open post 1: A plated salad"
        aria-haspopup="dialog"
        title=""
      />
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A real button that looks like the 24px icon **Badge** beside it: the surface circle in every theme, a 14px glyph, and a 44 × 44px target for a mouse and a finger. 10px in from the corner the target ends at the picture's edge. `aria-label` says what it opens.",
        },
      },
    },
    `
import { Maximize2 } from "lucide-react";
import { IconButton, Media } from "@thewhatmatters/wmds";

export interface PostPictureProps {
  src: string;
  alt: string;
  /** "Open post 1: Five breakfast tacos". */
  openLabel: string;
  onOpen: () => void;
}

export function PostPicture({ src, alt, openLabel, onOpen }: PostPictureProps) {
  return (
    <div className="relative w-56">
      <Media src={src} alt={alt} ratio="4/5" />
      <IconButton
        emphasis="surface"
        size="2xs"
        className="absolute bottom-2.5 left-2.5"
        icon={<Maximize2 strokeWidth={2} />}
        aria-label={openLabel}
        aria-haspopup="dialog"
        title=""
        onClick={onOpen}
      />
    </div>
  );
}
`,
  ),
};

export const OpenSignThemes: Story = {
  name: "Reference — open sign in every theme",
  parameters: { docs: { disable: true } },
  render: () => (
    <div className="flex max-w-3xl flex-wrap gap-4">
      {["light", "dark", "soft", "paper", "studio", "report", "pitchkit"].map((theme) => (
        <div key={theme} data-theme={theme} className="flex w-40 flex-col gap-2 bg-body p-3 text-fg">
          <p className="type-supporting">{theme}</p>
          <div className="relative">
            <Media src="/sample/media-dish.svg" alt="" ratio="1/1" />
            <Badge iconOnly size="md" emphasis="surface" icon={<ImageIcon strokeWidth={2} />} label="Feed post" className="absolute top-2.5 right-2.5" />
            <IconButton
              emphasis="surface"
              size="2xs"
              className="absolute bottom-2.5 left-2.5"
              icon={<Maximize2 strokeWidth={2} />}
              aria-label={`Open the post, ${theme}`}
              title=""
            />
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Toggle: Story = {
  name: "Pattern — toggle",
  parameters: {
    docs: {
      description: {
        story:
          "`pressed` makes a toggle: it sets `aria-pressed` and, while on, shows the pressed fill and fills the glyph — pick a glyph that reads filled, such as a thumb, star, or bookmark. Here two votes where only one can be on, and pressing the active one clears it. The label stays the same in both states.",
      },
    },
  },
  render: function ToggleRender() {
    const [vote, setVote] = useState<"up" | "down" | null>("up");
    return (
      <div className="flex items-center gap-1">
        <IconButton
          size="sm"
          icon={<ThumbsUp />}
          aria-label="Mark this reply helpful"
          pressed={vote === "up"}
          onClick={() => setVote((current) => (current === "up" ? null : "up"))}
        />
        <IconButton
          size="sm"
          icon={<ThumbsDown />}
          aria-label="Mark this reply not helpful"
          pressed={vote === "down"}
          onClick={() => setVote((current) => (current === "down" ? null : "down"))}
        />
      </div>
    );
  },
};

export const AsyncLoading: Story = {
  name: "Pattern — async",
  parameters: {
    docs: {
      description: {
        story: "Spinner replaces icon while an action is in flight.",
      },
    },
  },
  render: function AsyncIconButton() {
    const [loading, setLoading] = useState(false);

    return (
      <IconButton
        icon={<Trash2 strokeWidth={2} />}
        aria-label="Delete conversation"
        title="Delete conversation"
        role="destructive"
        loading={loading}
        onClick={() => {
          setLoading(true);
          window.setTimeout(() => setLoading(false), 1500);
        }}
      />
    );
  },
};

export const Roles: Story = {
  name: "Reference — roles",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton icon={<Settings strokeWidth={2} />} aria-label="Primary settings" role="primary" />
      <IconButton icon={<Settings strokeWidth={2} />} aria-label="Secondary settings" role="secondary" />
      <IconButton icon={<Settings strokeWidth={2} />} aria-label="Ghost settings" role="ghost" />
      <IconButton icon={<Trash2 strokeWidth={2} />} aria-label="Delete conversation" role="destructive" />
    </div>
  ),
};

export const Sizes: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story: "`xs` (28px) / `sm` (36px) / `md` (44px) are the cluster tiers of the same names. `lg` is extended (FAB). On touch `xs` and `sm` take taps in 44 × 44px, less on a side with another control right beside it. `phone=\"md\"` draws the 44px size below 640px.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-end gap-3">
      <IconButton size="xs" icon={<Plus strokeWidth={2} />} aria-label="Extra small add" />
      <IconButton size="sm" icon={<Plus strokeWidth={2} />} aria-label="Small add" />
      <IconButton size="md" icon={<Plus strokeWidth={2} />} aria-label="Medium add" />
      <IconButton size="lg" icon={<Plus strokeWidth={2} />} aria-label="Large add" />
    </div>
  ),
};

export const TapArea: Story = {
  name: "Reference — tap area on touch",
  parameters: {
    docs: {
      description: {
        story:
          "On a touch screen `xs` (28px) and `sm` (36px) are drawn the same and take taps in an unseen 44 × 44px area. On a side with a button, link, field or **Chip** right beside it the area stops at the button's edge, so neither takes the other's taps. Leave 8px to a control that is deeper in the page than that. Keep rows of `xs` 16px apart and rows of `sm` 8px apart.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col items-start gap-4 p-4">
      {([["xs", "extra small"], ["sm", "small"]] as const).map(([size, label]) => (
        <div key={size} className="flex flex-col items-start gap-4">
          <div className="flex">
            <IconButton size={size} role="secondary" icon={<Plus strokeWidth={2} />} aria-label={`Add, ${label}`} />
          </div>
          <div className="flex gap-1">
            <IconButton size={size} role="secondary" icon={<Pencil strokeWidth={2} />} aria-label={`Edit, ${label}`} />
            <IconButton size={size} role="secondary" icon={<Trash2 strokeWidth={2} />} aria-label={`Delete, ${label}`} />
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  name: "Reference — disabled",
  args: {
    disabled: true,
    "aria-label": "Unavailable action",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Reference only. Don't disable icon buttons (Buttons rule U6): an icon button has nowhere to show the reason. Hide the action while it isn't available, or keep it enabled and explain on press with a toast or inline message.",
      },
    },
  },
};
