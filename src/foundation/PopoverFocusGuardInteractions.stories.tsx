import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Popover } from "../components/organisms/Popover/Popover";

/**
 * The one exception in Storybook's axe setup (`.storybook/preview.tsx`): **Popover**'s focus guards, which carry
 * `role="button"` and no name in WebKit. These tests hold what makes the exception right, and that it is no wider.
 */
const meta = {
  title: "Internal/Interactions/Popover focus guards",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const guards = () => [...document.querySelectorAll<HTMLElement>("[data-base-ui-focus-guard]")];

function Share() {
  return (
    <>
      <Button role="secondary">Before</Button>
      <Popover>
        <Popover.Trigger render={<Button>Share</Button>} />
        <Popover.Content title="Share your kit">
          <Button size="sm">Copy link</Button>
        </Popover.Content>
      </Popover>
      <Button role="secondary">After</Button>
    </>
  );
}

export const NobodyRestsOnAGuard: Story = {
  name: "a focus guard passes focus on: nobody rests on it",
  render: () => <Share />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Share" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Share your kit" });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await waitFor(() => expect(guards().length).toBeGreaterThan(0));
    for (const guard of guards()) {
      // Seen by nobody, and in WebKit there for VoiceOver's cursor only.
      const box = guard.getBoundingClientRect();
      expect(Math.max(box.width, box.height)).toBeLessThanOrEqual(1);
      expect(guard).toBeEmptyDOMElement();
    }
    // Forwards past the last control, and backwards past the first: never on a guard.
    for (const shift of [false, true]) {
      if (document.querySelector("[role=dialog]") == null) {
        await userEvent.click(canvas.getByRole("button", { name: "Share" }));
        await waitFor(() => expect(document.querySelector("[role=dialog]")).toContainElement(document.activeElement as HTMLElement));
      }
      for (let stop = 0; stop < 4; stop += 1) {
        await userEvent.tab({ shift });
        await new Promise((resolve) => setTimeout(resolve, 60));
        expect(document.activeElement).not.toHaveAttribute("data-base-ui-focus-guard");
      }
    }
  },
};

export const OnlyTheGuardsAreLeftOut: Story = {
  name: "the axe exception leaves out the guards and nothing else",
  render: () => (
    <div data-testid="probe">
      <span role="button" tabIndex={0} data-base-ui-focus-guard="" />
      <span role="button" tabIndex={0} data-unnamed="" />
      <span role="link" tabIndex={0} data-unnamed="" />
    </div>
  ),
  // The unnamed ones are here to be found.
  parameters: { a11y: { test: "off" } },
  play: async ({ canvas, parameters }) => {
    const rules = (parameters.a11y as { config: { rules: axe.Rule[] } }).config.rules;
    expect(rules.map((rule) => rule.id)).toEqual(["aria-command-name"]);
    const probe = canvas.getByTestId("probe");
    const selector = rules[0]!.selector!;
    const left = [...probe.children].filter((element) => !element.matches(selector));
    expect(left).toHaveLength(1);
    expect(left[0]).toHaveAttribute("data-base-ui-focus-guard");
    // Any button or link without a name is still looked at.
    expect(probe.querySelectorAll("[data-unnamed]")).toHaveLength(2);
    for (const element of probe.querySelectorAll("[data-unnamed]")) expect(element.matches(selector)).toBe(true);
  },
};
