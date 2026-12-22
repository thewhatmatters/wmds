import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * `size="xl"`: a 1040px panel centred from `md`; the whole window below `md`, with the header and the
 * footer pinned. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Dialog xl",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function WideDialog() {
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content
        title="Pick featured posts"
        size="xl"
        footer={
          <>
            <Button role="secondary">Cancel</Button>
            <Button role="primary">Done</Button>
          </>
        }
      >
        {Array.from({ length: 30 }, (_, index) => (
          <p key={index}>Post {index + 1}: a Reel from this month.</p>
        ))}
      </Dialog.Content>
    </Dialog>
  );
}

async function openPanel() {
  const body = within(document.body);
  const dialog = await body.findByRole("dialog", { name: "Pick featured posts" });
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"), { timeout: 3000 });
  return { body };
}

/** The Card shell: the element that holds the title and the footer. */
function cardShell(body: ReturnType<typeof within>) {
  const title = body.getByRole("heading", { name: "Pick featured posts" });
  const done = body.getByRole("button", { name: "Done" });
  let node: HTMLElement | null = title.parentElement;
  while (node && !node.contains(done)) node = node.parentElement;
  return node!;
}

export const XlOnDesktop: Story = {
  name: "xl on desktop: a 1040px panel, centred",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <WideDialog />,
  play: async () => {
    const { body } = await openPanel();
    expect(window.innerWidth).toBe(1280);
    const shell = cardShell(body).getBoundingClientRect();
    expect(Math.round(shell.width)).toBe(1040);
    expect(Math.abs(shell.left + shell.width / 2 - window.innerWidth / 2)).toBeLessThanOrEqual(1);
    expect(shell.top).toBeGreaterThan(0);
    expect(getComputedStyle(cardShell(body)).borderTopLeftRadius).not.toBe("0px");
  },
};

export const XlOnPhone: Story = {
  name: "xl on a phone: the whole window, header and footer pinned",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <WideDialog />,
  play: async () => {
    const { body } = await openPanel();
    expect(window.innerWidth).toBe(390);
    const element = cardShell(body);
    await waitFor(() => {
      const shell = element.getBoundingClientRect();
      expect(Math.round(shell.left)).toBe(0);
      expect(Math.round(shell.width)).toBe(390);
      expect(Math.round(shell.top)).toBe(0);
      expect(Math.round(shell.height)).toBe(window.innerHeight);
    });
    expect(getComputedStyle(element).borderTopLeftRadius).toBe("0px");
    const done = body.getByRole("button", { name: "Done" }).getBoundingClientRect();
    expect(done.bottom).toBeLessThanOrEqual(window.innerHeight);
    expect(body.getByRole("heading", { name: "Pick featured posts" }).getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  },
};

export const LgUnchangedOnPhone: Story = {
  name: "lg on a phone stays the centred panel (xl is opt-in)",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content title="Pick featured posts" size="lg" footer={<Button role="primary">Done</Button>}>
        <p>Short body.</p>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const { body } = await openPanel();
    const element = cardShell(body);
    expect(getComputedStyle(element).borderTopLeftRadius).not.toBe("0px");
    expect(element.getBoundingClientRect().width).toBeLessThan(390);
  },
};
