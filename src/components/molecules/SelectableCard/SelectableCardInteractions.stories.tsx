import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { composeStories } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import * as selectableCardStories from "./SelectableCard.stories";
import {
  SelectableCard,
  type SelectableCardColumns,
  type SelectableCardLayout,
  type SelectableCardAppearance,
  type SelectableCardMarkPosition,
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
  phone320: { name: "Phone 320", styles: { width: "320px", height: "700px" }, type: "mobile" as const },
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
  markPosition,
  appearance,
  meta = false,
}: {
  layout?: SelectableCardLayout;
  initial?: string[];
  disabledLast?: boolean;
  columns?: SelectableCardColumns;
  mediaSize?: SelectableCardMediaSize;
  markPosition?: SelectableCardMarkPosition;
  appearance?: SelectableCardAppearance;
  meta?: boolean;
}) {
  const [picks, setPicks] = useState<string[]>(initial);
  return (
    <div className="w-full max-w-3xl">
      <SelectableCard.Group
        label="Your posts"
        layout={layout}
        columns={columns}
        mediaSize={mediaSize}
        markPosition={markPosition}
        appearance={appearance}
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
            meta={meta ? "Photo\u00a0·\u00a0Aug\u00a028" : undefined}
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

const markInset = (card: HTMLElement) => {
  const box = card.getBoundingClientRect();
  const mark = card.querySelector<HTMLElement>("[aria-hidden]")!.getBoundingClientRect();
  return { start: Math.round(mark.left - box.left), end: Math.round(box.right - mark.right), top: Math.round(mark.top - box.top) };
};

export const MarkAtEndByDefault: Story = {
  name: "a grid card's mark sits in the top-end corner by default",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker initial={["Bread"]} />,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("checkbox", { name: "Bread post" }).closest("label")!;
    // 16px inside the 2px state border.
    const inset = markInset(card);
    expect(inset.end).toBe(18);
    expect(inset.top).toBe(18);
  },
};

export const MarkAtStart: Story = {
  name: "markPosition start puts the pick number in the top-start corner, over the picture",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="responsive" markPosition="start" initial={["Room", "Bread"]} />,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("checkbox", { name: "Bread post" }).closest("label")!;
    // 16px inside the 2px state border.
    const inset = markInset(card);
    expect(inset.start).toBe(18);
    expect(inset.top).toBe(18);
    expect(card.querySelector("[aria-hidden]")!.textContent).toBe("2");
    // Over the picture: inside its box.
    const picture = card.querySelector("img")!.parentElement!.getBoundingClientRect();
    const mark = card.querySelector<HTMLElement>("[aria-hidden]")!.getBoundingClientRect();
    expect(mark.left).toBeGreaterThan(picture.left);
    expect(mark.top).toBeGreaterThan(picture.top);
    expect(mark.right).toBeLessThan(picture.right);
  },
};

export const FlushRowsOnPhone: Story = {
  name: "appearance flush: rows with hairlines between and under the last, number at the end",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Picker layout="responsive" appearance="flush" mediaSize="lg" markPosition="start" initial={["Room", "Bread"]} />,
  play: async ({ canvas, canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll<HTMLElement>("label")];
    for (const card of cards) {
      const style = getComputedStyle(card);
      expect(style.boxShadow).toBe("none");
      expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(style.borderTopWidth).toBe("0px");
      expect(style.borderTopLeftRadius).toBe("0px");
      expect(style.flexDirection).toBe("row");
    }
    // A hairline between rows, and one under the last (on the list).
    const list = cards[0]!.parentElement!;
    expect(getComputedStyle(list).borderBottomWidth).toBe("1px");
    const gaps = cards.slice(1).map((card, index) => Math.round(card.getBoundingClientRect().top - cards[index]!.getBoundingClientRect().bottom));
    expect(new Set(gaps)).toEqual(new Set([0]));
    // One hairline colour between every pair of rows, picked or not (no state border on a row).
    const hairlines = cards.slice(0, -1).map((card) => getComputedStyle(card));
    for (const hairline of hairlines) {
      expect(hairline.borderBottomWidth).toBe("1px");
      expect(hairline.borderBottomColor).toBe(hairlines[0]!.borderBottomColor);
    }
    expect(hairlines[0]!.borderBottomColor).toBe(getComputedStyle(list).borderBottomColor);
    // The empty circle on the page has the control edge, so it shows without a card under it.
    const patio = canvas.getByRole("checkbox", { name: "Patio post" }).closest("label")!;
    const circle = patio.querySelector<HTMLElement>("[aria-hidden] > span")!;
    expect(circle.className).toContain("border-border-control");
    // The rows run to the list's edges; the number sits at the end (markPosition is for the grid).
    const bread = canvas.getByRole("checkbox", { name: "Bread post" }).closest("label")!;
    expect(Math.round(bread.getBoundingClientRect().left)).toBe(Math.round(list.getBoundingClientRect().left));
    expect(markInset(bread).end).toBeLessThanOrEqual(12);
    expect(bread.querySelector("[aria-hidden]")!.textContent).toBe("2");
    expect(bread.querySelector("img")!.parentElement!.getBoundingClientRect().width).toBe(60);
    // No ring round a row's thumbnail: the mark says it is picked.
    expect(getComputedStyle(bread.querySelector<HTMLElement>('[data-slot="selectable-card-media"]')!).boxShadow).toBe("none");
  },
};

/** Any CSS colour to [r, g, b] through a canvas pixel. */
function rgbOf(color: string): [number, number, number] {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = "#000";
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

function contrastOf(a: string, b: string) {
  const luminance = (color: string) => {
    const [r, g, b] = rgbOf(color).map((value) => {
      const channel = value / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
}

/** The first painted colour in a box-shadow list (Tailwind puts transparent ring layers first). */
function shadowColor(shadow: string) {
  const colors = shadow.match(/(?:rgba?|oklch|oklab|color)\([^)]*\)/g) ?? [];
  return colors.find((color) => !/,\s*0\)$|\/\s*0\)$/.test(color))!;
}

/** A mark over a photo: its fill or its halo holds 3:1 against a white and a black picture. */
function expectHoldsOnPhotos(fill: string, halo: string) {
  for (const photo of ["#ffffff", "#000000"]) {
    expect(Math.max(contrastOf(fill, photo), contrastOf(halo, photo))).toBeGreaterThanOrEqual(3);
  }
  expect(contrastOf(fill, halo)).toBeGreaterThanOrEqual(3);
}

function FlushTiles() {
  return (
    <div className="flex flex-col gap-8">
      <Picker layout="responsive" appearance="flush" markPosition="start" meta initial={["Bread"]} />
      <div data-theme="dark" data-testid="dark" className="bg-body p-4 text-fg">
        <Picker layout="responsive" appearance="flush" markPosition="start" meta initial={["Bread"]} />
      </div>
    </div>
  );
}

export const FlushTilesOnDesktop: Story = {
  name: "appearance flush from md: no card, the ring on the picture, meta above the title, a dark number",
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <FlushTiles />,
  play: async ({ canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll<HTMLElement>("[data-columns]")];
    expect(groups).toHaveLength(2);
    for (const group of groups) {
      expect(getComputedStyle(group).borderBottomWidth).toBe("0px");
      const bread = group.querySelector<HTMLElement>('label[data-value="Bread"]')!;
      const patio = group.querySelector<HTMLElement>('label[data-value="Patio"]')!;
      // No card: no fill, shadow, border or padding round the item.
      for (const card of [bread, patio]) {
        const style = getComputedStyle(card);
        expect(style.flexDirection).toBe("column");
        expect(style.boxShadow).toBe("none");
        expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
        expect(style.borderTopWidth).toBe("0px");
        expect(style.paddingTop).toBe("0px");
        expect(style.paddingLeft).toBe("0px");
      }
      // The ring is on the picture itself, and only when picked.
      const breadPicture = bread.querySelector<HTMLElement>('[data-slot="selectable-card-media"]')!;
      expect(getComputedStyle(breadPicture).boxShadow).not.toBe("none");
      expect(Math.round(breadPicture.getBoundingClientRect().left)).toBe(Math.round(bread.getBoundingClientRect().left));
      expect(getComputedStyle(patio.querySelector<HTMLElement>('[data-slot="selectable-card-media"]')!).boxShadow).toBe("none");
      // Caption order: meta, then the title, then the description.
      const meta = bread.querySelector<HTMLElement>('[data-slot="selectable-card-meta"]')!;
      expect(meta.textContent).toBe("Photo · Aug 28");
      const titleBox = [...bread.querySelectorAll<HTMLElement>("span")].find((span) => span.textContent === "Bread post")!.getBoundingClientRect();
      const descriptionBox = [...bread.querySelectorAll<HTMLElement>("span")].find((span) => span.textContent === "1k reach")!.getBoundingClientRect();
      expect(meta.getBoundingClientRect().bottom).toBeLessThanOrEqual(titleBox.top + 1);
      expect(titleBox.bottom).toBeLessThanOrEqual(descriptionBox.top + 1);
      // Picked: a dark number (primary fill, light numeral) with a light halo.
      const number = bread.querySelector<HTMLElement>("[aria-hidden] > span")!;
      expect(number.textContent).toBe("1");
      const numberStyle = getComputedStyle(number);
      const halo = shadowColor(numberStyle.boxShadow);
      expect(contrastOf(numberStyle.backgroundColor, numberStyle.color)).toBeGreaterThanOrEqual(4.5);
      expectHoldsOnPhotos(numberStyle.backgroundColor, halo);
      // Unpicked: an outline circle — one light 2px ring with a soft dark shadow, no fill and no hairlines.
      const circle = getComputedStyle(patio.querySelector<HTMLElement>("[aria-hidden] > span")!);
      expect(circle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      expect(circle.borderTopWidth).toBe("2px");
      expect(circle.boxShadow).not.toContain("inset");
      const shadowLayers = circle.boxShadow.split(/,(?![^(]*\))/).map((layer) => layer.trim()).filter((layer) => !/^rgba\(0, 0, 0, 0\)/.test(layer));
      expect(shadowLayers).toHaveLength(2);
      // Every painted layer is a black shadow with a blur: none is a primary-coloured hairline.
      for (const layer of shadowLayers) {
        expect(layer).toMatch(/^rgba\(0, 0, 0, 0\.\d+\) /);
        expect(layer.match(/(-?[\d.]+)px/g)![2]).not.toBe("0px");
      }
      // The ring holds 3:1 on a dark photo; the shadow's tight edge (black at its alpha over white) on a light one.
      const edgeAlpha = Number(shadowColor(circle.boxShadow).match(/,\s*([\d.]+)\)$/)![1]);
      const edge = `rgb(${Math.round(255 * (1 - edgeAlpha))}, ${Math.round(255 * (1 - edgeAlpha))}, ${Math.round(255 * (1 - edgeAlpha))})`;
      expect(contrastOf(circle.borderTopColor, "#000000")).toBeGreaterThanOrEqual(3);
      expect(contrastOf(edge, "#ffffff")).toBeGreaterThanOrEqual(3);
    }
  },
};

const { FeaturedPostPickerFull } = composeStories(selectableCardStories);

/** Every "type · date" line in the featured picker: the date whole, a break only after the dot. */
async function expectDatesWhole(canvasElement: HTMLElement) {
  const kinds = [...canvasElement.querySelectorAll<HTMLElement>("span.flex-wrap")].filter((kind) => kind.children.length === 2);
  // Eight posts in the picker, four in the featured list.
  await expect(kinds.length).toBe(12);
  for (const kind of kinds) {
    const [type, date] = [...kind.children] as HTMLElement[];
    const dateStyle = getComputedStyle(date!);
    // The date is one line and never cut.
    await expect(dateStyle.whiteSpace).toBe("nowrap");
    await expect(date!.scrollWidth).toBeLessThanOrEqual(date!.clientWidth + 1);
    await expect(date!.getBoundingClientRect().height).toBeLessThanOrEqual(parseFloat(dateStyle.lineHeight) + 1);
    await expect(date!.getBoundingClientRect().right).toBeLessThanOrEqual(kind.getBoundingClientRect().right + 1);
    // The type keeps its dot and stays on one line; it is cut only when that one word cannot fit.
    await expect(type!.textContent).toMatch(/\u00a0·$/);
    const typeStyle = getComputedStyle(type!);
    await expect(type!.getBoundingClientRect().height).toBeLessThanOrEqual(parseFloat(typeStyle.lineHeight) + 1);
    if (type!.scrollWidth > type!.clientWidth + 1) {
      await expect(Math.round(type!.getBoundingClientRect().width)).toBe(Math.round(kind.getBoundingClientRect().width));
    }
  }
}

export const FeaturedDatesWholeAt390: Story = {
  name: "featured post picker at 390: dates stay whole, lines break only after the dot",
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <FeaturedPostPickerFull />,
  play: async ({ canvasElement }) => {
    await expectDatesWhole(canvasElement);
    // At a phone width no type is cut: "Carousel ·" stays whole, on the date's line or above it.
    for (const kind of canvasElement.querySelectorAll<HTMLElement>("ol span.flex-wrap")) {
      const type = kind.children[0] as HTMLElement;
      await expect(type.scrollWidth).toBeLessThanOrEqual(type.clientWidth + 1);
    }
  },
};

export const FeaturedDatesWholeAt320: Story = {
  name: "featured post picker at 320: dates stay whole, lines break only after the dot",
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <FeaturedPostPickerFull />,
  play: async ({ canvasElement }) => {
    await expectDatesWhole(canvasElement);
    // Under 20rem the buttons take their own line, so no featured title is cut.
    for (const kind of canvasElement.querySelectorAll<HTMLElement>("ol span.flex-wrap")) {
      const type = kind.children[0] as HTMLElement;
      await expect(type.scrollWidth).toBeLessThanOrEqual(type.clientWidth + 1);
    }
  },
};

const { MarkSizesReference } = composeStories(selectableCardStories);

export const MarkSizes: Story = {
  name: "markSize: md 22px (default), lg 28px — circle, tick and number, cards and flush",
  render: () => <MarkSizesReference />,
  play: async ({ canvasElement }) => {
    for (const [markSize, px] of [["md", 22], ["lg", 28]] as const) {
      for (const appearance of ["cards", "flush"]) {
        for (const kind of ["numbered", "tick"]) {
          const group = canvasElement.querySelector<HTMLElement>(`[data-testid="marks-${markSize}-${appearance}-${kind}"]`)!;
          const slots = [...group.querySelectorAll<HTMLElement>(`[data-mark-size="${markSize}"]`)];
          await expect(slots.length).toBe(3);
          const isPicked = (slot: HTMLElement) => slot.textContent !== "" || slot.querySelector("svg") != null;
          for (const slot of slots) {
            const mark = slot.firstElementChild as HTMLElement;
            const box = mark.getBoundingClientRect();
            // md is unchanged: the number on a card is the 18px Badge count; every other mark is 22px.
            const expected = markSize === "md" && appearance === "cards" && kind === "numbered" && isPicked(slot) ? 18 : px;
            await expect(Math.round(box.width)).toBe(expected);
            await expect(Math.round(box.height)).toBe(expected);
          }
          // The picked mark: the numeral or the tick scaled with it.
          const picked = slots.find(isPicked)!.firstElementChild as HTMLElement;
          if (kind === "numbered") {
            await expect(picked.textContent).toBe("1");
            await expect(getComputedStyle(picked).fontSize).toBe(markSize === "lg" ? "14px" : "12px");
          } else {
            const glyph = picked.querySelector("svg")!.getBoundingClientRect();
            await expect(Math.round(glyph.width)).toBe(markSize === "lg" ? 16 : 12);
          }
        }
      }
    }
  },
};
