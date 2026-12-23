import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Popover } from "../components/organisms/Popover/Popover";

/** Popover's title on the close's line, and its phone sheet's title size. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Popover title",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
};

function Share() {
  return (
    <Popover phone="sheet">
      <Popover.Trigger render={<Button role="outline">Share</Button>} />
      <Popover.Content title="Share your kit" description="Anyone with the link sees your live kit.">
        <p>Kit link</p>
      </Popover.Content>
    </Popover>
  );
}

/** The middle of the title's first line, not of its box (the box carries the padding that centres it). */
function firstLineMiddle(heading: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(heading);
  const line = range.getClientRects()[0]!;
  return (line.top + line.bottom) / 2;
}

// The panel stays open at the end: the accessibility check after the play reads its colours, never mid-fade.
async function expectTitleOnCloseLine(name: string, fontSize: string) {
  const page = within(document.body);
  const dialog = await page.findByRole("dialog", { name });
  await waitFor(() => {
    for (let element: HTMLElement | null = dialog; element != null && element !== document.body; element = element.parentElement) {
      expect(getComputedStyle(element).opacity).toBe("1");
    }
  });
  const heading = within(dialog).getByRole("heading", { name });
  const close = within(dialog).getAllByRole("button", { name: /^Close/ })[0]!.getBoundingClientRect();
  await expect(getComputedStyle(heading).fontSize).toBe(fontSize);
  // 4px between the title and the description, in the popover and in the sheet.
  const description = within(dialog).getByText("Anyone with the link sees your live kit.");
  await expect(description.getBoundingClientRect().top - heading.getBoundingClientRect().bottom).toBeCloseTo(4, 1);
  await expect(Math.abs(firstLineMiddle(heading) - (close.top + close.bottom) / 2)).toBeLessThanOrEqual(1);
}

export const TitleOnCloseLine: Story = {
  name: "popover: the title's first line is centred on the close",
  render: () => <Share />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Share" }));
    await expectTitleOnCloseLine("Share your kit", "14px");
  },
};

export const PhoneSheetTitle: Story = {
  name: "phone sheet: a 17px title centred on the close",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Share />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Share" }));
    await expectTitleOnCloseLine("Share your kit", "17px");
  },
};
