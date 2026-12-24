import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Card } from "../components/molecules/Card/Card";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Panel } from "../components/organisms/Panel/Panel";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * An overlay written inside a card is drawn over the page: it looks the same as one written beside the card.
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Overlay in a card",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const title = "Reach per day";
const none = () => {};

const overlays: Record<string, ReactNode> = {
  sheet: (
    <Sheet open onOpenChange={none}>
      <Sheet.Content side="end" title={title} description="The last 30 days">
        <p>Body</p>
      </Sheet.Content>
    </Sheet>
  ),
  dialog: (
    <Dialog open onOpenChange={none}>
      <Dialog.Content title={title} description="The last 30 days">
        <Dialog.Body>Body</Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  ),
  alertDialog: <AlertDialog open onOpenChange={none} title={title} description="The last 30 days" confirmLabel="Delete" onConfirm={none} />,
  panel: (
    <Panel open onOpenChange={none}>
      <Panel.Content title={title} description="The last 30 days">
        <p>Body</p>
      </Panel.Content>
    </Panel>
  ),
  popover: (
    <Popover open onOpenChange={none}>
      <Popover.Trigger render={<Button>Open</Button>} />
      <Popover.Content title={title} description="The last 30 days">
        <p>Body</p>
      </Popover.Content>
    </Popover>
  ),
};

const places: Record<string, (overlay: ReactNode) => ReactNode> = {
  beside: (overlay) => overlay,
  "in a band card": (overlay) => (
    <Card variant="band">
      <Card.Header title="Card" />
      <Card.Inset>{overlay}</Card.Inset>
    </Card>
  ),
  "in a padded card": (overlay) => <Card padding="lg">{overlay}</Card>,
};

/** Every element of the open overlay, and where it stands in it. */
function drawing(kind: string) {
  const role = kind === "alertDialog" ? "alertdialog" : "dialog";
  const overlay = within(document.body).getByRole(role, { name: title });
  const heading = within(overlay).getByRole("heading", { name: title });
  // The panel around the heading, whatever fills the window.
  const origin = overlay.getBoundingClientRect();
  return {
    band: overlay.querySelector("[data-card-band-header]") != null,
    title: Math.round(heading.getBoundingClientRect().top - origin.top),
    html: overlay.outerHTML.replace(/_r_\w+_|base-ui-[\w-]+/g, "id").replace(/ style="[^"]*"/g, ""),
  };
}

async function settled(kind: string) {
  await waitFor(() => {
    const overlay = within(document.body).getByRole(kind === "alertDialog" ? "alertdialog" : "dialog", { name: title });
    for (const node of [overlay, ...overlay.querySelectorAll("*")]) {
      expect(getComputedStyle(node).opacity === "0" && node.contains(overlay.querySelector("h2")), "still fading").toBe(false);
      expect(node.getAnimations().length, "still moving").toBe(0);
    }
  });
  await new Promise((resolve) => setTimeout(resolve, 400));
}

const sameAsBeside = (kind: string): Story => ({
  name: `${kind}: the same inside a card as beside it`,
  render: () => <div data-testid="place" />,
  play: async ({ mount }) => {
    let beside: ReturnType<typeof drawing> | undefined;
    for (const [place, draw] of Object.entries(places)) {
      await mount(<div key={place}>{draw(overlays[kind])}</div>);
      await settled(kind);
      const drawn = drawing(kind);
      expect(drawn.band, `${place}: the card's band header`).toBe(false);
      beside ??= drawn;
      expect(drawn, place).toEqual(beside);
    }
  },
});

export const InSheet: Story = sameAsBeside("sheet");
export const InDialog: Story = sameAsBeside("dialog");
export const InAlertDialog: Story = sameAsBeside("alertDialog");
export const InPanel: Story = sameAsBeside("panel");
export const InPopover: Story = sameAsBeside("popover");
