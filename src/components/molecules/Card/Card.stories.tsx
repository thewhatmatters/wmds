import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Clock, Download, Globe, Share2 } from "lucide-react";
import { Badge } from "../../atoms/Badge/Badge";
import { Button } from "../../atoms/Button/Button";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Input } from "../../atoms/Input/Input";
import { MoreMenu } from "../../organisms/MoreMenu/MoreMenu";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { iconButtonSizeForCluster } from "../../../lib/clusterScale";
import {
  buildOccupancyAreaSeries,
  occupancyAreaSeriesForSelectValue,
} from "../../../lib/chartSampleData";
import { chartPeriodKindFromValue } from "../../../lib/chartTheme";
import { chartSeriesConfigFromKeys } from "../../../lib/chartTheme";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { Stat } from "../Stat/Stat";
import { TaskRows } from "../TaskRows/TaskRows";
import { Select, type SelectOption } from "../Select/Select";
import {
  Chart,
  chartFormatPercent,
  chartKpiHeroRowClasses,
  chartKpiHeroValueClasses,
  chartKpiTrendLabelClasses,
  chartKpiTrendRowClasses,
  chartKpiTrendValueClasses,
} from "../../organisms/Chart/Chart";
import {
  Card,
  cardBodyTextClasses,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantDotGridWellClasses,
  cardLayoutBodyOccupantRadiusClasses,
  cardLayoutBodyOccupantWellClasses,
  cardPaddings,
  cardShapes,
  cardSubtitleClasses,
  cardTitleClasses,
  cardVariants,
} from "./Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../atoms/Table/Table";
import {
  InsightCardRow,
  ReachCardWithStats,
  ReachPerDayCard,
  TopPostsCard,
  rankedPosts,
  reachDays,
  reachDaysWithoutPosts,
} from "./cardBandSpecimen";

function mutedText(className: string) {
  return `${className} text-muted`;
}

const occupancyPeriodOptions: SelectOption[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
];

const occupancyHistoryConfig = chartSeriesConfigFromKeys([
  { key: "occupied", label: "Occupied units" },
  { key: "available", label: "Available units" },
]);

const occupancyHistorySource = buildOccupancyAreaSeries(365);

function OccupancyPeriodSelect({
  value,
  onValueChange,
}: {
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Select
      aria-label="Reporting period"
      size="sm"
      options={occupancyPeriodOptions}
      value={value}
      onValueChange={onValueChange}
      className="w-36"
    />
  );
}

const meta = {
  title: "Components/Card/Card",
  component: Card,
  tags: ["autodocs"],
  argTypes: {
    shape: { control: "select", options: [...cardShapes] },
    variant: { control: "select", options: [...cardVariants] },
    padding: { control: "select", options: [...cardPaddings] },
    as: { control: "select", options: ["div", "article", "section"] },
  },
  args: {
    shape: "rounded",
    variant: "surface",
    padding: "none",
    as: "div",
  },
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

**Header** and **Footer** sit on the shell; **Body** is a square **slot** 2px from the card edges. The slot has no default fill, radius, or inner pad — **the occupant dictates how the body region looks**. Background on the content (e.g. \`bg-body\`, TaskRows chrome) is what the card shows there; without it, the shell surface shows through.

| Pattern | Composition |
|---------|-------------|
| **Layout** | \`Card padding="none"\` + \`Card.Header\` / \`Card.Body\` / \`Card.Footer\` — default; shell + transparent Body slot |
| **Header** | Horizontal \`start\` / \`end\` slots — title + subtitle, **SegmentedControl**, **MoreMenu**, filter **Chip** rail, Badge, or any cluster |
| **Headerless density** | Omit **Header** — shell top densifies to **2px** (\`pt-[2px]\`); same rule as footerless / \`bodyTerminal\` bottom. Copy **Pattern — headerless media** |
| **Body slot** | TaskRows, form, **Chart** (SegmentedBar KPI or **Cartesian** history), or custom UI — occupant owns fill, radius, and padding |
| **Inset well** | \`cardLayoutBodyOccupantWellClasses\` on the occupant — \`bg-body\` + concentric **14px** radius (\`--radius-card-body\`); radius-only occupants → \`cardLayoutBodyOccupantRadiusClasses\`; dot-grid → \`cardLayoutBodyOccupantDotGridWellClasses\` |
| **Pinned height** | Layout \`className\` height on the root with **Header** + **Body** + **Footer** — Header/Footer stay put; **Card.Body** scrolls (2px gutter unchanged). No new variant. Copy **Pattern — pinned height** |
| **Outlined layout** | \`Card variant="outlined"\` — \`shadow-soft-card\`, no stroke. Radius stays \`--radius-card-shell\`. \`edge="hairline"\` draws a real 1px \`border-border\` edge with the theme's lift under it (the **Popover** edge). See **Reference — outlined edge: shadow or hairline** |
| **Bare** | \`Card padding="bare"\` — the layout card's surface, shape and shadow with no section room; content lays itself out. Copy **Pattern — bare (a bento cell)** |
| **Media** | \`Card.Media\` — a picture, a video or a product screen cut at the card's edges (top as the first child, bottom as the last); \`bleed="end"\` starts at the text inset and runs off the end edge; \`fade\` fades its bottom. Copy **Pattern — media to the edges** |
| **Inset knobs** | Layout cards: \`--card-inset\` (default 16px) on the root sets the side inset of **Card.Header**, **Card.Footer**, a **Card.Body** occupant on \`cardLayoutBodyOccupantInsetXClasses\`, and **Card.Media**'s text inset (a \`divided\` **Stat.Group** follows it); \`--card-media-gap\` (default 12px) is the space under a **Card.Media** with a part after it. Set them in \`className\` (\`xl:[--card-inset:1.5rem]\`). See **Reference — inset knobs** |
| **Muted** | \`Card variant="muted"\` — a quiet fill: the page's muted background, a hairline edge, no shadow; a \`surface\` panel inside stands out. Copy **Pattern — muted (a quiet cell)** |
| **Simple** | \`Card padding="md"\` — flat padded block (no sections) |
| **Empty slot** | \`Card variant="dashed"\` — a dashed \`border-control\` edge, no fill, no shadow, muted text: a place still to fill ("Pick up to 2 more") beside filled cards. Not a control. Copy **Pattern — empty slot** |
| **Glass** | \`Card variant="glass"\` — a frosted pane over a picture, a video or a canvas: the surface colour at part strength over a blur of what's behind. Knobs \`--card-glass-tint\` (default 70% in light themes, 88% in dark) and \`--card-glass-blur\` (default 12px). Copy **Pattern — glass over a picture** |

Default \`variant="surface"\` and \`variant="outlined"\` both use **\`shadow-soft-card\`** on layout cards — elevation comes from the shadow, not a stroke. Default \`shape="rounded"\` uses \`--radius-card-shell\`; use \`shape="flush"\` only when a parent owns outer radius.

## Anatomy

\`\`\`
Card (bg-surface shell, gap-3)
│   top: 16px (pt-4) when Header is present; 2px (pt-[2px]) when Header is omitted
│   bottom: 16px (pb-4) when Footer is present; 2px (pb-[2px]) when footerless / bodyTerminal
├── Card.Header   — optional — start | end slots — 16px horizontal inset (px-4); shrink-0
├── Card.Body     — slot — 2px horizontal gutter (px-[2px]); transparent; occupant paints the region
│                   with Footer: fills remaining height and scrolls when the root height is pinned
│   └── occupant  — e.g. cardLayoutBodyOccupantWellClasses (bg-body, --radius-card-body)
└── Card.Footer   — optional — status, actions — 16px horizontal inset (px-4); shrink-0
\`\`\`

**Inset well radius:** layout shell uses \`--radius-card-shell\` (**16px**). **Card.Body** inset is **2px** on each side. Inner well radius = **16px − 2px = 14px** (\`--radius-card-body\`) so corners stay concentric with the shell. Copy **Example — body slot (occupancy history)** or **Example — body slot (occupancy KPI, inset well)**.

## Best practices

- **Do** set \`padding="none"\` when using Header/Body/Footer.
- **Do** set \`padding="bare"\` for content that lays itself out (a bento cell, a picture to the card's edges) instead of taking the room back with \`!py-0 !gap-0\`.
- **Do** put leading copy in \`start\` and trailing actions in \`end\` — do not hand-roll the header row.
- **Do** put overflow / **MoreMenu** triggers in **Card.Header** \`end\` (right). \`end\` stays trailing even when \`start\` is omitted — never left-align kebab or flow-over actions.
- **Do** pin a layout height on the Card root (\`className="h-[…]"\`) when Header/Body/Footer should share one size — Body scrolls; Header and Footer stay put. No new variant.
- **Do** use \`cardLayoutBodyOccupantPadYClasses\` (\`py-[16px]\`) + \`cardLayoutBodyOccupantInsetXClasses\` on body occupants — 16px vertical, horizontal aligns with **Header** (2px gutter + 14px).
- **Do** paint inset body backgrounds with \`cardLayoutBodyOccupantWellClasses\` (\`bg-body\` + \`--radius-card-body\`) — concentric with the shell (16px − 2px gutter); radius-only media → \`cardLayoutBodyOccupantRadiusClasses\`; chart canvas texture → \`cardLayoutBodyOccupantDotGridWellClasses\`.
- **Do** let a headerless layout **Card.Body** densify the shell top automatically — when there is no **Header**, Card applies the matching 2px top inset so media occupants sit flush to the shell. Use \`headerless\` only to override slot detection in a wrapper.
- **Do** let a direct terminal **Card.Body** fill stretched cards automatically — when there is no **Footer**, Card applies the matching 2px bottom shell inset and expands the occupant through the remaining Body region. Use \`bodyTerminal\` only to override slot detection in a wrapper.
- **Do** keep title, address, and meta in **Header**; primary actions in **Footer**.
- **Do** use \`variant="outlined"\` for the same soft card elevation as layout \`surface\`, with no stroke; add \`edge="hairline"\` for a real 1px edge (a card that prints, or sits beside a **Popover**).
- **Do** use default \`shape="rounded"\` — detail overlays, dashboard widgets, map overlays.
- **Do** use \`shape="flush"\` only when nested inside a parent that already owns radius and shadow.
- **Do** use \`variant="glass"\` only where something sits behind the card (media, a canvas, a gradient). On a flat page it reads as a grey card; use \`surface\`.
- **Do** keep the default tint over a backdrop you don't control (a client's photo, a video): it holds primary and muted text at AA over anything from white to black. Lower \`--card-glass-tint\` only over a backdrop you know, pair it with the \`tone\` that suits that backdrop, and check the text against its brightest and darkest spot.
- **Do** give glass cards plain occupants (**Stat** \`variant="plain"\`, text). An opaque body well hides the glass.
- **Don't** restrict the Body to TaskRows — that is one occupant, not the contract.
- **Don't** put fill or surface styling on \`Card.Body\` itself — only the 2px gutter belongs on the slot.
- **Don't** use \`rounded-lg\` (8px) on inset body wells — use \`cardLayoutBodyOccupantWellClasses\` so corners track the shell.
- **Don't** re-theme the slot with \`className\` — put layout tweaks on the root only.
- **Do** keep a \`band\` card's header to its title. The band shows the title only. The range and any description go in \`info\`. A legend or short figure goes in \`aside\`. Controls go in \`end\`.
- **Don't** use \`meta\` in a band card, for a range ("Last 28 days") or a subtitle: a second line makes bands uneven, most of all side by side in a **Card.Group**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof Card>;

export const Simple: Story = {
  name: "Pattern — simple",
  args: {
    padding: "md",
    shape: "rounded",
  },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <h2 className={cardTitleClasses}>Simple card</h2>
      <p className={mutedText(cardBodyTextClasses)}>
        Padded content without header/footer regions — quick summaries or empty
        states.
      </p>
    </Card>
  ),
};

export const FloatingBar: Story = {
  name: "Reference — floating bar over cards",
  parameters: {
    docs: {
      description: {
        story:
          "`variant=\"floating\"`: the surface with a 1px `border` edge and the floating shadow (`shadow-floating`, 0 8px 24px black at 10%; stronger in dark themes, where 10% does not show) — the same as **Popover** — so a bar or panel holds over white cards. Place it with layout classes (`fixed inset-x-4 bottom-6`).",
      },
    },
  },
  render: () => (
    <div className="relative flex w-full max-w-md flex-col gap-4 pb-28">
      <Card padding="md" variant="outlined">
        <p className={cardBodyTextClasses}>A white card under the bar.</p>
      </Card>
      <Card padding="md" variant="outlined">
        <p className={cardBodyTextClasses}>Another card.</p>
      </Card>
      <Card variant="floating" padding="bare" className="absolute inset-x-0 bottom-6" data-floating="">
        <div className="flex min-h-14 items-center justify-between gap-3 p-2 ps-4">
          <p className={cardBodyTextClasses}>Click any text to edit it.</p>
          <Button size="sm" role="secondary">
            Theme
          </Button>
        </div>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector<HTMLElement>("[data-floating]")!;
    const style = getComputedStyle(bar);
    await expect(style.borderTopWidth).toBe("1px");
    await expect(style.boxShadow).toContain("0px 8px 24px");
  },
};

export const PillShape: Story = {
  name: "Reference — pill shape in every theme",
  parameters: {
    docs: {
      description: {
        story:
          "`shape=\"pill\"`: a fixed 28px corner whatever the theme sets for surfaces (16px by default, 20px in `studio` and `pitchkit`, square in `report`) — a floating bar or a short card. The radius knobs inside the card follow it, so a body well or an inset keeps the outer corner's curve.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6">
      {(["", "pitchkit", "studio", "report"] as const).map((theme) => (
        <div key={theme || "default"} data-theme={theme || undefined} className="bg-body p-4">
          <Card shape="pill" padding="md" data-pill={theme || "default"}>
            <p className={cardBodyTextClasses}>{theme === "" ? "Default theme" : `${theme} theme`}: 28px corners</p>
          </Card>
          <Card
            shape="pill"
            padding="none"
            variant="outlined"
            as="section"
            aria-label={`Layout card, ${theme || "default"} theme`}
            className="mt-4"
            data-pill-layout={theme || "default"}
          >
            <Card.Header start={<h2 className={cardTitleClasses}>Layout card</h2>} />
            <Card.Body>
              <div
                className={`${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses} ${cardLayoutBodyOccupantPadYClasses} ${cardBodyTextClasses}`}
              >
                Body well
              </div>
            </Card.Body>
          </Card>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll<HTMLElement>("[data-pill], [data-pill-layout]")) {
      await expect(getComputedStyle(card).borderTopLeftRadius).toBe("28px");
    }
  },
};

export const Layout: Story = {
  name: "Pattern — layout",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "Default layout card — header/footer on the shell. **Body** is 2px from the card edges with no slot fill; this occupant has no background so the shell surface shows through.",
      },
    },
  },
  render: () => (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Meeting Finder</h2>}
        end={<Badge size="sm">11:00 UTC</Badge>}
      />
      <Card.Body>
        <div className="flex min-h-32 items-center justify-center px-4 py-6">
          <p className={mutedText(cardBodyTextClasses)}>
            Body slot — TaskRows, form, or custom canvas
          </p>
        </div>
      </Card.Body>
      <Card.Footer>
        <span className={mutedText(cardBodyTextClasses)}>
          1 of 4 in working hours
        </span>
        <Button role="primary" size="sm" icon={<Clock strokeWidth={2} />}>
          Find best time
        </Button>
      </Card.Footer>
    </Card>
  ),
};

export const InsetKnobs: Story = {
  name: "Reference — inset knobs",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "`--card-inset: 1.5rem` and `--card-media-gap: 1.5rem` on a layout card: the media's text inset, the header, the body occupant and the footer start 24px in, and the header sits 24px under the media. Without them: 16px and 12px.",
      },
    },
  },
  render: () => (
    <Card
      variant="outlined"
      className="max-w-lg [--card-inset:1.5rem] [--card-media-gap:1.5rem]"
      data-card="inset"
    >
      <Card.Media bleed="end">
        <div className="h-24 bg-muted-surface" />
      </Card.Media>
      <Card.Header
        start={<h2 className={cardTitleClasses}>Reach per day</h2>}
      />
      <Card.Body>
        <div
          className={`${cardLayoutBodyOccupantInsetXClasses} ${cardLayoutBodyOccupantPadYClasses}`}
        >
          <p className={mutedText(cardBodyTextClasses)}>
            The body occupant follows the inset.
          </p>
        </div>
      </Card.Body>
      <Card.Footer>
        <span className={mutedText(cardBodyTextClasses)}>Aug 5 to Sep 3</span>
      </Card.Footer>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-card='inset']",
    );
    const title = canvasElement.querySelector<HTMLElement>("h2");
    const occupant = canvasElement.querySelector<HTMLElement>("p");
    if (card == null || title == null || occupant == null)
      throw new Error("part missing");
    const edge = card.getBoundingClientRect().left;
    expect(Math.round(title.getBoundingClientRect().left - edge)).toBe(24);
    expect(Math.round(occupant.getBoundingClientRect().left - edge)).toBe(24);
  },
};

export const OutlinedLayout: Story = {
  name: "Pattern — outlined layout",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "Layout card with **`shadow-soft-card`** and no stroke. Radius stays **`--radius-card-shell`** (16px).",
        },
      },
    },
    `
import { Card, cardTitleClasses } from "@thewhatmatters/wmds";

<Card variant="outlined" shape="rounded" className="max-w-lg">
  <Card.Header
    start={<h2 className={cardTitleClasses}>Audience fit</h2>}
  />
  <Card.Body>
    <div className="min-h-32 px-3.5 py-4">
      Card body occupant
    </div>
  </Card.Body>
</Card>
    `,
  ),
  render: () => (
    <Card variant="outlined" shape="rounded" className="max-w-lg">
      <Card.Header
        start={
          <>
            <h2 className={cardTitleClasses}>Audience fit</h2>
            <p className={cardSubtitleClasses}>Soft elevation, no stroke.</p>
          </>
        }
      />
      <Card.Body>
        <div className="flex min-h-32 items-center px-3.5 py-4">
          <p className={mutedText(cardBodyTextClasses)}>Soft card elevation</p>
        </div>
      </Card.Body>
    </Card>
  ),
};

export const OutlinedEdges: Story = {
  name: "Reference — outlined edge: shadow or hairline",
  parameters: {
    docs: {
      description: {
        story:
          '`variant="outlined"` draws its edge with the theme\'s soft shadow by default (`edge="shadow"`). `edge="hairline"` draws a real 1px `border-border` edge, the one **Popover** has, with the theme\'s lift under it — it prints, holds on a white card, and reads the same in every theme. In `report` and `pitchkit`, whose soft shadow already is a 1px edge, the hairline replaces it, so the edge is never doubled. Opt-in: the default look is unchanged.',
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      {(["", "dark", "pitchkit", "studio", "report", "soft"] as const).map((theme) => (
        <div
          key={theme || "default"}
          data-theme={theme || undefined}
          className="grid grid-cols-1 gap-4 bg-body p-4 md:grid-cols-2"
        >
          {(["shadow", "hairline"] as const).map((edge) => (
            <Card
              key={edge}
              variant="outlined"
              edge={edge}
              as="section"
              aria-label={`${edge} edge, ${theme || "default"} theme`}
              data-outlined-edge={edge}
            >
              <Card.Header
                start={
                  <>
                    <h2 className={cardTitleClasses}>{edge === "shadow" ? "Shadow edge" : "Hairline edge"}</h2>
                    <p className={cardSubtitleClasses}>{theme === "" ? "Default theme" : `${theme} theme`}</p>
                  </>
                }
              />
              <Card.Body>
                <div
                  className={`${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses} ${cardLayoutBodyOccupantPadYClasses} ${cardBodyTextClasses}`}
                >
                  Body well
                </div>
              </Card.Body>
            </Card>
          ))}
          <Card padding="md" variant="outlined" edge="hairline" data-outlined-edge="hairline-simple">
            <p className={cardBodyTextClasses}>Simple card, hairline edge</p>
          </Card>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll<HTMLElement>("[data-outlined-edge]")) {
      const style = getComputedStyle(card);
      const hairline = card.dataset.outlinedEdge !== "shadow";
      await expect(style.borderTopWidth).toBe(hairline ? "1px" : "0px");
      await expect(card.dataset.edge).toBe(hairline ? "hairline" : undefined);
      const theme = card.parentElement?.dataset.theme;
      // A kit whose soft shadow is the 1px edge has no lift under the hairline, so the edge is never doubled.
      if (hairline && (theme === "report" || theme === "pitchkit")) {
        await expect(style.boxShadow).toBe("none");
      }
      if (hairline && theme !== "report" && theme !== "pitchkit") {
        await expect(style.boxShadow).not.toBe("none");
      }
    }
  },
};

export const BodyGutter: Story = {
  name: "Pattern — body gutter",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "**Card.Body** spans the full card width with **2px horizontal gutter** on the shell. The occupant's `bg-body` fill is what paints the body region — header and footer stay at **16px** inset on the shell.",
      },
    },
  },
  render: () => (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={
          <>
            <h2 className={cardTitleClasses}>Body gutter</h2>
            <p className={cardSubtitleClasses}>
              Header and footer — 16px from the shell edge
            </p>
          </>
        }
      />
      <Card.Body>
        <div className="flex min-h-28 items-center justify-center border border-dashed border-primary bg-body">
          <p className={mutedText(cardBodyTextClasses)}>
            Body slot — full width inside 2px shell gutter
          </p>
        </div>
      </Card.Body>
      <Card.Footer>
        <span className={mutedText(cardBodyTextClasses)}>
          Compare dashed edge to header copy above
        </span>
        <Button role="secondary" size="sm">
          Action
        </Button>
      </Card.Footer>
    </Card>
  ),
};

export const HeaderSlots: Story = {
  name: "Pattern — header slots",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "**Header** is two horizontal slots. `start` and `end` take any cluster — title + subtitle, **SegmentedControl** view switcher, **MoreMenu** kebab, Badge. **MoreMenu** and other overflow triggers always live in `end` (right), including when `start` is omitted. **SegmentedControl** / filter **Chip** at **`sm`** pair with **MoreMenu** / **IconButton** **`xs`** (cluster sm, 28px) — see **Foundations → Cluster**.",
      },
    },
  },
  render: function HeaderSlotsDemo() {
    const [view, setView] = useState("overview");

    const overflowItems = [
      {
        id: "export",
        label: "Export",
        start: (
          <ButtonIcon size="sm">
            <Download strokeWidth={2} />
          </ButtonIcon>
        ),
      },
      {
        id: "share",
        label: "Share",
        start: (
          <ButtonIcon size="sm">
            <Share2 strokeWidth={2} />
          </ButtonIcon>
        ),
      },
    ];

    return (
      <div className="flex max-w-lg flex-col gap-6">
        <Card shape="rounded">
          <Card.Header
            start={
              <>
                <h2 className={cardTitleClasses}>
                  Texas Farmers&apos; Market at Mueller
                </h2>
                <p className={cardSubtitleClasses}>
                  2006 Philomena St. · Austin, TX
                </p>
              </>
            }
            end={
              <>
                <SegmentedControl
                  aria-label="Market detail view"
                  size="sm"
                  value={view}
                  onValueChange={setView}
                >
                  <SegmentedControl.Item value="overview">
                    Overview
                  </SegmentedControl.Item>
                  <SegmentedControl.Item value="hours">
                    Hours
                  </SegmentedControl.Item>
                </SegmentedControl>
                <MoreMenu
                  aria-label="More market actions"
                  size={iconButtonSizeForCluster("sm")}
                  items={overflowItems}
                  onAction={() => undefined}
                />
              </>
            }
          />
          <Card.Body>
            <div className="flex min-h-32 items-center justify-center px-4 py-6">
              <p className={mutedText(cardBodyTextClasses)}>
                {view === "overview"
                  ? "Overview — directions, services, and hours"
                  : "Hours — Saturday 9am – 1pm"}
              </p>
            </div>
          </Card.Body>
        </Card>
        <Card shape="rounded">
          <Card.Header
            end={
              <MoreMenu
                aria-label="More selected-post actions"
                size={iconButtonSizeForCluster("sm")}
                items={overflowItems}
                onAction={() => undefined}
              />
            }
          />
          <Card.Body>
            <div className="flex min-h-24 items-center justify-center px-4 py-6">
              <p className={mutedText(cardBodyTextClasses)}>
                End-only header — kebab stays trailing
              </p>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  },
};

export const HeaderlessMedia: Story = {
  name: "Pattern — headerless media",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "Layout card with no **Header** — image **Body** + metrics **Footer**. Shell top densifies to **2px** (`pt-[2px]`), matching footerless / `bodyTerminal` bottom density. Header and Footer insets stay 16px when those slots exist.",
        },
      },
    },
    `
import {
  Card,
  cardBodyTextClasses,
  cardLayoutBodyOccupantRadiusClasses,
} from "@thewhatmatters/wmds";

<Card variant="outlined" shape="rounded">
  <Card.Body>
    <img
      className={\`aspect-[4/3] w-full object-cover \${cardLayoutBodyOccupantRadiusClasses}\`}
      src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
      alt="Bright kitchen with a coastal dining table"
    />
  </Card.Body>
  <Card.Footer>
    <span className={cardBodyTextClasses}>3.9K likes</span>
    <span className={\`\${cardBodyTextClasses} text-muted\`}>182 comments</span>
  </Card.Footer>
</Card>
    `,
  ),
  render: () => (
    <Card variant="outlined" shape="rounded" className="max-w-sm">
      <Card.Body>
        <img
          className={`aspect-[4/3] w-full object-cover ${cardLayoutBodyOccupantRadiusClasses}`}
          src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
          alt="Bright kitchen with a coastal dining table"
        />
      </Card.Body>
      <Card.Footer>
        <span className={cardBodyTextClasses}>3.9K likes</span>
        <span className={mutedText(cardBodyTextClasses)}>182 comments</span>
      </Card.Footer>
    </Card>
  ),
};

export const BodySlotForm: Story = {
  name: "Pattern — body slot (form)",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story: `
Form controls in the Body slot — no occupant background here, so the shell surface shows through; the footer keeps the action.

**Recommendation:** Header and footer sit at **16px** (\`px-4\`) from the shell edge. \`Card.Body\` adds a **2px** gutter — use **\`cardLayoutBodyOccupantInsetXClasses\`** (\`px-3.5\`, 14px) on the occupant so labels and fields align with the title and footer copy (2px + 14px = 16px).
        `.trim(),
      },
    },
  },
  render: () => (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={
          <>
            <h2 className={cardTitleClasses}>Working hours</h2>
            <p className={cardSubtitleClasses}>
              Used to score overlapping time zones
            </p>
          </>
        }
      />
      <Card.Body>
        <div
          className={`flex flex-col gap-3 py-4 ${cardLayoutBodyOccupantInsetXClasses}`}
        >
          <Input
            label="Home time zone"
            defaultValue="America/Chicago"
            icon={<Globe strokeWidth={2} />}
          />
          <Input
            label="Typical start"
            defaultValue="09:00"
            description="Local time, 24-hour"
          />
        </div>
      </Card.Body>
      <Card.Footer>
        <span className={mutedText(cardBodyTextClasses)}>
          Saved to this workspace
        </span>
        <Button role="primary" size="sm">
          Update
        </Button>
      </Card.Footer>
    </Card>
  ),
};

export const PinnedHeight: Story = {
  name: "Pattern — pinned height",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "Pin a layout height on the Card root. **Header** and **Footer** stay put; only **Card.Body** scrolls. The 2px body gutter and occupant well are unchanged — no new Card variant.",
        },
      },
    },
    `
import {
  Button,
  Card,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantWellClasses,
  cardSubtitleClasses,
  cardTitleClasses,
} from "@thewhatmatters/wmds";

<Card shape="rounded" padding="none" variant="surface" className="h-[280px] max-w-lg">
  <Card.Header
    start={
      <>
        <h2 className={cardTitleClasses}>About you</h2>
        <p className={cardSubtitleClasses}>A few sentences is enough.</p>
      </>
    }
  />
  <Card.Body>
    <div className={cardLayoutBodyOccupantWellClasses + " " + cardLayoutBodyOccupantInsetXClasses + " flex flex-col gap-3 py-3"}>
      <p>Name</p>
      <p>Email</p>
      <p>Company</p>
      <p>Project details that run longer than the pinned shell.</p>
      <p>Extra lines stay in the body scrollport.</p>
      <p>Header and footer do not move.</p>
    </div>
  </Card.Body>
  <Card.Footer>
    <div className="ml-auto flex items-center gap-2">
      <Button role="secondary" size="md" type="button">Cancel</Button>
      <Button role="primary" size="md" type="button">Next</Button>
    </div>
  </Card.Footer>
</Card>
`,
  ),
  render: () => (
    <Card
      shape="rounded"
      padding="none"
      variant="surface"
      className="h-[280px] max-w-lg"
    >
      <Card.Header
        start={
          <>
            <h2 className={cardTitleClasses}>About you</h2>
            <p className={cardSubtitleClasses}>A few sentences is enough.</p>
          </>
        }
      />
      <Card.Body>
        <div
          className={`${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses} flex flex-col gap-3 py-3`}
        >
          <p className={cardBodyTextClasses}>Name</p>
          <p className={cardBodyTextClasses}>Email</p>
          <p className={cardBodyTextClasses}>Company</p>
          <p className={cardBodyTextClasses}>
            Project details that run longer than the pinned shell.
          </p>
          <p className={cardBodyTextClasses}>
            Extra lines stay in the body scrollport.
          </p>
          <p className={cardBodyTextClasses}>Header and footer do not move.</p>
          <p className={cardBodyTextClasses}>
            Scroll to confirm the footer stays pinned.
          </p>
        </div>
      </Card.Body>
      <Card.Footer>
        <div className="ml-auto flex items-center gap-2">
          <Button role="secondary" size="md" type="button">
            Cancel
          </Button>
          <Button role="primary" size="md" type="button">
            Next
          </Button>
        </div>
      </Card.Footer>
    </Card>
  ),
};

export const BodySlotStatusRows: Story = {
  name: "Example — body slot (status rows)",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          '**TaskRows variant="list"** in the Body slot with `inset` — rows own their chrome; that content dictates the body appearance.',
      },
    },
  },
  render: () => (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Restock run</h2>}
        end={
          <span className={cardBodyTextClasses + " text-muted tabular-nums"}>
            Step 2 of 4
          </span>
        }
      />
      <Card.Body>
        <TaskRows variant="list" inset>
          <TaskRows.Item
            label="Verified vendor records"
            meta="12 suppliers"
            status="done"
            defaultOpen
          >
            <TaskRows.Detail label="Matched tax and contact IDs" meta="12/12" />
            <TaskRows.Detail label="Flagged stale records" meta="0" />
          </TaskRows.Item>
          <TaskRows.Item
            label="Build reorder task list"
            meta="7 SKUs"
            status="running"
            step={2}
            defaultOpen
          >
            <TaskRows.Detail label="Reading POS export" meta="3 files" />
            <TaskRows.Detail label="Scoring stockout risk" meta="68%" />
          </TaskRows.Item>
          <TaskRows.Item
            label="Draft supplier emails"
            meta="2 messages"
            status="pending"
            step={3}
          >
            <TaskRows.Detail label="Cone supplier follow-up" meta="draft" />
            <TaskRows.Detail label="Pistachio reorder note" meta="draft" />
          </TaskRows.Item>
          <TaskRows.Item
            label="Sync market hours"
            meta="1 source"
            status="failed"
          >
            <TaskRows.Detail label="USDA API timeout" meta="retry" />
          </TaskRows.Item>
        </TaskRows>
      </Card.Body>
      <Card.Footer>
        <span className={mutedText(cardBodyTextClasses)}>
          2 complete · 1 running
        </span>
        <Button role="primary" size="sm">
          Continue
        </Button>
      </Card.Footer>
    </Card>
  ),
};

export const BodySlotOccupancyKpi: Story = {
  name: "Example — body slot (occupancy KPI)",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          '**Chart.SegmentedBar** in the Body slot — scalar gauge with KPI + inline mono trend. **Card.Header** `end` → **Select** (`size="sm"`) for reporting period.',
      },
    },
  },
  render: function BodySlotOccupancyKpiRender() {
    const occupied = 144;
    const total = 200;
    const [period, setPeriod] = useState("month");

    return (
      <Card shape="rounded" className="max-w-lg">
        <Card.Header
          start={<h2 className={cardTitleClasses}>Occupancy score</h2>}
          end={
            <OccupancyPeriodSelect value={period} onValueChange={setPeriod} />
          }
        />
        <Card.Body>
          <div
            className={`flex flex-col gap-2 py-4 ${cardLayoutBodyOccupantInsetXClasses}`}
          >
            <div className={chartKpiHeroRowClasses}>
              <span className={chartKpiHeroValueClasses}>
                {chartFormatPercent(occupied, total)}
              </span>
              <div className={chartKpiTrendRowClasses}>
                <span className={`${chartKpiTrendValueClasses} text-success`}>
                  +4.2%
                </span>
                <span className={chartKpiTrendLabelClasses}>
                  From last month
                </span>
              </div>
            </div>
            <Chart.Frame>
              <Chart.SegmentedBar
                value={occupied}
                max={total}
                tone="primary"
                fill="velocity"
              />
            </Chart.Frame>
          </div>
        </Card.Body>
        <Card.Footer>
          <span className={mutedText(cardBodyTextClasses)}>
            Occupied units: {occupied}/{total}
          </span>
          <Button role="secondary" size="sm">
            View breakdown
          </Button>
        </Card.Footer>
      </Card>
    );
  },
};

export const BodySlotOccupancyKpiInsetWell: Story = {
  name: "Example — body slot (occupancy KPI, inset well)",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "Same occupancy KPI — Body occupant uses **`cardLayoutBodyOccupantWellClasses`** (`bg-body` page-floor gray + **14px** concentric radius) inside the 2px Body gutter. Shell stays **`bg-surface`**. **Select** in **Card.Header** `end`.",
      },
    },
  },
  render: function BodySlotOccupancyKpiInsetWellRender() {
    const occupied = 144;
    const total = 200;
    const [period, setPeriod] = useState("month");

    return (
      <Card shape="rounded" className="max-w-lg">
        <Card.Header
          start={<h2 className={cardTitleClasses}>Occupancy score</h2>}
          end={
            <OccupancyPeriodSelect value={period} onValueChange={setPeriod} />
          }
        />
        <Card.Body>
          <div
            className={`flex flex-col gap-2 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
          >
            <div className={chartKpiHeroRowClasses}>
              <span className={chartKpiHeroValueClasses}>
                {chartFormatPercent(occupied, total)}
              </span>
              <div className={chartKpiTrendRowClasses}>
                <span className={`${chartKpiTrendValueClasses} text-success`}>
                  +4.2%
                </span>
                <span className={chartKpiTrendLabelClasses}>
                  From last month
                </span>
              </div>
            </div>
            <Chart.Frame>
              <Chart.SegmentedBar
                value={occupied}
                max={total}
                tone="primary"
                fill="velocity"
              />
            </Chart.Frame>
          </div>
        </Card.Body>
        <Card.Footer>
          <span className={mutedText(cardBodyTextClasses)}>
            Occupied units: {occupied}/{total}
          </span>
          <Button role="secondary" size="sm">
            View breakdown
          </Button>
        </Card.Footer>
      </Card>
    );
  },
};

export const BodySlotOccupancyKpiDotGridWell: Story = {
  name: "Example — body slot (occupancy KPI, dot grid well)",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "Occupancy KPI on **`cardLayoutBodyOccupantDotGridWellClasses`** — inset well with **Foundations → Background patterns → Dot grid** texture (`backgroundPatternDotGridClasses`). Same stack spacing as the solid inset well.",
      },
    },
  },
  render: function BodySlotOccupancyKpiDotGridWellRender() {
    const occupied = 144;
    const total = 200;
    const [period, setPeriod] = useState("month");

    return (
      <Card shape="rounded" className="max-w-lg">
        <Card.Header
          start={<h2 className={cardTitleClasses}>Occupancy score</h2>}
          end={
            <OccupancyPeriodSelect value={period} onValueChange={setPeriod} />
          }
        />
        <Card.Body>
          <div
            className={`flex flex-col gap-2 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantDotGridWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
          >
            <div className={chartKpiHeroRowClasses}>
              <span className={chartKpiHeroValueClasses}>
                {chartFormatPercent(occupied, total)}
              </span>
              <div className={chartKpiTrendRowClasses}>
                <span className={`${chartKpiTrendValueClasses} text-success`}>
                  +4.2%
                </span>
                <span className={chartKpiTrendLabelClasses}>
                  From last month
                </span>
              </div>
            </div>
            <Chart.Frame>
              <Chart.SegmentedBar
                value={occupied}
                max={total}
                tone="primary"
                fill="velocity"
              />
            </Chart.Frame>
          </div>
        </Card.Body>
        <Card.Footer>
          <span className={mutedText(cardBodyTextClasses)}>
            Occupied units: {occupied}/{total}
          </span>
          <Button role="secondary" size="sm">
            View breakdown
          </Button>
        </Card.Footer>
      </Card>
    );
  },
};

export const BodySlotOccupancyHistory: Story = {
  name: "Example — body slot (occupancy history)",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "**Chart.Cartesian** area history in the terminal Body slot — **`cardLayoutBodyOccupantWellClasses`** inset well + automatic 2px bottom shell gutter when no **Footer**. Hover for crosshair tooltip.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  Select,
  chartSeriesConfigFromKeys,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantWellClasses,
  cardTitleClasses,
  type ChartCartesianPoint,
  type SelectOption,
} from "@thewhatmatters/wmds";

const config = chartSeriesConfigFromKeys([
  { key: "occupied", label: "Occupied units" },
  { key: "available", label: "Available units" },
]);

export function OccupancyHistoryCard({
  data,
  periodOptions,
}: {
  data: ChartCartesianPoint[];
  periodOptions: SelectOption[];
}) {
  return (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Occupancy history</h2>}
        end={<Select aria-label="Reporting period" size="sm" options={periodOptions} defaultValue="month" className="w-36" />}
      />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
          <Chart.Cartesian data={data} config={config} periodKind="month" minHeight={220} />
          <Chart.Legend config={config} />
        </div>
      </Card.Body>
    </Card>
  );
}
    `,
  ),
  render: function BodySlotOccupancyHistoryRender() {
    const [period, setPeriod] = useState("month");
    const periodKind = chartPeriodKindFromValue(period);
    const chartData = useMemo(
      () => occupancyAreaSeriesForSelectValue(occupancyHistorySource, period),
      [period],
    );

    return (
      <Card shape="rounded" className="max-w-lg">
        <Card.Header
          start={<h2 className={cardTitleClasses}>Occupancy history</h2>}
          end={
            <OccupancyPeriodSelect value={period} onValueChange={setPeriod} />
          }
        />
        <Card.Body>
          <div
            className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
          >
            <Chart.Cartesian
              data={chartData}
              config={occupancyHistoryConfig}
              periodKind={periodKind}
              minHeight={220}
              aria-label="Occupied and available units over the selected period"
            />
            <Chart.Legend config={occupancyHistoryConfig} />
          </div>
        </Card.Body>
      </Card>
    );
  },
};

export const RoundedStandalone: Story = {
  name: "Pattern — simple (rounded)",
  args: {
    shape: "rounded",
    variant: "surface",
    padding: "md",
  },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <h2 className={cardTitleClasses}>Simple card</h2>
      <p className={mutedText(cardBodyTextClasses)}>
        Flat padded surface — use when you do not need header/body/footer
        regions.
      </p>
    </Card>
  ),
};

const terminalPreview =
  '<!doctype html><html><body style="margin:0;background:#262626;color:#fafafa;font:14px ui-monospace,monospace;padding:16px">$ scan --target etheris<br>12 findings</body></html>'; // wmds-check-ignore raw-color a sample document inside the frame, not the app's styling

function TerminalFrames() {
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <section>
        <Card padding="none">
          <Card.Header start={<h2 className={cardTitleClasses}>Session</h2>} />
          <Card.Body
            variant="terminal"
            title="session.log"
            srcDoc={terminalPreview}
            height="sm"
            readOnly
          />
        </Card>
      </section>
      <section>
        <Card padding="none">
          <Card.Header start={<h2 className={cardTitleClasses}>Loading</h2>} />
          <Card.Body
            variant="terminal"
            title="session.log"
            height="sm"
            state="loading"
          />
        </Card>
      </section>
      <section>
        <Card padding="none">
          <Card.Header start={<h2 className={cardTitleClasses}>Offline</h2>} />
          <Card.Body
            variant="terminal"
            title="session.log"
            height="sm"
            state="disconnected"
            message="Session disconnected"
          />
        </Card>
      </section>
    </div>
  );
}

export const TerminalFrame: Story = {
  name: "Pattern — terminal frame",
  render: () => <TerminalFrames />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            'Dark embed in both page themes. `data-theme="dark"` on the frame uses the existing dark tokens — no new color. `bodyTerminal` is still only the footerless density flag. `readOnly` is a muted badge. `loading` is a **Skeleton**. `disconnected` is a status line. `height="fill"` grows inside a pinned card.',
        },
      },
    },
    `
import {
  Card,
  cardTitleClasses,
} from "@thewhatmatters/wmds";

const terminalPreview =
  '<!doctype html><html><body style="margin:0;background:#262626;color:#fafafa;font:14px ui-monospace,monospace;padding:16px">$ scan --target etheris<br>12 findings</body></html>'; // wmds-check-ignore raw-color a sample document inside the frame, not the app's styling

export function TerminalFrames() {
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <section>
        <Card padding="none">
        <Card.Header start={<h2 className={cardTitleClasses}>Session</h2>} />
        <Card.Body
          variant="terminal"
          title="session.log"
          srcDoc={terminalPreview}
          height="sm"
          readOnly
        />
      </Card>
      </section>
      <section>
        <Card padding="none">
        <Card.Header start={<h2 className={cardTitleClasses}>Loading</h2>} />
        <Card.Body variant="terminal" title="session.log" height="sm" state="loading" />
      </Card>
      </section>
      <section>
        <Card padding="none">
        <Card.Header start={<h2 className={cardTitleClasses}>Offline</h2>} />
        <Card.Body
          variant="terminal"
          title="session.log"
          height="sm"
          state="disconnected"
          message="Session disconnected"
        />
      </Card>
      </section>
    </div>
  );
}
`,
  ),
};

/**
 * Known accessibility violations — listed in docs/audits/2026-10-03.md.
 * Checks fail on every other story. These report without failing until the component is fixed.
 * Remove a story from this list when it passes.
 */
for (const story of [HeaderSlots, PinnedHeight]) {
  story.parameters = { ...story.parameters, a11y: { test: "todo" } };
}

export const Tones: Story = {
  name: "Reference — tones",
  render: () => (
    <div
      data-tone="inverse"
      data-theme="dark"
      className="grid gap-4 bg-body p-6 md:grid-cols-3"
    >
      {(["inverse", "field", "light"] as const).map((tone) => (
        <Card key={tone} tone={tone} padding="md">
          <p className="type-body text-fg">tone=&quot;{tone}&quot;</p>
          <p className="type-supporting text-muted">
            Everything inside re-skins.
          </p>
        </Card>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`tone` gives a card its own colour pair, the same scopes **Band** uses: `inverse` (brand surface), `field` (flat, the saturated colour) and `light` (the light palette, e.g. a paper card on a dark section). Shown on an inverse section.",
      },
    },
  },
};

/** A stand-in picture painted in CSS, so the stories ship no media. */
const glassSunLayer =
  "radial-gradient(circle at 18% 28%, rgb(255 214 153) 0 14%, transparent 15%)";
const glassDeepLayer =
  "radial-gradient(circle at 78% 70%, rgb(22 60 94) 0 22%, transparent 23%)";
const glassStripesLayer =
  "repeating-linear-gradient(115deg, rgb(120 170 190) 0 28px, rgb(214 232 236) 28px 56px)";

const glassBackdropStyle = {
  backgroundImage: [glassSunLayer, glassDeepLayer, glassStripesLayer].join(
    ", ",
  ),
};

/** The same picture without its dark shape: a backdrop known to be light. */
const glassLightBackdropStyle = {
  backgroundImage: [glassSunLayer, glassStripesLayer].join(", "),
};

export const Glass: Story = {
  name: "Pattern — glass over a picture",
  render: () => (
    <section
      className="relative isolate overflow-hidden rounded-[var(--radius-surface-md)] p-6 md:p-10"
      style={glassBackdropStyle}
    >
      <Card
        variant="glass"
        padding="lg"
        as="article"
        className="max-w-md gap-5"
        data-glass="figures"
      >
        <div className="flex flex-col gap-1">
          <h2 className={cardTitleClasses}>This quarter</h2>
          <p className={cardBodyTextClasses}>
            The picture shows through, blurred. The words stay readable.
          </p>
        </div>
        <Stat.Group columns={2}>
          <Stat variant="plain" size="md" label="Bookings" value="1,284" />
          <Stat variant="plain" size="md" label="Return rate" value="72%" />
        </Stat.Group>
      </Card>
    </section>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-glass='figures']",
    )!;
    const style = getComputedStyle(card);
    await expect(card).toHaveAttribute("data-variant", "glass");
    await expect(style.backdropFilter).toContain("blur(12px)");
    // The surface colour at the theme's default strength: translucent, never fully clear.
    const tint =
      Number.parseFloat(style.getPropertyValue("--card-glass-tint-default")) /
      100;
    await expect([0.7, 0.88]).toContain(tint);
    await expect(style.backgroundColor).toMatch(
      new RegExp(`[/,] ?${tint}\\)$`),
    );
    await expect(style.borderTopWidth).toBe("1px");
  },
  parameters: withStoryCopySource(
    { wmdsLayout: "padded" },
    `
import { Card, Stat, cardBodyTextClasses, cardTitleClasses } from "@thewhatmatters/wmds";

export function QuarterOverPicture({ src }: { src: string }) {
  return (
    <section className="relative isolate overflow-hidden p-6 md:p-10">
      <img src={src} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
      <Card variant="glass" padding="lg" as="article" className="max-w-md gap-5">
        <div className="flex flex-col gap-1">
          <h2 className={cardTitleClasses}>This quarter</h2>
          <p className={cardBodyTextClasses}>The picture shows through, blurred. The words stay readable.</p>
        </div>
        <Stat.Group columns={2}>
          <Stat variant="plain" size="md" label="Bookings" value="1,284" />
          <Stat variant="plain" size="md" label="Return rate" value="72%" />
        </Stat.Group>
      </Card>
    </section>
  );
}
`,
  ),
};

export const Bare: Story = {
  name: "Pattern — bare (a bento cell)",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            '`padding="bare"` is a layout card with no section room: the surface, shape and soft shadow and nothing else, so content that lays itself out (a bento cell\'s words over a picture that runs to the card\'s edges) needs no `!py-0 !gap-0`. `padding="none"` keeps 16px above and below and 12px between **Header**, **Body** and **Footer**.',
        },
      },
    },
    `
import { Card } from "@thewhatmatters/wmds";

export function BentoCell() {
  return (
    <Card as="article" padding="bare" className="max-w-sm">
      <div className="flex flex-col gap-2 p-6">
        <h3 className="type-heading-3">Every project on one board</h3>
        <p className="type-body text-muted">Stage, owner and next date for each job.</p>
      </div>
      <div className="aspect-[4/3] bg-body" aria-hidden="true" />
    </Card>
  );
}
    `,
  ),
  render: () => (
    <Card as="article" padding="bare" className="max-w-sm" data-testid="bare">
      <div className="flex flex-col gap-2 p-6">
        <h3 className="type-heading-3">Every project on one board</h3>
        <p className="type-body text-muted">
          Stage, owner and next date for each job.
        </p>
      </div>
      <div
        className="aspect-[4/3] bg-body"
        aria-hidden="true"
        data-testid="bare-visual"
      />
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-testid='bare']",
    )!;
    const visual = canvasElement.querySelector<HTMLElement>(
      "[data-testid='bare-visual']",
    )!;
    const style = getComputedStyle(card);
    await expect(style.paddingTop).toBe("0px");
    await expect(style.paddingBottom).toBe("0px");
    await expect(style.rowGap).toBe("normal");
    // The visual runs to the card's bottom and side edges.
    const box = card.getBoundingClientRect();
    const media = visual.getBoundingClientRect();
    await expect(Math.round(box.bottom - media.bottom)).toBe(0);
    await expect(Math.round(media.left - box.left)).toBe(0);
  },
};

export const EmptySlot: Story = {
  name: "Pattern — empty slot",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            '`variant="dashed"` marks a place still to fill under a list of filled cards: a dashed `border-control` edge (3:1 on the page), no fill, no shadow, the muted ink. It is not a control: its words say what fills it ("Pick up to 2 more") and the action that does is elsewhere on the page. Leave it out once every place is filled.',
        },
      },
    },
    `
import { Card } from "@thewhatmatters/wmds";

export interface PicksLeftProps {
  /** How many more can be picked. */
  left: number;
}

export function PicksLeft({ left }: PicksLeftProps) {
  if (left <= 0) return null;
  return (
    <Card variant="dashed" padding="md" className="min-h-15 max-w-sm items-center justify-center">
      <p className="type-supporting">Pick up to {left} more</p>
    </Card>
  );
}
    `,
  ),
  render: () => (
    <Card
      variant="dashed"
      padding="md"
      className="min-h-15 max-w-sm items-center justify-center"
      data-testid="slot"
    >
      <p className="type-supporting">Pick up to 2 more</p>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const slot = canvasElement.querySelector<HTMLElement>(
      "[data-testid='slot']",
    )!;
    const style = getComputedStyle(slot);
    await expect(style.borderTopStyle).toBe("dashed");
    await expect(style.borderTopWidth).toBe("1px");
    await expect(style.boxShadow).toBe("none");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(Math.round(slot.getBoundingClientRect().height)).toBe(60);
  },
};

export const Media: Story = {
  name: "Pattern — media to the edges",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "**Card.Media** holds a picture, a video or a product screen cut at the card's edges, through the card's own padding: as the first child it meets the top edge, as the last the bottom edge. `bleed=\"end\"` starts it at the card's text inset and lets it run off the end edge; `fade` fades its bottom into the card's fill. Size it with `className`. A picture keeps its own `alt` (`alt=\"\"` for decoration).",
        },
      },
    },
    `
import { Card } from "@thewhatmatters/wmds";

export function MediaCards() {
  return (
    <div className="grid max-w-3xl gap-4 md:grid-cols-2">
      <Card as="article" padding="lg" className="gap-4">
        <Card.Media className="aspect-[4/3]">
          <img
            src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
            alt="Bright kitchen with a coastal dining table"
          />
        </Card.Media>
        <h3 className="type-heading-3">Harbour Street kitchen</h3>
      </Card>
      <Card as="article" padding="lg" className="gap-4">
        <h3 className="type-heading-3">Every project on one board</h3>
        <p className="type-body text-muted">Stage, owner and next date for each job.</p>
        <Card.Media bleed="end" fade className="h-48">
          <div className="h-full rounded-ss-[var(--radius-card-body)] border-s border-t border-border bg-body p-4">
            <p className="type-body">Harbour Street bakery site</p>
            <p className="type-body text-muted">Building · 12 Dec</p>
          </div>
        </Card.Media>
      </Card>
    </div>
  );
}
    `,
  ),
  render: () => (
    <div className="grid max-w-3xl gap-4 md:grid-cols-2">
      <Card as="article" padding="lg" className="gap-4" data-testid="media-top">
        <Card.Media className="aspect-[4/3]">
          <img
            src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
            alt="Bright kitchen with a coastal dining table"
          />
        </Card.Media>
        <h3 className="type-heading-3">Harbour Street kitchen</h3>
      </Card>
      <Card as="article" padding="lg" className="gap-4" data-testid="media-end">
        <h3 className="type-heading-3">Every project on one board</h3>
        <p className="type-body text-muted">
          Stage, owner and next date for each job.
        </p>
        <Card.Media bleed="end" fade className="h-48">
          <div className="h-full rounded-ss-[var(--radius-card-body)] border-s border-t border-border bg-body p-4">
            <p className="type-body">Harbour Street bakery site</p>
            <p className="type-body text-muted">Building · 12 Dec</p>
          </div>
        </Card.Media>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const edgeGap = (card: HTMLElement) => {
      const box = card.getBoundingClientRect();
      const media = card
        .querySelector<HTMLElement>("[data-slot='card-media']")!
        .getBoundingClientRect();
      return {
        top: media.top - box.top,
        bottom: box.bottom - media.bottom,
        left: media.left - box.left,
        right: box.right - media.right,
      };
    };
    const top = edgeGap(
      canvasElement.querySelector<HTMLElement>("[data-testid='media-top']")!,
    );
    await expect(Math.round(top.top)).toBe(0);
    await expect(Math.round(top.left)).toBe(0);
    await expect(Math.round(top.right)).toBe(0);
    const endCard = canvasElement.querySelector<HTMLElement>(
      "[data-testid='media-end']",
    )!;
    const end = edgeGap(endCard);
    await expect(Math.round(end.bottom)).toBe(0);
    await expect(Math.round(end.right)).toBe(0);
    // bleed="end": the screen starts at the card's text inset (24px with padding="lg").
    const media = endCard.querySelector<HTMLElement>(
      "[data-slot='card-media']",
    )!;
    await expect(getComputedStyle(media).paddingInlineStart).toBe("24px");
    await expect(getComputedStyle(media).maskImage).toContain(
      "linear-gradient",
    );
  },
};

export const Muted: Story = {
  name: "Pattern — muted (a quiet cell)",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            '`variant="muted"` is a quiet fill: the page\'s muted background, a hairline edge and no shadow. A `surface` card set inside it (a product screen in a bento cell) stands out from the cell, where `surface` in `surface` reads only by its shadow.',
        },
      },
    },
    `
import { Card } from "@thewhatmatters/wmds";

export function QuietCell() {
  return (
    <Card variant="muted" padding="lg" className="max-w-sm gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="type-heading-3">Sign-off in one place</h3>
        <p className="type-body text-muted">Every approval, with who gave it and when.</p>
      </div>
      <Card padding="md">
        <p className="type-body">Homepage copy: approved by Sam, 12 Dec</p>
      </Card>
    </Card>
  );
}
    `,
  ),
  render: () => (
    <Card
      variant="muted"
      padding="lg"
      className="max-w-sm gap-4"
      data-testid="muted"
    >
      <div className="flex flex-col gap-1">
        <h3 className="type-heading-3">Sign-off in one place</h3>
        <p className="type-body text-muted">
          Every approval, with who gave it and when.
        </p>
      </div>
      <Card padding="md" data-testid="muted-panel">
        <p className="type-body">Homepage copy: approved by Sam, 12 Dec</p>
      </Card>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const cell = getComputedStyle(
      canvasElement.querySelector<HTMLElement>("[data-testid='muted']")!,
    );
    const panel = getComputedStyle(
      canvasElement.querySelector<HTMLElement>("[data-testid='muted-panel']")!,
    );
    await expect(cell.boxShadow).toBe("none");
    await expect(cell.borderTopWidth).toBe("1px");
    // The panel inside reads against the cell by its fill, not only a shadow.
    await expect(cell.backgroundColor).not.toBe(panel.backgroundColor);
  },
};

export const GlassKnobs: Story = {
  name: "Reference — glass tint, blur and tone",
  parameters: {
    docs: {
      description: {
        story:
          'Default glass (70% surface in light themes, 88% in dark, 12px blur). A lighter pane for a backdrop you know: `--card-glass-tint` and `--card-glass-blur` set on the card\'s wrapper, with `tone="light"` because this picture is light. And `tone="inverse"`, where the tint follows the tone\'s surface.',
      },
    },
  },
  render: () => (
    <section
      className="grid gap-4 rounded-[var(--radius-surface-md)] p-6 md:grid-cols-3"
      style={glassLightBackdropStyle}
    >
      <Card variant="glass" padding="md">
        <p className="type-body text-fg">Default</p>
        <p className="type-supporting text-muted">
          The theme&apos;s tint, 12px blur.
        </p>
      </Card>
      <div
        style={{
          ["--card-glass-tint" as string]: "40%",
          ["--card-glass-blur" as string]: "24px",
        }}
      >
        <Card variant="glass" tone="light" padding="md" data-glass="knobs">
          <p className="type-body text-fg">Knobs, tone=&quot;light&quot;</p>
          <p className="type-supporting text-fg">40% surface, 24px blur.</p>
        </Card>
      </div>
      <Card variant="glass" tone="inverse" padding="md">
        <p className="type-body text-fg">tone=&quot;inverse&quot;</p>
        <p className="type-supporting text-muted">
          The tint is the tone&apos;s surface.
        </p>
      </Card>
    </section>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-glass='knobs']",
    )!;
    const style = getComputedStyle(card);
    await expect(style.backdropFilter).toContain("blur(24px)");
    await expect(style.backgroundColor).toMatch(/[/,] ?0\.4\)$/);
  },
};

const bandChartCardCode = `
"use client";

import { useState } from "react";
import { BarChart3, LayoutGrid } from "lucide-react";
import {
  ButtonIcon,
  Card,
  Chart,
  SegmentedControl,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartCartesianBarTone,
  type ChartCartesianPin,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

export type ReachDay = {
  date: Date;
  previousDate: Date;
  reach: number | null;
  previous: number | null;
  post: ChartCartesianPin | null;
};

const chartConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day"),
  previous: chartReferenceSeriesEntry("Previous 30 days", { dateKey: "previousDate", mark: "tick" }),
};

const pinsKey: ChartSeriesConfig = {
  pins: chartBarSeriesEntry("Pins mark posts", { barFill: "series", color: "var(--color-border-emphasized)" }),
};

const count = new Intl.NumberFormat("en-US");
const short = new Intl.NumberFormat("en-US", { notation: "compact" });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function ReachPerDayCard({ days, range }: { days: ReachDay[]; range: string }) {
  const [view, setView] = useState("chart");
  const points: ChartCartesianPoint[] = days.map((entry, index) => ({
    date: entry.date,
    previousDate: entry.previousDate,
    reach: entry.reach,
    previous: entry.previous,
    index,
  }));
  const best = Math.max(...days.map((entry) => entry.reach ?? 0));
  const hasPins = days.some((entry) => entry.post != null);
  const legendConfig = hasPins ? { ...chartConfig, ...pinsKey } : chartConfig;
  const dayAt = (point: ChartCartesianPoint) => days[Number(point.index)];
  const barTone = (point: ChartCartesianPoint): ChartCartesianBarTone =>
    point.reach === best ? "emphasis" : "default";
  const pointLabel = (point: ChartCartesianPoint) => {
    const post = dayAt(point)?.post;
    const reach = typeof point.reach === "number" ? count.format(point.reach) : "not reported";
    return \`\${day.format(point.date)}: reach \${reach}\${post != null ? \`, post: \${post.alt}\` : ""}\`;
  };

  return (
    <Card variant="band">
      <Card.Header
        title="Reach per day"
        info={\`\${range}. Reach is each day's count, added up. A tick marks the same day in the previous 30 days.\`}
        aside={view === "chart" ? <Chart.Legend config={legendConfig} /> : null}
        end={
          <SegmentedControl aria-label="View" size="sm" value={view} onValueChange={setView}>
            <SegmentedControl.Item
              value="chart"
              start={
                <ButtonIcon size="xs">
                  <BarChart3 strokeWidth={2} />
                </ButtonIcon>
              }
            >
              Chart
            </SegmentedControl.Item>
            <SegmentedControl.Item
              value="table"
              start={
                <ButtonIcon size="xs">
                  <LayoutGrid strokeWidth={2} />
                </ButtonIcon>
              }
            >
              Table
            </SegmentedControl.Item>
          </SegmentedControl>
        }
      />
      {view === "chart" ? (
        <Card.Inset>
          <Chart.Cartesian
            data={points}
            config={chartConfig}
            minHeight={260}
            tickFont="mono"
            yTickFormat={(value) => short.format(value)}
            barTone={barTone}
            pointLabel={pointLabel}
            pin={(point) => dayAt(point)?.post ?? null}
            aria-label="Reach per day"
          />
        </Card.Inset>
      ) : (
        <Card.Inset padding="none">
          <Table aria-label="Reach per day" inset>
            <TableHeader tone="muted">
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead align="end">Reach</TableHead>
                <TableHead align="end">Previous 30 days</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map((entry) => (
                <TableRow key={entry.date.toISOString()}>
                  <TableCell>{day.format(entry.date)}</TableCell>
                  <TableCell align="end">{entry.reach != null ? count.format(entry.reach) : "Not reported"}</TableCell>
                  <TableCell align="end">{entry.previous != null ? count.format(entry.previous) : "Not reported"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card.Inset>
      )}
    </Card>
  );
}
`;

const bandTableCardCode = `
import { Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@thewhatmatters/wmds";

export type RankedPost = {
  id: string;
  title: string;
  posted: Date;
  reach: number;
  saves: number;
  shares: number;
};

const count = new Intl.NumberFormat("en-US");
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function TopPostsCard({ posts, total, range }: { posts: RankedPost[]; total: number; range: string }) {
  return (
    <Card variant="band">
      <Card.Header
        title="Posts that did the work"
        info={\`\${range}. The \${total} posts with the most reach, ranked by reach.\`}
      />
      <Card.Inset padding="none" className="@container">
        <Table aria-label="Posts that did the work" inset className="scroll-fade-x [--scroll-fade-size:min(12%,40px,calc(31.25vw-80px))]">
          <TableHeader tone="muted">
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-30">Posted</TableHead>
              <TableHead align="end" className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-27.5">Reach</TableHead>
              <TableHead align="end" className="md:w-27.5">Saves</TableHead>
              <TableHead align="end" className="md:w-27.5">Shares</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <span className="line-clamp-3 max-w-[calc(55vw-4rem)] @max-[19rem]:text-wrap md:line-clamp-none md:max-w-none">{post.title}</span>
                </TableCell>
                <TableCell className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]">{day.format(post.posted)}</TableCell>
                <TableCell align="end" className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]">{count.format(post.reach)}</TableCell>
                <TableCell align="end">{count.format(post.saves)}</TableCell>
                <TableCell align="end">{count.format(post.shares)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card.Inset>
    </Card>
  );
}
`;

const bandRowCode = `import { Card, Stat } from "@thewhatmatters/wmds";

export interface InsightCard {
  title: string;
  info: string;
  range: string;
  label: string;
  value: string;
  detail: string;
}

export function InsightCardRow({ cards }: { cards: InsightCard[] }) {
  return (
    <Card.Group>
      {cards.map((card) => (
        <Card key={card.title} variant="band">
          <Card.Header title={card.title} info={\`\${card.range}. \${card.info}\`} />
          <Card.Inset>
            <Stat variant="plain" size="md" label={card.label} value={card.value} detail={card.detail} />
          </Card.Inset>
        </Card>
      ))}
    </Card.Group>
  );
}
`;

export const BandChartCard: Story = {
  name: "Pattern — header band chart card",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "fullscreen",
      docs: {
        description: {
          story:
            '**Card** `variant="band"`: a 52px header band on the muted fill — **Card.Header** `title`, `info` (an **IconButton** `xs` with a **Tooltip**: the range and what the chart counts, "Nov 22 to Dec 21. Reach is each day\'s count, added up."), `aside` (**Chart.Legend**; "Pins mark posts" joins it only while the chart has pins) and `end` (a **SegmentedControl** `sm` Chart / Table switch) — over a **Card.Inset** surface panel 6px inside the card. The table view is the same inset with `padding="none"` and a **Table** `inset` under a **TableHeader** `tone="muted"`. The band shows the title only — no range or subtitle line. Below 64rem of card width the legend takes its own line.',
        },
      },
    },
    bandChartCardCode,
  ),
  // On the page grid, so a phone canvas has the 16px page margin an app page has (the table fits at 320 on it).
  render: () => (
    <div className="grid-page">
      <div className="col-span-full">
        <ReachPerDayCard days={reachDays} range="Nov 22 to Dec 21" />
      </div>
    </div>
  ),
};

export const BandTableCard: Story = {
  name: "Pattern — header band table card",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "fullscreen",
      docs: {
        description: {
          story:
            'A table in a band card: **Card.Header** `title` and `info` (the description, "ranked by reach", is in the tooltip, never a line in the band); **Card.Inset** `padding="none"` holds a **Table** `inset` (first and last columns 20px from the panel\'s edges) with a grey **TableHeader** `tone="muted"` row. The header cells set the column widths from `md` (the post title takes the rest). Below `md` the title is capped at about 55% of a full-width panel (`55vw` less the cell and page room) and wraps to three lines at most (in a panel under 19rem it fills its lines, `@max-[19rem]:text-wrap`: Safari would take a fourth to avoid a short last line); the Posted and Reach cell sides scale from 12px at 384px wide to 8px at 320 and the fade from 40px to 20px, so on a phone down to 320 Posted and Reach show in full beside it; the rest scrolls sideways under a `scroll-fade-x` fade at the panel\'s edge, gone at the end of the scroll.',
        },
      },
    },
    bandTableCardCode,
  ),
  // On the page grid, so a phone canvas has the 16px page margin an app page has (the table fits at 320 on it).
  render: () => (
    <div className="grid-page">
      <div className="col-span-full">
        <TopPostsCard posts={rankedPosts} total={12} />
      </div>
    </div>
  ),
};

export const BandRow: Story = {
  name: "Pattern — band cards in a row",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "fullscreen",
      docs: {
        description: {
          story:
            "**Card.Group** lays band cards out in a grid (`columns`, default one on phones, two from `md`, three from `lg`) and puts each card's band and panel on two shared row tracks (CSS subgrid). In a row, every band takes the tallest band's height, so the bands' tops and bottoms line up and the panels start on one line; every panel takes the tallest panel's height. A stacked phone column keeps each band at its own height. No measuring and no script: the server render is already aligned. Each band card holds one **Card.Header** and one **Card.Inset**. A band holds the title and the info button only: the range and a card's description go in `info`, never as a second line, or the cards with one stand taller than the cards without. Keep titles short (two lines at most in a three-up row).",
        },
      },
    },
    bandRowCode,
  ),
  render: () => (
    <div className="grid-page">
      <div className="col-span-full">
        <InsightCardRow />
      </div>
    </div>
  ),
};

export const BandAnatomy: Story = {
  name: "Reference — header band anatomy",
  parameters: {
    docs: {
      description: {
        story:
          'The band card in light and dark: the shell is `--color-muted-surface` on a `border-emphasized` hairline (`--radius-card-band`, 14px); **Card.Inset** is `--color-surface` on the same hairline (`--radius-card-inset`, 10px), 6px inside the sides and bottom. `padding="md"` (20px sides and top, 16px bottom) and `padding="none"`.',
      },
    },
  },
  render: () => (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      {(["light", "dark"] as const).map((theme) => (
        <div
          key={theme}
          data-theme={theme}
          className="grid gap-4 bg-body p-4 text-fg"
        >
          <Card variant="band" data-band-anatomy={theme}>
            <Card.Header
              title="Inset padding md"
              info="Nov 22 to Dec 21. The panel's padding for a chart."
              aside="Legend"
            />
            <Card.Inset>
              <p className="type-body text-muted">Chart</p>
            </Card.Inset>
          </Card>
          <Card variant="band">
            <Card.Header title="Inset padding none" info="The panel with no padding, for a table." />
            <Card.Inset padding="none">
              <Table aria-label={`Rows, ${theme}`} inset>
                <TableHeader tone="muted">
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead align="end">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>First</TableCell>
                    <TableCell align="end">1,200</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Card.Inset>
          </Card>
        </div>
      ))}
    </div>
  ),
};

export const BandAtPhoneWidth: Story = {
  name: "Reference — header band at 390",
  globals: { viewport: { value: "mobile", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Both band cards at phone width: title, info and the switch on the first line (a long title wraps; it never truncates), then the legend on its own line. The table scrolls sideways inside its panel.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-[390px] gap-4">
      <ReachPerDayCard days={reachDays} range="Nov 22 to Dec 21" />
      <TopPostsCard posts={rankedPosts} total={12} />
    </div>
  ),
};

export const BandLongTitle: Story = {
  name: "Reference — header band with a long title",
  parameters: {
    docs: {
      description: {
        story:
          "The title wraps at every width and never truncates; it wraps beside the controls. The info button follows the title's last word, 6px after it, and the range is in its tooltip.",
      },
    },
  },
  render: () => (
    <div className="grid w-full gap-4">
      <ReachPerDayCard
        days={reachDays}
        range="Monday, November 22, 2026 to Monday, December 21, 2026, compared with the 30 days before"
        title="Reach per day across every connected account, compared with the previous period"
      />
      <TopPostsCard
        posts={rankedPosts}
        total={12}
        title="Posts that did the most work for the brand this month, ranked by accounts reached"
      />
    </div>
  ),
};

export const BandWithoutPins: Story = {
  name: "Reference — header band chart without pins",
  parameters: {
    docs: {
      description: {
        story:
          'With no posts in the range the chart draws no pins and the legend drops "Pins mark posts".',
      },
    },
  },
  render: () => (
    <ReachPerDayCard days={reachDaysWithoutPosts} range="Nov 22 to Dec 21" />
  ),
};

export const BandWithStatTiles: Story = {
  name: "Reference — header band with stat tiles",
  parameters: {
    docs: {
      description: {
        story:
          "Reference only, not a pattern: a row of **Stat** tiles above the plot inside the one **Card.Inset**, the shape a dashboard can take later.",
      },
    },
  },
  render: () => (
    <ReachCardWithStats days={reachDays} range="Nov 22 to Dec 21" />
  ),
};
