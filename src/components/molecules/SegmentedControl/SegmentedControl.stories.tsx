import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { BarChart3, LayoutGrid, List } from "lucide-react";
import { storyCopySource, storyMetaDocsDefaults } from "../../../lib/storyCopySource";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import {
  SegmentedControl,
  segmentedControlLayouts,
  segmentedControlSizes,
} from "./SegmentedControl";

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    size: { control: "select", options: [...segmentedControlSizes] },
    layout: { control: "select", options: [...segmentedControlLayouts] },
    value: { control: false },
    onValueChange: { control: false },
    children: { control: false },
  },
  args: {
    "aria-label": "Card shape",
    size: "md",
    layout: "hug",
    disabled: false,
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

Connected **segmented control** — one track, sliding inset thumb, mutually exclusive options. Use for **view switchers** (list / grid) and **inline settings** (rounded / pill) where **Select** would be heavy.

| Pattern | Props |
|---------|--------|
| **Label only** | \`SegmentedControl.Item\` + \`children\` — shape toggles, short view names |
| **Icon + label** | \`start\` slot — wrap Lucide in **ButtonIcon** (\`size="xs"\` beside **sm** track) |
| **Label + meta** | \`end\` slot — mono count or key cap (rare) |
| **Equal-width rail** | \`layout="stretch"\` + \`className="w-full max-w-xs"\` on the track |
| **Controlled** | \`value\` + \`onValueChange\` |

**Sizes:** \`sm\` | \`md\` (default) | \`lg\` — **cluster tiers** (**Foundations → Cluster**): 28 / 36 / 44px outer track, same as **Chip**. Prop names match cluster directly (\`sm\` = cluster sm) — unlike **Button** (\`xs\` / \`sm\` / \`md\`). **Badge** \`sm\` / \`md\` is a smaller inline label scale — not header-cluster pairing.

**Touch:** on a touch screen each segment's tap area is 44px tall at every size. The track keeps its height; the extra room is an invisible layer that reaches up to 8px above and below the track, so don't stack another control closer than that.

**Narrow places:** when the options don't fit (a phone at large text), the side padding goes down to 8px first. If they still don't fit, the options go one per row at the full width, each at least 44px tall, inside the same track; a label that is longer than the row wraps. Nothing scrolls sideways and no word is cut. The thumb slides and the arrow keys, Home and End work the same in both shapes. The room is the width of the element around the control, so that element must be able to shrink: in a flex row give it \`min-w-0\`. In a **Card.Header** band it works as it is. The page's scripts measure it, so server HTML shows the row until they run.

**Not this pattern:** filter rails with gaps → **ChipFilterGroup**; primary actions → **Button**; many options or search → **Select**.

## Anatomy

- **Track** — \`rounded-full\` \`bg-body\` recessed well, **2px** inset (\`p-0.5\`), hairline border
- **Thumb** — Motion \`layoutId\` slide on \`bg-surface\` + \`shadow-raised\` (hairline + drop)
- **Item** — \`start\` | label (\`children\`) | \`end\` — same three-slot row as **Dropdown.Item** / **Select** options; \`role="radio"\`

## Best practices

- **Do** use it only to switch views or modes (chart / table, light / dark). Never to answer a question in a form: use **RadioGroup** or **PillGroup** (Dropdowns C9).
- **Do** give it a visible label or a heading that names what it switches.
- **Do** keep segments to **2–4** short labels.
- **Do** use \`layout="stretch"\` when the control should fill a header slot evenly.
- **Do** use stable string \`value\` props — labels are display only.
- **Do** pass icons in \`start\` via **ButtonIcon** / **BadgeIcon** — not raw Lucide in app TSX against the molecule.
- **Don't** mix uneven \`start\` / \`end\` slots with \`layout="stretch"\` when segments should look equal width.
- **Don't** use for multi-select filters — **ChipFilterGroup**.
- **Don't** restyle segment colors with \`className\` — layout width/margin on the track only.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof SegmentedControl>;

export const ShapeToggle: Story = {
  name: "Pattern — shape toggle (2-up)",
  parameters: {
    ...storyCopySource(`
import { useState } from "react";
import { SegmentedControl } from "@thewhatmatters/wmds";

function CardShapeToggle() {
  const [shape, setShape] = useState("rounded");

  return (
    <SegmentedControl aria-label="Card shape" value={shape} onValueChange={setShape} size="sm">
      <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
      <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
    </SegmentedControl>
  );
}
`),
    docs: {
      description: {
        story: "Inline setting — rounded vs pill card chrome. Sliding thumb on **Motion** `layoutId`.",
      },
    },
  },
  render: function ShapeToggleRender() {
    const [shape, setShape] = useState("rounded");

    return (
      <SegmentedControl aria-label="Card shape" value={shape} onValueChange={setShape} size="sm">
        <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
        <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
      </SegmentedControl>
    );
  },
};

export const ViewSwitcher: Story = {
  name: "Pattern — view switcher (stretch)",
  parameters: {
    ...storyCopySource(`
import { useState } from "react";
import { SegmentedControl } from "@thewhatmatters/wmds";

function ReportViewSwitcher() {
  const [view, setView] = useState("chart");

  return (
    <SegmentedControl
      aria-label="Report view"
      value={view}
      onValueChange={setView}
      layout="stretch"
      className="w-full max-w-xs"
    >
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
      <SegmentedControl.Item value="chart">Chart</SegmentedControl.Item>
    </SegmentedControl>
  );
}
`),
    docs: {
      description: {
        story: "Equal-width segments — `layout=\"stretch\"` fills the track for three view modes.",
      },
    },
  },
  render: function ViewSwitcherRender() {
    const [view, setView] = useState("chart");

    return (
      <SegmentedControl
        aria-label="Report view"
        value={view}
        onValueChange={setView}
        layout="stretch"
        className="w-full max-w-xs"
      >
        <SegmentedControl.Item value="list">List</SegmentedControl.Item>
        <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
        <SegmentedControl.Item value="chart">Chart</SegmentedControl.Item>
      </SegmentedControl>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [list, grid, chart] = canvas.getAllByRole("radio");
    // One tab stop: Tab lands on the selected segment.
    await userEvent.tab();
    await expect(chart).toHaveFocus();
    // Arrows move and select, wrapping at the ends.
    await userEvent.keyboard("{ArrowRight}");
    await expect(list).toHaveFocus();
    await expect(list).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(chart).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Home}");
    await expect(list).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(grid).toHaveAttribute("aria-checked", "true");
    await expect([list.tabIndex, grid.tabIndex, chart.tabIndex]).toEqual([-1, 0, -1]);
  },
};

export const ViewSwitcherWithIcons: Story = {
  name: "Pattern — view switcher (start icons)",
  parameters: {
    ...storyCopySource(`
import { useState } from "react";
import { LayoutGrid, List, BarChart3 } from "lucide-react";
import { ButtonIcon, SegmentedControl } from "@thewhatmatters/wmds";

function ReportViewSwitcher() {
  const [view, setView] = useState("chart");

  return (
    <SegmentedControl aria-label="Report view" value={view} onValueChange={setView} size="sm">
      <SegmentedControl.Item
        value="list"
        start={
          <ButtonIcon size="xs">
            <List strokeWidth={2} />
          </ButtonIcon>
        }
      >
        List
      </SegmentedControl.Item>
      <SegmentedControl.Item
        value="grid"
        start={
          <ButtonIcon size="xs">
            <LayoutGrid strokeWidth={2} />
          </ButtonIcon>
        }
      >
        Grid
      </SegmentedControl.Item>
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
    </SegmentedControl>
  );
}
`),
    docs: {
      description: {
        story:
          "Icon-led segments — `start` slot matches **Dropdown.Item** / **Select** option anatomy. Prefer label-only when copy is enough.",
      },
    },
  },
  render: function ViewSwitcherWithIconsRender() {
    const [view, setView] = useState("chart");

    return (
      <SegmentedControl aria-label="Report view" value={view} onValueChange={setView} size="sm">
        <SegmentedControl.Item
          value="list"
          start={
            <ButtonIcon size="xs">
              <List strokeWidth={2} />
            </ButtonIcon>
          }
        >
          List
        </SegmentedControl.Item>
        <SegmentedControl.Item
          value="grid"
          start={
            <ButtonIcon size="xs">
              <LayoutGrid strokeWidth={2} />
            </ButtonIcon>
          }
        >
          Grid
        </SegmentedControl.Item>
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
      </SegmentedControl>
    );
  },
};

export const SizeReference: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story: "Cluster-aligned heights — **sm** (28px), **md** (36px), **lg** (44px).",
      },
    },
  },
  render: function SizeReferenceRender() {
    const [value, setValue] = useState("a");

    return (
      <div className="flex flex-col items-start gap-4">
        {segmentedControlSizes.map((size) => (
          <SegmentedControl
            key={size}
            aria-label={`Segment size ${size}`}
            size={size}
            value={value}
            onValueChange={setValue}
          >
            <SegmentedControl.Item value="a">Overview</SegmentedControl.Item>
            <SegmentedControl.Item value="b">Details</SegmentedControl.Item>
          </SegmentedControl>
        ))}
      </div>
    );
  },
};

export const Disabled: Story = {
  name: "Reference — disabled",
  render: () => (
    <SegmentedControl
      aria-label="Disabled shape"
      value="rounded"
      onValueChange={() => undefined}
      disabled
      size="sm"
    >
      <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
      <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
    </SegmentedControl>
  ),
};
