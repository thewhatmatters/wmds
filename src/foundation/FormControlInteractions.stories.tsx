import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Badge } from "../components/atoms/Badge/Badge";
import { Checkbox } from "../components/atoms/Checkbox/Checkbox";
import { Input } from "../components/atoms/Input/Input";
import { Switch } from "../components/atoms/Switch/Switch";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { CheckboxGroup } from "../components/molecules/CheckboxGroup/CheckboxGroup";
import { Field } from "../components/molecules/Field/Field";
import { PromptBar } from "../components/molecules/PromptBar/PromptBar";
import { RadioGroup } from "../components/molecules/RadioGroup/RadioGroup";
import { Search } from "../components/molecules/Search/Search";
import { Select } from "../components/molecules/Select/Select";
import { usStateOptions } from "../components/molecules/Select/usStateOptions";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";

/**
 * Browser interaction tests for form controls — run via `npm run test:storybook`.
 * Tagged `test` so CI only executes these stories (not the full catalog).
 */
const meta = {
  title: "Internal/Interactions/Form controls",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SwitchToggle: Story = {
  name: "Switch — toggle",
  render: function SwitchToggleExample() {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        label="Enable notifications"
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole("switch", { name: /enable notifications/i });
    await expect(control).not.toBeChecked();
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await userEvent.click(control);
    await expect(control).not.toBeChecked();
  },
};

export const CheckboxToggle: Story = {
  name: "Checkbox — toggle",
  render: function CheckboxToggleExample() {
    const [checked, setChecked] = useState(false);
    return (
      <Checkbox
        label="Accept terms"
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
    );
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole("checkbox", { name: /accept terms/i });
    await expect(control).not.toBeChecked();
    await userEvent.click(control);
    await expect(control).toBeChecked();
  },
};

export const CheckboxCount: Story = {
  name: "Checkbox — count is read after the label",
  render: function CheckboxCountExample() {
    const [values, setValues] = useState<string[]>([]);
    return (
      <div className="flex w-64 flex-col gap-6">
        <CheckboxGroup label="Topic" size="sm" values={values} onValuesChange={setValues}>
          <CheckboxGroup.Item value="guides" label="Guides" count={2} />
          <CheckboxGroup.Item value="notes" label="Notes" count={1} countLabel="1 post" />
        </CheckboxGroup>
        <Checkbox label="Archive" description="Older posts." count={1200} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const guides = canvas.getByRole("checkbox", { name: "Guides (2)" });
    const notes = canvas.getByRole("checkbox", { name: "Notes (1 post)" });
    await userEvent.click(guides);
    await expect(guides).toBeChecked();
    await expect(notes).not.toBeChecked();

    // The visible count sits at the row's end, after the label.
    const row = guides.closest("label");
    if (row == null) throw new Error("Checkbox row is missing");
    const count = [...row.querySelectorAll<HTMLElement>("[aria-hidden]")].find((node) => node.textContent === "2");
    if (count == null) throw new Error("Visible count is missing");
    await expect(count.getBoundingClientRect().right).toBeCloseTo(row.getBoundingClientRect().right, 0);

    const archive = canvas.getByRole("checkbox", { name: /^Archive \(1,200\)/ });
    await expect(archive).toHaveAccessibleDescription("Older posts.");
  },
};

export const RadioGroupSelection: Story = {
  name: "RadioGroup — single select",
  render: function RadioGroupSelectionExample() {
    const [value, setValue] = useState("email");
    return (
      <RadioGroup label="Alert channel" value={value} onValueChange={setValue}>
        <RadioGroup.Item value="email" label="Email" />
        <RadioGroup.Item value="push" label="Push notifications" />
      </RadioGroup>
    );
  },
  play: async ({ canvas }) => {
    const email = canvas.getByRole("radio", { name: /^email$/i });
    const push = canvas.getByRole("radio", { name: /push notifications/i });

    await expect(email).toBeChecked();
    await expect(push).not.toBeChecked();

    await userEvent.click(push);

    await expect(push).toBeChecked();
    await expect(email).not.toBeChecked();
  },
};

export const CheckboxGroupMultiSelect: Story = {
  name: "CheckboxGroup — multi select",
  render: function CheckboxGroupMultiSelectExample() {
    const [values, setValues] = useState(["email"]);
    return (
      <CheckboxGroup label="Alert type" values={values} onValuesChange={setValues}>
        <CheckboxGroup.Item value="email" label="Email alerts" />
        <CheckboxGroup.Item value="push" label="Push notifications" />
      </CheckboxGroup>
    );
  },
  play: async ({ canvas }) => {
    const email = canvas.getByRole("checkbox", { name: /email alerts/i });
    const push = canvas.getByRole("checkbox", { name: /push notifications/i });

    await expect(email).toBeChecked();
    await expect(push).not.toBeChecked();

    await userEvent.click(push);
    await expect(push).toBeChecked();

    await userEvent.click(email);
    await expect(email).not.toBeChecked();
    await expect(push).toBeChecked();
  },
};

export const SegmentedControlSwitch: Story = {
  name: "SegmentedControl — segment switch",
  render: function SegmentedControlSwitchExample() {
    const [value, setValue] = useState("rounded");
    return (
      <SegmentedControl aria-label="Card shape" value={value} onValueChange={setValue} size="sm">
        <SegmentedControl.Item value="rounded">Rounded</SegmentedControl.Item>
        <SegmentedControl.Item value="pill">Pill</SegmentedControl.Item>
      </SegmentedControl>
    );
  },
  play: async ({ canvas }) => {
    const rounded = canvas.getByRole("radio", { name: /rounded/i });
    const pill = canvas.getByRole("radio", { name: /^pill$/i });

    await expect(rounded).toBeChecked();
    await expect(pill).not.toBeChecked();

    await userEvent.click(pill);

    await expect(pill).toBeChecked();
    await expect(rounded).not.toBeChecked();
  },
};

export const TextAreaSoloFocusRing: Story = {
  name: "TextArea — solo focus ring",
  render: () => <TextArea label="Project details" />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: /project details/i });
    const shell = field.parentElement as HTMLElement;

    await userEvent.tab();
    await expect(field).toHaveFocus();

    // The shell's ring is the only focus indicator — no browser outline on the field inside it.
    await expect(getComputedStyle(field).outlineStyle).toBe("none");
    await waitFor(() => expect(getComputedStyle(shell).boxShadow).not.toBe("none"));
  },
};

export const FieldDescription: Story = {
  name: "Field — description describes the control",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Field label="Email" description="We only use it to reply.">
        <Input type="email" aria-describedby="email-extra" />
      </Field>
      <span id="email-extra" hidden>
        Work address preferred.
      </span>
      <Field label="Team" orientation="horizontal" description="Shown on your profile.">
        <Input />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const email = canvas.getByRole("textbox", { name: "Email" });
    expect(email).toHaveAccessibleDescription("Work address preferred. We only use it to reply.");
    expect(canvas.getByRole("textbox", { name: "Team" })).toHaveAccessibleDescription("Shown on your profile.");
  },
};

const ringed = (element: Element) => getComputedStyle(element).boxShadow !== "none";

export const InputHintAboveWithError: Story = {
  name: "Input — the hint sits above the field and stays with an error (Labels F8)",
  render: () => (
    <div className="w-80">
      <Input
        label="Phone"
        type="tel"
        description="Include the area code."
        status="error"
        message="Enter a phone number with its area code."
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Phone" });
    const hint = canvas.getByText("Include the area code.");
    await expect(hint).toBeVisible();
    await expect(hint.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expect(field).toHaveAccessibleDescription(/^Include the area code\. .*Enter a phone number with its area code\.$/);
  },
};

export const SearchFocusRings: Story = {
  name: "Search — the pill rings for the field, the button rings for itself (Labels F10)",
  render: () => (
    <div className="w-96">
      <Search label="Search the docs" actionLabel="Search" />
    </div>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Search the docs");
    const button = canvas.getByRole("button", { name: "Search" });
    const shell = field.closest("div:has(> button)") as HTMLElement;

    await userEvent.tab();
    await expect(field).toHaveFocus();
    await waitFor(() => expect(ringed(shell)).toBe(true));

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(ringed(shell)).toBe(false));
    await waitFor(() => expect(ringed(button)).toBe(true));
  },
};

export const PromptBarFocusRings: Story = {
  name: "PromptBar — the send button shows its own focus ring (Labels F10)",
  render: () => (
    <div className="w-96">
      <PromptBar aria-label="Message" defaultValue="Hello" sendLabel="Send" />
    </div>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Message" });
    const button = canvas.getByRole("button", { name: "Send" });

    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(ringed(button)).toBe(true));
  },
};

const longWebsite = "https://www.northwind-bakery-and-coffee-roasters.example/locations/east-austin";

export const InputEndBadgeRoomAndReadOut: Story = {
  name: "Input — the badge keeps its room, comes after the status icon, and is read with the field (Required and optional Q8)",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="flex w-[358px] flex-col gap-6">
      <Input label="Your website" type="url" defaultValue={longWebsite} endBadge={<Badge size="sm">Optional</Badge>} />
      <Input
        label="Your site"
        type="url"
        defaultValue="https://northwind.example"
        status="success"
        endBadge={<Badge size="sm">Optional</Badge>}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Your website" });
    await expect(field).toHaveAccessibleDescription("Optional");
    const badge = document.getElementById(`${field.id}-badge`) as HTMLElement;
    // The text box ends before the badge starts, so a long value never runs under it.
    const box = field.getBoundingClientRect();
    const textEnd = box.right - parseFloat(getComputedStyle(field).paddingRight);
    await expect(textEnd).toBeLessThanOrEqual(badge.getBoundingClientRect().left);

    const ticked = canvas.getByRole("textbox", { name: "Your site" });
    const tickedBadge = document.getElementById(`${ticked.id}-badge`) as HTMLElement;
    const icon = tickedBadge.previousElementSibling as HTMLElement;
    await expect(icon).not.toBeNull();
    await expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(tickedBadge.getBoundingClientRect().left);
    const iconLeft = icon.getBoundingClientRect().left;
    const ticketTextEnd = ticked.getBoundingClientRect().right - parseFloat(getComputedStyle(ticked).paddingRight);
    await expect(ticketTextEnd).toBeLessThanOrEqual(iconLeft);
  },
};

export const FieldWidthsFit: Story = {
  name: "Input and Select — short widths fit their answers and hold at phone width (Form layout L7)",
  render: () => (
    <div className="w-[358px]">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-3">
        <Input label="City" defaultValue="Austin" />
        <Select label="State" options={usStateOptions} width="2ch" name="state" autoComplete="address-level1" defaultValue="WY" />
        <Input label="ZIP code" width="5ch" defaultValue="78702" />
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const zip = canvas.getByRole("textbox", { name: "ZIP code" }) as HTMLInputElement;
    await expect(zip.scrollWidth).toBeLessThanOrEqual(zip.clientWidth);
    await expect(zip.getBoundingClientRect().width).toBeLessThan(110);

    // A form Select (name + autoComplete) is the browser's own select (Dropdowns C8).
    const state = canvas.getByRole("combobox", { name: "State" }) as HTMLSelectElement;
    await expect(state.tagName).toBe("SELECT");
    await expect(state.value).toBe("WY");
    await expect(state.getBoundingClientRect().width).toBeLessThan(90);

    // The row fits a phone: nothing spills past the 358px column.
    const row = canvasElement.querySelector(".grid") as HTMLElement;
    await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);

    // Autofill sets the select's value; React state follows.
    await expect(state.getAttribute("autocomplete")).toBe("address-level1");
    await expect(state.name).toBe("state");
    state.value = "TX";
    state.dispatchEvent(new Event("change", { bubbles: true }));
    await waitFor(() => expect(state.value).toBe("TX"));
    // Typing jumps: the select is a real select, so its options are real options.
    await expect(state.options.length).toBe(52);
  },
};

export const SelectNativeAndListbox: Story = {
  name: "Select — native in forms, listbox in toolbars; the hint sits above (Dropdowns C8, Labels F8)",
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Select label="State" description="Where the business is." options={usStateOptions} name="state" required />
      <Select label="Period" options={[{ value: "week", label: "This week" }, { value: "month", label: "This month" }]} defaultValue="week" />
    </div>
  ),
  play: async ({ canvas }) => {
    const state = canvas.getByLabelText("State") as HTMLSelectElement;
    await expect(state.tagName).toBe("SELECT");
    await expect(state.required).toBe(true);
    await expect(state).toHaveAccessibleDescription("Where the business is.");
    const hint = canvas.getByText("Where the business is.");
    await expect(hint.compareDocumentPosition(state) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.selectOptions(state, "TX");
    await expect(state.value).toBe("TX");

    const period = canvas.getByRole("combobox", { name: "Period" });
    await expect(period.tagName).toBe("BUTTON");
  },
};

const channels = (color: string) => {
  const values = color.match(/[\d.]+/g)!.map(Number);
  return color.startsWith("color(") ? values.slice(0, 3).map((value) => value * 255) : values.slice(0, 3);
};
const luminance = (color: string) => {
  const [r, g, b] = channels(color).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export const SwitchOffTrack: Story = {
  name: "Switch — the off track is filled at 3:1, and the knob clears 3:1 on it",
  render: () => (
    <div className="flex flex-col gap-4">
      {(["", "dark", "soft", "studio", "report", "pitchkit"] as const).map((theme) => (
        <div key={theme || "light"} data-theme={theme || undefined} className="flex gap-4 bg-body p-4">
          <Switch label="Off" defaultChecked={false} />
          <Switch label="Not ready" aria-disabled description="Connect an account first" />
          <div className="bg-surface p-2">
            <Switch label="Off on a card" defaultChecked={false} />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const input of canvasElement.querySelectorAll<HTMLInputElement>('input[role="switch"], input[type="checkbox"]')) {
      const track = input.parentElement?.querySelector<HTMLElement>("span.rounded-full.border") as HTMLElement;
      const knob = track.querySelector<HTMLElement>("span.rounded-full") as HTMLElement;
      const ground = getComputedStyle(input.closest(".bg-surface, .bg-body") as HTMLElement).backgroundColor;
      const fill = getComputedStyle(track).backgroundColor;
      await expect(fill).toBe(getComputedStyle(track).borderTopColor);
      await expect(ratio(fill, ground)).toBeGreaterThanOrEqual(3);
      await expect(ratio(getComputedStyle(knob).backgroundColor, fill)).toBeGreaterThanOrEqual(3);
      // Not ready keeps the same track at half strength.
      const unavailable = input.getAttribute("aria-disabled") === "true";
      await expect(getComputedStyle(track).opacity).toBe(unavailable ? "0.5" : "1");
    }
  },
};

export const SwitchFitsRow: Story = {
  name: "Switch — ends on the row's edge, and the knob stays in the track right to left",
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {(["ltr", "rtl"] as const).map((dir) => (
        <div key={dir} dir={dir} className="flex flex-col gap-2" data-switch-dir={dir}>
          {(["sm", "md"] as const).map((size) =>
            [false, true].map((on) => (
              <Switch
                key={`${size}-${on}`}
                layout="settings"
                size={size}
                label={`${size} ${on ? "on" : "off"}`}
                defaultChecked={on}
              />
            )),
          )}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const input of canvasElement.querySelectorAll<HTMLInputElement>('input[role="switch"]')) {
      const row = input.closest("label") as HTMLElement;
      const box = input.parentElement as HTMLElement;
      const track = box.querySelector<HTMLElement>("span.rounded-full.border") as HTMLElement;
      const rtl = input.closest<HTMLElement>("[data-switch-dir]")?.dataset.switchDir === "rtl";
      // The box is exactly the track's width, so the track ends on the row's edge.
      await expect(box.getBoundingClientRect().width).toBe(track.getBoundingClientRect().width);
      const rowRect = row.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      if (rtl) await expect(trackRect.left).toBe(rowRect.left);
      else await expect(trackRect.right).toBe(rowRect.right);
      // The knob, once it has slid, sits inside the track: at the start off, at the end on.
      const knob = track.querySelector<HTMLElement>("span.rounded-full") as HTMLElement;
      await waitFor(() => {
        const k = knob.getBoundingClientRect();
        const t = track.getBoundingClientRect();
        expect(k.left).toBeGreaterThanOrEqual(t.left);
        expect(k.right).toBeLessThanOrEqual(t.right);
        const atRight = t.right - k.right < k.left - t.left;
        expect(atRight).toBe(input.checked !== rtl);
      });
    }
  },
};

export const CheckboxRadioBoxes: Story = {
  name: "Checkbox and Radio — 24px boxes whose border clears 3:1 (Dropdowns C3, C4)",
  render: () => (
    <div className="flex flex-col gap-4 bg-body p-4">
      <CheckboxGroup label="Topics" values={[]} onValuesChange={() => undefined}>
        <CheckboxGroup.Item value="design" label="Design" />
      </CheckboxGroup>
      <RadioGroup label="Plan" value="" onValueChange={() => undefined}>
        <RadioGroup.Item value="basic" label="Basic" />
      </RadioGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const page = getComputedStyle(canvasElement.querySelector(".bg-body") as HTMLElement).backgroundColor;
    for (const input of canvasElement.querySelectorAll<HTMLInputElement>("input[type=checkbox], input[type=radio]")) {
      const box = [...(input.parentElement?.querySelectorAll<HTMLElement>("span, div") ?? [])].find(
        (element) => parseFloat(getComputedStyle(element).borderTopWidth) > 0,
      ) as HTMLElement;
      await expect(box.offsetWidth).toBeGreaterThanOrEqual(24);
      await expect(ratio(getComputedStyle(box).borderTopColor, page)).toBeGreaterThanOrEqual(3);
    }
  },
};

/** The root text size, for the length of a check. */
async function atRootFontSize(px: number, check: () => Promise<void>) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = `${px}px`;
  try {
    await check();
  } finally {
    root.style.fontSize = before;
  }
}

export const SwitchTextSize: Story = {
  name: "Switch — at 100%, 130% and 200% text the on knob ends 1px from the track's end, left to right and right to left",
  render: () => (
    <div className="flex flex-col gap-4">
      {(["ltr", "rtl"] as const).map((dir) => (
        <div key={dir} dir={dir} className="flex gap-4" data-switch-dir={dir}>
          {(["sm", "md"] as const).map((size) =>
            [false, true].map((on) => (
              <span key={`${size}-${on}`} data-switch-size={size}>
                <Switch size={size} label={`${size} ${on ? "on" : "off"}`} defaultChecked={on} />
              </span>
            )),
          )}
          {/* PitchKit holds the small switch in a 2rem box: the track never gets wider than it. */}
          <div className="w-8" data-switch-box data-switch-size="sm">
            <Switch size="sm" label="In a 2rem box" labelHidden defaultChecked />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const inputs = [...canvasElement.querySelectorAll<HTMLInputElement>('input[role="switch"]')];
    const parts = (input: HTMLInputElement) => {
      const track = input.parentElement!.querySelector<HTMLElement>("span.rounded-full.border")!;
      return { track, knob: track.querySelector<HTMLElement>("span.rounded-full")! };
    };
    // At 100% every size is what it was in pixels.
    const expected = { sm: { track: [32, 18], knob: 14 }, md: { track: [40, 22], knob: 18 } } as const;
    for (const input of inputs) {
      const size = input.closest<HTMLElement>("[data-switch-size]")!.dataset.switchSize as "sm" | "md";
      const { track, knob } = parts(input);
      const t = track.getBoundingClientRect();
      await expect([t.width, t.height]).toEqual([...expected[size].track]);
      await expect(knob.getBoundingClientRect().width).toBe(expected[size].knob);
    }
    for (const rootPx of [16, 20.8, 32]) {
      await atRootFontSize(rootPx, async () => {
        await waitFor(() => {
          for (const input of inputs) {
            const { track, knob } = parts(input);
            const t = track.getBoundingClientRect();
            const k = knob.getBoundingClientRect();
            const rtl = input.closest<HTMLElement>("[data-switch-dir]")!.dataset.switchDir === "rtl";
            const name = `${input.closest<HTMLElement>("[data-switch-size]")!.textContent || "boxed"} ${rtl ? "rtl" : "ltr"} at ${rootPx}px`;
            // Off: the knob at the start, inside the padding. On: 1px from the end.
            if (input.checked) expect(rtl ? k.left - t.left : t.right - k.right, name).toBeCloseTo(1, 0);
            else expect(rtl ? t.right - k.right : k.left - t.left, name).toBeCloseTo(1 + rootPx / 8, 0);
            // The knob grows with the track: centred top to bottom.
            expect(Math.abs(k.top - t.top - (t.bottom - k.bottom)), name).toBeLessThanOrEqual(0.5);
          }
          const box = canvasElement.querySelector<HTMLElement>("[data-switch-box]")!;
          const boxTrack = parts(box.querySelector("input")!).track;
          expect(boxTrack.getBoundingClientRect().width).toBeLessThanOrEqual(box.getBoundingClientRect().width + 0.01);
        });
      });
    }
  },
};
