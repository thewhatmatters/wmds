import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { CalendarDays, Clock, Dog, Leaf, MapPin } from "lucide-react";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { Chip, ChipFilterGroup, chipSizes } from "./Chip";

const meta = {
  title: "Components/Chip",
  component: Chip,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: [...chipSizes] },
    icon: { control: false },
    count: { control: "number" },
    selected: { control: "boolean" },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    onRemove: { control: false },
    onSelectedChange: { control: false },
    value: { control: "text" },
    children: { control: "text" },
  },
  args: {
    children: "Open today",
    size: "sm",
    disabled: false,
    readOnly: false,
  },
  parameters: {
    docs: {
      description: {
        component: `
## Usage

**Four prescribed patterns** — pick one story, copy the code. Not a composable slot API.

| Pattern | Props |
|---------|--------|
| **Filter (multi-select)** | \`ChipFilterGroup\` + \`Chip value\` — default for filter rails |
| **Filter (single)** | \`ChipFilterGroup selectionMode="single"\` + \`Chip value\` |
| **Standalone toggle** | \`selected\` + \`onSelectedChange\` — one chip outside a group |
| **Removable token** | \`onRemove\` — Find pill committed state, applied filters |
| **Read-only label** | \`readOnly\` — SNAP on a list row (use Badge if never chip-shaped) |
| **Picked tags** | \`onRemove\` + \`appearance="filled"\` — the grey fill, no hairline; \`removeLabel\` names the × when \`children\` is not one string |

**Sizes:** \`xs\` 28px | \`sm\` 36px (default) | \`md\` 44px — the size names of every control (**Foundations → Cluster**). \`md\` meets the 44px touch target (ADR-0003).

Optional **\`icon\`** (Lucide) and **\`count\`** on filter/toggle chips — not with \`onRemove\`.

## Best practices

- **Do** wrap filter rails in \`ChipFilterGroup\` with \`aria-label\` — multi-select by default.
- **Do** give each filter chip a stable \`value\` string inside the group.
- **Do** use \`readOnly\` for metadata on rows — not clickable filters.
- **Do** use \`onRemove\` for committed search tokens (ZIP, city).
- **Do** pass \`removeLabel\` ("Remove Beekeeping, waiting") when a removable chip's \`children\` hold more than one string; otherwise the × is named "Remove item".
- On a touch screen the × takes taps in a 44 × 44px area; it reaches 4px past the chip's end, so keep at least 8px between chips.
- **Don't** mix \`ChipFilterGroup\` with \`onRemove\` or standalone \`selected\` on child chips.
- **Don't** use chips for primary actions — use **Button**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FilterMultiSelect: Story = {
  name: "Pattern — filter (multi-select)",
  parameters: {
    docs: {
      description: {
        story: "Filter rail — Open today, Saturday, Dogs, etc. Multi-select by default.",
      },
    },
  },
  render: function FilterMultiSelectRender() {
    const [filters, setFilters] = useState<string[]>(["open-today"]);

    return (
      <ChipFilterGroup
        aria-label="Market filters"
        value={filters}
        onValueChange={setFilters}
      >
        <Chip value="open-today" icon={<CalendarDays strokeWidth={2} />}>
          Open today
        </Chip>
        <Chip value="saturday">Saturday</Chip>
        <Chip value="dogs" icon={<Dog strokeWidth={2} />}>
          Dogs
        </Chip>
        <Chip value="snap" count={12}>
          SNAP
        </Chip>
      </ChipFilterGroup>
    );
  },
};

export const FilterSingleSelect: Story = {
  name: "Pattern — filter (single)",
  render: function FilterSingleSelectRender() {
    const [view, setView] = useState("list");

    return (
      <ChipFilterGroup
        aria-label="View mode"
        selectionMode="single"
        value={view}
        onValueChange={setView}
      >
        <Chip value="list">List</Chip>
        <Chip value="map" icon={<MapPin strokeWidth={2} />}>
          Map
        </Chip>
      </ChipFilterGroup>
    );
  },
};

export const StandaloneToggle: Story = {
  name: "Pattern — standalone toggle",
  render: function StandaloneToggleRender() {
    const [selected, setSelected] = useState(false);

    return (
      <Chip selected={selected} onSelectedChange={setSelected} icon={<Leaf strokeWidth={2} />}>
        Organic only
      </Chip>
    );
  },
};

export const Removable: Story = {
  name: "Pattern — removable",
  parameters: {
    docs: {
      description: {
        story: "Committed Find pill / applied filter — trailing × dismisses.",
      },
    },
  },
  render: () => (
    <Chip onRemove={() => undefined} icon={<MapPin strokeWidth={2} />}>
      90210
    </Chip>
  ),
};

export const PickedTags: Story = {
  name: "Pattern — picked tags",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Tags picked under a field: `appearance=\"filled\"` is the grey fill with no hairline. A tag that is waiting for approval carries a Clock and a second word, so its children are not one string — `removeLabel` names its × (\"Remove Beekeeping, waiting\"). A long tag wraps and lines up at the start.",
        },
      },
    },
    `
import { Clock } from "lucide-react";
import { Chip } from "@thewhatmatters/wmds";

export interface PickedTagsProps {
  tags: { value: string; label: string; waiting?: boolean }[];
  onRemove: (value: string) => void;
}

export function PickedTags({ tags, onRemove }: PickedTagsProps) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Your tags">
      {tags.map((tag) => (
        <li key={tag.value} className="max-w-full">
          <Chip
            size="xs"
            appearance="filled"
            icon={tag.waiting ? <Clock strokeWidth={2} /> : undefined}
            removeLabel={tag.waiting ? \`Remove \${tag.label}, waiting\` : undefined}
            onRemove={() => onRemove(tag.value)}
          >
            {tag.waiting ? (
              <>
                {tag.label} <span className="text-muted">· Waiting</span>
              </>
            ) : (
              tag.label
            )}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
`,
  ),
  render: function PickedTagsRender() {
    const [tags, setTags] = useState([
      { value: "food", label: "Food" },
      { value: "recipes", label: "Recipes" },
      { value: "beekeeping", label: "Beekeeping", waiting: true },
      { value: "long", label: "Weeknight cooking under twenty dollars for two people" },
    ]);
    return (
      <ul className="m-0 flex w-[343px] max-w-full list-none flex-wrap gap-2 p-0" aria-label="Your tags">
        {tags.map((tag) => (
          <li key={tag.value} className="max-w-full">
            <Chip
              size="xs"
              appearance="filled"
              icon={tag.waiting ? <Clock strokeWidth={2} /> : undefined}
              removeLabel={tag.waiting ? `Remove ${tag.label}, waiting` : undefined}
              onRemove={() => setTags(tags.filter((item) => item.value !== tag.value))}
            >
              {tag.waiting ? (
                <>
                  {tag.label} <span className="text-muted">· Waiting</span>
                </>
              ) : (
                tag.label
              )}
            </Chip>
          </li>
        ))}
      </ul>
    );
  },
};

export const ReadOnly: Story = {
  name: "Pattern — read-only",
  args: {
    readOnly: true,
    children: "SNAP",
  },
};

export const LongLabelWraps: Story = {
  name: "Long label at phone width",
  parameters: {
    docs: {
      description: {
        story:
          "A chip never grows past its container. In a 343px column (a 375px phone less its gutters) a long result label wraps inside the pill (centred; a removable chip's label lines up at the start, beside its ×), and the row wraps under the name instead of scrolling sideways. Height is the size's minimum, so one line keeps the cluster height.",
      },
    },
  },
  render: () => (
    <div className="flex w-[343px] max-w-full flex-wrap items-center gap-2 border border-dashed border-border p-2">
      <span className="font-medium">Barton Bean Roasters</span>
      <Chip readOnly size="xs">
        2.6K views per frame · 140 code redemptions · 18% saved the post
      </Chip>
      <Chip selected>Weeknight cooking under twenty dollars for two people</Chip>
      <Chip onRemove={() => undefined}>Austin, San Antonio, Houston and Round Rock</Chip>
    </div>
  ),
};

export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Chip size="xs" selected>
        Small
      </Chip>
      <Chip size="sm" selected>
        Medium
      </Chip>
      <Chip size="md" selected>
        Large
      </Chip>
    </div>
  ),
};

export const WithCount: Story = {
  name: "With count",
  render: function WithCountRender() {
    const [filters, setFilters] = useState<string[]>([]);

    return (
      <ChipFilterGroup
        aria-label="Category filters"
        value={filters}
        onValueChange={setFilters}
      >
        <Chip value="produce" count={48}>
          Produce
        </Chip>
        <Chip value="bakery" count={6}>
          Bakery
        </Chip>
      </ChipFilterGroup>
    );
  },
};
