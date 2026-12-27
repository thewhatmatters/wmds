import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { BarChart3, LayoutGrid, List, Lock } from "lucide-react";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { Button } from "../../atoms/Button/Button";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Popover } from "../../organisms/Popover/Popover";
import {
  SegmentedControl,
  segmentedControlLayouts,
  segmentedControlSizes,
} from "./SegmentedControl";

export interface HistoryRangeProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Starts the purchase. Leave it out where Pro can't be bought: the note then says so. */
  onGetPro?: () => void;
}

export function HistoryRange({ value, onValueChange, onGetPro }: HistoryRangeProps) {
  // The note hangs from this row, not from the option that opened it.
  const [row, setRow] = useState<HTMLDivElement | null>(null);

  return (
    <Popover>
      <div ref={setRow} className="md:w-fit">
        <SegmentedControl aria-label="Range" size="xs" value={value} onValueChange={onValueChange}>
          <SegmentedControl.Item value="7">7 days</SegmentedControl.Item>
          <SegmentedControl.Item value="30">30 days</SegmentedControl.Item>
          {["90 days", "Year"].map((label) => (
            <Popover.Trigger
              key={label}
              render={
                <SegmentedControl.Action start={<Lock strokeWidth={2} />} startLabel="Locked">
                  {label}
                </SegmentedControl.Action>
              }
            />
          ))}
        </SegmentedControl>
      </div>
      <Popover.Content title="Full history comes with Pro" anchor={row} align="end" size="sm">
        <p className="m-0 text-muted">
          Free shows your last month. We keep saving your numbers, so 90 days and Year are ready when you get Pro.
        </p>
        {onGetPro ? (
          <Button size="sm" phone="md" className="mt-3" onClick={onGetPro}>
            Get Pro
          </Button>
        ) : (
          <p className="m-0 mt-3">Pro isn’t sold in your country yet.</p>
        )}
      </Popover.Content>
    </Popover>
  );
}

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  excludeStories: ["HistoryRange"],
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
    size: "sm",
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
| **Opens something** | \`SegmentedControl.Action\` — an option people see but can't choose yet; it opens a note and is never selected |

**Sizes:** \`xs\` 28px | \`sm\` 36px (default) | \`md\` 44px outer track — the shared size names (**Foundations → Cluster**), so a **Button** or **Chip** of the same name has the same height. **Badge** \`sm\` / \`md\` is a smaller inline label scale — not header-cluster pairing.

**Touch:** on a touch screen each segment's tap area is 44px tall at every size. The track keeps its height; the extra room is an invisible layer that reaches up to 8px above and below the track, so don't stack another control closer than that.

**Narrow places:** when the options don't fit (a phone at large text), the side padding goes down to 8px first. If they still don't fit, the options go one per row at the full width, each at least 44px tall, inside the same track; a label that is longer than the row wraps. Nothing scrolls sideways and no word is cut. The thumb slides and the arrow keys, Home and End work the same in both shapes. The room is the width of the element around the control, so that element must be able to shrink: in a flex row give it \`min-w-0\`. In a **Card.Header** band it works as it is. The page's scripts measure it, so server HTML shows the row until they run.

**An option that isn't a choice:** \`SegmentedControl.Action\` keeps an option in the row that opens something instead of being selected, such as a range that comes with a paid plan. Pressing it leaves \`value\`, the thumb and \`onValueChange\` alone. It looks like an option that isn't selected and is not dimmed, because it works. Put it in **Popover.Trigger** \`render\`. Its icon goes in \`start\` and what the icon means in \`startLabel\` ("Locked").

**Keys and screen readers:** the arrow keys, Home and End reach an action like any option, but only move the focus to it; Enter and Space open it. It is a button among the radio buttons, so it is not counted as a choice: people hear "30 days, radio button, checked, 2 of 2", then "90 days, Locked, button, collapsed, opens a dialog". The control stays one tab stop.

**Not this pattern:** filter rails with gaps → **ChipFilterGroup**; primary actions → **Button**; many options or search → **Select**.

## Anatomy

- **Track** — \`rounded-full\` \`bg-body\` recessed well, **2px** inset (\`p-0.5\`), hairline border
- **Thumb** — Motion \`layoutId\` slide on \`bg-surface\` + \`shadow-raised\` (hairline + drop)
- **Item** — \`start\` | label (\`children\`) | \`end\` — same three-slot row as **Dropdown.Item** / **Select** options; \`role="radio"\`
- **Action** — \`start\` | label (\`children\`); a \`button\`, with \`startLabel\` for screen readers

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
    <SegmentedControl aria-label="Card shape" value={shape} onValueChange={setShape} size="xs">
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
      <SegmentedControl aria-label="Card shape" value={shape} onValueChange={setShape} size="xs">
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
    <SegmentedControl aria-label="Report view" value={view} onValueChange={setView} size="xs">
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
      <SegmentedControl aria-label="Report view" value={view} onValueChange={setView} size="xs">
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

export const LockedOptions: Story = {
  name: "Pattern — locked options with a note",
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "90 days and Year keep their place with a lock. Pressing one opens a **Popover** and leaves the range as it is. Both open the same note, which hangs from the row (`anchor`), end edges in line; on a phone the row is the full width, so the note ends at the page's edge. Focus goes back to the option that opened it.",
        },
      },
    },
    `"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Button, Popover, SegmentedControl } from "@thewhatmatters/wmds";

export interface HistoryRangeProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Starts the purchase. Leave it out where Pro can't be bought: the note then says so. */
  onGetPro?: () => void;
}

export function HistoryRange({ value, onValueChange, onGetPro }: HistoryRangeProps) {
  // The note hangs from this row, not from the option that opened it.
  const [row, setRow] = useState<HTMLDivElement | null>(null);

  return (
    <Popover>
      <div ref={setRow} className="md:w-fit">
        <SegmentedControl aria-label="Range" size="xs" value={value} onValueChange={onValueChange}>
          <SegmentedControl.Item value="7">7 days</SegmentedControl.Item>
          <SegmentedControl.Item value="30">30 days</SegmentedControl.Item>
          {["90 days", "Year"].map((label) => (
            <Popover.Trigger
              key={label}
              render={
                <SegmentedControl.Action start={<Lock strokeWidth={2} />} startLabel="Locked">
                  {label}
                </SegmentedControl.Action>
              }
            />
          ))}
        </SegmentedControl>
      </div>
      <Popover.Content title="Full history comes with Pro" anchor={row} align="end" size="sm">
        <p className="m-0 text-muted">
          Free shows your last month. We keep saving your numbers, so 90 days and Year are ready when you get Pro.
        </p>
        {onGetPro ? (
          <Button size="sm" phone="md" className="mt-3" onClick={onGetPro}>
            Get Pro
          </Button>
        ) : (
          <p className="m-0 mt-3">Pro isn’t sold in your country yet.</p>
        )}
      </Popover.Content>
    </Popover>
  );
}`,
  ),
  render: function LockedOptionsRender() {
    const [range, setRange] = useState("30");
    return (
      <div className="min-h-[300px] md:flex md:items-start md:justify-end">
        <HistoryRange value={range} onValueChange={setRange} onGetPro={() => undefined} />
      </div>
    );
  },
};

export const LockedOptionsNoButton: Story = {
  name: "Reference — locked options, a note without a button",
  parameters: {
    wmdsLayout: "padded",
    docs: { description: { story: "The same note where there is nothing to press: a plain line stands in the button's place." } },
  },
  render: function LockedOptionsNoButtonRender() {
    const [range, setRange] = useState("30");
    return (
      <div className="min-h-[300px] md:flex md:items-start md:justify-end">
        <HistoryRange value={range} onValueChange={setRange} />
      </div>
    );
  },
};

export const SizeReference: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: {
      description: {
        story: "The shared size names — **xs** (28px), **sm** (36px, default), **md** (44px).",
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
      size="xs"
    >
      <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
      <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
    </SegmentedControl>
  ),
};
