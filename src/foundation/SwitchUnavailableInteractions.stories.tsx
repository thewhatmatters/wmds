import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Switch } from "../components/atoms/Switch/Switch";

/**
 * A caller's `aria-disabled` keeps the switch in the tab order, blocks change like `readOnly`,
 * reaches the DOM, and takes the `disabled` look. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Switch unavailable",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AriaDisabledStaysReachable: Story = {
  name: "an aria-disabled switch is reachable, does not change and says why",
  render: function AriaDisabledRender() {
    const [compare, setCompare] = useState(false);
    const [changes, setChanges] = useState(0);
    const [stringChanges, setStringChanges] = useState(0);
    return (
      <div className="flex max-w-md flex-col gap-4">
        <input aria-label="Pitch name" defaultValue="Spring launch" />
        <Switch
          layout="settings"
          label="Compare"
          description="Add a second pitch to compare."
          aria-disabled
          aria-describedby="compare-plan"
          checked={compare}
          onChange={(event) => {
            setCompare(event.target.checked);
            setChanges((n) => n + 1);
          }}
        />
        <p id="compare-plan">Compare is on the Studio plan.</p>
        <Switch
          label="Uncontrolled"
          aria-disabled="true"
          defaultChecked
          onChange={() => setStringChanges((n) => n + 1)}
        />
        <Switch label="Native disabled" disabled />
        <Switch label="Loading" loading />
        <p data-testid="changes">{changes}</p>
        <p data-testid="string-changes">{stringChanges}</p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    // The settings label wraps the description, so the name starts with the label.
    const compare = canvas.getByRole("switch", { name: /^Compare/ });
    expect(compare).toHaveAttribute("aria-disabled", "true");
    expect(compare).not.toHaveAttribute("disabled");
    expect(compare).not.toHaveAttribute("aria-busy");
    // The description and the caller's own aria-describedby both describe it.
    expect(compare).toHaveAccessibleDescription(
      "Compare is on the Studio plan. Add a second pitch to compare.",
    );

    // Keyboard reaches it; Space, Enter and a click leave it off.
    await userEvent.click(canvas.getByLabelText("Pitch name"));
    await userEvent.tab();
    expect(compare).toHaveFocus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{Enter}");
    await userEvent.click(compare);
    await userEvent.click(canvas.getByText("Compare"));
    await waitFor(() => expect(compare).not.toBeChecked());
    expect(canvas.getByTestId("changes")).toHaveTextContent("0");

    // aria-disabled="true" (a string) works the same, uncontrolled too.
    const uncontrolled = canvas.getByRole("switch", { name: "Uncontrolled" });
    expect(uncontrolled).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(uncontrolled);
    uncontrolled.focus();
    await userEvent.keyboard(" ");
    expect(uncontrolled).toBeChecked();
    expect(canvas.getByTestId("string-changes")).toHaveTextContent("0");

    // Same disabled look as `disabled`: the track and the label match.
    const native = canvas.getByRole("switch", { name: "Native disabled" });
    expect(native).toBeDisabled();
    const track = (input: HTMLElement) => input.nextElementSibling as HTMLElement;
    expect(getComputedStyle(track(compare)).opacity).toBe(getComputedStyle(track(native)).opacity);
    expect(getComputedStyle(track(compare)).opacity).toBe("0.5");
    const label = (name: string) => canvas.getByText(name, { selector: "span" });
    expect(getComputedStyle(label("Compare")).color).toBe(
      getComputedStyle(label("Native disabled")).color,
    );
    expect(getComputedStyle(compare).cursor).toBe("not-allowed");
    // While it has keyboard focus the track is not dimmed, so the ring keeps its contrast.
    compare.focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await userEvent.tab();
    expect(compare).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(track(compare)).opacity).toBe("1"));
    expect(getComputedStyle(label("Compare")).color).toBe(
      getComputedStyle(label("Native disabled")).color,
    );

    // Loading is unchanged: aria-disabled and aria-busy, still focusable.
    const loading = canvas.getByRole("switch", { name: "Loading" });
    expect(loading).toHaveAttribute("aria-disabled", "true");
    expect(loading).toHaveAttribute("aria-busy", "true");
    expect(loading).not.toHaveAttribute("disabled");
  },
};

export const AriaDisabledFalse: Story = {
  name: "aria-disabled={false} leaves the switch working",
  render: function AriaDisabledFalseRender() {
    const [on, setOn] = useState(false);
    return <Switch label="Compare" aria-disabled={false} checked={on} onChange={(e) => setOn(e.target.checked)} />;
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole("switch", { name: "Compare" });
    expect(control).not.toHaveAttribute("aria-disabled");
    await userEvent.click(control);
    await expect(control).toBeChecked();
  },
};
