import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { ReorderList, type ReorderListMove } from "../components/molecules/ReorderList/ReorderList";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/**
 * **ReorderList**: buttons, drag, Escape, a fixed row, and an app that changes the rows mid-drag. The same stories run
 * with a real pointer in Chromium and WebKit through `scripts/check-reorder-list.mjs`.
 */
const meta = {
  title: "Internal/Interactions/ReorderList",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const names: Record<string, string> = {
  map: "Location map",
  activity: "Posting activity",
  featured: "Featured posts",
  brands: "Brands",
  extra: "New widget",
};
const start = ["map", "activity", "featured", "brands"];

/** The list, the log of its calls, and buttons for what an app can do to it. */
function Harness({
  ids = start,
  fixed = true,
  announce,
  moved,
  refuse = false,
}: {
  ids?: string[];
  fixed?: boolean;
  announce?: boolean;
  moved?: (move: ReorderListMove) => string;
  /** Put the old order back after 100ms, as a failed save does. */
  refuse?: boolean;
}) {
  const [order, setOrder] = useState(ids);
  const [rows, setRows] = useState(ids);
  const [calls, setCalls] = useState<string[]>([]);
  const app = { setOrder, setRows };
  (window as { __reorderApp?: typeof app }).__reorderApp = app;
  return (
    <div className="w-full max-w-md">
      <ReorderList
        aria-label="Widgets"
        order={order}
        announce={announce}
        labels={moved ? { moved } : undefined}
        onOrderChange={(next, move) => {
          setCalls((log) => [...log, `${next.join(",")}|${move.value} ${move.from}>${move.to} of ${move.count}`]);
          setOrder(next);
          if (refuse) window.setTimeout(() => setOrder(order), 100);
        }}
      >
        {rows.map((id) => (
          <ReorderList.Item key={id} value={id} name={names[id] ?? id}>
            <p className="type-label">{names[id] ?? id}</p>
            <p className="type-supporting text-muted">A line of detail</p>
          </ReorderList.Item>
        ))}
        {fixed ? <ReorderList.Fixed after={2}>Audience cards stay here</ReorderList.Fixed> : null}
      </ReorderList>
      <div data-testid="calls" className="sr-only whitespace-pre">
        {calls.join("\n")}
      </div>
    </div>
  );
}

const rowTexts = (root: HTMLElement) =>
  within(root)
    .getAllByRole("listitem")
    .map((row) => row.querySelector("p")?.textContent ?? row.textContent);
const calls = (root: HTMLElement) =>
  (within(root).getByTestId("calls").textContent ?? "").split("\n").filter(Boolean);
const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const next = (left: number) => (left === 0 ? resolve() : requestAnimationFrame(() => next(left - 1)));
    next(count);
  });

/** Press on a row's handle and move the mouse by `dy`, a step a frame. The caller releases. */
async function dragBy(root: HTMLElement, id: string, dy: number) {
  const handle = root.querySelector<HTMLElement>(`[data-reorder-row="${id}"] [data-reorder-handle]`)!;
  const box = handle.getBoundingClientRect();
  const at = { x: box.left + 6, y: box.top + box.height / 2 };
  const pointer = { pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0 };
  await fireEvent.pointerDown(handle, { ...pointer, buttons: 1, clientX: at.x, clientY: at.y });
  for (let step = 1; step <= 10; step += 1) {
    await fireEvent.pointerMove(window, { ...pointer, buttons: 1, clientX: at.x, clientY: at.y + (dy * step) / 10 });
    await frames(2);
  }
  const release = (type: "pointerUp" | "pointerCancel") =>
    fireEvent[type](window, { ...pointer, buttons: 0, clientX: at.x, clientY: at.y + dy });
  return { drop: () => release("pointerUp"), lose: () => release("pointerCancel") };
}

export const HarnessStory: Story = { name: "ReorderList — harness", render: () => <Harness /> };
export const RefusedStory: Story = { name: "ReorderList — a failed save", render: () => <Harness refuse /> };

export const Buttons: Story = {
  name: "ReorderList — a press moves one place, across the fixed row, and keeps focus",
  render: () => <Harness />,
  play: async ({ canvasElement, canvas }) => {
    const up = canvas.getByRole("button", { name: "Move Featured posts up" });
    await userEvent.click(up);
    expect(rowTexts(canvasElement)).toEqual(["Location map", "Featured posts", "Audience cards stay here", "Posting activity", "Brands"]);
    expect(calls(canvasElement)).toEqual(["map,featured,activity,brands|featured 2>1 of 4"]);
    expect(canvas.getByRole("status")).toHaveTextContent("Featured posts moved, 2 of 4");
    expect(up).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(rowTexts(canvasElement)[0]).toBe("Featured posts");
    expect(canvas.getByRole("status")).toHaveTextContent("Featured posts moved, 1 of 4");
    // At the end: unavailable, still focused, and a press does nothing.
    expect(up).toHaveFocus();
    expect(up).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    expect(calls(canvasElement)).toHaveLength(2);

    // Down moves the row in the document; the button still has the focus.
    const down = canvas.getByRole("button", { name: "Move Featured posts down" });
    await userEvent.click(down);
    expect(down).toHaveFocus();
    await waitFor(() => expect(canvasElement.querySelector("[data-lifted]")).toBeNull());
  },
};

export const Drag: Story = {
  name: "ReorderList — a drag reports once, on the drop",
  render: () => <Harness />,
  play: async ({ canvasElement, canvas }) => {
    const { drop } = await dragBy(canvasElement, "brands", -260);
    const row = canvasElement.querySelector("[data-reorder-row=brands]")!;
    expect(row).toHaveAttribute("data-lifted");
    expect(rowTexts(canvasElement)).toEqual(["Brands", "Location map", "Audience cards stay here", "Posting activity", "Featured posts"]);
    expect(calls(canvasElement)).toEqual([]);
    expect(canvas.getByRole("status")).toBeEmptyDOMElement();
    await drop();
    await waitFor(() => expect(calls(canvasElement)).toEqual(["brands,map,activity,featured|brands 3>0 of 4"]));
    expect(canvas.getByRole("status")).toHaveTextContent("Brands moved, 1 of 4");
    await waitFor(() => expect(row).not.toHaveAttribute("data-lifted"));
    expect(calls(canvasElement)).toHaveLength(1);
  },
};

export const CancelledPointer: Story = {
  name: "ReorderList — a cancelled pointer puts the row back",
  render: () => <Harness />,
  play: async ({ canvasElement }) => {
    const { lose } = await dragBy(canvasElement, "brands", -200);
    await lose();
    await waitFor(() => expect(canvasElement.querySelector("[data-lifted]")).toBeNull());
    expect(rowTexts(canvasElement)[4]).toBe("Brands");
    expect(calls(canvasElement)).toEqual([]);
    // The page's drag lock is free: the next drag works.
    const next = await dragBy(canvasElement, "brands", -260);
    await next.drop();
    await waitFor(() => expect(calls(canvasElement)).toHaveLength(1));
  },
};

export const RowsChangeMidDrag: Story = {
  name: "ReorderList — rows change during a drag",
  render: () => <Harness />,
  play: async ({ canvasElement }) => {
    const app = () => (window as unknown as { __reorderApp: { setOrder: (o: string[]) => void; setRows: (r: string[]) => void } }).__reorderApp;
    // Another row arrives: the drag goes on and applies to the new list.
    const first = await dragBy(canvasElement, "brands", -260);
    app().setRows([...start, "extra"]);
    await frames(4);
    await first.drop();
    await waitFor(() => expect(calls(canvasElement)).toEqual(["brands,map,activity,featured,extra|brands 3>0 of 5"]));
    // The dragged row goes: the drag is over, nothing is reported, and other rows still drag.
    const second = await dragBy(canvasElement, "brands", 80);
    app().setRows(["map", "activity", "featured"]);
    await frames(4);
    await second.drop();
    await frames(4);
    expect(calls(canvasElement)).toHaveLength(1);
    const third = await dragBy(canvasElement, "featured", -200);
    await third.drop();
    await waitFor(() => expect(calls(canvasElement)).toHaveLength(2));
    // `brands` has no row now and keeps its slot in the order.
    expect(calls(canvasElement)[1]).toBe("brands,featured,map,activity,extra|featured 2>0 of 3");
  },
};

export const RefusedOrder: Story = {
  name: "ReorderList — the app puts the old order back",
  render: () => <Harness refuse />,
  play: async ({ canvasElement, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Location map down" }));
    expect(rowTexts(canvasElement)[0]).toBe("Posting activity");
    await waitFor(() => expect(rowTexts(canvasElement)[0]).toBe("Location map"));
    expect(canvas.getByRole("button", { name: "Move Location map down" })).toHaveFocus();
  },
};

export const OwnWords: Story = {
  name: "ReorderList — the app's own words",
  render: () => <Harness moved={({ name, to }) => `${name} is now number ${to + 1}`} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Brands up" }));
    expect(canvas.getByRole("status")).toHaveTextContent("Brands is now number 3");
  },
};

export const Silent: Story = {
  name: "ReorderList — announce off",
  render: () => <Harness announce={false} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Brands up" }));
    expect(calls(canvasElement)).toHaveLength(1);
    expect(canvas.queryByRole("status")).toBeNull();
  },
};

export const OneRow: Story = {
  name: "ReorderList — one row",
  render: () => <Harness ids={["map"]} />,
  play: async ({ canvas, canvasElement }) => {
    for (const way of ["up", "down"]) {
      const button = canvas.getByRole("button", { name: `Move Location map ${way}` });
      expect(button).toHaveAttribute("aria-disabled", "true");
      button.focus();
      expect(button).toHaveFocus();
    }
    // The fixed row still shows, after the last movable row there is.
    expect(rowTexts(canvasElement)).toEqual(["Location map", "Audience cards stay here"]);
  },
};

const many = Array.from({ length: 14 }, (_, index) => `Row ${index + 1}`);

export const InPopover: Story = {
  name: "ReorderList — in a popover: Escape ends the drag, then closes",
  render: () => (
    <div className="flex min-h-[560px] items-start">
      <Popover>
        <Popover.Trigger render={<Button role="secondary">Widgets</Button>} />
        <Popover.Content title="Widgets">
          <Harness />
        </Popover.Content>
      </Popover>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Widgets" }));
    const popup = await within(document.body).findByRole("dialog", { name: "Widgets" });
    await waitFor(() => expect(popup).toBeVisible());
    await frames(20);
    const { drop } = await dragBy(popup, "brands", -260);
    expect(rowTexts(popup)[0]).toBe("Brands");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(rowTexts(popup)[4]).toBe("Brands"));
    await drop();
    await frames(20);
    expect(popup).toBeVisible();
    expect(calls(popup)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
  },
};

export const InSheet: Story = {
  name: "ReorderList — in a sheet that scrolls",
  render: function InSheetRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Rows</Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content side="bottom" size="sm" title="Rows">
            <Harness ids={many} />
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
};
