import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { EllipsisVertical, Plus } from "lucide-react";
import { Button, type ButtonSize } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import {
  clusterComponentSizeMap,
  clusterHeightPx,
  clusterTiers,
  iconButtonSizeForCluster,
} from "../lib/clusterScale";
import { Card } from "../components/molecules/Card/Card";
import { Chip } from "../components/molecules/Chip/Chip";
import { Select } from "../components/molecules/Select/Select";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";

const meta = {
  title: "Foundations/Cluster",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
## Control heights (ADR-0011)

Controls have one of four heights: **28, 36, 44 or 48px**. A \`size\` name is the same height on all of them, so controls with one name share a row, a text size and the distance from their edge to their words. The two exceptions are under the table.

| \`size\` | Height | Where | Controls | Side padding (Button) | Text |
|---|---|---|---|---|---|
| \`xs\` | **28px** | A card's header | Button, IconButton, MoreMenu, SegmentedControl, Chip, Tab, Switch, Checkbox, Radio | 12px | 12px |
| \`sm\` | **36px** | Inside a card | The same, and Input, TextArea, Select, Combobox, Search | 14px | 14px |
| \`md\` | **44px** | A dialog, a phone | Button, IconButton, MoreMenu, SegmentedControl, Chip, Tab, Input, TextArea, Select, Combobox, Search | 18px | 14px |
| \`lg\` | **48px** | The one main action on a page | Button, IconButton, MoreMenu, Input, TextArea, Select, Combobox, Search | 28px | 16px |

**CodeInput** is the exception: its \`md\` and \`lg\` cells are 56 and 64px. A **TextArea** holds several lines, so it is taller: at least 80, 96 and 112px at \`sm\`, \`md\` and \`lg\`.

The default is \`sm\` on **SegmentedControl**, **Chip**, **Tab**, **Switch**, **Checkbox**, **Radio** (and their groups) and **MoreMenu**, and \`md\` on **Button**, **IconButton** and the fields. In one row, set the same size on each. For **Switch**, **Checkbox** and **Radio** the height is the row's, and the words are 14px at both sizes.

A **cluster tier** is the same name for the three heights that share a row (\`xs\`, \`sm\`, \`md\`; tokens \`--cluster-height-xs\`, \`-sm\`, \`-md\`). **Avatar** has its own names: \`avatarSizeForCluster()\` gives the one for a tier.

### On a phone and on touch

- **Touch:** a **Button** or **IconButton** drawn at 28 or 36px takes taps in an unseen area 44px high. Nothing to set. Keep rows of 28px buttons 16px apart and rows of 36px buttons 8px apart, or the areas overlap. **IconButton**'s area is 44px wide too, and only 44px high when another **IconButton** is right beside it.
- **Phone:** \`phone="md"\` on **Button** and **IconButton** draws the whole 44px size below 640px. Use it for a button inside a card; not in a card's header.

**Search** is 36, 44 and 48px (\`sm\`, \`md\`, \`lg\`), the same as **Input**. The **MoreMenu** avatar and the **FilterPanel** sheet's buttons are 44px. The **Carousel** buttons on a picture are 36px, and so are the **ReorderList** arrows (44px on touch).

**Smaller parts:** IconButton \`inset\` (a chip's dismiss) sits inside another control.
        `.trim(),
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface HeightRow {
  height: number;
  where: string;
  button: ButtonSize;
  field: "sm" | "md" | "lg" | null;
  segmented: "xs" | "sm" | "md" | null;
}

const heightRows: HeightRow[] = [
  { height: 28, where: "Card header", button: "xs", field: null, segmented: "xs" },
  { height: 36, where: "Inside a card", button: "sm", field: "sm", segmented: "sm" },
  { height: 44, where: "Dialog, kit bar, phone", button: "md", field: "md", segmented: "md" },
  { height: 48, where: "One main action", button: "lg", field: "lg", segmented: null },
];

const heightColumns = [
  ["Size", "w-34"],
  ["Segmented control", "w-60"],
  ["Save", "w-29"],
  ["Cancel", "w-33"],
  ["Working", "w-41"],
  ["With an icon", "w-45"],
  ["Input", "w-49"],
  ["Select", "w-40"],
] as const;

function HeightCell({ height, children }: { height: number; children?: ReactNode }) {
  return (
    <td className="p-0 py-4 pe-2 align-top">
      <div className="flex h-12 items-center">{children}</div>
      <div className="mt-1 text-sm text-muted">{children == null ? "Not made" : `${height} px`}</div>
    </td>
  );
}

export const ControlHeights: Story = {
  name: "Reference — the four heights",
  render: function ControlHeightsRender() {
    const [metric, setMetric] = useState("reach");
    return (
      <div className="overflow-x-auto p-1">
        <table className="w-[82rem] table-fixed border-collapse text-left text-fg">
          <caption className="pb-6 text-left">
            <span className="type-heading-2 block">Control heights</span>
            <span className="type-body text-muted">Every control on a row has one height and one text size.</span>
          </caption>
          <thead>
            <tr className="border-b border-border-emphasized">
              {heightColumns.map(([name, width]) => (
                <th key={name} scope="col" className={`${width} pb-4 text-sm font-normal text-muted`}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {heightRows.map(({ height, where, button, field, segmented }) => (
              <tr key={height} className="border-b border-border-emphasized last:border-b-0">
                <th scope="row" className="py-4 pe-4 align-middle font-normal">
                  <span className="block font-semibold">{height} px</span>
                  <span className="mt-1 block text-sm text-muted">{where}</span>
                </th>
                <HeightCell height={height}>
                  {segmented != null ? (
                    <SegmentedControl aria-label={`Metric, ${height}px`} size={segmented} value={metric} onValueChange={setMetric}>
                      <SegmentedControl.Item value="reach">Reach</SegmentedControl.Item>
                      <SegmentedControl.Item value="likes">Likes</SegmentedControl.Item>
                      <SegmentedControl.Item value="saves">Saves</SegmentedControl.Item>
                    </SegmentedControl>
                  ) : null}
                </HeightCell>
                <HeightCell height={height}>
                  <Button size={button}>Save</Button>
                </HeightCell>
                <HeightCell height={height}>
                  <Button size={button} role="secondary">
                    Cancel
                  </Button>
                </HeightCell>
                <HeightCell height={height}>
                  <Button size={button} status="loading" statusLabels={{ idle: "Save", loading: "Saving…", success: "Saved", error: "Try again" }}>
                    Save
                  </Button>
                </HeightCell>
                <HeightCell height={height}>
                  <Button size={button} icon={<Plus />}>
                    New pitch
                  </Button>
                </HeightCell>
                <HeightCell height={height}>
                  {field != null ? (
                    <div className="w-45">
                      <Input size={field} aria-label={`City, ${height}px`} defaultValue="Austin" />
                    </div>
                  ) : null}
                </HeightCell>
                <HeightCell height={height}>
                  {field != null ? (
                    <Select size={field} aria-label={`State, ${height}px`} options={[{ value: "tx", label: "Texas" }, { value: "ok", label: "Oklahoma" }]} defaultValue="tx" />
                  ) : null}
                </HeightCell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
};

export const PhoneSize: Story = {
  name: "Reference — a card's button on a phone",
  render: function PhoneSizeRender() {
    const [view, setView] = useState("table");
    return (
      <Card variant="band" className="max-w-[27rem]">
        <Card.Header
          title="Posts"
          end={
            <SegmentedControl aria-label="View" size="xs" value={view} onValueChange={setView}>
              <SegmentedControl.Item value="chart">Chart</SegmentedControl.Item>
              <SegmentedControl.Item value="table">Table</SegmentedControl.Item>
            </SegmentedControl>
          }
        />
        <Card.Inset>
          <dl className="m-0 mb-4 grid grid-cols-[1fr_auto] gap-y-3 text-sm">
            <dt>Sunday market haul</dt>
            <dd className="m-0 text-right tabular-nums">12,480</dd>
            <dt>Three quick lunches</dt>
            <dd className="m-0 text-right tabular-nums">9,215</dd>
          </dl>
          <Button size="sm" phone="md" role="secondary" className="self-start">
            Show all 24 posts
          </Button>
        </Card.Inset>
      </Card>
    );
  },
};

export const PairingTable: Story = {
  name: "Reference — pairing table",
  render: () => (
    <table className="w-full max-w-lg border-collapse text-left text-sm text-fg">
      <thead>
        <tr className="border-b border-border">
          <th className="py-2 pr-4 font-medium">Cluster</th>
          <th className="py-2 pr-4 font-medium">Height</th>
          <th className="py-2 pr-4 font-medium">Chip</th>
          <th className="py-2 pr-4 font-medium">IconButton</th>
          <th className="py-2 pr-4 font-medium">Button</th>
          <th className="py-2 pr-4 font-medium">SegmentedControl</th>
        </tr>
      </thead>
      <tbody>
        {clusterTiers.map((tier) => (
          <tr key={tier} className="border-b border-border">
            <td className="py-2 pr-4 font-mono">{tier}</td>
            <td className="py-2 pr-4 tabular-nums">{clusterHeightPx[tier]}px</td>
            <td className="py-2 pr-4 font-mono">{clusterComponentSizeMap.chip[tier]}</td>
            <td className="py-2 pr-4 font-mono">{clusterComponentSizeMap.iconButton[tier]}</td>
            <td className="py-2 pr-4 font-mono">{clusterComponentSizeMap.button[tier]}</td>
            <td className="py-2 pr-4 font-mono">{clusterComponentSizeMap.segmentedControl[tier]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const ClusterXs: Story = {
  name: "Specimen — cluster xs (28px)",
  render: function ClusterXsRender() {
    const [view, setView] = useState("list");

    return (
      <div className="flex flex-wrap items-center gap-2">
        <Chip size="xs" selected>
          Overview
        </Chip>
        <Chip size="xs">Hours</Chip>
        <SegmentedControl
          aria-label="View"
          size="xs"
          value={view}
          onValueChange={setView}
        >
          <SegmentedControl.Item value="list">List</SegmentedControl.Item>
          <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
        </SegmentedControl>
        <IconButton
          size={iconButtonSizeForCluster("xs")}
          role="ghost"
          icon={<EllipsisVertical strokeWidth={2} />}
          aria-label="More actions"
          title="More"
        />
        <Button size="xs" role="secondary">
          Action
        </Button>
      </div>
    );
  },
};

export const ClusterSm: Story = {
  name: "Specimen — cluster sm (36px)",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip size="sm" selected>
        Overview
      </Chip>
      <Chip size="sm">Hours</Chip>
      <IconButton
        size={iconButtonSizeForCluster("sm")}
        role="ghost"
        icon={<EllipsisVertical strokeWidth={2} />}
        aria-label="More actions"
        title="More"
      />
      <Button size="sm" role="secondary">
        Action
      </Button>
    </div>
  ),
};

export const ClusterMd: Story = {
  name: "Specimen — cluster md (44px)",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip size="md" selected>
        Overview
      </Chip>
      <Chip size="md">Hours</Chip>
      <IconButton
        size={iconButtonSizeForCluster("md")}
        role="ghost"
        icon={<EllipsisVertical strokeWidth={2} />}
        aria-label="More actions"
        title="More"
      />
      <Button size="md" role="secondary">
        Action
      </Button>
    </div>
  ),
};
