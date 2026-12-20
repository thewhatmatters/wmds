import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BarChart3, Info, Receipt, Share2, Unplug, Wallet } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { PageHeader } from "../PageHeader/PageHeader";
import { Stat, statSizes, statVariants } from "./Stat";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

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
| **Not connected** | \`unavailable={{ reason }}\` — muted "Not connected" replaces the figure; \`trend\` stays hidden |
| **Loading** | \`loading\` — **Skeleton** label + value (\`lg\` adds the context bar); a **Stat.Tab** holds three lines (label, value, the line under it) at a loaded tab's height, so a chart below does not move; \`aria-busy\` on the tile |
| **On a framed surface** | \`variant="plain"\` — the figure alone, no border, fill or padding, when a **Card**, a band or a picture already frames it |
| **Editorial row** | \`variant="ruled"\` — a hairline above each figure. Copy **Pattern — ruled figures** |
| **Metric tabs** | **Stat.Tab** in **Stat.Group** \`value\` / \`onValueChange\` — figures that switch the chart under the row. Copy **Pattern — metric tabs** |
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

\`variant\` picks the frame: \`tile\` (default, bordered tile), \`plain\` (none) or \`ruled\` (hairline above). \`id\`, \`data-*\` and \`aria-*\` pass through to the root of **Stat** and **Stat.Group**, so a page can anchor or animate a figure without a wrapper.

## Best practices

- **Do** pre-format values in app code (\`12,480\`, \`4.2%\`, \`256K\`) — **Stat** does not locale-format.
- **Do** use **Stat.Group** \`aria-label\` when the row is a meaningful dashboard region — required with **Stat.Tab** (it names the tablist).
- **Do** put **Stat.Tab** tiles directly in **Stat.Group** (a fragment is fine), and give the panel \`role="tabpanel"\`, the tab's \`panelId\` as its \`id\` and \`aria-labelledby\` the selected tab's \`id\`.
- **Do** pass a tab's info button as \`action\` (**IconButton** \`size="sm"\` — 36px, 44px on touch), never in \`end\` or \`start\`, which sit inside the tab.
- **Do** keep the \`context\` line short and put a date range on its own line in \`detail\` ("+38% vs previous", then "Oct 19 to Nov 16"): at 390px a long context line wraps mid-date.
- **Don't** make a single figure a tab: one figure with nothing to switch is a plain **Stat**.
- **Do** use \`trend.direction\` so badge variant matches semantic up/down. \`neutral\` and \`flat\` stay muted.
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
