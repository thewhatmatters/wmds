import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch, switchLayouts, switchSizes, inputStatuses } from "./Switch";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

function SwitchSpecimen({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-md px-8 py-6">{children}</div>;
}

/** Mirrors **Pattern — unavailable** Show code. */
function PitchSwitches({ canCompare }: { canCompare: boolean }) {
  const [notes, setNotes] = useState(true);
  const [compare, setCompare] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Switch
        layout="settings"
        label="Show notes"
        checked={notes}
        onChange={(event) => setNotes(event.target.checked)}
      />
      <Switch layout="settings" label="Offline copy" description="Not available on this plan." disabled />
      <Switch
        layout="settings"
        label="Compare"
        description={canCompare ? undefined : "Add a second pitch to compare."}
        aria-disabled={!canCompare}
        checked={compare}
        onChange={(event) => setCompare(event.target.checked)}
      />
    </div>
  );
}

const meta = {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  decorators: [
    (Story) => (
      <SwitchSpecimen>
        <Story />
      </SwitchSpecimen>
    ),
  ],
  argTypes: {
    size: { control: "select", options: [...switchSizes] },
    layout: { control: "select", options: [...switchLayouts] },
    status: { control: "select", options: [undefined, ...inputStatuses] },
    label: { control: "text" },
    description: { control: "text" },
    message: { control: "text" },
    labelHidden: { control: "boolean" },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
  args: {
    label: "Enable notifications",
    size: "sm",
    layout: "inline",
    disabled: false,
    loading: false,
    labelHidden: false,
    readOnly: false,
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

Instant on/off — pill track + sliding thumb for settings and preferences.

| Pattern | Props |
|---------|--------|
| **Inline** | \`layout="inline"\` (default) — control leading, label trailing (Checkbox rhythm) |
| **Settings row** | \`layout="settings"\` — label + description left, switch trailing |
| **With description** | \`description\` — caption under label |
| **Size** | \`size\` — \`xs\` 28px, \`sm\` 36px (default) row, the size names of every control |
| **Hidden label** | \`labelHidden\` — table/toolbar row (label stays for SR) |
| **Validation** | \`status\` + \`message\` — flat band below row |
| **Loading** | \`loading\` — spinner on thumb while saving |
| **Unavailable** | \`disabled\` — out of the tab order; \`aria-disabled\` — dimmed the same, stays focusable, does not change, says why in \`description\` |

## Anatomy

- **Track** — off: filled with \`border-control\` (3:1 on the page and a card; the surface knob 3:1 on it); an error or warning track keeps a body well under its status edge; on: \`bg-primary\` fill; **fast** CSS transition on fill
- **Thumb** — Motion slide on \`motionTransitionProp("fast")\` — same tier as **SegmentedControl** thumb
- **Label column** — \`ui-label\` + optional \`caption\` description
- **Hit target** — whole row clickable; focus ring on track. On a touch screen a \`layout="settings"\` row is at least 44px high, label included (36px, or the text's height, with a mouse)

## Best practices

- **Do** use **Switch** only for settings that apply the moment they flip. Never in a form with a submit button: use a **Checkbox** there (Dropdowns C9). Forms, consent and multi-select lists are Checkbox.
- **Do** use \`layout="settings"\` in Card settings panels — label left, control right.
- **Do** use \`status\` + \`message\` for validation — not label asterisks.
- **Do** use \`aria-disabled\` (not \`disabled\`) when people need to find the switch and learn why it is off — put the reason in \`description\` (or your own \`aria-describedby\`). It stays in the tab order and ignores clicks, Space and Enter.
- **Don't** use for mutually exclusive options — **RadioGroup** or **SegmentedControl**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Pattern — default",
  render: function DefaultSwitch(args) {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        {...args}
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Switch } from "@thewhatmatters/wmds";

export function NotificationsSwitch() {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      label="Enable notifications"
      checked={checked}
      onChange={(event) => setChecked(event.target.checked)}
    />
  );
}
`),
};

export const SettingsRow: Story = {
  name: "Pattern — settings row",
  render: function SettingsSwitch() {
    const [checked, setChecked] = useState(true);
    return (
      <Switch
        layout="settings"
        label="Weekly digest"
        description="A personalized summary sent every Monday morning."
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Switch } from "@thewhatmatters/wmds";

export function WeeklyDigestSwitch() {
  const [checked, setChecked] = useState(true);
  return (
    <Switch
      layout="settings"
      label="Weekly digest"
      description="A personalized summary sent every Monday morning."
      checked={checked}
      onChange={(event) => setChecked(event.target.checked)}
    />
  );
}
`),
};

export const WithDescription: Story = {
  name: "Pattern — inline with description",
  render: function DescriptionSwitch() {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        label="Marketing emails"
        description="Product updates and feature announcements."
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
};

export const HiddenLabel: Story = {
  name: "Pattern — hidden label",
  render: function HiddenLabelSwitch() {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        label="Toggle feature"
        labelHidden
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
};

export const ValidationError: Story = {
  name: "Pattern — validation error",
  render: function ErrorSwitch() {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        layout="settings"
        label="Accept data sharing"
        description="Required to use this feature."
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
        status="error"
        message="You must enable data sharing to continue."
      />
    );
  },
};

export const Sizes: Story = {
  name: "Reference — sizes",
  render: function SizeSwitchRows() {
    const [xs, setXs] = useState(false);
    const [sm, setSm] = useState(true);
    return (
      <div className="flex flex-col gap-4">
        <Switch
          label="Compact switch"
          size="xs"
          checked={xs}
          onChange={(event) => setXs(event.target.checked)}
        />
        <Switch
          label="Default switch"
          size="sm"
          checked={sm}
          onChange={(event) => setSm(event.target.checked)}
        />
      </div>
    );
  },
};

export const DisabledStates: Story = {
  name: "Reference — disabled",
  render: () => (
    <div className="flex flex-col gap-4">
      <Switch
        layout="settings"
        label="Premium feature"
        description="Upgrade to enable."
        disabled
      />
      <Switch layout="settings" label="Feature enabled" checked disabled readOnly />
    </div>
  ),
};

export const Unavailable: Story = {
  name: "Pattern — unavailable",
  render: () => <PitchSwitches canCompare={false} />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Enabled, \`disabled\` (leaves the tab order) and \`aria-disabled\` (dimmed the same, stays focusable and says why through \`description\`; clicks, Space and Enter do nothing).",
        },
      },
    },
    `
import { useState } from "react";
import { Switch } from "@thewhatmatters/wmds";

export function PitchSwitches({ canCompare }: { canCompare: boolean }) {
  const [notes, setNotes] = useState(true);
  const [compare, setCompare] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Switch
        layout="settings"
        label="Show notes"
        checked={notes}
        onChange={(event) => setNotes(event.target.checked)}
      />
      <Switch layout="settings" label="Offline copy" description="Not available on this plan." disabled />
      <Switch
        layout="settings"
        label="Compare"
        description={canCompare ? undefined : "Add a second pitch to compare."}
        aria-disabled={!canCompare}
        checked={compare}
        onChange={(event) => setCompare(event.target.checked)}
      />
    </div>
  );
}
`,
  ),
};

export const Loading: Story = {
  name: "Reference — loading",
  args: {
    layout: "settings",
    label: "Saving preference…",
    loading: true,
    checked: true,
  },
};

export const SettingsPanelReference: Story = {
  name: "Reference — settings panel",
  render: function SettingsPanelReferenceExample() {
    const [notifications, setNotifications] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [autoSave, setAutoSave] = useState(false);

    return (
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-4 shadow-hairline">
        <div className="flex flex-col gap-4">
          <Switch
            layout="settings"
            label="Enable notifications"
            checked={notifications}
            onChange={(event) => setNotifications(event.target.checked)}
          />
          <Switch
            layout="settings"
            label="Dark mode"
            checked={darkMode}
            onChange={(event) => setDarkMode(event.target.checked)}
          />
          <Switch
            layout="settings"
            label="Auto-save"
            checked={autoSave}
            onChange={(event) => setAutoSave(event.target.checked)}
          />
        </div>
      </div>
    );
  },
};

export const SettingsList: Story = {
  name: "Example — settings list",
  render: function SettingsListExample() {
    const [values, setValues] = useState({
      digest: true,
      marketing: false,
      analytics: true,
    });

    return (
      <div className="flex w-full flex-col gap-4">
        <Switch
          layout="settings"
          label="Weekly digest"
          description="Summary email every Monday."
          checked={values.digest}
          onChange={(event) =>
            setValues((current) => ({ ...current, digest: event.target.checked }))
          }
        />
        <Switch
          layout="settings"
          label="Marketing emails"
          checked={values.marketing}
          onChange={(event) =>
            setValues((current) => ({ ...current, marketing: event.target.checked }))
          }
        />
        <Switch
          layout="settings"
          label="Usage analytics"
          description="Help improve WhatMatters with anonymous usage data."
          checked={values.analytics}
          onChange={(event) =>
            setValues((current) => ({ ...current, analytics: event.target.checked }))
          }
        />
      </div>
    );
  },
};

export const TouchTapArea: Story = {
  name: "Reference — touch tap area",
  parameters: {
    docs: {
      description: {
        story:
          "On a touch screen (`pointer: coarse`) every Switch takes taps in a 44 × 44px area centred on its track — the invisible input is set to 44 × 44px (or the box's own size, when larger text makes it bigger) over the 32 × 28px (`xs`) or 40 × 36px (`sm`) box, which is exactly the track's width; Safari gets the same area, since the size is explicit. The track, the box and the row keep their size, so an `xs` row stays 28px tall; with a mouse nothing changes. A `layout=\"settings\"` row is at least 44px tall on touch, and all of it toggles. The dashed square is that area, drawn here on the input (Storybook only).",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-8">
      {switchSizes.map((size) => (
        <span key={size} className="flex flex-col items-center gap-2">
          {/* Storybook only: the input drawn at its touch size, so the dashed square is the real 44px area. */}
          <span className="flex h-11 items-center [&_input]:!inset-auto [&_input]:!top-1/2 [&_input]:!left-1/2 [&_input]:!h-[max(44px,100%)] [&_input]:!w-[max(44px,100%)] [&_input]:!-translate-1/2 [&_input]:!opacity-100 [&_input]:appearance-none [&_input]:bg-transparent [&_input]:outline-1 [&_input]:outline-dashed [&_input]:outline-border-control"
          >
            <Switch size={size} label={`Size ${size}`} labelHidden defaultChecked={size === "sm"} />
          </span>
          <span className="type-supporting text-muted">{size}</span>
        </span>
      ))}
    </div>
  ),
};
