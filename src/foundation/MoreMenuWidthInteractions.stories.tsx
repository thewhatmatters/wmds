import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { Breadcrumb } from "../components/molecules/Breadcrumb/Breadcrumb";
import { Select } from "../components/molecules/Select/Select";
import { MoreMenu, type MoreMenuItem } from "../components/organisms/MoreMenu/MoreMenu";

/**
 * A menu is as wide as its longest label with the icon before it and the tick after it, up to 8px from the
 * window's edges. A word breaks only when the window itself is too narrow for it.
 */
const meta = {
  title: "Internal/Interactions/MoreMenu width",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);

const plain: MoreMenuItem[] = [
  { id: "edit", label: "Edit" },
  { id: "duplicate", label: "Duplicate" },
];
const icons: MoreMenuItem[] = [
  { id: "reach", label: "Reach", start: <Pencil />, selected: true },
  { id: "date", label: "Date", start: <Pencil />, selected: false },
];
const people: MoreMenuItem[] = [
  { id: "ada", label: "Ada", start: <Avatar name="Ada" size="sm" decorative />, selected: true },
  { id: "bo", label: "Beatrice", start: <Avatar name="Beatrice" size="sm" decorative />, selected: false },
];
const shortcuts: MoreMenuItem[] = [
  { id: "a", label: "Rename", end: "Shift F2" },
  { id: "b", label: "Delete", end: <span>Backspace</span> },
];
const long: MoreMenuItem[] = [
  { id: "a", label: "Move this post to the end of the featured list", selected: true },
  { id: "b", label: "Remove", selected: false },
];

function Menus() {
  const [sort, setSort] = useState("reach");
  const sorts = [
    { id: "reach", label: "Reach" },
    { id: "likes", label: "Likes" },
    { id: "date", label: "Date" },
  ];
  return (
    <div className="flex flex-col items-end gap-3">
      <MoreMenu
        aria-label="Sort"
        trigger="text"
        label={`Sorted by ${sorts.find((option) => option.id === sort)?.label.toLowerCase()}`}
        items={sorts.map((option) => ({ ...option, selected: option.id === sort }))}
        onAction={setSort}
      />
      <MoreMenu aria-label="Plain" items={plain} />
      <MoreMenu aria-label="Icons" items={icons} />
      <MoreMenu aria-label="People" items={people} />
      <MoreMenu aria-label="Shortcuts" items={shortcuts} />
      <MoreMenu aria-label="Long" items={long} />
      <MoreMenu aria-label="Account" avatar={{ name: "Ada" }} header={{ title: "Ada" }} items={plain} />
      <Breadcrumb
        items={["Home", "Reports", "Archive", "Spring", "Now"].map((label, index) => ({
          label,
          href: index < 4 ? `#${label}` : undefined,
        }))}
      />
      <Select
        aria-label="Metric"
        size="sm"
        value="reach"
        onValueChange={() => {}}
        options={[
          { value: "reach", label: "Reach" },
          { value: "likes", label: "Likes" },
        ]}
      />
    </div>
  );
}

/** Lines a piece of text takes. */
function lines(node: Text, from = 0, to = node.length) {
  const range = document.createRange();
  range.setStart(node, from);
  range.setEnd(node, to);
  return new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
}

function checkMenu(menu: HTMLElement, name: string) {
  const panel = menu.closest<HTMLElement>("[data-dropdown-panel]")!.getBoundingClientRect();
  const windowWidth = document.documentElement.clientWidth;
  expect(panel.left, `${name}: 8px from the window's start`).toBeGreaterThanOrEqual(7.5);
  expect(panel.right, `${name}: 8px from the window's end`).toBeLessThanOrEqual(windowWidth - 7.5);
  const full = panel.width >= windowWidth - 17;
  const walker = document.createTreeWalker(menu, NodeFilter.SHOW_TEXT);
  let rows = 0;
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    if (text.parentElement?.closest(".sr-only") != null) continue;
    rows += 1;
    if (!full) expect(lines(text), `${name}: "${text.data}" is on one line`).toBe(1);
    for (const word of text.data.matchAll(/\S+/g)) {
      expect(lines(text, word.index, word.index + word[0].length), `${name}: "${word[0]}" is whole`).toBe(1);
    }
  }
  expect(rows).toBeGreaterThan(1);
  expect(menu.scrollWidth, `${name}: nothing runs past the menu`).toBeLessThanOrEqual(menu.clientWidth);
  return panel.width;
}

const play: Story["play"] = async ({ canvas }) => {
  const root = document.documentElement;
  const before = root.style.fontSize;
  try {
    for (const size of ["100%", "200%"]) {
      root.style.fontSize = size;
      await document.fonts.ready;
      for (const name of ["Sort", "Plain", "Icons", "People", "Shortcuts", "Long", "Account"]) {
        const trigger = name === "Sort" ? canvas.getByRole("button", { name: /^Sorted by/ }) : canvas.getByRole("button", { name });
        await userEvent.click(trigger);
        const menu = await body().findByRole("menu", { name });
        const width = checkMenu(menu, `${name} at ${size}`);
        if (name === "Sort") {
          // Another choice moves the tick, not the menu's width.
          await userEvent.click(within(menu).getByRole("menuitemradio", { name: "Date" }));
          await userEvent.click(canvas.getByRole("button", { name: "Sorted by date" }));
          const again = await body().findByRole("menu", { name });
          expect(checkMenu(again, `Sort by date at ${size}`)).toBe(width);
          await userEvent.click(within(again).getByRole("menuitemradio", { name: "Reach" }));
        } else {
          await userEvent.keyboard("{Escape}");
        }
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
      }
      await userEvent.click(canvas.getByRole("button", { name: /more pages$/ }));
      checkMenu(canvas.getByRole("list", { name: /more pages$/ }), `Breadcrumb at ${size}`);
      await userEvent.keyboard("{Escape}");
      await userEvent.click(canvas.getByRole("combobox", { name: "Metric" }));
      checkMenu(await body().findByRole("listbox"), `Select at ${size}`);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(body().queryByRole("listbox")).toBeNull());
    }
  } finally {
    root.style.fontSize = before;
  }
};

export const At320: Story = {
  name: "320: every label is whole beside its icon and tick, at 100% and 200% text",
  globals: { viewport: { value: "small", isRotated: false } },
  render: () => <Menus />,
  play,
};

export const At390: Story = {
  name: "390: every label is whole beside its icon and tick, at 100% and 200% text",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <Menus />,
  play,
};
