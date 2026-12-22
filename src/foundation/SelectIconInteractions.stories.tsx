import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { LayoutGrid, Moon, Palette } from "lucide-react";
import { Button } from "../components/atoms/Button/Button";
import { Select, type SelectOption } from "../components/molecules/Select/Select";

/**
 * `Select appearance="icon"`: a 44px round button, the glyph centred, no chevron, the secondary fill, named by
 * `aria-label`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Select icon",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const themes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
];

export const RoundIconButton: Story = {
  name: "a round 44px button, glyph centred, the secondary fill, named by aria-label",
  render: () => (
    <div className="flex items-center gap-2">
      <Button role="secondary">Share</Button>
      <Select appearance="icon" icon={<Palette strokeWidth={2} />} aria-label="Kit theme: PitchKit" options={themes} defaultValue="pitchkit" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Kit theme: PitchKit" });
    const shell = trigger.parentElement as HTMLElement;
    const box = shell.getBoundingClientRect();
    await expect(box.width).toBe(44);
    await expect(box.height).toBe(44);
    await expect(getComputedStyle(shell).borderTopLeftRadius).not.toBe("0px");
    // The trigger fills the circle, so the whole 44px takes a press.
    await expect(trigger.getBoundingClientRect().width).toBe(44);
    // One glyph, no chevron, centred to the half pixel.
    const svgs = trigger.querySelectorAll("svg");
    await expect(svgs.length).toBe(1);
    const glyph = svgs[0].getBoundingClientRect();
    await expect(Math.abs(glyph.left + glyph.width / 2 - (box.left + box.width / 2))).toBeLessThanOrEqual(0.5);
    await expect(Math.abs(glyph.top + glyph.height / 2 - (box.top + box.height / 2))).toBeLessThanOrEqual(0.5);
    // The same fill as a secondary button.
    const share = canvas.getByRole("button", { name: "Share" });
    await expect(getComputedStyle(shell).backgroundColor).toBe(getComputedStyle(share).backgroundColor);
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    await userEvent.click(within(document.body).getByRole("option", { name: "Studio" }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  },
};
