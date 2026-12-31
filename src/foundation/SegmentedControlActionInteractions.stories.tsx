import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { HistoryRange } from "../components/molecules/SegmentedControl/SegmentedControl.stories";
import { Popover } from "../components/organisms/Popover/Popover";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";
import { inForcedColors } from "../storybook/inForcedColors";

const picked = fn();

interface SpecimenProps {
  /** With the button in the note, or the plain line in its place. */
  sold: boolean;
  dir: "ltr" | "rtl";
  /** Root font size, px: 32 is 200% text. */
  rootSize: number;
}

const meta = {
  title: "Internal/Interactions/SegmentedControl action",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "fullscreen",
    viewport: {
      options: {
        phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" },
        phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" },
      },
    },
  },
  args: { sold: true, dir: "ltr", rootSize: 16 },
  render: (args) => <Specimen {...args} />,
  beforeEach: () => {
    picked.mockClear();
  },
} satisfies Meta<SpecimenProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Specimen({ sold, dir, rootSize }: SpecimenProps) {
  const [range, setRange] = useState("30");
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = { size: root.style.fontSize, dir: root.dir };
    root.style.fontSize = `${rootSize}px`;
    root.dir = dir;
    return () => {
      root.style.fontSize = before.size;
      root.dir = before.dir;
    };
  }, [dir, rootSize]);
  return (
    // 16px at the sides, as a phone page has: the note fills a 320px screen between them.
    <div className="flex min-h-[560px] flex-col gap-6 p-4">
      <Button role="outline" className="self-start">
        Before
      </Button>
      <div className="md:self-end">
        <HistoryRange
          value={range}
          onValueChange={(next) => {
            picked(next);
            setRange(next);
          }}
          onGetPro={sold ? () => undefined : undefined}
        />
      </div>
      <Button role="outline" className="mt-72 self-start">
        After
      </Button>
    </div>
  );
}

const title = "Full history comes with Pro";
const note = () => within(document.body).queryByRole("dialog", { name: title });
const settle = () => new Promise((resolve) => setTimeout(resolve, 400));

/** Numbers from a page that isn't drawn are worthless: frames must come. */
async function drawn() {
  let frames = 0;
  let running = true;
  const count = () => {
    frames += 1;
    if (running) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  await new Promise((resolve) => setTimeout(resolve, 500));
  running = false;
  expect(frames).toBeGreaterThan(0);
}

function parts(canvas: ReturnType<typeof within>) {
  return {
    month: canvas.getByRole("radio", { name: "30 days" }),
    ninety: canvas.getByRole("button", { name: "90 days, Locked" }),
    year: canvas.getByRole("button", { name: "Year, Locked" }),
  };
}

async function openedNote() {
  const dialog = await within(document.body).findByRole("dialog", { name: title });
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus());
  return dialog;
}

async function closedNote() {
  await waitFor(() => expect(note()).toBeNull());
}

export const Keyboard: Story = {
  name: "Keyboard — arrows reach a locked option, Enter and Space open it, focus comes back",
  play: async ({ canvas }) => {
    const { month, ninety, year } = parts(canvas);
    expect(canvas.getAllByRole("radio")).toHaveLength(2);
    expect(ninety).toHaveAttribute("aria-haspopup", "dialog");
    expect(ninety).toHaveAttribute("aria-expanded", "false");

    canvas.getByRole("button", { name: "Before" }).focus();
    await userEvent.tab();
    expect(month).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(ninety).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(year).toHaveFocus();
    await settle();
    expect(note()).toBeNull();

    for (const [key, opener] of [["{Enter}", year], [" ", ninety]] as const) {
      opener.focus();
      await userEvent.keyboard(key);
      await openedNote();
      expect(opener).toHaveAttribute("aria-expanded", "true");
      await userEvent.keyboard("{Escape}");
      await closedNote();
      expect(opener).toHaveFocus();
      expect(opener).toHaveAttribute("aria-expanded", "false");
    }

    // One tab stop, also from a locked option.
    await userEvent.tab();
    expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute("aria-checked", "true");
    expect(picked).not.toHaveBeenCalled();
  },
};

export const TabOutOfTheNote: Story = {
  name: "Keyboard — Tab past the note goes on to the control after the range",
  play: async ({ canvas }) => {
    parts(canvas).ninety.focus();
    await userEvent.keyboard("{Enter}");
    await openedNote();
    await userEvent.tab();
    expect(within(document.body).getByRole("button", { name: "Get Pro" })).toHaveFocus();
    await userEvent.tab();
    await closedNote();
    expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
  },
};

export const Presses: Story = {
  name: "Presses — the opener closes it, the other option keeps it open, X and a press outside close it",
  play: async ({ canvas }) => {
    const { ninety, year } = parts(canvas);
    await userEvent.click(ninety);
    const dialog = await openedNote();
    await settle();

    // The other locked option: the same panel, never away or see-through on the way.
    let lowest = 1;
    let watching = true;
    const watch = () => {
      lowest = Math.min(lowest, dialog.isConnected ? Number(getComputedStyle(dialog).opacity) : 0);
      if (watching) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
    const place = dialog.getBoundingClientRect();
    await userEvent.click(year);
    await settle();
    watching = false;
    expect(lowest).toBe(1);
    expect(note()).toBe(dialog);
    expect(dialog.getBoundingClientRect().x).toBe(place.x);
    expect(ninety).toHaveAttribute("aria-expanded", "false");
    expect(year).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await closedNote();
    expect(year).toHaveFocus();

    // Its own opener: closed, and still closed later.
    await userEvent.click(ninety);
    await openedNote();
    await userEvent.click(ninety);
    await closedNote();
    await settle();
    expect(note()).toBeNull();
    expect(ninety).toHaveFocus();

    await userEvent.click(year);
    await userEvent.click(within(await openedNote()).getByRole("button", { name: "Close" }));
    await closedNote();
    expect(year).toHaveFocus();

    await userEvent.click(year);
    await openedNote();
    await userEvent.click(document.body);
    await closedNote();
    expect(picked).not.toHaveBeenCalled();
    expect(canvas.getByRole("radio", { name: "30 days" })).toHaveAttribute("aria-checked", "true");
  },
};

/** No label is cut. */
function labelsWhole(track: HTMLElement) {
  for (const label of track.querySelectorAll("[data-slot='segment-label']")) {
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
  }
}

/** The note is 8px under the row, end edges in line, whole and inside the window. */
async function expectPlace(canvas: ReturnType<typeof within>, end: "left" | "right") {
  await userEvent.click(parts(canvas).ninety);
  const dialog = await openedNote();
  await settle();
  await drawn();
  const row = canvas.getByRole("radiogroup").parentElement!.getBoundingClientRect();
  const box = dialog.getBoundingClientRect();
  expect(Math.abs(box[end] - row[end])).toBeLessThanOrEqual(1);
  expect(Math.abs(box.top - row.bottom - 8)).toBeLessThanOrEqual(1);
  expect(box.left).toBeGreaterThanOrEqual(15.5);
  expect(box.right).toBeLessThanOrEqual(window.innerWidth - 15.5);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  labelsWhole(canvas.getByRole("radiogroup"));
}

/**
 * Classic scrollbars (Linux, so CI) reserve 15px here (grid.css `scrollbar-gutter: stable`). In a frame, as this
 * test runs, `visualViewport` already leaves that strip out and Floating UI takes it off a second time, so the note
 * keeps 31px from the edge in place of 16. A page of its own counts it once. Without the strip the frame measures
 * as that page does, and as a phone, whose scrollbar takes no width.
 */
async function checkPlace(canvas: ReturnType<typeof within>, end: "left" | "right") {
  const { style } = document.documentElement;
  style.scrollbarGutter = "auto";
  try {
    await expectPlace(canvas, end);
  } finally {
    style.scrollbarGutter = "";
  }
}

export const Place: Story = {
  name: "Place — end edges in line with the row",
  play: ({ canvas }) => checkPlace(canvas, "right"),
};

export const RightToLeft: Story = {
  name: "Right to left — end edges in line, the left arrow goes on",
  args: { dir: "rtl" },
  play: async ({ canvas }) => {
    const { month, ninety } = parts(canvas);
    month.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(ninety).toHaveFocus();
    await checkPlace(canvas, "left");
  },
};

export const Phone320: Story = {
  name: "320 — with the button",
  globals: { viewport: { value: "phone320", isRotated: false } },
  play: ({ canvas }) => checkPlace(canvas, "right"),
};

export const Phone320NoButton: Story = {
  name: "320 — without the button",
  args: { sold: false },
  globals: { viewport: { value: "phone320", isRotated: false } },
  play: ({ canvas }) => checkPlace(canvas, "right"),
};

export const Phone390: Story = {
  name: "390 — with the button",
  globals: { viewport: { value: "phone390", isRotated: false } },
  play: ({ canvas }) => checkPlace(canvas, "right"),
};

export const Phone390NoButton: Story = {
  name: "390 — without the button",
  args: { sold: false },
  globals: { viewport: { value: "phone390", isRotated: false } },
  play: ({ canvas }) => checkPlace(canvas, "right"),
};

/** At 200% text the options are under each other and the note takes the side with more room. */
async function checkLargeText(canvas: ReturnType<typeof within>) {
  const { ninety } = parts(canvas);
  await userEvent.click(ninety);
  const dialog = await openedNote();
  await settle();
  await drawn();
  const box = dialog.getBoundingClientRect();
  expect(box.left).toBeGreaterThanOrEqual(0);
  expect(box.right).toBeLessThanOrEqual(window.innerWidth);
  expect(box.top).toBeGreaterThanOrEqual(0);
  expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  labelsWhole(canvas.getByRole("radiogroup"));
}

export const Phone320LargeText: Story = {
  name: "320, 200% text — with the button",
  args: { rootSize: 32 },
  globals: { viewport: { value: "phone320", isRotated: false } },
  play: ({ canvas }) => checkLargeText(canvas),
};

export const Phone320LargeTextNoButton: Story = {
  name: "320, 200% text — without the button",
  args: { rootSize: 32, sold: false },
  globals: { viewport: { value: "phone320", isRotated: false } },
  play: ({ canvas }) => checkLargeText(canvas),
};

export const Phone390LargeText: Story = {
  name: "390, 200% text — with the button",
  args: { rootSize: 32 },
  globals: { viewport: { value: "phone390", isRotated: false } },
  play: ({ canvas }) => checkLargeText(canvas),
};

export const Phone390LargeTextNoButton: Story = {
  name: "390, 200% text — without the button",
  args: { rootSize: 32, sold: false },
  globals: { viewport: { value: "phone390", isRotated: false } },
  play: ({ canvas }) => checkLargeText(canvas),
};

export const ScrollingTextStop: Story = {
  name: "320, 200% text — a note of text alone is a tab stop only while it scrolls",
  args: { rootSize: 32, sold: false },
  globals: { viewport: { value: "phone320", isRotated: false } },
  play: async ({ canvas }) => {
    parts(canvas).ninety.focus();
    await userEvent.keyboard("{Enter}");
    const dialog = await openedNote();
    const body = await waitFor(() => within(dialog).getByRole("group", { name: title }));
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await userEvent.tab();
    expect(body).toHaveFocus();
    expect(getComputedStyle(body).boxShadow).toContain("inset");
    // The text fits again: no stop and no group, and the focus is not dropped.
    document.documentElement.style.fontSize = "8px";
    await waitFor(() => expect(body.tabIndex).toBe(-1));
    expect(within(dialog).queryByRole("group")).toBeNull();
    expect(body).toHaveFocus();
    // It scrolls again, now with a control in it: Tab reaches the control, so the text is no stop.
    document.documentElement.style.fontSize = "32px";
    await waitFor(() => expect(body.tabIndex).toBe(0));
    const control = document.createElement("button");
    control.textContent = "More";
    body.append(control);
    await waitFor(() => expect(body.tabIndex).toBe(-1));
    control.remove();
    await waitFor(() => expect(body.tabIndex).toBe(0));
  },
};

export const DarkOpen: Story = {
  name: "Dark, open (axe)",
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    await userEvent.click(parts(canvas).ninety);
    await openedNote();
    await settle();
  },
};

export const ForcedColours: Story = {
  name: "Forced colours — a locked option shows its focus and is not dimmed",
  play: async ({ canvas }) => {
    await inForcedColors(async () => {
      const { month, ninety } = parts(canvas);
      month.focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(ninety).toHaveFocus();
      const outlines = [getComputedStyle(ninety), getComputedStyle(ninety, "::before")];
      expect(outlines.some((style) => style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0)).toBe(true);
      // The same ink as a choice that is not selected.
      const week = canvas.getByRole("radio", { name: "7 days" });
      expect(getComputedStyle(ninety).color).toBe(getComputedStyle(week).color);
      expect(getComputedStyle(ninety).opacity).toBe("1");
    });
  },
};

export const FromOneOption: Story = {
  name: "Without an anchor — it hangs from the option pressed; arrows in the note don't move the range",
  render: () => (
    <div className="flex min-h-[400px] justify-center p-4">
      <SegmentedControl aria-label="Range" size="xs" value="30" onValueChange={picked}>
        <SegmentedControl.Item value="7">7 days</SegmentedControl.Item>
        <SegmentedControl.Item value="30">30 days</SegmentedControl.Item>
        <Popover>
          <Popover.Trigger render={<SegmentedControl.Action startLabel="Locked">90 days</SegmentedControl.Action>} />
          <Popover.Content title={title} size="sm">
            One note
          </Popover.Content>
        </Popover>
      </SegmentedControl>
    </div>
  ),
  play: async ({ canvas }) => {
    const ninety = canvas.getByRole("button", { name: "90 days, Locked" });
    await userEvent.click(ninety);
    const dialog = await openedNote();
    await settle();
    expect(Math.abs(dialog.getBoundingClientRect().left - ninety.getBoundingClientRect().left)).toBeLessThanOrEqual(1);
    await userEvent.keyboard("{ArrowRight}{Home}");
    expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus();
    expect(picked).not.toHaveBeenCalled();
  },
};

const openChanged = fn();

/** The app holds `open`, and may open the note from elsewhere on its page. */
function AppHeld() {
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  return (
    <div className="flex min-h-[400px] flex-col items-start gap-6 p-4">
      <Popover
        open={open}
        onOpenChange={(next) => {
          openChanged(next);
          setOpen(next);
        }}
      >
        {/* Clear of the window's edge: there a classic scrollbar moves the note in this frame (see checkPlace). */}
        <div ref={setRow} className="w-fit self-center">
          <SegmentedControl aria-label="Range" size="xs" value="30" onValueChange={picked}>
            <SegmentedControl.Item value="7">7 days</SegmentedControl.Item>
            <SegmentedControl.Item value="30">30 days</SegmentedControl.Item>
            <Popover.Trigger render={<SegmentedControl.Action startLabel="Locked">90 days</SegmentedControl.Action>} />
            <Popover.Trigger render={<SegmentedControl.Action startLabel="Locked">Year</SegmentedControl.Action>} />
          </SegmentedControl>
        </div>
        <Popover.Content title={title} anchor={row} align="end" size="sm">
          <Button size="sm" onClick={() => setOpen(false)}>
            Get Pro
          </Button>
        </Popover.Content>
      </Popover>
      <Button role="outline" onClick={() => setOpen(true)}>
        See older numbers
      </Button>
    </div>
  );
}

export const OpenHeldByTheApp: Story = {
  name: "The app holds open — each option, and a button elsewhere, opens the note under the row and gets the focus back",
  beforeEach: () => {
    openChanged.mockClear();
  },
  render: () => <AppHeld />,
  play: async ({ canvas }) => {
    const row = canvas.getByRole("radiogroup").parentElement!;
    const underRow = async () => {
      const dialog = await openedNote();
      await settle();
      const box = dialog.getBoundingClientRect();
      expect(Math.abs(box.right - row.getBoundingClientRect().right)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.top - row.getBoundingClientRect().bottom - 8)).toBeLessThanOrEqual(1);
      return dialog;
    };
    const { ninety, year } = parts(canvas);
    for (const opener of [year, ninety]) {
      openChanged.mockClear();
      await userEvent.click(opener);
      const dialog = await underRow();
      expect(openChanged.mock.calls).toEqual([[true]]);
      // The app closes it, from the note.
      await userEvent.click(within(dialog).getByRole("button", { name: "Get Pro" }));
      await closedNote();
      await waitFor(() => expect(opener).toHaveFocus());
      expect(openChanged.mock.calls).toEqual([[true]]);
    }

    const elsewhere = canvas.getByRole("button", { name: "See older numbers" });
    elsewhere.focus();
    await userEvent.keyboard("{Enter}");
    await underRow();
    await userEvent.keyboard("{Escape}");
    await closedNote();
    await waitFor(() => expect(elsewhere).toHaveFocus());
    expect(picked).not.toHaveBeenCalled();
  },
};
