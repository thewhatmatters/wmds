import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Apple, Banana, Citrus, ChevronDown, FileText, Feather, LayoutGrid, Moon, Palette, Sun } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { lockedViewportStory } from "../../../lib/viewports";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Input } from "../../atoms/Input/Input";
import { Card } from "../Card/Card";
import { Dropdown } from "../Dropdown/Dropdown";
import { Select, selectSizes, type SelectOption } from "./Select";
import { usStateOptions } from "./usStateOptions";

const fruitOptions: SelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "orange", label: "Orange" },
  { value: "mango", label: "Mango" },
  { value: "pineapple", label: "Pineapple" },
];

const periodOptions: SelectOption[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
];

const meta = {
  title: "Components/Select",
  component: Select,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: [...selectSizes] },
    options: { control: false },
    onValueChange: { control: false },
    value: { control: false },
    defaultValue: { control: false },
  },
  args: {
    size: "md",
    disabled: false,
    placeholder: "Select…",
    options: fruitOptions,
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

Input-matched **pill trigger** + floating **listbox** panel — rounded menu, inset option highlights.

| Pattern | Props |
|---------|--------|
| **Bare** | \`options\` + \`aria-label\` or \`placeholder\` — Card header period filter |
| **With label** | \`label\`, optional \`description\` — forms |
| **Controlled** | \`value\` + \`onValueChange\` |
| **Uncontrolled** | \`defaultValue\` |
| **Rich options** | \`options[].start\` / \`options[].end\` — **Dropdown.Item** slots (icons, shortcuts); the trigger shows the selected option's \`start\` before its label |
| **Bottom bar** | Nothing to set: the list opens above the trigger when it doesn't fit below |

**Sizes:** \`sm\` | \`md\` (default) | \`lg\` — align with **Input** and **Foundations → Cluster**.

## Anatomy

- **Trigger** — outer **shell** (border, shadow, fixed height) + inner transparent button; trailing **caret** (\`ChevronDown\` in fixed slot); **inset** focus ring on shell
- **Leading icon** — the selected option's \`start\`, before the label (decorative: the label names the choice)
- **Menu** — **Dropdown.Menu** — \`rounded-2xl\` surface, **2px** inset (\`p-0.5\`); below the trigger, or above it when the list doesn't fit below and there is more room above (never past the visible viewport; it scrolls inside)
- **Option** — **Dropdown.Item** — \`start\` | label | \`end\`; **selected** → check in end; **active** → hover/keyboard fill only

## Best practices

- **Do** use a dropdown for 7 or more answers, alphabetical unless they have a natural order. Up to 6: **RadioGroup** or **CheckboxGroup**. Never a dropdown for yes/no (Dropdowns C7).
- **Do** let form Selects be native (the default with \`name\` or \`autoComplete\`, or pass \`native\`): the phone's own picker, type-to-jump, and autofill (C8). Keep the custom listbox for toolbars, filters and menus with icons or counts.
- **Do** use \`size="sm"\` beside **Chip sm** / **IconButton xs** in Card headers.
- **Do** pass stable \`value\` strings — \`label\` is trigger copy; \`start\` shows before it, \`end\` is menu-only.
- **Do** read **Components/Dropdown** for row anatomy before custom menus.
- **Don't** restyle the menu with \`className\` — layout width/margin only on the root.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DropdownOpen: Story = {
  name: "Reference — dropdown open",
  parameters: {
    docs: {
      description: {
        story: "Static open panel — matches the reference menu (16px shell, 8px option highlight).",
      },
    },
  },
  render: () => (
    <div className="mx-auto w-full max-w-xs px-8 py-6">
      <div className="relative w-full">
        <div className="flex h-11 w-full items-center justify-between gap-2 rounded-full border border-border bg-surface px-3 text-sm shadow-raised">
          <span>Apple</span>
          <span className="flex size-4 shrink-0 items-center justify-center text-muted" aria-hidden>
            <ChevronDown className="size-full stroke-current" strokeWidth={2} />
          </span>
        </div>
        <Dropdown.Menu role="listbox" aria-label="Fruit examples" className="relative mt-1.5 w-full">
          {fruitOptions.map((option, index) => (
            <li key={option.value} role="presentation">
              <Dropdown.Item role="option" aria-selected={index === 0} selected={index === 0}>
                {option.label}
              </Dropdown.Item>
            </li>
          ))}
        </Dropdown.Menu>
      </div>
    </div>
  ),
};

const fruitOptionsRich: SelectOption[] = [
  {
    value: "apple",
    label: "Apple",
    start: (
      <ButtonIcon size="sm">
        <Apple strokeWidth={2} />
      </ButtonIcon>
    ),
  },
  {
    value: "banana",
    label: "Banana",
    start: (
      <ButtonIcon size="sm">
        <Banana strokeWidth={2} />
      </ButtonIcon>
    ),
    end: "12",
  },
  {
    value: "orange",
    label: "Orange",
    start: (
      <ButtonIcon size="sm">
        <Citrus strokeWidth={2} />
      </ButtonIcon>
    ),
    end: "⌘O",
  },
];

export const RichOptions: Story = {
  name: "Pattern — options with start and end",
  parameters: {
    docs: {
      description: {
        story:
          "**`options[].start`** / **`options[].end`** map to **Dropdown.Item** slots — icons, counts, keyboard shortcuts. The trigger shows the selected option's **`start`** before its **`label`**.",
      },
    },
  },
  render: function RichOptionsRender() {
    const [value, setValue] = useState("apple");

    return (
      <div className="mx-auto w-full max-w-xs px-8 py-6">
        <Select
          aria-label="Favorite fruit"
          options={fruitOptionsRich}
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
};

export const Bare: Story = {
  name: "Pattern — bare",
  render: function BareRender() {
    const [value, setValue] = useState("apple");

    return (
      <div className="mx-auto w-full max-w-xs px-8 py-6">
        <Select
          aria-label="Favorite fruit"
          options={fruitOptions}
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
};

/** Seven or more answers, alphabetical: a dropdown (Dropdowns C7). Up to six would be radios. */
const industryOptions: SelectOption[] = [
  "Construction",
  "Education",
  "Health",
  "Home services",
  "Hospitality",
  "Professional services",
  "Restaurants",
  "Retail",
].map((label) => ({ value: label.toLowerCase().replace(/ /g, "-"), label }));

export const WithLabel: Story = {
  name: "Pattern — with label",
  render: function WithLabelRender() {
    const [value, setValue] = useState<string>();

    return (
      <div className="mx-auto w-full max-w-xs px-8 py-6">
        <Select
          label="Industry"
          description="The closest fit is fine."
          options={industryOptions}
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
};

export const UsState: Story = {
  name: "Pattern — US state",
  render: function UsStateRender() {
    const [value, setValue] = useState<string>();

    return (
      <div className="mx-auto w-full max-w-xs px-8 py-6">
        <Select
          label="State"
          options={usStateOptions}
          width="2ch"
          name="state"
          autoComplete="address-level1"
          placeholder="—"
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`usStateOptions` lists the 50 states and DC as two-letter abbreviations. `width=\"2ch\"` sizes the trigger to fit them (Form layout L7), and `autoComplete=\"address-level1\"` with a `name` lets the browser autofill it.",
      },
    },
  },
};

export const PeriodFilter: Story = {
  name: "Pattern — period filter (Card header)",
  parameters: {
    docs: {
      description: {
        story: "**`size=\"sm\"`** — pairs with **Chip sm** / cluster **sm** in Card headers and filter rails.",
      },
    },
  },
  render: function PeriodFilterRender() {
    const [value, setValue] = useState("month");

    return (
      <div className="mx-auto w-full max-w-xs px-8 py-6">
        <Select
          aria-label="Reporting period"
          size="sm"
          options={periodOptions}
          value={value}
          onValueChange={setValue}
        />
      </div>
    );
  },
};

export const Sizes: Story = {
  name: "Reference — sizes",
  render: function SizesRender() {
    const [sm, setSm] = useState("week");
    const [md, setMd] = useState("apple");
    const [lg, setLg] = useState("orange");

    return (
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4 px-8 py-6">
        <Select aria-label="Small" size="sm" options={periodOptions} value={sm} onValueChange={setSm} />
        <Select aria-label="Medium" size="md" options={fruitOptions} value={md} onValueChange={setMd} />
        <Select aria-label="Large" size="lg" options={fruitOptions} value={lg} onValueChange={setLg} />
      </div>
    );
  },
};

const bottomBarCode = `
"use client";

import { FileText, Feather, LayoutGrid, Moon, Sun } from "lucide-react";
import { Button, Select, type SelectOption } from "@thewhatmatters/wmds";

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

export interface KitThemeBarProps {
  theme: string;
  onThemeChange: (theme: string) => void;
  onShare: () => void;
}

export function KitThemeBar({ theme, onThemeChange, onShare }: KitThemeBarProps) {
  return (
    <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2">
      <Select
        aria-label="Kit theme"
        className="min-w-0 flex-1"
        options={kitThemes}
        value={theme}
        onValueChange={onThemeChange}
      />
      <Button onClick={onShare}>Share</Button>
    </div>
  );
}
`;

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

const phoneStory = lockedViewportStory("mobile");

export const BottomBar: Story = {
  name: "Pattern — theme picker in a bottom bar",
  globals: phoneStory.globals,
  render: function BottomBarRender() {
    const [theme, setTheme] = useState("pitchkit");

    return (
      <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2">
        <Select
          aria-label="Kit theme"
          className="min-w-0 flex-1"
          options={kitThemes}
          value={theme}
          onValueChange={setTheme}
        />
        <Button onClick={() => undefined}>Share</Button>
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      ...phoneStory.parameters,
      wmdsLayout: "fullscreen",
      docs: {
        ...phoneStory.parameters.docs,
        description: {
          story:
            "A bar fixed 24px above the bottom of a phone screen. With no room under the trigger the list opens above it, against the trigger, and scrolls inside when it is taller than the room above. Keyboard and focus are the same either way: focus stays on the trigger, ↓ / ↑ move, Enter picks. The trigger shows the chosen theme's icon before its name.",
        },
      },
    },
    bottomBarCode,
  ),
};

const softBottomBarCode = `
"use client";

import { FileText, Feather, LayoutGrid, Moon, Sun } from "lucide-react";
import { Button, Select, type SelectOption } from "@thewhatmatters/wmds";

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

export interface KitThemeBarProps {
  theme: string;
  onThemeChange: (theme: string) => void;
  onShare: () => void;
}

export function KitThemeBar({ theme, onThemeChange, onShare }: KitThemeBarProps) {
  return (
    <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
      <Select
        appearance="soft"
        aria-label="Kit theme"
        className="min-w-0 flex-1"
        options={kitThemes}
        value={theme}
        onValueChange={onThemeChange}
      />
      <Button onClick={onShare}>Share</Button>
    </div>
  );
}
`;

export const SoftBottomBar: Story = {
  name: "Pattern — soft theme picker in a bottom bar",
  globals: phoneStory.globals,
  render: function SoftBottomBarRender() {
    const [theme, setTheme] = useState("pitchkit");

    return (
      <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
        <Select
          appearance="soft"
          aria-label="Kit theme"
          className="min-w-0 flex-1"
          options={kitThemes}
          value={theme}
          onValueChange={setTheme}
        />
        <Button onClick={() => undefined}>Share</Button>
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      ...phoneStory.parameters,
      wmdsLayout: "fullscreen",
      docs: {
        ...phoneStory.parameters.docs,
        description: {
          story:
            "`appearance=\"soft\"`: the trigger is a filled pill on the muted surface — no border, no shadow, no chevron — with the chosen theme's icon before its name, in a bar on the surface. It is still a listbox trigger (`aria-haspopup`, `aria-expanded`), 44px tall, and keyboard focus draws the inset focus ring. The list opens above it, as in **Pattern — theme picker in a bottom bar**.",
        },
      },
    },
    softBottomBarCode,
  ),
};

const iconBottomBarCode = `
"use client";

import { FileText, Feather, LayoutGrid, Moon, Palette, Sun } from "lucide-react";
import { Button, Select, type SelectOption } from "@thewhatmatters/wmds";

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

export interface KitThemeButtonBarProps {
  theme: string;
  onThemeChange: (theme: string) => void;
  onShare: () => void;
}

export function KitThemeButtonBar({ theme, onThemeChange, onShare }: KitThemeButtonBarProps) {
  const current = kitThemes.find((option) => option.value === theme)?.label ?? theme;
  return (
    <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
      <Button className="min-w-0 flex-1" onClick={onShare}>
        Share
      </Button>
      <Select
        appearance="icon"
        icon={<Palette strokeWidth={2} />}
        aria-label={\`Kit theme: \${current}\`}
        options={kitThemes}
        value={theme}
        onValueChange={onThemeChange}
      />
    </div>
  );
}
`;

export const IconBottomBar: Story = {
  name: "Pattern — round theme button in a bottom bar",
  globals: phoneStory.globals,
  render: function IconBottomBarRender() {
    const [theme, setTheme] = useState("pitchkit");
    const current = kitThemes.find((option) => option.value === theme)?.label ?? theme;
    return (
      <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
        <Button className="min-w-0 flex-1" onClick={() => undefined}>
          Share
        </Button>
        <Select
          appearance="icon"
          icon={<Palette strokeWidth={2} />}
          aria-label={`Kit theme: ${current}`}
          options={kitThemes}
          value={theme}
          onValueChange={setTheme}
        />
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      ...phoneStory.parameters,
      wmdsLayout: "fullscreen",
      docs: {
        ...phoneStory.parameters.docs,
        description: {
          story:
            "`appearance=\"icon\"` + `icon`: a 44px round button that opens the list — the fill, hover and press of a secondary button, the glyph at its centre, no chevron. It is still a listbox trigger (`aria-haspopup`, `aria-expanded`); `aria-label` names it, so put the current choice in it (\"Kit theme: PitchKit\"). Keyboard focus draws the inset ring. The list opens above it on a bar fixed to the bottom.",
        },
      },
    },
    iconBottomBarCode,
  ),
};

function AppearancePanel() {
  return (
    <div className="flex flex-col gap-4">
      <Select aria-label="Theme, outline" options={kitThemes} defaultValue="pitchkit" />
      <Card variant="surface" padding="bare" className="p-2">
        <Select appearance="soft" aria-label="Theme, soft" options={kitThemes} defaultValue="pitchkit" />
      </Card>
      <Card variant="surface" padding="bare" className="flex-row items-center gap-2 p-2">
        <Select appearance="icon" icon={<Palette strokeWidth={2} />} aria-label="Theme, icon" options={kitThemes} defaultValue="pitchkit" />
        <span className="type-supporting text-muted">icon</span>
      </Card>
    </div>
  );
}

export const SoftBesideOutline: Story = {
  name: "Reference — soft beside outline",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "`appearance` `outline` (default: control border, raised shadow, chevron) above `soft` (muted fill, no border, no chevron) and `icon` (a 44px round button with the secondary fill), light and dark. All are 44px tall.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
      <section className="rounded-[var(--radius-card-shell)] bg-body p-6" data-testid="light">
        <AppearancePanel />
      </section>
      <section data-theme="dark" className="rounded-[var(--radius-card-shell)] bg-body p-6 text-fg" data-testid="dark">
        <AppearancePanel />
      </section>
    </div>
  ),
};

function MenuOverCardPanel({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Card variant="surface" padding="bare" className="p-2">
        <Select appearance="soft" aria-label={label} options={kitThemes} defaultValue="pitchkit" />
      </Card>
      <Card variant="outlined" padding="md" className="gap-3">
        <p className="type-label">Rates</p>
        <p className="type-body">Paid usage, perpetual</p>
        <p className="type-body">Paid usage, 12 months</p>
        <p className="type-body">Whitelisting, 30 days</p>
      </Card>
    </div>
  );
}

export const MenuOverWhiteCard: Story = {
  name: "Reference — menu over a white card",
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "An open menu over a white card, light and dark: the panel's edge is the control border (3:1 on the surface) under the soft shadow, so card text such as \"Paid usage, perpetual\" never runs into it.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
      <section className="rounded-[var(--radius-card-shell)] bg-body p-6" data-testid="light">
        <MenuOverCardPanel label="Theme, light" />
      </section>
      <section data-theme="dark" className="rounded-[var(--radius-card-shell)] bg-body p-6 text-fg" data-testid="dark">
        <MenuOverCardPanel label="Theme, dark" />
      </section>
    </div>
  ),
};

const ratesRowCode = `
"use client";

import { Button, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

const holdOptions: SelectOption[] = [
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
  { value: "180", label: "6 months" },
];

/** One affix: 100px at 320, 112px at 390, 136px from 530 (the whole field). */
const rateWidth = "clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)";
/** A prefix and a suffix, or a select: 136px at every width, so the value always shows whole. */
const wideRateWidth = "8.5rem";

export interface RatesRowProps {
  hold: string;
  onHoldChange: (hold: string) => void;
  onSave: () => void;
}

export function RatesRow({ hold, onHoldChange, onSave }: RatesRowProps) {
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <Input label="Reel" prefix="$" prefixLabel="dollars" fieldWidth={rateWidth} defaultValue="450" inputMode="decimal" />
        <Input label="Retainer" prefix="$" suffix="/mo" suffixLabel="per month" fieldWidth={wideRateWidth} defaultValue="900" inputMode="decimal" />
        <Select
          label="Prices hold for"
          side="top"
          fieldWidth={wideRateWidth}
          options={holdOptions}
          value={hold}
          onValueChange={onHoldChange}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
`;

const holdOptions: SelectOption[] = [
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
  { value: "180", label: "6 months" },
];

const rateWidth = "clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)";
const wideRateWidth = "8.5rem";

export const RatesRow: Story = {
  name: "Pattern — menu above a footer, lined up with fields",
  render: function RatesRowRender() {
    const [hold, setHold] = useState("30");
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-end px-4 py-6">
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <div className="flex flex-wrap items-end gap-3">
            <Input label="Reel" prefix="$" prefixLabel="dollars" fieldWidth={rateWidth} defaultValue="450" inputMode="decimal" />
            <Input label="Retainer" prefix="$" suffix="/mo" suffixLabel="per month" fieldWidth={wideRateWidth} defaultValue="900" inputMode="decimal" />
            <Select
              label="Prices hold for"
              side="top"
              fieldWidth={wideRateWidth}
              options={holdOptions}
              value={hold}
              onValueChange={setHold}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit">Save</Button>
          </div>
        </form>
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      wmdsLayout: "fullscreen",
      docs: {
        description: {
          story:
            "`side=\"top\"` opens the list above the trigger, so a select in the last row of a form or dialog doesn't cover the Save under it; with no room above it flips below. `fieldWidth` is the trigger's whole width as a CSS length, the same as **Input** `fieldWidth`, so a select lines up with the fields beside it. It is a least width: a select whose longest option is wider grows to fit it, so the chosen value is never cut. A field with one affix steps 100 / 112 / 136px; a field with a prefix and a suffix, and the select, stay 136px at every width. A `native` select opens the browser's own picker and ignores `side`.",
        },
      },
    },
    ratesRowCode,
  ),
};
