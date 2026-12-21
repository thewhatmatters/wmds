import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Card } from "../components/molecules/Card/Card";

/**
 * Kit themes set on a wrapper, not on <html> (PitchKit sets the kit's theme on the page wrapper): the roles mixed
 * from other roles follow the wrapper's theme. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Theme scope",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const background = (element: Element) => getComputedStyle(element).backgroundColor;

export const KitThemesOnAWrapper: Story = {
  name: "kit themes on a wrapper re-derive the field, the dark card and the primary",
  render: () => (
    <div className="flex flex-col gap-4">
      <div data-theme="studio" data-testid="studio" className="bg-body p-4">
        <Card padding="md" tone="field">
          <Button role="primary">Work with Noor</Button>
        </Card>
      </div>
      <div data-theme="paper" data-testid="paper" className="bg-body p-4">
        <Card padding="md" tone="inverse">
          <p>Rates</p>
        </Card>
      </div>
      <div data-theme="report" data-testid="report" className="bg-body p-4">
        <Button role="primary">Email Noor</Button>
      </div>
      <div data-theme="pitchkit" data-testid="pitchkit" className="bg-body p-4 [--color-paper:#f4ecd8]">
        <Card>
          <Card.Body>
            <p className="text-muted">Pitchkit</p>
            <Button role="primary">Pitch Noor</Button>
          </Card.Body>
        </Card>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // Studio: the field is the amber primary, and its button is the ink.
    expect(background(canvas.getByTestId("studio"))).toBe("rgb(18, 21, 27)");
    expect(background(canvas.getByTestId("studio").firstElementChild!)).toBe("rgb(242, 180, 109)");
    expect(background(canvas.getByRole("button", { name: "Work with Noor" }))).toBe("rgb(29, 20, 6)");
    // Paper: the inverse card is the warm ink, not the WhatMatters navy.
    expect(background(canvas.getByTestId("paper").firstElementChild!)).toBe("rgb(42, 36, 28)");
    // Report: the ink primary.
    expect(background(canvas.getByRole("button", { name: "Email Noor" }))).toBe("rgb(18, 18, 18)");
    // Pitchkit: its own page even under a brand-kit paper, a white layout card on a hairline with a 20px corner, slate.
    const pitchkit = canvas.getByTestId("pitchkit");
    expect(background(pitchkit)).toBe("rgb(248, 248, 248)");
    const card = pitchkit.firstElementChild!;
    expect(background(card)).toBe("rgb(255, 255, 255)");
    expect(getComputedStyle(card).borderTopLeftRadius).toBe("20px");
    expect(getComputedStyle(card).boxShadow).toMatch(/rgb\(229, 229, 229\) 0px 0px 0px 1px$/);
    expect(getComputedStyle(canvas.getByText("Pitchkit")).color).toBe("rgb(106, 106, 106)");
    expect(background(canvas.getByRole("button", { name: "Pitch Noor" }))).toBe("rgb(57, 72, 92)");
  },
};
