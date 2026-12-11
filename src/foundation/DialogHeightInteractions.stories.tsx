import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * A dialog taller than the window: the body scrolls inside it and the header and the footer (Save) stay on screen,
 * at phone and desktop sizes. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog height",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function TallDialog() {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content
        title="Edit rates"
        size="md"
        footer={
          <>
            <Button role="secondary">Cancel</Button>
            <Button role="primary">Save</Button>
          </>
        }
      >
        {Array.from({ length: 40 }, (_, index) => (
          <p key={index}>Rate line {index + 1}: a Reel, up to 60 seconds, one round of changes.</p>
        ))}
      </Dialog.Content>
    </Dialog>
  );
}

async function expectContained(expectedWidth: number) {
  const body = within(document.body);
  const dialog = await body.findByRole("dialog", { name: "Edit rates" });
  // Let the enter fade finish, so the checks (and the a11y scan after them) see the panel at full opacity.
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  // The window is the size the story asked for.
  expect(window.innerWidth).toBe(expectedWidth);
  await waitFor(() => {
    const save = body.getByRole("button", { name: "Save" }).getBoundingClientRect();
    const title = body.getByRole("heading", { name: "Edit rates" }).getBoundingClientRect();
    expect(title.top).toBeGreaterThanOrEqual(0);
    expect(save.bottom).toBeLessThanOrEqual(window.innerHeight);
    expect(save.top).toBeGreaterThanOrEqual(0);
  });
  // The panel stays inside the window, and the body is what scrolls.
  expect(dialog.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
  const scroller = body.getByText("Rate line 1: a Reel, up to 60 seconds, one round of changes.").parentElement!;
  expect(getComputedStyle(scroller).overflowY).toBe("auto");
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  // It scrolls, so a keyboard can reach it.
  await waitFor(() => expect(scroller.tabIndex).toBe(0));
  scroller.scrollTop = scroller.scrollHeight;
  await waitFor(() => expect(body.getByText(/^Rate line 40:/).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight));
}

export const TallOnPhone: Story = {
  name: "tall dialog on a phone: body scrolls, header and Save stay on screen",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <TallDialog />,
  play: async () => expectContained(390),
};

export const TallOnDesktop: Story = {
  name: "tall dialog on desktop: body scrolls, header and Save stay on screen",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <TallDialog />,
  play: async () => expectContained(1280),
};
