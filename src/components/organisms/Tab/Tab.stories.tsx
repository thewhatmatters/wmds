import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../../atoms/Badge/Badge";
import { Tab, tabLayouts, tabSizes, tabVariants, type TabLayout } from "./Tab";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

const settingsTabs = [
  { value: "profile", label: "Profile" },
  { value: "notifications", label: "Notifications" },
  { value: "security", label: "Security" },
  { value: "general", label: "General" },
  { value: "members", label: "Members", count: 8 },
  { value: "billing", label: "Billing" },
  { value: "connected", label: "Connected apps" },
  { value: "api", label: "API keys" },
];

const meta = {
  title: "Components/Tab",
  component: Tab.Group,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    size: { control: "select", options: [...tabSizes] },
    variant: { control: "inline-radio", options: [...tabVariants] },
    layout: { control: "inline-radio", options: [...tabLayouts] },
    children: { control: false },
    onValueChange: { action: "value changed" },
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

Responsive view navigation — **Tab.Group** owns the \`tablist\`; **Tab** owns each \`tab\`. Use for peer pages or views such as Profile / Notifications / Security. Use **SegmentedControl** for a compact setting choice, not page navigation.

When tabs exceed the available width, the final control becomes **More**. Selecting an overflow item promotes it into the final visible tab position immediately before More.

## Anatomy

\`\`\`
Tab.Group
├── active label + bottom rule — one Motion indicator (variant="underline", default)
├── or: track + raised selected pill — one Motion thumb (variant="pill")
├── pill surface — hover feedback only (underline)
├── Tab × visible capacity — label · count? · end?
└── More? → Dropdown.Menu → hidden tabs
\`\`\`

## Best practices

- Keep labels concise, but do not truncate destinations to force them into the viewport.
- Keep the active tab visible; overflow promotion handles selections from More.
- Use \`count\` for compact totals.
- Pick the height with \`size\`: \`xs\` 28px, \`sm\` 36px (default), \`md\` 44px, the size names of every control. On a touch screen \`xs\` and \`sm\` tabs, and More, get an invisible layer that makes the tap area 44px tall, so a phone keeps \`sm\`'s narrower tabs; \`md\` is 44px everywhere but each tab is 8px wider.
- More appears only when the tabs don't fit their row; tabs that fit, to the fraction of a pixel, all show.
- Use \`end\` for one small mark after the label — a **Badge** \`size="xs"\` \`mono\` ("Pro", a 16px pill), never a control. The tab's content is its name — never an \`aria-label\` — so the visible words, a mono "PRO" included, stay in the name; a visually hidden comma before \`end\` reads "Pitches, Pro". It also shows in More and counts toward the fit. An icon-only \`end\` takes its own \`aria-label\` (read after the comma), or \`aria-hidden\` when it only decorates (no comma).
- Render the controlled panel outside Tab.Group and connect it with \`panelId\`.
- \`variant="pill"\` draws the tabs in a rounded track (the **SegmentedControl** well) with the selected tab as a raised pill that slides to the next one — page tabs in a top bar. It is still a \`tablist\`: arrow keys move, \`end\`, counts, the fit and More all work. Under reduced motion the pill moves without sliding. The track is the \`size\` height (\`md\` 44px; on a touch screen \`xs\` and \`sm\` tabs get a 44px tap area). Page tabs, each with a URL, navigate in \`onValueChange\`. Not **SegmentedControl**, which is a setting, not navigation.
- \`layout="stretch"\` fills the container and shares it equally between the tabs (a long label keeps its width; the rest share what is left). \`layout="stretch-mobile"\` does that below \`md\` and hugs the labels from \`md\` — three page tabs across a phone, a centred pill in a desktop top bar (\`className="justify-center"\`).
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Tab.Group>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof Tab.Group>;

function SettingsTabs({ width = "100%" }: { width?: string }) {
  const [value, setValue] = useState("profile");

  return (
    <div style={{ width }}>
      <Tab.Group aria-label="Settings pages" value={value} onValueChange={setValue}>
        {settingsTabs.map((item) => (
          <Tab
            key={item.value}
            value={item.value}
            count={item.count}
            panelId={`settings-panel-${item.value}`}
          >
            {item.label}
          </Tab>
        ))}
      </Tab.Group>
      <div
        id={`settings-panel-${value}`}
        role="tabpanel"
        className="mt-4 rounded-2xl border border-border bg-surface p-4 text-sm text-fg"
      >
        {settingsTabs.find((item) => item.value === value)?.label} settings
      </div>
    </div>
  );
}

export const SettingsPages: Story = {
  name: "Pattern — settings pages",
  render: () => <SettingsTabs />,
  parameters: storyCopySource(`
import { useState } from "react";
import { Tab } from "@thewhatmatters/wmds";

export function SettingsTabs() {
  const [page, setPage] = useState("profile");

  return (
    <>
      <Tab.Group aria-label="Settings pages" value={page} onValueChange={setPage}>
        <Tab value="profile" panelId="settings-panel-profile">Profile</Tab>
        <Tab value="notifications" panelId="settings-panel-notifications">Notifications</Tab>
        <Tab value="security" panelId="settings-panel-security">Security</Tab>
      </Tab.Group>
      <section role="tabpanel">{/* active settings page */}</section>
    </>
  );
}
`),
};

export const ResponsiveOverflow: Story = {
  name: "Pattern — responsive overflow",
  render: () => <SettingsTabs width="360px" />,
  parameters: {
    docs: {
      description: {
        story:
          "At 360px, hidden destinations move into More. Choose one to promote it into the last visible position before More.",
      },
    },
  },
};

export const CompactOverflow: Story = {
  name: "Reference — compact overflow",
  render: () => <SettingsTabs width="280px" />,
};


function PlanTabs({ width = "100%" }: { width?: string }) {
  const [view, setView] = useState("today");

  return (
    <div style={{ width }}>
      <Tab.Group aria-label="Your kit" value={view} onValueChange={setView}>
        <Tab value="today">Today</Tab>
        <Tab value="insights">Insights</Tab>
        <Tab
          value="pitches"
          end={
            <Badge size="xs" emphasis="outline" mono>
              Pro
            </Badge>
          }
        >
          Pitches
        </Tab>
      </Tab.Group>
    </div>
  );
}

export const EndContent: Story = {
  name: "Pattern — tab with a plan badge",
  render: () => <PlanTabs />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`end` puts a small **Badge** after the label — here a plan mark on a tab that needs an upgrade. Screen readers hear \"Pitches, Pro\".",
        },
      },
    },
    `
"use client";

import { useState } from "react";
import { Badge, Tab } from "@thewhatmatters/wmds";

export function KitTabs() {
  const [view, setView] = useState("today");

  return (
    <Tab.Group aria-label="Your kit" value={view} onValueChange={setView}>
      <Tab value="today">Today</Tab>
      <Tab value="insights">Insights</Tab>
      <Tab
        value="pitches"
        end={
          <Badge size="xs" emphasis="outline" mono>
            Pro
          </Badge>
        }
      >
        Pitches
      </Tab>
    </Tab.Group>
  );
}
`,
  ),
};

export const EndContentOverflow: Story = {
  name: "Reference — end content in More",
  render: () => <PlanTabs width="240px" />,
  parameters: {
    docs: {
      description: {
        story: "At 240px the badged tab moves into More and keeps its badge there.",
      },
    },
  },
};


function PagePillTabs({ width = "100%", layout = "stretch-mobile" }: { width?: string; layout?: TabLayout }) {
  const [page, setPage] = useState("kit");

  return (
    <div style={{ width }}>
      <Tab.Group
        aria-label="Kit pages"
        value={page}
        onValueChange={setPage}
        variant="pill"
        size="md"
        layout={layout}
        className="justify-center"
      >
        <Tab value="insights">Insights</Tab>
        <Tab value="kit">Kit</Tab>
        <Tab
          value="pitches"
          end={
            <Badge size="xs" emphasis="outline" mono>
              Pro
            </Badge>
          }
        >
          Pitches
        </Tab>
      </Tab.Group>
    </div>
  );
}

const pagePillSource = `
"use client";

import { Badge, Tab } from "@thewhatmatters/wmds";

export type KitPage = "insights" | "kit" | "pitches";

export interface KitPageTabsProps {
  /** The page on screen. */
  page: KitPage;
  /** Go to a page — the app's router (each tab has its own URL). */
  onNavigate: (page: KitPage) => void;
}

const pages: readonly KitPage[] = ["insights", "kit", "pitches"];

function isKitPage(value: string): value is KitPage {
  return pages.some((page) => page === value);
}

/** Centred in the top bar from md; a full-width row of three equal tabs below it. */
export function KitPageTabs({ page, onNavigate }: KitPageTabsProps) {
  return (
    <Tab.Group
      aria-label="Kit pages"
      value={page}
      onValueChange={(value) => {
        if (isKitPage(value)) onNavigate(value);
      }}
      variant="pill"
      size="md"
      layout="stretch-mobile"
      className="justify-center"
    >
      <Tab value="insights">Insights</Tab>
      <Tab value="kit">Kit</Tab>
      <Tab
        value="pitches"
        end={
          <Badge size="xs" emphasis="outline" mono>
            Pro
          </Badge>
        }
      >
        Pitches
      </Tab>
    </Tab.Group>
  );
}
`;

export const PagePill: Story = {
  name: "Pattern — page tabs as a pill",
  render: () => <PagePillTabs />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`variant=\"pill\"`: the page tabs of a top bar — a rounded track, the selected page a raised pill. `size=\"md\"` is 44px; `layout=\"stretch-mobile\"` makes three equal tabs across a phone and a centred pill from `md`. Each tab navigates in `onValueChange` (the app's router); arrow keys move between them. The pill slides; under reduced motion it moves at once.",
        },
      },
    },
    pagePillSource,
  ),
};

export const PagePillStretch: Story = {
  name: "Reference — pill tabs across a phone",
  render: () => <PagePillTabs width="358px" layout="stretch" />,
  parameters: {
    docs: {
      description: {
        story: "`layout=\"stretch\"` at 358px (a 390px phone less 16px each side): three equal tabs, the full width, 44px tall.",
      },
    },
  },
};

export const PagePillStretch320: Story = {
  name: "Reference — pill tabs at 288px",
  render: () => <PagePillTabs width="288px" layout="stretch" />,
  parameters: {
    docs: {
      description: {
        story: "A 320px phone less 16px each side: the three tabs still fit, so More never shows; the badged tab keeps its width.",
      },
    },
  },
};

export const PagePillOverflow: Story = {
  name: "Reference — pill tabs with More",
  render: function PagePillOverflowRender() {
    const [value, setValue] = useState("profile");
    return (
      <div style={{ width: "360px" }}>
        <Tab.Group aria-label="Settings pages" value={value} onValueChange={setValue} variant="pill">
          {settingsTabs.map((item) => (
            <Tab key={item.value} value={item.value} count={item.count}>
              {item.label}
            </Tab>
          ))}
        </Tab.Group>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: "Too many for the row: More sits inside the track, after the last tab that fits.",
      },
    },
  },
};

export const PagePillTopBar: Story = {
  name: "Reference — pill tabs in a top bar",
  render: function PagePillTopBarRender() {
    const [page, setPage] = useState("kit");
    return (
      <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <span className="col-start-1 row-start-1 type-heading-5 text-fg">Kit</span>
        <div className="col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <Tab.Group
            aria-label="Kit pages"
            value={page}
            onValueChange={setPage}
            variant="pill"
            size="md"
            layout="stretch-mobile"
            className="justify-center"
          >
            <Tab value="insights">Insights</Tab>
            <Tab value="kit">Kit</Tab>
            <Tab
              value="pitches"
              end={
                <Badge size="xs" emphasis="outline" mono>
                  Pro
                </Badge>
              }
            >
              Pitches
            </Tab>
          </Tab.Group>
        </div>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The tabs in the middle `auto` column of a top bar from `lg`, a full-width row under the logo below it. The group's width is never taken from the tabs it is showing, so growing the window from a phone back to a desktop shows all three again.",
      },
    },
  },
};
