import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../../atoms/Badge/Badge";
import { Tab, tabSizes } from "./Tab";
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
├── active label + bottom rule — one Motion indicator
├── pill surface — hover feedback only
├── Tab × visible capacity — label · count? · end?
└── More? → Dropdown.Menu → hidden tabs
\`\`\`

## Best practices

- Keep labels concise, but do not truncate destinations to force them into the viewport.
- Keep the active tab visible; overflow promotion handles selections from More.
- Use \`count\` for compact totals.
- Pick the height with \`size\`: \`sm\` 28px, \`md\` 36px (default), \`lg\` 44px. On a touch screen \`sm\` and \`md\` tabs, and More, get an invisible layer that makes the tap area 44px tall, so a phone keeps \`md\`'s narrower tabs; \`lg\` is 44px everywhere but each tab is 8px wider.
- More appears only when the tabs don't fit their row; tabs that fit, to the fraction of a pixel, all show.
- Use \`end\` for one small mark after the label — a **Badge** \`size="sm"\` ("Pro"), never a control. The tab's content is its name — never an \`aria-label\` — so the visible words, a mono "PRO" included, stay in the name; a visually hidden comma before \`end\` reads "Pitches, Pro". It also shows in More and counts toward the fit. An icon-only \`end\` takes its own \`aria-label\` (read after the comma), or \`aria-hidden\` when it only decorates (no comma).
- Render the controlled panel outside Tab.Group and connect it with \`panelId\`.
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
            <Badge size="sm" emphasis="outline" mono>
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
          <Badge size="sm" emphasis="outline" mono>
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
