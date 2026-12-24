import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { Slider } from "./Slider";

const meta = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    valueText: { control: false },
    inputRef: { control: false },
    onValueChange: { control: false },
    onValueCommit: { control: false },
  },
  args: { "aria-label": "Volume", defaultValue: 40 },
  decorators: [
    (Story) => (
      <div className="w-full max-w-sm">
        <Story />
      </div>
    ),
  ],
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

One value on a track: a position in a video, a volume, a size. For a value people know as a number, use **Input**; for two to five named choices, **SegmentedControl**.

| Pattern | Props |
|---------|--------|
| **Value** | \`value\` with \`onValueChange\`, or \`defaultValue\`; \`min\` (0), \`max\` (100), \`step\` (1) |
| **While dragging, and at the end** | \`onValueChange\` on every change; \`onValueCommit\` once when the drag or press ends, and after each key |
| **Arrow keys** | \`keyStep\` when an arrow should move more than the grain of a drag; \`largeStep\` for Page Up, Page Down and Shift with an arrow (ten times \`keyStep\`) |
| **Spoken value** | \`valueText\` — \`(value) => "0:12 of 0:48"\` |
| **Name** | \`aria-label\` or \`aria-labelledby\` — one is needed |

## Anatomy

\`\`\`
Slider — 44px high at any text size, as wide as its place; the whole height takes a press
├── track — 4px, \`border-control\`, 3:1 on the surface
├── fill — the text colour, from the start to the thumb
└── thumb — 12px, stops with its edge on the track's end; holds a range input (the one tab stop)
\`\`\`

## Behaviour

- **Mouse and finger:** press anywhere on the track, or drag. A drag that starts on the thumb keeps its distance to the pointer.
- **Keyboard:** Left and Down go down, Right and Up go up (Left and Right swap in right-to-left text). Home and End go to the ends.
- **A drag always ends:** if the system takes the pointer away (a call, a gesture), \`onValueCommit\` still comes, with the last value.
- **\`disabled\`** is dimmed, takes no input and leaves the tab order.

## Best practices

- **Do** do the costly work (a search, a save, a seek) in \`onValueCommit\`, and only draw in \`onValueChange\`.
- **Do** pass \`valueText\` when the number alone means nothing.
- **Do** show the value beside the slider when people need to know it exactly.
- **Don't** use it for two values, or for a measure people can't change — that is a **Meter**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

function TextSize({ initial, onSave }: { initial: number; onSave: (size: number) => void }) {
  const [size, setSize] = useState(initial);

  return (
    <div className="flex w-full items-center gap-4">
      <Slider
        aria-label="Text size"
        min={12}
        max={32}
        value={size}
        onValueChange={setSize}
        onValueCommit={onSave}
        valueText={(value) => `${value} pixels`}
      />
      <span className="type-label w-12 shrink-0 text-end tabular-nums">{size}px</span>
    </div>
  );
}

export const ValueBeside: Story = {
  name: "Pattern — value beside the track",
  render: () => <TextSize initial={18} onSave={() => {}} />,
  parameters: withStoryCopySource(
    { docs: { description: { story: "The number follows the drag. It is saved once, when the drag ends." } } },
    `
import { useState } from "react";
import { Slider } from "@thewhatmatters/wmds";

export function TextSize({ initial, onSave }: { initial: number; onSave: (size: number) => void }) {
  const [size, setSize] = useState(initial);

  return (
    <div className="flex w-full items-center gap-4">
      <Slider
        aria-label="Text size"
        min={12}
        max={32}
        value={size}
        onValueChange={setSize}
        onValueCommit={onSave}
        valueText={(value) => \`\${value} pixels\`}
      />
      <span className="type-label w-12 shrink-0 text-end tabular-nums">{size}px</span>
    </div>
  );
}
`,
  ),
};

export const Places: Story = {
  name: "Reference — start, middle, end, disabled",
  render: () => (
    <div className="flex flex-col">
      <Slider aria-label="At the start" defaultValue={0} />
      <Slider aria-label="In the middle" defaultValue={50} />
      <Slider aria-label="At the end" defaultValue={100} />
      <Slider aria-label="Disabled" defaultValue={50} disabled />
    </div>
  ),
};

export const RightToLeft: Story = {
  name: "Reference — right to left",
  render: () => (
    <div dir="rtl">
      <Slider aria-label="Volume" defaultValue={25} />
    </div>
  ),
};

export const Themes: Story = {
  name: "Reference — themes",
  render: () => (
    <div className="grid gap-3">
      {["light", "dark", "pitchkit", "paper", "studio", "report"].map((theme) => (
        <div key={theme} data-theme={theme} className="flex items-center gap-4 bg-surface px-4 text-fg">
          <span className="type-supporting w-16 shrink-0">{theme}</span>
          <Slider aria-label={`Volume, ${theme}`} defaultValue={40} />
        </div>
      ))}
    </div>
  ),
};
