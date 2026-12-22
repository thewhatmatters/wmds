import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BarChart3, Info, Receipt, Share2, Unplug, Wallet } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Card } from "../Card/Card";
import { cardLayoutBodyOccupantInsetXClasses } from "../Card/cardStyles";
import { PageHeader } from "../PageHeader/PageHeader";
import { Stat, statSizes, statVariants } from "./Stat";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { lockedViewportStory } from "../../../lib/viewports";

const meta = {
  title: "Components/Stat",
  component: Stat,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    size: { control: "select", options: [...statSizes] },
    variant: { control: "select", options: [...statVariants] },
    label: { control: "text" },
    value: { control: "text" },
    trend: { control: false },
    context: { control: "text" },
    icon: { control: false },
    action: { control: false },
    unavailable: { control: false },
    start: { control: false },
    end: { control: false },
    loading: { control: "boolean" },
  },
  args: {
    label: "Followers",
    value: "12,480",
    size: "sm",
    variant: "tile",
    loading: false,
  },
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

**Scalar metrics** — label + headline value for at-a-glance figures, on a dashboard or a marketing page. Not a chart; pair **Card** + **Chart** when history or capacity marks are needed.

| Pattern | Props |
|---------|--------|
| **Insights row** | **Stat.Group** + multiple **Stat** \`size="sm"\` |
| **With trend** | \`trend={{ value, direction, label? }}\` — muted **Badge** beside the value. \`direction\` \`flat\` matches \`neutral\` |
| **Hero KPI** | \`size="md"\` — larger type before a chart in **Card.Body** |
| **Hero stat** | \`size="lg"\` — \`type-display-3\` tabular figure, \`context\` ("vs $14,850"), \`icon\`, \`action\` |
| **Header figure** | \`size="xl"\` — the display face at 28px on phones, 36px from 1280px, on a 1.1 line; the \`lg\` label (14px); set tight — 4px gaps and the 12px line under the figure on the 16px caption line. For a row of figures that heads a card (**Pattern — metric tabs in a card**) |
| **Not connected** | \`unavailable={{ reason }}\` — muted "Not connected" replaces the figure; \`trend\` stays hidden |
| **Loading** | \`loading\` — **Skeleton** label + value (\`lg\` adds the context bar); a **Stat.Tab** holds three lines (label, value, the line under it) at a loaded tab's height, so a chart below does not move; \`aria-busy\` on the tile |
| **On a framed surface** | \`variant="plain"\` — the figure alone, no border, fill or padding, when a **Card**, a band or a picture already frames it |
| **Editorial row** | \`variant="ruled"\` — a hairline above each figure. Copy **Pattern — ruled figures** |
| **Metric tabs** | **Stat.Tab** in **Stat.Group** \`value\` / \`onValueChange\` — figures that switch the chart under the row. Copy **Pattern — metric tabs** |
| **Context tone** | \`contextTone\` \`neutral\` (default, muted) / \`success\` / \`destructive\` — the ink of the \`context\` line, by what the change means (the names of **Badge** \`variant\`). Keep the sign in the text: colour is never the only signal, and the sign is what a screen reader hears |
| **Metric tabs in a card** | **Stat.Group** \`variant="divided"\` as the first **Card.Media** — one ruled row of cells across the card's top, the selected tab underlined on the rule, the chart below. Tabs may sit in any column. Copy **Pattern — metric tabs in a card** |
| **Slots** | \`icon\` leading tile, \`action\` (**Button** \`size="sm"\`) trailing, \`start\` / \`end\` beside the label |

Section chrome (**Insights** heading, **Share** action) — **PageHeader** \`variant="page"\`; not part of **Stat**.

## Anatomy

\`\`\`
Stat (article)
├── label row       — [icon tile] [start] label [end] [action]
├── value + trend?  — tabular headline + muted Badge
└── context?        — visible secondary line (or the unavailable reason)
\`\`\`

**Stat.Group** — \`grid-cols-2\` mobile, \`columns\` at lg+ (default 4).

**Stat.Tab** — the same tile as a \`tab\` (\`tabValue\`, \`panelId\`). Every **Stat.Tab** in a group joins one \`tablist\`, named by the group's \`aria-label\` and placed first in the row; plain **Stat** tiles stay outside it.

\`\`\`
Stat.Group (group)
├── tablist                 — the Stat.Tab tiles, one Tab stop (roving)
│   └── Stat.Tab (tab)      — name: label, value, trend, context; detail is the description
├── info actions            — each Stat.Tab \`action\`, its own stop, over its tile's top-end corner
└── Stat …                  — plain tiles, not focusable but for their own \`action\`
\`\`\`

Every tab has a 2px bar inside its bottom edge: the control-border colour at rest (it reads as pickable), the muted ink with the ghost fill on hover and focus, the ink when selected. Plain tiles have none. In a row with tabs, labels stop at two lines with an ellipsis (the whole label stays in the tab's name), every label in a row takes the tallest one's height so the values line up, and each info button overhangs into the tile's padding so a label gives up only 24px (the glyph and an 8px gap). Left / Right move the selection among the tabs only (plain tiles are skipped; it wraps), Home / End go to the ends; selection follows focus. A button can't sit inside a \`tab\`, so a tab's \`action\` renders after the tablist and is placed over the tile's top-end corner; the label row keeps that corner free. Focus order: the tablist, then the tabs' info buttons, then the plain tiles' info buttons, left to right.

**Stat.Group** \`variant="divided"\` draws the cells itself: no gap, each cell padded to the card inset (16px in a layout **Card**, from \`--card-media-inset\`), a hairline between columns and between rows (two across below lg), a rule under the row. Leave each tile's \`variant\` out there. Tabs keep the column of their place among the children, so a plain tile can sit between two tabs (the tablist spans the row; the arrows still move between tabs only, in visual order, and since the row wraps two by two below lg, Down and Up move to the next and the previous tab too). The selected tab's 3px ink bar covers the rule under its cell, the full cell width; unselected tabs show no bar until hover or focus. Plain tiles look the same but take no hover fill, keep the default cursor and are not Tab stops. Every cell's \`action\` (an info **IconButton** \`size="sm"\`: a 16px glyph, 44px on touch) sits in its top-end corner inside the cell's padding, follows the inset, and is its own Tab stop — outside a tab's name, and a plain tile's only stop; after the tablist, the info buttons take focus in the cells' visual order. The focus ring is inset on a layer above the bar, and in the row's top corners it follows the card's corner radius (\`--stat-group-corner\`), so the card never clips it. A loading cell, plain tile or tab, takes its line boxes from the loaded text (the label laid out unseen, the figure's line, the caption line), so the loading row is the loaded row's height, and a loading tab draws no bar. Pass \`context\` while loading when the app still has it (Refresh): it is laid out unseen (hidden from assistive tech, not selectable) with a bar in each line, so the row wraps as the loaded one at any width. With no text yet (first load), \`loadingLines={{ base: 2, lg: 1 }}\` on a tile or the group holds a second line. A tile whose loaded form has no line under the figure takes \`loadingLines={0}\`, so a two-by-two row of such tiles loads at its loaded height (**Reference — loading tiles with no line**). A label breaks only between words. Below \`sm\` the gap before the info button closes to 4px; when the longest word still doesn't fit beside the button, the button follows the label's last word on its line (the next line only when the word and the button can't share one inside the cell) — the label stays first, never splits a word, clips or runs past the cell. The cell inset is the knob \`--stat-divided-inset\` (default \`--card-media-inset\`, which a layout **Card** takes from its \`--card-inset\` knob — set that on the **Card**, \`xl:[--card-inset:1.5rem]\`, and the tiles, the title and the chart share one inset; \`--card-media-gap\` sets the space under the row); set it on the group only for a different inset, and the hairlines, the bar, the ring and the loading lines follow the cell. \`--stat-divided-inset-block\` (default the inset) sets the top and bottom alone (\`xl:[--stat-divided-inset-block:1.25rem]\`). Keep the 16px default below lg: at 24px a 144px phone cell can wrap a figure such as 18,412.

\`variant\` picks the frame: \`tile\` (default, bordered tile), \`plain\` (none) or \`ruled\` (hairline above). \`id\`, \`data-*\` and \`aria-*\` pass through to the root of **Stat** and **Stat.Group**, so a page can anchor or animate a figure without a wrapper.

## Best practices

- **Do** pre-format values in app code (\`12,480\`, \`4.2%\`, \`256K\`) — **Stat** does not locale-format.
- **Do** use **Stat.Group** \`aria-label\` when the row is a meaningful dashboard region — required with **Stat.Tab** (it names the tablist).
- **Do** put **Stat.Tab** tiles directly in **Stat.Group** (a fragment is fine), and give the panel \`role="tabpanel"\`, the tab's \`panelId\` as its \`id\` and \`aria-labelledby\` the selected tab's \`id\`.
- **Do** pass a tab's info button as \`action\` (**IconButton** \`size="sm"\` — 36px, 44px on touch), never in \`end\` or \`start\`, which sit inside the tab.
- **Do** keep the \`context\` line short and put a date range on its own line in \`detail\` ("+38% vs previous", then "Oct 19 to Nov 16"): at 390px a long context line wraps mid-date.
- **Don't** make a single figure a tab: one figure with nothing to switch is a plain **Stat**.
- **Do** use \`trend.direction\` so badge variant matches semantic up/down. \`neutral\` and \`flat\` stay muted.
- **Do** set \`contextTone\` by what a change means, not by its direction: a fall can be \`neutral\`, a rise in cost \`destructive\`. Keep the sign ("+38%", "−0.4 pts") in the text.
- **Do** put comparison copy on \`context\` ("vs $14,850"). \`trend.label\` is only the badge tooltip.
- **Do** pass a Lucide glyph to \`icon\` and **Button** \`size="sm"\` to \`action\`.
- **Do** use \`unavailable\` when the source is unwired — do not fake a zero.
- **Do** use inline mono trend (\`chartKpiTrend*\`) when a KPI sits directly above **Chart** marks — not **Badge**.
- **Do** use \`variant="plain"\` inside a **Card** or on a toned band instead of stripping the tile with \`className\`.
- **Don't** put charts inside **Stat** — compose **Card** + **Chart** for plots.
- **Don't** use **Stat** for table cells — future **Table** molecule.

## For agents building UIs

Copy **Pattern — insights row** for overview metrics. Copy **Pattern — hero stat** for a \`size="lg"\` figure with a visible "vs" line. **PageHeader** + **Stat.Group** for the overview band.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InsightsRow: Story = {
  name: "Pattern — insights row",
  render: () => (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        variant="page"
        title="Insights"
        end={
          <Button role="secondary" size="sm" icon={<Share2 strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Stat.Group aria-label="Insights metrics" columns={4}>
        <Stat label="Followers" value="12,480" trend={{ value: "+2.1%", direction: "up", label: "vs last period" }} />
        <Stat label="ER" value="4.2%" trend={{ value: "+0.3%", direction: "up" }} />
        <Stat label="Reach" value="256K" trend={{ value: "-1.2%", direction: "down" }} />
        <Stat label="Saves" value="3,241" />
      </Stat.Group>
    </div>
  ),
  parameters: storyCopySource(`
import { Button, PageHeader, Stat } from "@thewhatmatters/wmds";
import { Share2 } from "lucide-react";

export function InsightsOverview() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        variant="page"
        title="Insights"
        end={
          <Button role="secondary" size="sm" icon={<Share2 strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Stat.Group aria-label="Insights metrics" columns={4}>
        <Stat label="Followers" value="12,480" trend={{ value: "+2.1%", direction: "up" }} />
        <Stat label="ER" value="4.2%" />
        <Stat label="Reach" value="256K" />
        <Stat label="Saves" value="3,241" />
      </Stat.Group>
    </div>
  );
}
`),
};

export const WithTrend: Story = {
  name: "Pattern — with trend",
  args: {
    label: "Reach",
    value: "256K",
    trend: { value: "+12.4%", direction: "up", label: "vs prior 30 days" },
  },
};

export const HeroKpi: Story = {
  name: "Pattern — hero KPI",
  parameters: {
    docs: {
      description: {
        story:
          "`size=\"md\"` — larger headline before a chart occupant in **Card.Body**. Trend still uses muted **Badge** on standalone tiles.",
      },
    },
  },
  render: () => (
    <div className="mx-auto w-full max-w-sm">
      <Stat
        size="md"
        label="Engagement rate"
        value="4.2%"
        trend={{ value: "+0.3%", direction: "up", label: "vs last week" }}
      />
    </div>
  ),
};

const heroStatCopySource = `
import { Button, Stat } from "@thewhatmatters/wmds";
import { BarChart3, Receipt, Unplug, Wallet } from "lucide-react";

export function HeroStats() {
  return (
    <Stat.Group aria-label="Performance" columns={2}>
      <Stat
        size="lg"
        icon={<Receipt strokeWidth={2} />}
        label="Attributed revenue"
        value="$18,420"
        trend={{ value: "+24.1%", direction: "up" }}
        context="vs $14,850"
        action={
          <Button role="secondary" size="sm">
            View details
          </Button>
        }
      />
      <Stat
        size="lg"
        icon={<BarChart3 strokeWidth={2} />}
        label="Return on spend"
        value="2.7×"
        trend={{ value: "−0.4", direction: "down" }}
        context="vs 3.1×"
      />
      <Stat
        size="lg"
        icon={<Wallet strokeWidth={2} />}
        label="Available to spend"
        value="$14.00"
        trend={{ value: "0.0%", direction: "flat" }}
        context="of $1M goal"
      />
      <Stat
        size="lg"
        icon={<Unplug strokeWidth={2} />}
        label="Content awaiting approval"
        value=""
        unavailable={{ reason: "Google Analytics is not linked" }}
        action={
          <Button role="secondary" size="sm">
            Connect
          </Button>
        }
      />
    </Stat.Group>
  );
}
`;

export const HeroStat: Story = {
  name: "Pattern — hero stat",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            '`size="lg"` — display figure, tabular numbers, and a visible `context` line. `unavailable` replaces the figure with "Not connected" and a reason. `direction="flat"` keeps the trend badge muted.',
        },
      },
    },
    heroStatCopySource,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-3xl">
      <Stat.Group aria-label="Performance" columns={2}>
        <Stat
          size="lg"
          icon={<Receipt strokeWidth={2} />}
          label="Attributed revenue"
          value="$18,420"
          trend={{ value: "+24.1%", direction: "up" }}
          context="vs $14,850"
          action={
            <Button role="secondary" size="sm">
              View details
            </Button>
          }
        />
        <Stat
          size="lg"
          icon={<BarChart3 strokeWidth={2} />}
          label="Return on spend"
          value="2.7×"
          trend={{ value: "−0.4", direction: "down" }}
          context="vs 3.1×"
        />
        <Stat
          size="lg"
          icon={<Wallet strokeWidth={2} />}
          label="Available to spend"
          value="$14.00"
          trend={{ value: "0.0%", direction: "flat" }}
          context="of $1M goal"
        />
        <Stat
          size="lg"
          icon={<Unplug strokeWidth={2} />}
          label="Content awaiting approval"
          value=""
          unavailable={{ reason: "Google Analytics is not linked" }}
          action={
            <Button role="secondary" size="sm">
              Connect
            </Button>
          }
        />
      </Stat.Group>
    </div>
  ),
};

const metricTabsCopySource = `
"use client";

import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { IconButton, Stat } from "@thewhatmatters/wmds";

export type InsightsMetric = "reach" | "followers";

export interface InsightsMetricTabsProps {
  reachChart: ReactNode;
  followersChart: ReactNode;
  onInfo: (metric: string) => void;
}

export function InsightsMetricTabs({ reachChart, followersChart, onInfo }: InsightsMetricTabsProps) {
  const [metric, setMetric] = useState<InsightsMetric>("reach");

  return (
    <div className="flex flex-col gap-4">
      <Stat.Group
        aria-label="Insights metrics"
        columns={4}
        value={metric}
        onValueChange={(next) => setMetric(next as InsightsMetric)}
      >
        <Stat.Tab
          tabValue="reach"
          id="metric-tab-reach"
          panelId="metric-panel"
          label="Daily reach"
          value="61.4K"
          context="+38% vs previous"
          detail="Oct 19 to Nov 16"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About daily reach" onClick={() => onInfo("daily-reach")} />
          }
        />
        <Stat.Tab
          tabValue="followers"
          id="metric-tab-followers"
          panelId="metric-panel"
          label="Followers"
          value="18,412"
          context="+612 new"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About followers" onClick={() => onInfo("followers")} />
          }
        />
        <Stat
          label="Typical reach"
          value="11.2K"
          context="+9%"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About typical reach" onClick={() => onInfo("typical-reach")} />
          }
        />
        <Stat
          label="Engagement rate"
          value="6.1%"
          context="−0.4 pts"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About engagement rate" onClick={() => onInfo("engagement-rate")} />
          }
        />
      </Stat.Group>
      <section id="metric-panel" role="tabpanel" aria-labelledby={metric === "reach" ? "metric-tab-reach" : "metric-tab-followers"}>
        {metric === "reach" ? reachChart : followersChart}
      </section>
    </div>
  );
}
`;

function MetricInfo({ name }: { name: string }) {
  return <IconButton role="ghost" size="sm" icon={<Info strokeWidth={2} />} aria-label={`About ${name}`} />;
}

export const StandaloneInfoTapArea: Story = {
  name: "Reference — standalone stat with an info button",
  parameters: {
    docs: {
      description: {
        story:
          "A **Stat** on its own (not in a **Stat.Group**) with an info `action`: the **IconButton** `sm` is drawn at 36px and overhangs the label row as in a `divided` cell (8px up and down, 10px toward the end), so its glyph ends on the padding line and the label starts at the top padding. On a touch screen an invisible layer brings its tap area to 44px. `md` and `lg` sizes.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Stat label="Followers" value="18,412" context="+2.1% vs last month" action={<MetricInfo name="followers" />} />
      <Stat size="lg" label="Typical reach" value="11.2K" detail="Nov 17 to Dec 16" action={<MetricInfo name="typical reach" />} />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ["About followers", "About typical reach"]) {
      const button = canvas.getByRole("button", { name });
      const box = button.getBoundingClientRect();
      // Drawn at 36px; the touch layer is the wrapper's coarse-pointer rule on the button.
      await expect(Math.round(box.width)).toBe(36);
      await expect(Math.round(box.height)).toBe(36);
      await expect(button.parentElement!.className).toContain("pointer-coarse:[&>button]:after:-inset-1");
      await expect(getComputedStyle(button).position).toBe("relative");
      // The glyph ends on the tile's padding line; the label starts at the top padding.
      // The tile: the nearest ancestor with padding.
      let shell = button.parentElement!;
      while (parseFloat(getComputedStyle(shell).paddingTop) === 0) shell = shell.parentElement!;
      const style = getComputedStyle(shell);
      const shellBox = shell.getBoundingClientRect();
      const glyph = button.querySelector("svg")!.getBoundingClientRect();
      const contentEnd = shellBox.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
      const contentTop = shellBox.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
      await expect(Math.abs(glyph.right - contentEnd)).toBeLessThanOrEqual(1);
      // The label row (the trail's parent) starts at the top padding.
      const labelRow = button.parentElement!.parentElement!;
      await expect(Math.abs(labelRow.getBoundingClientRect().top - contentTop)).toBeLessThanOrEqual(1);
    }
  },
};

export const MetricTabs: Story = {
  name: "Pattern — metric tabs",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Two **Stat.Tab** tiles switch the panel under the row; the two plain tiles stay figures. One `tablist` holds the tabs (the first Tab stop), then each info button is its own stop. Phones keep two across, tabs on the first row.",
        },
      },
    },
    metricTabsCopySource,
  ),
  render: function MetricTabsRender() {
    const [metric, setMetric] = useState("reach");

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Stat.Group aria-label="Insights metrics" columns={4} value={metric} onValueChange={setMetric}>
          <Stat.Tab
            tabValue="reach"
            id="metric-tab-reach"
            panelId="metric-panel"
            label="Daily reach"
            value="61.4K"
            context="+38% vs previous"
            detail="Oct 19 to Nov 16"
            action={<MetricInfo name="daily reach" />}
          />
          <Stat.Tab
            tabValue="followers"
            id="metric-tab-followers"
            panelId="metric-panel"
            label="Followers"
            value="18,412"
            context="+612 new"
            action={<MetricInfo name="followers" />}
          />
          <Stat label="Typical reach" value="11.2K" context="+9%" action={<MetricInfo name="typical reach" />} />
          <Stat label="Engagement rate" value="6.1%" context="−0.4 pts" action={<MetricInfo name="engagement rate" />} />
        </Stat.Group>
        <section
          id="metric-panel"
          role="tabpanel"
          aria-labelledby={metric === "reach" ? "metric-tab-reach" : "metric-tab-followers"}
          className="flex min-h-48 items-center justify-center rounded-[var(--radius-surface-md)] border border-border bg-surface type-body text-muted"
        >
          {metric === "reach" ? "Reach per day, last 30 days" : "New followers, last 30 days"}
        </section>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Insights metrics" });
    const reach = canvas.getByRole("tab", { name: "Daily reach, 61.4K, +38% vs previous" });
    await expect(reach).toHaveAttribute("aria-selected", "true");
    await expect(reach).toHaveAccessibleDescription("Oct 19 to Nov 16");
    await expect(tablist.querySelectorAll("[role='tab']")).toHaveLength(2);
    await expect(tablist.querySelector("button:not([role='tab'])")).toBeNull();
  },
};

const alignedRowCopySource = `
import { Info } from "lucide-react";
import { IconButton, Stat } from "@thewhatmatters/wmds";

export type MetricInfoTopic = "daily-reach" | "followers" | "typical-reach";

export function MetricRow({ onInfo }: { onInfo: (topic: MetricInfoTopic) => void }) {
  return (
    <Stat.Group aria-label="Insights metrics" columns={4} aligned>
      <Stat
        label="Daily reach, 30 days"
        value="1,204"
        detail="Nov 17 to Dec 16"
        action={
          <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About daily reach" onClick={() => onInfo("daily-reach")} />
        }
      />
      <Stat
        label="Followers"
        value="86"
        action={<IconButton role="ghost" size="sm" icon={<Info />} aria-label="About followers" onClick={() => onInfo("followers")} />}
      />
      <Stat
        label="Typical reach"
        value="140"
        action={
          <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About typical reach" onClick={() => onInfo("typical-reach")} />
        }
      />
      <Stat label="Engagement rate" value="6.1%" />
    </Stat.Group>
  );
}
`;

export const AlignedRow: Story = {
  name: "Pattern — aligned row without tabs",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A row of plain tiles laid out the way **Pattern — metric tabs** is, for an account with no tabs to show (one metric, no chart switch). `aligned` on **Stat.Group**: the label rows in a visual row share the tallest one's height so the values line up, labels stop at two lines (the whole label stays in the name), and each info `action` overhangs into the tile's padding, so a label gets the same width as in a row with tabs. Without `aligned` each tile lays out on its own, as before.",
        },
      },
    },
    alignedRowCopySource,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <Stat.Group aria-label="Insights metrics" columns={4} aligned>
        <Stat label="Daily reach, 30 days" value="1,204" detail="Nov 17 to Dec 16" action={<MetricInfo name="daily reach" />} />
        <Stat label="Followers" value="86" action={<MetricInfo name="followers" />} />
        <Stat label="Typical reach" value="140" action={<MetricInfo name="typical reach" />} />
        <Stat label="Engagement rate" value="6.1%" />
      </Stat.Group>
    </div>
  ),
};

const metricCardCopySource = `
"use client";

import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Card, IconButton, Stat } from "@thewhatmatters/wmds";

export type InsightsCardMetric = "reach" | "followers";

export interface InsightsMetricCardProps {
  reachChart: ReactNode;
  followersChart: ReactNode;
  onInfo: (topic: string) => void;
}

export function InsightsMetricCard({ reachChart, followersChart, onInfo }: InsightsMetricCardProps) {
  const [metric, setMetric] = useState<InsightsCardMetric>("reach");

  return (
    <Card variant="outlined">
      <Card.Media>
        <Stat.Group
          aria-label="Insights metrics"
          columns={4}
          variant="divided"
          value={metric}
          onValueChange={(next) => setMetric(next as InsightsCardMetric)}
        >
          <Stat.Tab
            size="xl"
            tabValue="reach"
            id="card-metric-tab-reach"
            panelId="card-metric-panel"
            label="Daily reach"
            value="61.4K"
            context="+38% vs previous"
            contextTone="success"
            action={
              <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About daily reach" onClick={() => onInfo("daily-reach")} />
            }
          />
          <Stat
            size="xl"
            label="Typical reach"
            value="11.2K"
            context="+9% vs previous"
            contextTone="success"
            action={
              <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About typical reach" onClick={() => onInfo("typical-reach")} />
            }
          />
          <Stat.Tab
            size="xl"
            tabValue="followers"
            id="card-metric-tab-followers"
            panelId="card-metric-panel"
            label="Followers"
            value="18,412"
            context="+612 in this period"
            contextTone="success"
            action={
              <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About followers" onClick={() => onInfo("followers")} />
            }
          />
          <Stat
            size="xl"
            label="Engagement"
            value="6.1%"
            context="−0.4 pts vs previous"
            action={
              <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About engagement" onClick={() => onInfo("engagement")} />
            }
          />
        </Stat.Group>
      </Card.Media>
      <Card.Header
        start={
          <div className="flex flex-col">
            <h2 className="type-label text-fg">{metric === "reach" ? "Reach per day" : "New followers per day"}</h2>
            <p className="type-supporting text-muted">Aug 5 to Sep 3</p>
          </div>
        }
      />
      <Card.Body
        id="card-metric-panel"
        role="tabpanel"
        aria-labelledby={metric === "reach" ? "card-metric-tab-reach" : "card-metric-tab-followers"}
      >
        {metric === "reach" ? reachChart : followersChart}
      </Card.Body>
    </Card>
  );
}
`;

function StoryChartWell({ children }: { children: string }) {
  return (
    <div className={`flex min-h-48 items-center justify-center ${cardLayoutBodyOccupantInsetXClasses} py-[16px] type-body text-muted`}>
      {children}
    </div>
  );
}

/** The insights card of **Pattern — metric tabs in a card**; the class names set knobs on the card and group (stories only). */
function InsightsMetricCardExample({ groupClassName, cardClassName }: { groupClassName?: string; cardClassName?: string }) {
  const [metric, setMetric] = useState("reach");

  return (
    <Card variant="outlined" className={cardClassName}>
      <Card.Media>
        <Stat.Group
          aria-label="Insights metrics"
          columns={4}
          variant="divided"
          value={metric}
          onValueChange={setMetric}
          className={groupClassName}
        >
          <Stat.Tab
            size="xl"
            tabValue="reach"
            id="card-metric-tab-reach"
            panelId="card-metric-panel"
            label="Daily reach"
            value="61.4K"
            context="+38% vs previous"
            contextTone="success"
            action={<MetricInfo name="daily reach" />}
          />
          <Stat
            size="xl"
            label="Typical reach"
            value="11.2K"
            context="+9% vs previous"
            contextTone="success"
            action={<MetricInfo name="typical reach" />}
          />
          <Stat.Tab
            size="xl"
            tabValue="followers"
            id="card-metric-tab-followers"
            panelId="card-metric-panel"
            label="Followers"
            value="18,412"
            context="+612 in this period"
            contextTone="success"
            action={<MetricInfo name="followers" />}
          />
          <Stat size="xl" label="Engagement" value="6.1%" context="−0.4 pts vs previous" action={<MetricInfo name="engagement" />} />
        </Stat.Group>
      </Card.Media>
      <Card.Header
        start={
          <div className="flex flex-col">
            <h2 className="type-label text-fg">{metric === "reach" ? "Reach per day" : "New followers per day"}</h2>
            <p className="type-supporting text-muted">Aug 5 to Sep 3</p>
          </div>
        }
      />
      <Card.Body
        id="card-metric-panel"
        role="tabpanel"
        aria-labelledby={metric === "reach" ? "card-metric-tab-reach" : "card-metric-tab-followers"}
      >
        <StoryChartWell>{metric === "reach" ? "Reach per day, last 30 days" : "New followers, last 30 days"}</StoryChartWell>
      </Card.Body>
    </Card>
  );
}

export const MetricTabsInCard: Story = {
  name: "Pattern — metric tabs in a card",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "**Stat.Group** `variant=\"divided\"` as the first **Card.Media**: the figures (`size=\"xl\"`) are the card's header, the selected tab is underlined on the rule under the row, and the chart under it is the tab panel. A plain tile may sit between two tabs; the arrows move between the tabs only. Each cell's info button sits in its top-end corner as its own Tab stop. Rises are `contextTone=\"success\"`; a fall or no change stays `neutral`. Below lg the row is two by two, with a rule between the two rows.",
        },
      },
    },
    metricCardCopySource,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-6xl">
      <InsightsMetricCardExample />
    </div>
  ),
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole("tablist", { name: "Insights metrics" });
    await expect(tablist.querySelectorAll("[role='tab']")).toHaveLength(2);
    const reach = canvas.getByRole("tab", { name: "Daily reach, 61.4K, +38% vs previous" });
    await expect(reach).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel")).toHaveAccessibleName("Daily reach, 61.4K, +38% vs previous");
    await expect(tablist.querySelector("button:not([role='tab'])")).toBeNull();
  },
};

export const MetricTabsInCardWideInset: Story = {
  name: "Reference — metric tabs in a card at a 24px inset, serif figures",
  parameters: {
    docs: {
      description: {
        story:
          "The launch artboard's card. On **Card**: `--card-inset` at 1.5rem from 1280px (`xl:[--card-inset:1.5rem]`) — the header, the body and the metric cells share one inset — and `--card-media-gap` at 1.5rem (`xl:[--card-media-gap:1.5rem]`), the space between the metric row and the title. On **Stat.Group**: `--stat-divided-inset-block` at 1.25rem (`xl:[--stat-divided-inset-block:1.25rem]`). The Brand kit's serif display face on a wrapper (`[--font-display:var(--font-serif)] [--font-display-weight:400]`); Geist Serif ships at 400 only, so set the weight with it. The rule, dividers, bar, info buttons and focus ring follow the wider cells.",
      },
    },
  },
  render: () => (
    <div className="mx-auto w-full max-w-6xl [--font-display:var(--font-serif)] [--font-display-weight:400]">
      <InsightsMetricCardExample
        cardClassName="xl:[--card-inset:1.5rem] xl:[--card-media-gap:1.5rem]"
        groupClassName="xl:[--stat-divided-inset-block:1.25rem]"
      />
    </div>
  ),
};

export const BlockInsetsAndPrimaryLabels: Story = {
  name: "Reference — block insets, primary labels, a figure size",
  parameters: {
    docs: {
      description: {
        story:
          "Opt-in knobs; the defaults are unchanged. On **Card**: `--card-inset-block` is the room above **Card.Header** and under **Card.Footer** (and the edge **Card.Media** cuts through), apart from the sides (`--card-inset`) — here 20px, 24px from 1280px. On **Stat.Group** `divided`: `--stat-divided-inset-top` is the cell's top alone (default `--stat-divided-inset-block`) — 20px from 1280px; the info button follows it. On **Stat**: `labelTone=\"primary\"` draws the label in the text colour at the same 14px medium; `--stat-value-size` replaces the `xl` figure's size — the lead 36px everywhere, the others 30px below 1280px.",
      },
    },
  },
  render: () => (
    <div className="mx-auto w-full max-w-6xl">
      <Card
        variant="outlined"
        as="section"
        aria-label="Block insets"
        data-card="block"
        className="[--card-inset-block:1.25rem] xl:[--card-inset-block:1.5rem] xl:[--card-inset:1.5rem]"
      >
        <Card.Header start={<h2 className="type-label text-fg">Rates</h2>} />
        <Card.Media>
          <Stat.Group
            aria-label="Rate figures"
            columns={3}
            variant="divided"
            lead="full"
            className="xl:[--stat-divided-inset-top:1.25rem]"
          >
            <Stat size="xl" labelTone="primary" label="Followers" value="18,412" className="[--stat-value-size:2.25rem]" data-stat="lead" />
            <Stat size="xl" labelTone="primary" label="Typical reach" value="11.2K" className="max-xl:[--stat-value-size:1.875rem]" data-stat="other" />
            <Stat size="xl" labelTone="primary" label="Engagement" value="4.1%" className="max-xl:[--stat-value-size:1.875rem]" />
          </Stat.Group>
        </Card.Media>
        <Card.Body>
          <StoryChartWell>Rates</StoryChartWell>
        </Card.Body>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>("[data-card='block']")!;
    const wide = window.innerWidth >= 1280;
    await expect(getComputedStyle(card).paddingTop).toBe(wide ? "24px" : "20px");
    const lead = canvasElement.querySelector<HTMLElement>("[data-stat='lead']")!;
    await expect(getComputedStyle(lead).paddingTop).toBe(wide ? "20px" : "16px");
    const label = within(lead).getByText("Followers");
    await expect(getComputedStyle(label).color).toBe(getComputedStyle(card.querySelector("h2")!).color);
    await expect(getComputedStyle(label).fontSize).toBe("14px");
    await expect(getComputedStyle(within(lead).getByText("18,412")).fontSize).toBe("36px");
    const other = canvasElement.querySelector<HTMLElement>("[data-stat='other']")!;
    await expect(getComputedStyle(within(other).getByText("11.2K")).fontSize).toBe(wide ? "36px" : "30px");
  },
};

export const MetricTabsInCardStates: Story = {
  name: "Reference — metric tabs in a card: loading, info buttons, long text",
  render: function MetricTabsInCardStatesRender() {
    const [metric, setMetric] = useState("followers");

    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <Card variant="outlined" as="section" aria-label="Loading figures" data-card="loading">
          <Card.Media>
            <Stat.Group aria-label="Loading insights metrics" columns={4} variant="divided" value={metric} onValueChange={setMetric}>
              <Stat.Tab size="xl" tabValue="reach" label="Daily reach" value="" loading />
              <Stat size="xl" label="Typical reach" value="" loading />
              <Stat.Tab size="xl" tabValue="followers" label="Followers" value="" loading />
              <Stat size="xl" label="Engagement" value="" loading />
            </Stat.Group>
          </Card.Media>
          <Card.Header start={<h2 className="type-label text-fg">Reach per day</h2>} />
          <Card.Body>
            <StoryChartWell>Loading</StoryChartWell>
          </Card.Body>
        </Card>
        <Card variant="outlined" as="section" aria-label="Figures with info buttons" data-card="loaded">
          <Card.Media>
            <Stat.Group aria-label="Insights metrics with info" columns={4} variant="divided" value={metric} onValueChange={setMetric}>
              <Stat.Tab
                size="xl"
                tabValue="reach"
                label="Daily reach across every post and story"
                value="61.4K"
                context="+38% vs previous"
                detail="Aug 5 to Sep 3"
                action={<MetricInfo name="daily reach" />}
              />
              <Stat size="xl" label="Typical reach" value="11.2K" context="+9%" action={<MetricInfo name="typical reach" />} />
              <Stat.Tab size="xl" tabValue="followers" label="Followers" value="18,412" context="+612" action={<MetricInfo name="followers" />} />
              <Stat size="xl" label="Engagement rate" value="6.1%" context="−0.4 pts" action={<MetricInfo name="engagement rate" />} />
            </Stat.Group>
          </Card.Media>
          <Card.Header start={<h2 className="type-label text-fg">New followers per day</h2>} />
          <Card.Body>
            <StoryChartWell>Chart</StoryChartWell>
          </Card.Body>
        </Card>
        <Card variant="outlined" as="section" aria-label="Figures without tabs" data-card="three">
          <Card.Media>
            <Stat.Group aria-label="Three figures" columns={3} variant="divided">
              <Stat label="Posts" value="24" context="this month" />
              <Stat label="Saves" value="1,802" context="+12%" contextTone="success" />
              <Stat label="Shares" value="311" context="−4%" contextTone="destructive" />
            </Stat.Group>
          </Card.Media>
          <Card.Header start={<h2 className="type-label text-fg">A divided row without tabs</h2>} />
          <Card.Body>
            <StoryChartWell>Posts per day</StoryChartWell>
          </Card.Body>
        </Card>
      </div>
    );
  },
};

export const LoadingTilesWithoutLine: Story = {
  name: "Reference — loading tiles with no line",
  parameters: {
    docs: {
      description: {
        story:
          "A `divided` row where Followers and Engagement have no line under the figure. Loading, they take `loadingLines={0}` (on the tile; the group's `loadingLines` takes `0` too, or per width, `{ base: 0, lg: 1 }`), so they hold the label and the figure only. Below lg, where those two tiles share a row, the loading row is then the loaded row's height; from lg they share a row with lined tiles, which set its height. Without it, a loading cell holds one line by default.",
      },
    },
  },
  render: function LoadingTilesWithoutLineRender() {
    const [metric, setMetric] = useState("reach");
    const row = (loading: boolean, name: string) => (
      <Card variant="outlined" as="section" aria-label={`${name} card`}>
        <Card.Media>
          <Stat.Group aria-label={name} columns={4} variant="divided" value={metric} onValueChange={setMetric}>
            <Stat.Tab size="xl" tabValue="reach" label="Daily reach" value="61.4K" context={loading ? undefined : "+38% vs previous"} contextTone="success" loading={loading} />
            <Stat size="xl" label="Typical reach" value="11.2K" context={loading ? undefined : "+9% vs previous"} contextTone="success" loading={loading} />
            <Stat.Tab size="xl" tabValue="followers" label="Followers" value="18,412" loadingLines={0} loading={loading} />
            <Stat size="xl" label="Engagement" value="6.1%" loadingLines={0} loading={loading} />
          </Stat.Group>
        </Card.Media>
        <Card.Header start={<h2 className="type-label text-fg">{name}</h2>} />
      </Card>
    );
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        {row(true, "Loading")}
        {row(false, "Loaded")}
      </div>
    );
  },
};

export const MetricTabsLoading: Story = {
  name: "Reference — metric tabs loading and long text",
  render: function MetricTabsLoadingRender() {
    const [metric, setMetric] = useState("reach");

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <Stat.Group aria-label="Loading insights metrics" columns={4} value={metric} onValueChange={setMetric}>
          <Stat.Tab tabValue="reach" label="Daily reach" value="" loading />
          <Stat.Tab tabValue="followers" label="Followers" value="" loading />
          <Stat label="Typical reach" value="" loading />
          <Stat label="Engagement rate" value="" loading />
        </Stat.Group>
        <Stat.Group aria-label="Insights metrics, long text" columns={4} value={metric} onValueChange={setMetric}>
          <Stat.Tab
            tabValue="reach"
            label="Daily reach across every post and story"
            value="61.4K"
            context="+38% vs Oct 19 to Nov 16"
            detail="Nov 17 to Dec 16"
            action={<MetricInfo name="daily reach" />}
          />
          <Stat.Tab tabValue="followers" label="Followers" value="18,412" trend={{ value: "+3.4%", direction: "up" }} context="+612 new" />
          <Stat label="Typical reach" value="11.2K" context="+9%" action={<MetricInfo name="typical reach" />} />
          <Stat label="Engagement rate" value="6.1%" context="−0.4 pts" detail="Of the people reached" />
        </Stat.Group>
      </div>
    );
  },
};

export const WithSlots: Story = {
  name: "Pattern — start and end slots",
  render: () => (
    <Stat
      label="Saves"
      value="3,241"
      end={
        <IconButton
          role="ghost"
          size="xs"
          aria-label="Share metric"
          icon={<Share2 strokeWidth={2} />}
        />
      }
    />
  ),
};

export const Loading: Story = {
  name: "Pattern — loading",
  args: {
    label: "Followers",
    value: "12,480",
    loading: true,
  },
};

export const LoadingRow: Story = {
  name: "Pattern — loading row",
  render: () => (
    <Stat.Group aria-label="Loading insights metrics" columns={4}>
      <Stat label="Followers" value="" loading />
      <Stat label="ER" value="" loading />
      <Stat label="Reach" value="" loading />
      <Stat label="Saves" value="" loading />
    </Stat.Group>
  ),
};

export const Sizes: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story: "`sm` — 4-up insights grid. `md` — KPI above charts. `lg` — hero figure with a visible vs line.",
      },
    },
  },
  render: () => (
    <div className="mx-auto grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <Stat size="sm" label="Followers" value="12,480" />
      <Stat size="md" label="Engagement rate" value="4.2%" trend={{ value: "+0.3%", direction: "up" }} />
      <Stat size="lg" label="Attributed revenue" value="$18,420" context="vs $14,850" trend={{ value: "+24.1%", direction: "up" }} />
    </div>
  ),
};

export const Variants: Story = {
  name: "Reference — variants",
  parameters: {
    docs: {
      description: {
        story:
          "`tile` (default) frames the figure itself. `plain` leaves the frame to the surface it sits on. `ruled` sets a hairline above, for editorial rows.",
      },
    },
  },
  render: () => (
    <div className="mx-auto grid w-full max-w-3xl gap-6 md:grid-cols-3">
      {statVariants.map((variant) => (
        <Stat key={variant} variant={variant} size="md" label={variant} value="12,480" detail="vs 11,900 last week" />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [tile, plain, ruled] = [...canvasElement.querySelectorAll<HTMLElement>("article")];
    await expect(getComputedStyle(tile).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(tile).paddingLeft).not.toBe("0px");
    await expect(getComputedStyle(plain).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(plain).paddingTop).toBe("0px");
    await expect(getComputedStyle(plain).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(getComputedStyle(ruled).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(ruled).borderLeftWidth).toBe("0px");
    await expect(getComputedStyle(ruled).paddingTop).not.toBe("0px");
    await expect(getComputedStyle(ruled).paddingLeft).toBe("0px");
  },
};

export const RuledFigures: Story = {
  name: "Pattern — ruled figures",
  render: () => (
    <div className="mx-auto w-full max-w-5xl">
      <Stat.Group aria-label="The studio in numbers" columns={4} data-figures="studio">
        <Stat variant="ruled" size="lg" label="Projects shipped" value="148" context="since 2016" />
        <Stat variant="ruled" size="lg" label="Clients who return" value="72%" context="of all clients" />
        <Stat variant="ruled" size="lg" label="Weeks to launch" value="6" context="median" />
        <Stat variant="ruled" size="lg" label="People" value="14" context="in two cities" />
      </Stat.Group>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole("group", { name: "The studio in numbers" });
    await expect(group).toHaveAttribute("data-figures", "studio");
    await expect(canvasElement.querySelectorAll("article[data-variant='ruled']")).toHaveLength(4);
  },
  parameters: storyCopySource(`
import { Stat } from "@thewhatmatters/wmds";

export function StudioInNumbers() {
  return (
    <Stat.Group aria-label="The studio in numbers" columns={4}>
      <Stat variant="ruled" size="lg" label="Projects shipped" value="148" context="since 2016" />
      <Stat variant="ruled" size="lg" label="Clients who return" value="72%" context="of all clients" />
      <Stat variant="ruled" size="lg" label="Weeks to launch" value="6" context="median" />
      <Stat variant="ruled" size="lg" label="People" value="14" context="in two cities" />
    </Stat.Group>
  );
}
`),
};

const leadFigureCode = `
import { Card, Stat } from "@thewhatmatters/wmds";

export interface KitFiguresProps {
  followers: string;
  engagementRate: string;
  averageReach: string;
}

export function KitFigures({ followers, engagementRate, averageReach }: KitFiguresProps) {
  return (
    <Card variant="outlined" as="section" aria-label="Audience">
      <Card.Media>
        <Stat.Group aria-label="Audience figures" columns={3} variant="divided" lead="full">
          <Stat size="xl" label="Followers" value={followers} />
          <Stat size="xl" label="Engagement rate" value={engagementRate} />
          <Stat size="xl" label="Average reach" value={averageReach} />
        </Stat.Group>
      </Card.Media>
    </Card>
  );
}
`;

const phoneViewport = lockedViewportStory("mobile");

function KitFigures({
  followers,
  engagementRate,
  averageReach,
  label = "Audience",
}: {
  followers: string;
  engagementRate: string;
  averageReach: string;
  label?: string;
}) {
  return (
    <Card variant="outlined" as="section" aria-label={label}>
      <Card.Media>
        <Stat.Group aria-label="Audience figures" columns={3} variant="divided" lead="full">
          <Stat size="xl" label="Followers" value={followers} />
          <Stat size="xl" label="Engagement rate" value={engagementRate} />
          <Stat size="xl" label="Average reach" value={averageReach} />
        </Stat.Group>
      </Card.Media>
    </Card>
  );
}

/** The three cells of each `lead="full"` row in the canvas, with their boxes and hairlines. */
async function expectLeadLayout(canvasElement: HTMLElement) {
  const groups = [...canvasElement.querySelectorAll<HTMLElement>('[data-variant="divided"]')];
  await expect(groups.length).toBeGreaterThan(0);
  const phone = window.innerWidth < 1024;
  for (const group of groups) {
    const cells = [...group.children] as HTMLElement[];
    await expect(cells).toHaveLength(3);
    const [lead, second, third] = cells.map((cell) => ({ cell, box: cell.getBoundingClientRect(), style: getComputedStyle(cell) }));
    const groupBox = group.getBoundingClientRect();
    // One rule under the row; every hairline the same colour as it.
    const rule = getComputedStyle(group);
    await expect(rule.borderBottomWidth).toBe("1px");
    if (phone) {
      // The lead takes the whole first row; the other two sit side by side under it.
      await expect(Math.round(lead!.box.width)).toBe(Math.round(groupBox.width));
      await expect(Math.round(second!.box.top)).toBe(Math.round(lead!.box.bottom));
      await expect(Math.round(third!.box.top)).toBe(Math.round(second!.box.top));
      await expect(Math.round(second!.box.width + third!.box.width)).toBe(Math.round(groupBox.width));
      // Hairlines: under the lead, between the two below, none on the outer edges or above the rule.
      await expect(lead!.style.borderBottomWidth).toBe("1px");
      await expect(lead!.style.borderInlineStartWidth).toBe("0px");
      await expect(second!.style.borderInlineStartWidth).toBe("0px");
      await expect(third!.style.borderInlineStartWidth).toBe("1px");
      await expect(second!.style.borderBottomWidth).toBe("0px");
      await expect(third!.style.borderBottomWidth).toBe("0px");
      await expect(lead!.style.borderBottomColor).toBe(rule.borderBottomColor);
      await expect(third!.style.borderInlineStartColor).toBe(rule.borderBottomColor);
    } else {
      // From lg: three across, as without `lead`.
      await expect(Math.round(second!.box.top)).toBe(Math.round(lead!.box.top));
      await expect(Math.round(third!.box.top)).toBe(Math.round(lead!.box.top));
      await expect(lead!.style.borderInlineStartWidth).toBe("0px");
      await expect(second!.style.borderInlineStartWidth).toBe("1px");
      await expect(third!.style.borderInlineStartWidth).toBe("1px");
      for (const cell of [lead, second, third]) await expect(cell!.style.borderBottomWidth).toBe("0px");
    }
  }
}

export const LeadFigure: Story = {
  name: "Pattern — lead figure on phones",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "**Stat.Group** `variant=\"divided\"` `lead=\"full\"`: below lg the first figure (Followers) takes the whole first row and the other two sit side by side under it, with a hairline under the lead, one between the two, and the rule under the row. From lg the row is `columns` across, the same as without `lead`.",
        },
      },
    },
    leadFigureCode,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-3xl">
      <KitFigures followers="18,412" engagementRate="6.1%" averageReach="9,240" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectLeadLayout(canvasElement);
  },
};

export const LeadFigurePhone: Story = {
  name: "Reference — lead figure at 390, light and dark",
  globals: phoneViewport.globals,
  parameters: {
    ...phoneViewport.parameters,
    docs: {
      ...phoneViewport.parameters.docs,
      description: { story: "`lead=\"full\"` on a phone, light and dark: one figure across, two under it." },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-6">
      <section className="bg-body p-4" data-testid="light">
        <KitFigures label="Audience, light" followers="18,412" engagementRate="6.1%" averageReach="9,240" />
      </section>
      <section data-theme="dark" className="bg-body p-4 text-fg" data-testid="dark">
        <KitFigures label="Audience, dark" followers="18,412" engagementRate="6.1%" averageReach="9,240" />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectLeadLayout(canvasElement);
  },
};
