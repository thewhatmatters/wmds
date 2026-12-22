import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet, type SheetHeaderRule } from "../components/organisms/Sheet/Sheet";

/** `headerRule` — the line under a **Sheet** header, and under a phone **Popover**'s. */
const meta = {
  title: "Internal/Interactions/SheetHeaderRule",
  tags: ["test", "!dev", "!autodocs"],
  globals: { viewport: { value: "mobile", isRotated: false } },
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const CLEAR = "rgba(0, 0, 0, 0)";

/** Rows that bring their own line at the top; buttons, so the keyboard reaches the scrolling part. */
function Rows() {
  return (
    <ul className="m-0 list-none p-0" data-testid="rows">
      {Array.from({ length: 24 }, (_, index) => (
        <li key={index} className="border-t border-border">
          <Button role="ghost">{`Row ${index + 1}`}</Button>
        </li>
      ))}
    </ul>
  );
}

interface RuleProps {
  headerRule?: SheetHeaderRule;
  description?: string;
  showClose?: boolean;
}

const DESCRIPTION = "Your page shows the ones you turn on, in this order.";
const LONG_DESCRIPTION = `${DESCRIPTION} Turn one off to hide it. Your city stays under your name.`;

function RuleSheet({ headerRule, description, showClose }: RuleProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content title="Sections" description={description} size="sm" showClose={showClose} headerRule={headerRule}>
          <Rows />
        </Sheet.Content>
      </Sheet>
    </>
  );
}

function RulePopover({ headerRule, description }: Omit<RuleProps, "showClose">) {
  return (
    <Popover phone="sheet">
      <Popover.Trigger render={<Button>Open</Button>} />
      <Popover.Content title="Sections" description={description} headerRule={headerRule}>
        <Rows />
      </Popover.Content>
    </Popover>
  );
}

async function open(canvas: ReturnType<typeof within>) {
  await userEvent.click(canvas.getByRole("button", { name: "Open" }));
  const dialog = await within(document.body).findByRole("dialog", { name: "Sections" });
  const panel = dialog.firstElementChild as HTMLElement;
  // At rest: the overlay's fade and the panel's slide are over.
  await waitFor(() => {
    expect(getComputedStyle(dialog.parentElement!).opacity).toBe("1");
    expect(getComputedStyle(panel).transform).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
  const rows = within(dialog).getByTestId("rows");
  const line = dialog.querySelector("hr")!;
  return { dialog, line, scroller: rows.parentElement!, row: rows.firstElementChild as HTMLElement };
}

const lineColor = (line: Element) => getComputedStyle(line).borderBottomColor;

/** The colour a border token paints, here. */
function tokenColor(token: string): string {
  const probe = document.createElement("div");
  probe.style.borderBottom = `1px solid var(${token})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).borderBottomColor;
  probe.remove();
  return color;
}

/** From the header's lowest part (its text, or the close's 44px tap area) to the first row's line. */
function spaceAboveFirstLine(dialog: HTMLElement, row: HTMLElement): number {
  const heading = within(dialog).getByRole("heading", { name: "Sections" });
  const close = within(dialog).queryByRole("button", { name: "Close sheet" });
  const text = heading.parentElement!.getBoundingClientRect().bottom;
  const circle = close?.getBoundingClientRect();
  const tapArea = circle ? circle.top + circle.height / 2 + 22 : 0;
  return row.getBoundingClientRect().top - Math.max(text, tapArea);
}

async function checkScrolled(canvas: ReturnType<typeof within>) {
  const { dialog, line, scroller, row } = await open(canvas);
  // Read once, outside `waitFor`: the probe changes the DOM, which would run `waitFor` again without end.
  const ruled = tokenColor("--color-border-emphasized");
  expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  expect(lineColor(line)).toBe(CLEAR);
  const top = scroller.getBoundingClientRect().top;
  // The only line at the top is the first row's, inset like the rows.
  expect(getComputedStyle(row).borderTopWidth).toBe("1px");
  expect(row.getBoundingClientRect().left).toBeGreaterThan(line.getBoundingClientRect().left);

  expect(spaceAboveFirstLine(dialog, row)).toBeCloseTo(12, 1);

  scroller.scrollTop = 40;
  await waitFor(() => expect(lineColor(line)).toBe(ruled));
  // The rows pass right under the line.
  expect(scroller.getBoundingClientRect().top).toBe(line.getBoundingClientRect().bottom);
  // Full width, 1px, and nothing moved.
  expect(line.getBoundingClientRect().width).toBe(scroller.getBoundingClientRect().width);
  expect(getComputedStyle(line).borderBottomWidth).toBe("1px");
  expect(scroller.getBoundingClientRect().top).toBe(top);

  scroller.scrollTop = 0;
  await waitFor(() => expect(lineColor(line)).toBe(CLEAR));

  // Closed while scrolled, it opens again at the top without the line.
  scroller.scrollTop = 40;
  await waitFor(() => expect(lineColor(line)).not.toBe(CLEAR));
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(dialog).not.toBeInTheDocument());
  const again = await open(canvas);
  expect(again.scroller.scrollTop).toBe(0);
  expect(lineColor(again.line)).toBe(CLEAR);
}

async function checkAlways(canvas: ReturnType<typeof within>) {
  const { dialog, line, scroller } = await open(canvas);
  // The spacing before `headerRule`: 12px under the header row, the line, 12px to the body.
  const header = line.previousElementSibling!;
  expect(getComputedStyle(header).paddingBottom).toBe("12px");
  expect(scroller.getBoundingClientRect().top - line.getBoundingClientRect().bottom).toBe(12);
  expect(line.getBoundingClientRect().bottom - within(dialog).getByRole("button", { name: "Close sheet" }).getBoundingClientRect().bottom).toBe(13);
  const color = tokenColor("--color-border");
  expect(lineColor(line)).toBe(color);
  scroller.scrollTop = 40;
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(lineColor(line)).toBe(color);
}

export const SheetScrolled: Story = {
  name: "Sheet headerRule=scrolled — no line at rest, back while scrolled, none again on reopen",
  render: () => <RuleSheet headerRule="scrolled" />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const SheetScrolledText: Story = {
  name: "Sheet headerRule=scrolled — text under the title",
  render: () => <RuleSheet headerRule="scrolled" description={DESCRIPTION} />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const SheetScrolledLongText: Story = {
  name: "Sheet headerRule=scrolled — text on two lines, lower than the close",
  render: () => <RuleSheet headerRule="scrolled" description={LONG_DESCRIPTION} />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const SheetScrolledNoClose: Story = {
  name: "Sheet headerRule=scrolled — title only, no close",
  render: () => <RuleSheet headerRule="scrolled" showClose={false} />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const SheetScrolledDark: Story = {
  name: "Sheet headerRule=scrolled — dark",
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  render: () => <RuleSheet headerRule="scrolled" />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const SheetDefault: Story = {
  name: "Sheet default — the line is always there",
  render: () => <RuleSheet />,
  play: ({ canvas }) => checkAlways(canvas),
};

export const PopoverScrolled: Story = {
  name: "Phone Popover headerRule=scrolled — the same",
  render: () => <RulePopover headerRule="scrolled" />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const PopoverScrolledText: Story = {
  name: "Phone Popover headerRule=scrolled — text under the title",
  render: () => <RulePopover headerRule="scrolled" description={DESCRIPTION} />,
  play: ({ canvas }) => checkScrolled(canvas),
};

export const PopoverDefault: Story = {
  name: "Phone Popover default — the line is always there",
  render: () => <RulePopover />,
  play: ({ canvas }) => checkAlways(canvas),
};
