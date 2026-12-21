import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import {
  SelectableCard,
  type SelectableCardColumns,
  type SelectableCardLayout,
  type SelectableCardMediaSize,
} from "./SelectableCard";

/**
 * Browser interaction tests for SelectableCard — run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/SelectableCard",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
  desktop1280: { name: "Desktop 1280", styles: { width: "1280px", height: "800px" }, type: "desktop" as const },
};

const posts = ["Bread", "Patio", "Room", "Dish"] as const;

function Picker({
  layout = "grid",
  initial = [] as string[],
  disabledLast = false,
  columns,
  mediaSize,
}: {
  layout?: SelectableCardLayout;
  initial?: string[];
  disabledLast?: boolean;
  columns?: SelectableCardColumns;
  mediaSize?: SelectableCardMediaSize;
}) {
  const [picks, setPicks] = useState<string[]>(initial);
  return (
    <div className="w-full max-w-3xl">
      <SelectableCard.Group
        label="Your posts"
        layout={layout}
        columns={columns}
        mediaSize={mediaSize}
        numbered
        max={2}
        limitReason={`${picks.length} of 2. Remove one to pick another.`}
        values={picks}
        onValuesChange={setPicks}
      >
        {posts.map((name, index) => (
          <SelectableCard
            key={name}
            value={name}
            media={<img src="/sample/media-dish.svg" alt="" />}
            title={`${name} post`}
            description={`${index + 1}k reach`}
            disabled={disabledLast && index === posts.length - 1}
            disabledReason={disabledLast && index === posts.length - 1 ? "Hidden from your kit" : undefined}
          />
        ))}
      </SelectableCard.Group>
      <output data-testid="picks">{picks.join(",")}</output>
    </div>
  );
}

const picksText = (canvasElement: HTMLElement) => canvasElement.querySelector('[data-testid="picks"]')!.textContent;

export const PickOrderAndLimit: Story = {
  name: "Space picks in order, numbers follow the order, the limit dims the rest with its reason",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker />,
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole("group", { name: "Your posts" });
    expect(group).toBeInTheDocument();
    const patio = canvas.getByRole("checkbox", { name: "Patio post" });
    const bread = canvas.getByRole("checkbox", { name: "Bread post" });
    const room = canvas.getByRole("checkbox", { name: "Room post" });

    // Keyboard: Tab to a card, Space picks it.
    await userEvent.tab();
    expect(bread).toHaveFocus();
    await userEvent.tab();
    expect(patio).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(patio).toBeChecked();
    expect(patio).toHaveAccessibleDescription("2k reach Pick 1");
    await userEvent.click(bread);
    expect(picksText(canvasElement)).toBe("Patio,Bread");
    expect(bread).toHaveAccessibleDescription("1k reach Pick 2");
    // The corner number shows the order; the mark itself is hidden from screen readers.
    const breadCard = bread.closest("label")!;
    expect(breadCard.querySelector("[aria-hidden]")!.textContent).toBe("2");
    // A picked card carries the brand edge; an unpicked one has none.
    // (The border colour eases in on the fast tier, so wait for it to settle.)
    await waitFor(() => expect(getComputedStyle(breadCard).borderTopColor).toMatch(/^rgb\(/));
    expect(getComputedStyle(canvas.getByRole("checkbox", { name: "Dish post" }).closest("label")!).borderTopColor).toBe("rgba(0, 0, 0, 0)");

    // Limit reached: the rest are aria-disabled, focusable, unpickable, and say why.
    await waitFor(() => expect(canvas.getByText("2 of 2. Remove one to pick another.")).toBeVisible());
    expect(room).toHaveAttribute("aria-disabled", "true");
    expect(room).toHaveAccessibleDescription("3k reach 2 of 2. Remove one to pick another.");
    await userEvent.click(room);
    expect(room).not.toBeChecked();
    room.focus();
    await userEvent.keyboard(" ");
    expect(room).not.toBeChecked();
    expect(picksText(canvasElement)).toBe("Patio,Bread");
    expect(getComputedStyle(room.closest("label")!).cursor).toBe("not-allowed");

    // Removing the first pick renumbers the rest and frees the others.
    await userEvent.click(patio);
    expect(picksText(canvasElement)).toBe("Bread");
    expect(bread).toHaveAccessibleDescription("1k reach Pick 1");
    expect(room).not.toHaveAttribute("aria-disabled");
    expect(canvas.queryByText("2 of 2. Remove one to pick another.")).toBeNull();
  },
};

export const DisabledWithReason: Story = {
  name: "a disabled card stays focusable, can't be picked and reads its reason",
  render: () => <Picker disabledLast />,
  play: async ({ canvas }) => {
    const dish = canvas.getByRole("checkbox", { name: "Dish post" });
    expect(dish).toHaveAttribute("aria-disabled", "true");
    expect(dish).toHaveAccessibleDescription("4k reach Hidden from your kit");
    expect(canvas.getByText("Hidden from your kit")).toBeVisible();
    await userEvent.click(dish);
    expect(dish).not.toBeChecked();
  },
};

export const ResponsiveListOnPhone: Story = {
  name: "responsive is a numbered list on a phone and a numbered grid on desktop",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="responsive" initial={["Room", "Bread"]} />,
  play: async ({ canvas }) => {
    const bread = canvas.getByRole("checkbox", { name: "Bread post" });
    const card = bread.closest("label")!;
    // A row: picture, words and mark side by side, at least 44px tall.
    expect(getComputedStyle(card).flexDirection).toBe("row");
    expect(card.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    const picture = card.querySelector("img")!.parentElement!;
    expect(picture.getBoundingClientRect().width).toBe(40);
    // The pick number shows in the row's mark, as in the grid; the order is read too.
    const mark = card.querySelector("[aria-hidden]")!;
    expect(mark.textContent).toBe("2");
    expect(bread).toHaveAccessibleDescription("1k reach Pick 2");
  },
};

export const ResponsiveGridOnDesktop: Story = {
  name: "responsive on desktop shows the pick number over a square picture",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="responsive" initial={["Room", "Bread"]} />,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("checkbox", { name: "Bread post" }).closest("label")!;
    expect(getComputedStyle(card).flexDirection).toBe("column");
    const picture = card.querySelector("img")!.parentElement!.getBoundingClientRect();
    expect(Math.abs(picture.width - picture.height)).toBeLessThan(1);
    const mark = card.querySelector("[aria-hidden]")!;
    expect(mark.textContent).toBe("2");
  },
};

const columnCount = (canvasElement: HTMLElement) => {
  const grid = canvasElement.querySelector<HTMLElement>("[data-columns]")!;
  return getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length;
};

export const DefaultColumns: Story = {
  name: "a grid is three columns at lg by default",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker />,
  play: async ({ canvasElement }) => {
    expect(columnCount(canvasElement)).toBe(3);
  },
};

export const FourColumnsAtLg: Story = {
  name: "columns sets four at lg, and the phone stays a list",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="responsive" columns={{ md: 3, lg: 4 }} />,
  play: async ({ canvasElement }) => {
    expect(columnCount(canvasElement)).toBe(4);
    const cards = [...canvasElement.querySelectorAll("label")].map((card) => card.getBoundingClientRect());
    // One row of four, the same width.
    expect(new Set(cards.map((box) => Math.round(box.top))).size).toBe(1);
    expect(new Set(cards.map((box) => Math.round(box.width))).size).toBe(1);
  },
};

export const LargeListThumbnail: Story = {
  name: "mediaSize lg gives a list row a 60px thumbnail beside the pick number",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="list" mediaSize="lg" initial={["Room", "Bread"]} />,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("checkbox", { name: "Room post" }).closest("label")!;
    const picture = card.querySelector("img")!.parentElement!.getBoundingClientRect();
    expect(picture.width).toBe(60);
    expect(picture.height).toBe(60);
    expect(card.querySelector("[aria-hidden]")!.textContent).toBe("1");
    // An unpicked row keeps the empty circle.
    const patio = canvas.getByRole("checkbox", { name: "Patio post" }).closest("label")!;
    expect(patio.querySelector("[aria-hidden]")!.textContent).toBe("");
  },
};
