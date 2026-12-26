import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect } from "storybook/test";
import { Checkbox, checkboxSizes } from "../components/atoms/Checkbox/Checkbox";
import { Radio, radioSizes } from "../components/atoms/Radio/Radio";
import { Switch, switchSizes } from "../components/atoms/Switch/Switch";
import { CheckboxGroup } from "../components/molecules/CheckboxGroup/CheckboxGroup";
import { Chip, chipSizes } from "../components/molecules/Chip/Chip";
import { RadioGroup } from "../components/molecules/RadioGroup/RadioGroup";
import { SegmentedControl, segmentedControlSizes } from "../components/molecules/SegmentedControl/SegmentedControl";
import { Tab, tabSizes, tabVariants } from "../components/organisms/Tab/Tab";

/**
 * One set of size names (ADR-0011): `xs` 28, `sm` 36, `md` 44px on the controls that share a row, and `sm` without a `size` on these.
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Size names",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const heights = { xs: 28, sm: 36, md: 44 } as const;
type SizeName = keyof typeof heights;
const none = () => undefined;

/** One specimen for every size a control has and one without a size; `part` finds what has the height. */
function namedHeights<Size extends SizeName>(
  name: string,
  sizes: readonly Size[],
  expected: readonly SizeName[],
  specimen: (size: Size | undefined, id: string) => ReactNode,
  part: string,
): Story {
  const all: Array<Size | undefined> = [...sizes, undefined];
  return {
    name,
    render: () => (
      <div className="flex flex-col items-start gap-4">
        {all.map((size) => (
          <div key={size ?? "default"} data-size-name={size ?? "default"} className="flex flex-col items-start gap-4">
            {specimen(size, size ?? "default")}
          </div>
        ))}
      </div>
    ),
    play: async ({ canvasElement }) => {
      expect(sizes).toEqual(expected);
      for (const size of all) {
        const parts = canvasElement.querySelectorAll(`[data-size-name="${size ?? "default"}"] ${part}`);
        expect(parts.length, size ?? "default").toBeGreaterThan(0);
        for (const node of parts) expect(node.getBoundingClientRect().height, size ?? "default").toBe(heights[size ?? "sm"]);
      }
    },
  };
}

const threeSizes = ["xs", "sm", "md"] as const;
const twoSizes = ["xs", "sm"] as const;

export const SegmentedControlSizes: Story = namedHeights(
  "SegmentedControl: xs 28, sm 36 (default), md 44px",
  segmentedControlSizes,
  threeSizes,
  (size, id) => (
    <SegmentedControl aria-label={`View ${id}`} size={size} value="list" onValueChange={none}>
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
    </SegmentedControl>
  ),
  "[role=radiogroup]",
);

export const ChipSizes: Story = namedHeights(
  "Chip: xs 28, sm 36 (default), md 44px, as a filter, a picked tag and a label",
  chipSizes,
  threeSizes,
  (size) => (
    <>
      <Chip size={size} selected onSelectedChange={none}>Food</Chip>
      <Chip size={size} onRemove={none}>Food</Chip>
      <Chip size={size} readOnly>Food</Chip>
    </>
  ),
  ":is([data-pattern=toggle], [data-pattern=filter], [data-pattern=removable], [data-pattern=read-only])",
);

export const TabSizes: Story = namedHeights(
  "Tab: xs 28, sm 36 (default), md 44px, underlined and as a pill",
  tabSizes,
  threeSizes,
  (size, id) =>
    tabVariants.map((variant) => (
      <div key={variant} className="w-60">
        <Tab.Group aria-label={`${variant} ${id}`} variant={variant} size={size} value="kit" onValueChange={none}>
          <Tab value="kit">Kit</Tab>
          <Tab value="pitches">Pitches</Tab>
        </Tab.Group>
      </div>
    )),
  "> .w-60 > *",
);

export const SwitchSizes: Story = namedHeights(
  "Switch: a row of xs 28, sm 36px (default)",
  switchSizes,
  twoSizes,
  (size, id) => <Switch size={size} label={`Digest ${id}`} />,
  "label",
);

export const CheckboxSizes: Story = namedHeights(
  "Checkbox and CheckboxGroup: a row of xs 28, sm 36px (default)",
  checkboxSizes,
  twoSizes,
  (size, id) => (
    <>
      <Checkbox size={size} label={`Terms ${id}`} />
      <CheckboxGroup size={size} label={`Topics ${id}`} values={[]} onValuesChange={none}>
        <CheckboxGroup.Item value="food" label="Food" />
      </CheckboxGroup>
    </>
  ),
  "label",
);

export const RadioSizes: Story = namedHeights(
  "Radio and RadioGroup: a row of xs 28, sm 36px (default)",
  radioSizes,
  twoSizes,
  (size, id) => (
    <>
      <Radio size={size} name={`plan-${id}`} value="free" label={`Free ${id}`} />
      <RadioGroup size={size} label={`Plan ${id}`} value="" onValueChange={none}>
        <RadioGroup.Item value="free" label="Free" />
      </RadioGroup>
    </>
  ),
  "label",
);
