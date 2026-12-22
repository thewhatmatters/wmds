import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Calendar, Check, CircleCheck, Tag, X } from "lucide-react";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { lockedViewportStory } from "../../../lib/viewports";
import { Button } from "../Button/Button";
import { Badge, badgeVariants, type BadgeVariant } from "./Badge";

const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "select", options: [...badgeVariants] },
    size: { control: "select", options: ["sm", "md"] },
    emphasis: { control: "select", options: ["solid", "muted", "outline", "surface"] },
    mono: { control: "boolean" },
    render: { control: false },
    count: { control: "number" },
    icon: { control: false },
    avatar: { control: false },
    iconOnly: { control: "boolean" },
    status: { control: "select", options: ["active", "idle", "success", "failed", "warning"] },
    dot: { control: "boolean" },
    children: { control: "text" },
  },
  args: {
    children: "Label",
    variant: "neutral",
    size: "sm",
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

**Three prescribed patterns** — pick one story, copy the code. Not a composable slot API.

| Pattern | Props |
|---------|--------|
| **Status label** | \`variant\` + label |
| **Status pill** | \`status\` (\`active\` \\| \`idle\` \\| \`success\` \\| \`failed\` \\| \`warning\`) + label. \`dot\` pulses on \`active\`. \`icon\` for cadence and freshness |
| **Muted label** | \`emphasis="muted"\` + \`variant\` + label |
| **Outline tag** | \`emphasis="outline"\` + \`mono\` — hairline, transparent fill, mono caps (authors, categories) |
| **Over a photo** | \`emphasis="surface"\` — surface fill, ink text, a 3:1 edge; a rank on a thumbnail, in light and dark |
| **Tag link** | \`render={<a href />}\` — a tag that navigates (a category to the filtered list) |
| **Count** | \`count\` + \`variant\` |
| **With icon** | \`icon\` (Lucide) + \`variant\` + label |
| **With avatar** | \`avatar={{ src, alt }}\` + \`variant\` + label — round **Avatar**, sized to the badge |
| **Icon only** | \`iconOnly\` + \`icon\` + \`variant\` — **TaskRows** leading done/failed |

Solid semantic fills for status and category labels. **Variants:** \`neutral\` (categories), \`info\`, \`success\`, \`warning\`, \`destructive\` (errors and irreversible outcomes).

## Best practices

- **Do** badge states that need attention — errors, warnings, follow-up items.
- **Do** keep labels to one or two words; use surrounding text for detail.
- **Do** use \`status\` for a run, a cadence ("Every 2 days"), or freshness ("Last checked 1d ago"). The pill is cluster height and tabular.
- **Do** pair **Status** \`variant="dot"\` beside a label in a list row. The status pill paints its own 8px dot — do not nest **Status** inside **Badge**.
- **Don't** badge every healthy row — if all items show green "Active", none stand out.
- **Don't** use a plain badge for dates. Cadence and freshness go on a \`status="idle"\` pill; other dates stay supporting text.
- **Don't** make badges clickable for actions — use **Button**. A tag that navigates (a category, an author) composes onto a link with \`render={<a href />}\`.
- **Don't** use badges as decoration. The one sanctioned decorative use is inline emphasis in a marketing hero — **Components/HeroTileStack → Pattern — marketing hero**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StatusLabel: Story = {
  name: "Pattern — status label",
  args: {
    children: "Active",
    variant: "success",
  },
};

const statusPillCopySource = `
import { Badge } from "@thewhatmatters/wmds";
import { Calendar, CircleCheck } from "lucide-react";

export function RoutineStatus() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge status="active" dot>
        Active
      </Badge>
      <Badge status="idle" icon={<Calendar strokeWidth={2} />}>
        Every 2 days
      </Badge>
      <Badge status="idle" icon={<CircleCheck strokeWidth={2} />}>
        Last checked 1d ago
      </Badge>
      <Badge status="success" dot>
        Succeeded
      </Badge>
      <Badge status="failed" dot>
        Failed
      </Badge>
      <Badge status="warning" dot>
        Needs a look
      </Badge>
    </div>
  );
}
`;

export const StatusPill: Story = {
  name: "Pattern — status pill",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            'Run state, cadence, and freshness. `active` is the brand-tint pill and its dot pulses. `idle` carries a Lucide icon for schedule or last-checked. Figures are tabular. Cluster height, so the pill sits with Chip.',
        },
      },
    },
    statusPillCopySource,
  ),
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge status="active" dot>
        Active
      </Badge>
      <Badge status="idle" icon={<Calendar strokeWidth={2} />}>
        Every 2 days
      </Badge>
      <Badge status="idle" icon={<CircleCheck strokeWidth={2} />}>
        Last checked 1d ago
      </Badge>
      <Badge status="success" dot>
        Succeeded
      </Badge>
      <Badge status="failed" dot>
        Failed
      </Badge>
      <Badge status="warning" dot>
        Needs a look
      </Badge>
    </div>
  ),
};

export const SemanticVariants: Story = {
  name: "All variants",
  parameters: {
    docs: {
      description: {
        story: "Solid semantic fills — one variant per tone.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {(badgeVariants as readonly BadgeVariant[]).map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant === "destructive" ? "Failed" : variant.charAt(0).toUpperCase() + variant.slice(1)}
        </Badge>
      ))}
    </div>
  ),
};

const withAvatarCopySource = `
import { Badge } from "@thewhatmatters/wmds";

export function BadgeWithAvatar() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge
        variant="info"
        size="sm"
        emphasis="muted"
        avatar={{ src: "/hero-badges/globe.svg", alt: "Illustrated globe" }}
      >
        online
      </Badge>
      <Badge
        variant="info"
        size="md"
        emphasis="muted"
        avatar={{ src: "/hero-badges/eye.svg", alt: "Illustrated eye" }}
      >
        impossible to ignore
      </Badge>
    </div>
  );
}
`.trim();

export const WithAvatar: Story = {
  name: "Pattern — with avatar",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Leading round Avatar, sized to the badge: sm is 20px, md is 24px. Mutually exclusive with icon. Pass alt=\"\" when the badge label already speaks the word. The globe and eye files in public/hero-badges/ are playful placeholders.",
        },
      },
    },
    withAvatarCopySource,
  ),
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge
        variant="info"
        size="sm"
        emphasis="muted"
        avatar={{ src: "/hero-badges/globe.svg", alt: "Illustrated globe" }}
      >
        online
      </Badge>
      <Badge
        variant="info"
        size="md"
        emphasis="muted"
        avatar={{ src: "/hero-badges/eye.svg", alt: "Illustrated eye" }}
      >
        impossible to ignore
      </Badge>
    </div>
  ),
};

export const WithIcon: Story = {
  name: "Pattern — with icon",
  parameters: {
    docs: {
      description: {
        story: "Leading Lucide icon — same padding shell as the label pattern at each size.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="info" size="sm" icon={<Tag />}>
        Engineering
      </Badge>
      <Badge variant="info" size="md" icon={<Tag />}>
        Engineering
      </Badge>
    </div>
  ),
};

export const MutedEmphasis: Story = {
  name: "Pattern — muted emphasis",
  parameters: {
    docs: {
      description: {
        story: "Soft semantic fills — **TaskRows** trailing completed/failed copy.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success" emphasis="muted">
        Completed
      </Badge>
      <Badge variant="destructive" emphasis="muted">
        Failed
      </Badge>
      <Badge variant="info" emphasis="muted">
        In review
      </Badge>
    </div>
  ),
};

export const OutlineTags: Story = {
  name: "Pattern — outline tags",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge emphasis="outline" mono>
        Randy Lee
      </Badge>
      <Badge emphasis="outline" mono render={<a href="#guides" />}>
        Guides
      </Badge>
      <Badge emphasis="outline" mono render={<a href="#design-systems" />}>
        Design systems
      </Badge>
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Hairline outline tags in mono caps. The author is a label; each category is a link to the filtered list — hover underlines it, and the focus ring and a 44px-tall hit area come with `render`.",
        },
      },
    },
    `
import { Badge } from "@thewhatmatters/wmds";

export interface PostTag {
  label: string;
  href: string;
}

export function PostTags({ author, categories }: { author: string; categories: PostTag[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge emphasis="outline" mono>
        {author}
      </Badge>
      {categories.map((category) => (
        <Badge key={category.href} emphasis="outline" mono render={<a href={category.href} />}>
          {category.label}
        </Badge>
      ))}
    </div>
  );
}
`,
  ),
};

interface RankedPost {
  id: string;
  title: string;
  image: string;
}

/** Live mirror of the Show code below. */
function FeaturedRanks({ posts }: { posts: RankedPost[] }) {
  return (
    <ol className="grid grid-cols-3 gap-3">
      {posts.map((post, index) => (
        <li key={post.id} className="relative">
          <img src={post.image} alt={post.title} className="aspect-square w-full rounded-[var(--radius-card-body)] object-cover" />
          <Badge size="xs" emphasis="surface" mono className="absolute start-2 top-2">
            {`#${index + 1}`}
          </Badge>
        </li>
      ))}
    </ol>
  );
}

const rankedPosts: RankedPost[] = [
  { id: "studio", title: "Studio shelf in morning light", image: "/sample/media-light.svg" },
  { id: "patio", title: "Patio lunch", image: "/sample/media-patio.svg" },
  { id: "room", title: "Dining room at night", image: "/sample/media-room.svg" },
];

export const OverAPhoto: Story = {
  name: "Pattern — rank over a photo",
  render: () => (
    <div className="w-full max-w-md">
      <FeaturedRanks posts={rankedPosts} />
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`emphasis=\"surface\"` is the surface fill with ink text and a 3:1 `border-control` edge, so the pill holds on any photo: the fill carries the text (4.5:1 or more), the edge keeps its shape on a light photo, in light and dark. `size=\"xs\"` `mono` is the rank on a featured post's thumbnail; place it with `className` (layout only).",
        },
      },
    },
    `
import { Badge } from "@thewhatmatters/wmds";

export interface RankedPost {
  id: string;
  title: string;
  image: string;
}

export function FeaturedRanks({ posts }: { posts: RankedPost[] }) {
  return (
    <ol className="grid grid-cols-3 gap-3">
      {posts.map((post, index) => (
        <li key={post.id} className="relative">
          <img src={post.image} alt={post.title} className="aspect-square w-full rounded-[var(--radius-card-body)] object-cover" />
          <Badge size="xs" emphasis="surface" mono className="absolute start-2 top-2">
            {\`#\${index + 1}\`}
          </Badge>
        </li>
      ))}
    </ol>
  );
}
`,
  ),
};

const phoneViewport = lockedViewportStory("mobile");

/** The lightest a photo gets: the edge has to hold 3:1 on it. */
const lightestPhoto = [255, 255, 255];

export const OverAPhotoPhone: Story = {
  name: "Reference — surface over photos at 390, light and dark",
  globals: phoneViewport.globals,
  parameters: {
    ...phoneViewport.parameters,
    docs: {
      ...phoneViewport.parameters.docs,
      description: {
        story:
          "`emphasis=\"surface\"` over a white photo, a mid photo and a dark one, light and dark, with each size and variant over the white photo.",
      },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-6">
      {(["light", "dark"] as const).map((scheme) => (
        <section
          key={scheme}
          data-testid={scheme}
          data-theme={scheme === "dark" ? "dark" : undefined}
          className="flex flex-col gap-4 bg-body p-4 text-fg"
        >
          <FeaturedRanks posts={rankedPosts} />
          <div className="relative overflow-hidden rounded-[var(--radius-card-body)]">
            <img src="/sample/media-light.svg" alt="" className="absolute inset-0 size-full object-cover" />
            <div className="relative flex flex-col gap-2 p-3">
              {(["xs", "sm", "md"] as const).map((size) => (
                <div key={size} className="flex flex-wrap items-center gap-2">
                  {badgeVariants.map((variant) => (
                    <span key={variant} data-testid={`surface-${size}-${variant}`} className="inline-flex">
                      <Badge size={size} variant={variant} emphasis="surface">
                        {variant === "neutral" ? "#1" : variant}
                      </Badge>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const scheme of ["light", "dark"]) {
      const panel = canvasElement.querySelector<HTMLElement>(`[data-testid="${scheme}"]`)!;
      const badges = [
        ...panel.querySelectorAll<HTMLElement>("li [data-emphasis='surface']"),
        ...panel.querySelectorAll<HTMLElement>("[data-testid^='surface-'] > *"),
      ];
      await expect(badges.length).toBe(3 + 3 * badgeVariants.length);
      for (const badge of badges) {
        const style = getComputedStyle(badge);
        const fill = rgbOf(style.backgroundColor);
        // The fill is opaque, so the photo never shows through the text.
        await expect(style.backgroundColor).not.toMatch(/rgba\(.*,\s*0(\.\d+)?\)$/);
        // Ink on the fill: AA, 4.5:1.
        await expect(contrastOf(rgbOf(style.color, `rgb(${fill.join(",")})`), fill)).toBeGreaterThanOrEqual(4.5);
        // A 1px edge that holds 3:1 on the lightest photo.
        await expect(style.borderTopWidth).toBe("1px");
        await expect(contrastOf(rgbOf(style.borderTopColor), lightestPhoto)).toBeGreaterThanOrEqual(3);
      }
      // The rank is the 16px xs pill in mono caps.
      const rank = panel.querySelector<HTMLElement>("li [data-emphasis='surface']")!;
      await expect(Math.round(rank.getBoundingClientRect().height)).toBe(16);
      await expect(getComputedStyle(rank).fontFamily).toMatch(/mono/i);
    }
  },
};

export const IconOnly: Story = {
  name: "Pattern — icon only",
  parameters: {
    docs: {
      description: {
        story: "22px circular outcome marks — **TaskRows** leading column for done/failed.",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-3">
      <Badge variant="success" icon={<Check strokeWidth={3.5} />} iconOnly />
      <Badge variant="destructive" icon={<X strokeWidth={3.5} />} iconOnly />
    </div>
  ),
};

export const StatusLabels: Story = {
  name: "Status labels in context",
  parameters: {
    docs: {
      description: {
        story: "Show item state like Active, Pending, or Failed — in tables, lists, or detail pages.",
      },
    },
  },
  render: () => (
    <div className="flex max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">System status</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Active</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="destructive">Failed</Badge>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">Workflow</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">Draft</Badge>
          <Badge variant="info">In review</Badge>
        </div>
      </div>
    </div>
  ),
};

export const CountBadges: Story = {
  name: "Pattern — count",
  parameters: {
    docs: {
      description: {
        story: "Compact count pills for notifications, unread messages, or task totals.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-start gap-8">
      {(
        [
          { variant: "info" as const, count: 3, note: "Messages" },
          { variant: "destructive" as const, count: 99, note: "Alerts" },
          { variant: "success" as const, count: 12, note: "Completed" },
          { variant: "warning" as const, count: 5, note: "Pending" },
        ] as const
      ).map(({ variant, count, note }) => (
        <div key={note} className="flex flex-col items-center gap-2">
          <Badge variant={variant} count={count} />
          <span className="text-xs text-muted">{note}</span>
        </div>
      ))}
    </div>
  ),
};

/** sRGB of a CSS colour, composited over an opaque backdrop. */
function rgbOf(css: string, over = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d")!;
  context.fillStyle = over;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function contrastOf(a: number[], b: number[]) {
  const luminance = (color: number[]) => {
    const [r, g, bl] = color.map((value) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

/** The first ancestor (or self) that paints an opaque background. */
function paintedBackground(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const background = getComputedStyle(node).backgroundColor;
    if (background !== "rgba(0, 0, 0, 0)" && !background.endsWith(", 0)")) return background;
  }
  return "#ffffff";
}

const monoSizeEmphases = ["solid", "muted", "outline", "surface"] as const;

function MonoSizeGrid() {
  return (
    <div className="flex flex-col gap-4">
      {(["xs", "sm", "md"] as const).map((size) =>
        [false, true].map((mono) => (
          <div key={`${size}-${mono}`} className="flex flex-col gap-2">
            <span className="type-supporting text-muted">
              {size}
              {mono ? " mono" : ""}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {monoSizeEmphases.map((emphasis) => (
                <span key={emphasis} className="contents">
                  <span data-testid={`badge-${size}-${mono ? "mono" : "plain"}-${emphasis}`} className="inline-flex">
                    <Badge size={size} emphasis={emphasis} mono={mono}>
                      Pro
                    </Badge>
                  </span>
                  <Badge size={size} emphasis={emphasis} mono={mono}>
                    Design systems
                  </Badge>
                </span>
              ))}
            </div>
          </div>
        )),
      )}
    </div>
  );
}

export const MonoBySize: Story = {
  name: "Reference — mono by size",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "`size=\"xs\"` is a 16px pill with 6px sides and 10px text (`--font-size-xs`) — with `mono`, 10px caps and the 0.12em tracking: a tag inside a control, such as a tab\'s \"Pro\". `sm` (20px) and `md` (24px) mono stay at 12px, the face, size and tracking of **Button** `mono`. Solid, muted and outline in each row; light and dark side by side.",
      },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-6 md:flex-row">
      <section className="min-w-0 flex-1 rounded-[var(--radius-card-shell)] bg-body p-6" data-testid="light">
        <MonoSizeGrid />
      </section>
      <section data-theme="dark" className="min-w-0 flex-1 rounded-[var(--radius-card-shell)] bg-body p-6 text-fg" data-testid="dark">
        <MonoSizeGrid />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const scheme of ["light", "dark"]) {
      const panel = canvasElement.querySelector<HTMLElement>(`[data-testid="${scheme}"]`)!;
      const badge = (id: string) => panel.querySelector<HTMLElement>(`[data-testid="${id}"] > *`)!;
      for (const emphasis of monoSizeEmphases) {
        // xs: a 16px pill, 6px sides, 10px text, plain and mono.
        for (const kind of ["plain", "mono"]) {
          const xs = badge(`badge-xs-${kind}-${emphasis}`);
          const style = getComputedStyle(xs);
          await expect(Math.round(xs.getBoundingClientRect().height)).toBe(16);
          await expect(style.paddingLeft).toBe("6px");
          await expect(style.paddingRight).toBe("6px");
          await expect(style.fontSize).toBe("10px");
        }
        // sm and md are unchanged: 20 and 24px pills, 12px mono.
        await expect(Math.round(badge(`badge-sm-mono-${emphasis}`).getBoundingClientRect().height)).toBe(20);
        await expect(Math.round(badge(`badge-md-mono-${emphasis}`).getBoundingClientRect().height)).toBe(24);
        await expect(getComputedStyle(badge(`badge-sm-mono-${emphasis}`)).fontSize).toBe("12px");
        await expect(getComputedStyle(badge(`badge-md-mono-${emphasis}`)).fontSize).toBe("12px");
        await expect(getComputedStyle(badge(`badge-sm-plain-${emphasis}`)).fontSize).toBe("12px");
        // Mono caps with the tracking: 0.12em of each size.
        for (const [id, px] of [[`badge-xs-mono-${emphasis}`, 10], [`badge-sm-mono-${emphasis}`, 12], [`badge-md-mono-${emphasis}`, 12]] as const) {
          const style = getComputedStyle(badge(id));
          await expect(style.textTransform).toBe("uppercase");
          await expect(style.fontFamily).toMatch(/mono/i);
          await expect(Number.parseFloat(style.letterSpacing)).toBeCloseTo(px * 0.12, 1);
        }
        // Text contrast holds AA (4.5:1) on the badge's own fill, or the page under an outline badge.
        for (const size of ["xs", "sm", "md"]) {
          for (const kind of ["plain", "mono"]) {
            const element = badge(`badge-${size}-${kind}-${emphasis}`);
            const page = rgbOf(getComputedStyle(panel).backgroundColor);
            const fill = rgbOf(paintedBackground(element), `rgb(${page.join(",")})`);
            const ink = rgbOf(getComputedStyle(element).color, `rgb(${fill.join(",")})`);
            await expect(contrastOf(ink, fill)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="info" size="sm">
        Small
      </Badge>
      <Badge variant="info" size="md">
        Medium
      </Badge>
      <Badge variant="success" size="sm" count={3} />
      <Badge variant="success" size="md" count={3} />
    </div>
  ),
};

export const InlineInProse: Story = {
  name: "Inline in prose",
  parameters: {
    docs: {
      description: {
        story:
          "Status words inside a sentence. Badges stay non-interactive so the line still reads in order. Decorative inline badges are only for the marketing hero — **Components/HeroTileStack → Pattern — marketing hero**.",
      },
    },
  },
  render: () => (
    <p className="max-w-sm text-sm leading-normal text-muted">
      Reorder status is{" "}
      <Badge variant="success">On track</Badge> with lead time{" "}
      <Badge variant="neutral">7 days</Badge>.
    </p>
  ),
};

export const OnButton: Story = {
  name: "On button (internal count)",
  parameters: {
    docs: {
      description: {
        story: "Button `count` prop — numeric trailing badge on action buttons only. Uses internal styling, not `Badge`.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button role="secondary" count={3}>
        Inbox
      </Button>
      <Button role="primary">Updates</Button>
    </div>
  ),
};
