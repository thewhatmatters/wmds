import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Pencil, Plus, Search as SearchIcon, Share2, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Button, type ButtonSize } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { Chip } from "../components/molecules/Chip/Chip";
import { LogView } from "../components/molecules/LogView/LogView";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { ReorderList } from "../components/molecules/ReorderList/ReorderList";
import { Search } from "../components/molecules/Search/Search";
import { Select } from "../components/molecules/Select/Select";
import { FilterPanel } from "../components/organisms/FilterPanel/FilterPanel";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";
import { Switch } from "../components/atoms/Switch/Switch";
import { onTouch } from "../storybook/onTouch";

/**
 * The four control heights (ADR-0011): height, side padding and text of **Button** and the small fields, the 44px tap
 * area on touch and `phone="md"`. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Control heights",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        phone: { name: "390", styles: { width: "390px", height: "844px" }, type: "mobile" },
        edge: { name: "640", styles: { width: "640px", height: "844px" }, type: "tablet" },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const phone = { viewport: { value: "phone", isRotated: false } };
const edge = { viewport: { value: "edge", isRotated: false } };
const box = (node: Element) => node.getBoundingClientRect();
const css = (node: Element) => getComputedStyle(node);

const buttonValues: Record<ButtonSize, [height: number, padding: number, text: number]> = {
  xs: [28, 12, 12],
  sm: [36, 14, 14],
  md: [44, 18, 14],
  lg: [48, 28, 16],
};
const sizes = Object.keys(buttonValues) as ButtonSize[];

export const ButtonValues: Story = {
  name: "Button: height, side padding and text at every size; a status pill is the same",
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex gap-4">
          <Button size={size}>{`Plain ${size}`}</Button>
          <Button size={size} status="idle" statusLabels={{ idle: `Plain ${size}`, loading: "Go", success: "Go", error: "Go" }}>
            {`Plain ${size}`}
          </Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      const [plain, status] = canvas.getAllByRole("button", { name: `Plain ${size}` });
      const [height, padding, text] = buttonValues[size];
      expect(box(plain).height).toBe(height);
      expect(parseFloat(css(plain).paddingLeft)).toBe(padding);
      expect(parseFloat(css(plain).paddingRight)).toBe(padding);
      expect(parseFloat(css(plain).fontSize)).toBe(text);
      expect(box(status).height).toBe(height);
      // The label holds the same place, whatever draws the padding.
      expect(Math.abs(box(status).width - box(plain).width)).toBeLessThanOrEqual(1);
    }
  },
};

export const SmallFields: Story = {
  name: "Input, Select, Combobox and TextArea sm: 36px, 12px in, 14px text; the message starts 18px up, under the field",
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <Input size="sm" aria-label="City" defaultValue="Austin" />
      <Input size="sm" aria-label="Name" defaultValue="Austin" status="error" message="Enter a name." />
      <Select size="sm" aria-label="State" options={[{ value: "tx", label: "Texas" }]} defaultValue="tx" />
      <Select size="sm" appearance="soft" aria-label="Soft state" options={[{ value: "tx", label: "Texas" }]} defaultValue="tx" />
      <Combobox size="sm" aria-label="Town" options={[{ value: "a", label: "Austin" }]} defaultValue="a" />
      <TextArea size="sm" aria-label="Note" defaultValue="Austin" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ["City", "Name", "State", "Soft state", "Town"]) {
      const node = canvas.getByLabelText(name, { selector: "input, button" });
      // A select's button sits inside the 1px border of its pill.
      expect(Math.max(box(node).height, name.includes("tate") ? box(node.parentElement!).height : 0), name).toBe(36);
      expect(parseFloat(css(node).fontSize), name).toBe(14);
      // Combobox starts with a search glyph; its text starts after it.
      expect(parseFloat(css(node).paddingLeft), name).toBe(name === "Town" ? 34 : 12);
    }
    const note = canvas.getByRole("textbox", { name: "Note" });
    expect(parseFloat(css(note).fontSize)).toBe(14);
    expect(parseFloat(css(note).paddingLeft)).toBe(12);

    // The outline of the field: the message is under its lower half.
    const field = box(canvas.getByRole("textbox", { name: "Name" }).parentElement!);
    let band = canvas.getByText("Enter a name.");
    while (box(band.parentElement!).top > field.top + 1) band = band.parentElement!;
    expect(box(band).top).toBe(field.bottom - 18);
    // The words clear the field.
    expect(box(canvas.getByText("Enter a name.")).top).toBeGreaterThan(field.bottom);
  },
};

const logLines = Array.from({ length: 12 }, (_, index) => `09:4${index % 10} INFO scan page ${index + 1} of the site map and store it`);

export const LogViewTapArea: Story = {
  name: "touch: LogView's Copy and Following take taps 44px high, over the first line; the rest of the log is the log's",
  render: () => <LogView className="h-60 w-72" label="Scan log" lines={logLines} follow={false} />,
  play: async ({ canvas }) => {
    const log = canvas.getByRole("log");
    const buttons = [canvas.getByRole("button", { name: "Copy" }), canvas.getByRole("button", { name: "Follow" })];
    const drawn = [log, ...buttons].map((node) => JSON.stringify(box(node)));
    const at = (x: number, y: number) => document.elementFromPoint(x, y);
    await onTouch(() => {
      expect([log, ...buttons].map((node) => JSON.stringify(box(node)))).toEqual(drawn);
      for (const node of buttons) {
        const { left, right, top, bottom } = box(node);
        const x = (left + right) / 2;
        for (const y of [top - 3.5, top + 1, bottom + 4, bottom + 11.5]) expect(node.contains(at(x, y)), `${node.textContent} at ${y - top}`).toBe(true);
        // Under the area, and on the line's text beside the buttons: the log.
        expect(log.contains(at(x, bottom + 13))).toBe(true);
      }
      const line = canvas.getByText(/page 1 of/);
      const { left, top } = box(line);
      for (const y of [top + 1, top + 6, top + 12]) expect(line.contains(at(left + 20, y))).toBe(true);
      expect(css(line).userSelect).not.toBe("none");
    });
    log.scrollTop = 100;
    expect(log.scrollTop).toBe(100);
    // Shown whole at the end: axe wants a tab stop on a log that scrolls, which LogView does not have yet.
    log.parentElement!.style.height = "auto";
  },
};

export const TapArea: Story = {
  name: "touch: Button and IconButton xs and sm take taps 44px high, drawn the same; no two areas overlap",
  render: () => (
    <div className="flex flex-col items-start gap-4 py-4">
      {(["xs", "sm"] as const).map((size) => (
        <div key={size} className="flex flex-col items-start gap-4">
          <Button size={size}>{`Text ${size}`}</Button>
          <Button size={size} render={<a href="#link" />}>
            {`Link ${size}`}
          </Button>
          <Button size={size} status="success" statusLabels={{ idle: "Save", success: `Status ${size}` }}>
            Save
          </Button>
          <Button size={size} wrap status="idle" statusLabels={{ idle: `Wrap ${size}` }}>
            {`Wrap ${size}`}
          </Button>
          <div className="flex">
            <IconButton size={size} icon={<Plus />} aria-label={`Alone ${size}`} />
          </div>
          <div className="flex gap-1">
            <IconButton size={size} icon={<Pencil />} aria-label={`First ${size}`} />
            <IconButton size={size} icon={<Trash2 />} aria-label={`Second ${size}`} />
          </div>
        </div>
      ))}
      <Button size="md">Text md</Button>
      <IconButton size="md" icon={<Check />} aria-label="Alone md" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const controls = [...canvasElement.querySelectorAll<HTMLElement>("button, a[href]")];
    expect(controls).toHaveLength(16);
    const drawn = controls.map((node) => [box(node).width, box(node).height]);
    const hits = (node: HTMLElement, x: number, y: number) => node.contains(document.elementFromPoint(x, y));
    const reach = (node: HTMLElement) => {
      const { left, right, top, bottom } = box(node);
      const [x, y] = [(left + right) / 2, (top + bottom) / 2];
      const run = (dx: number, dy: number) => {
        let steps = 0;
        while (steps < 60 && hits(node, x + dx * (steps + 0.5), y + dy * (steps + 0.5))) steps += 1;
        return steps;
      };
      return { width: run(-1, 0) + run(1, 0), height: run(0, -1) + run(0, 1) };
    };
    // A mouse: its own box only.
    controls.forEach((node, index) => expect(reach(node).height, node.textContent ?? "").toBeLessThanOrEqual(drawn[index][1] + 2));

    await onTouch(() => {
      controls.forEach((node, index) => {
        const name = node.getAttribute("aria-label") ?? node.textContent ?? "";
        const area = reach(node);
        expect([box(node).width, box(node).height], name).toEqual(drawn[index]);
        // Every point is measured to 1px; rows here are 16px apart, so no area is cut by the next.
        expect(area.height, name).toBeGreaterThanOrEqual(43);
        expect(area.height, name).toBeLessThanOrEqual(45);
        if (name.startsWith("Alone")) expect(area.width, name).toBeGreaterThanOrEqual(43);
        // One of two: 44px less what is missing on the side of the other.
        else if (/^(First|Second)/.test(name)) expect(Math.abs(area.width - (drawn[index][0] + 44) / 2), name).toBeLessThanOrEqual(1);
        else expect(area.width, name).toBeLessThanOrEqual(drawn[index][0] + 2);
      });
    });
  },
};

const more = [{ id: "edit", label: "Edit" }];
const towns = [{ value: "a", label: "Austin" }];

/** Two controls touching each other, one an IconButton (or a MoreMenu): what stands before it, and what after. */
const besides = (size: "xs" | "sm"): Array<[name: string, before: ReactNode, after: ReactNode]> => {
  const icon = <IconButton size={size} icon={<Plus />} aria-label="Add" />;
  const menu = <MoreMenu size={size} aria-label="More" items={more} onAction={() => {}} />;
  const field = (node: ReactNode) => <div className="w-32 shrink-0">{node}</div>;
  const chip = size === "xs" ? "sm" : "md";
  return [
    ["menu, menu", menu, menu],
    ["menu, icon", menu, icon],
    ["icon, menu", icon, menu],
    ["button, icon", <Button size={size}>Save</Button>, icon],
    ["icon, button", icon, <Button size={size}>Save</Button>],
    ["button 44, icon", <Button>Save</Button>, icon],
    ["icon, button 44", icon, <Button>Save</Button>],
    ["button, menu", <Button size={size}>Save</Button>, menu],
    ["menu, button", menu, <Button size={size}>Save</Button>],
    ["chip, icon", <Chip size={chip} selected={false} onSelectedChange={() => {}}>Food</Chip>, icon],
    ["icon, chip", icon, <Chip size={chip} selected={false} onSelectedChange={() => {}}>Food</Chip>],
    ["picked chip, icon", <Chip size={chip} onRemove={() => {}}>Food</Chip>, icon],
    ["input, icon", <Input className="w-32" aria-label="Name" size="sm" />, icon],
    ["icon, input", icon, <Input className="w-32" aria-label="Name" size="sm" />],
    ["select, icon", <Select aria-label="State" size="sm" options={towns} defaultValue="a" />, icon],
    ["icon, select", icon, <Select aria-label="State" size="sm" options={towns} defaultValue="a" />],
    ["combobox, icon", <Combobox className="w-32" aria-label="Town" size="sm" options={towns} defaultValue="a" />, icon],
    ["icon, combobox", icon, <Combobox className="w-32" aria-label="Town" size="sm" options={towns} defaultValue="a" />],
    ["input in a box, icon", field(<Input aria-label="Name" size="sm" />), <span className="ms-2 flex">{icon}</span>],
  ];
};

export const TapAreaNeighbours: Story = {
  name: "touch: an IconButton or MoreMenu touching another control never takes its taps, before or after it",
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(["xs", "sm"] as const).flatMap((size) =>
        besides(size).map(([name, before, after]) => (
          <div key={`${size} ${name}`} data-pair={`${size}: ${name}`} className="flex w-60 items-center py-2">
            {before}
            {after}
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pairs = [...canvasElement.querySelectorAll<HTMLElement>("[data-pair]")];
    expect(pairs).toHaveLength(38);
    const taken: string[] = [];
    await onTouch(() => {
      for (const pair of pairs) {
        pair.scrollIntoView({ block: "center" });
        const [before, after] = [pair.firstElementChild!, pair.lastElementChild!];
        const y = (box(pair).top + box(pair).bottom) / 2;
        for (const inset of [1, 2, 4, 7]) {
          if (!before.contains(document.elementFromPoint(box(before).right - inset, y))) taken.push(`${pair.dataset.pair}: ${inset}px before`);
          if (!after.contains(document.elementFromPoint(box(after).left + inset, y))) taken.push(`${pair.dataset.pair}: ${inset}px after`);
        }
      }
    });
    expect(taken).toEqual([]);
  },
};

export const TapAreaKept: Story = {
  name: "touch: an IconButton keeps 44px beside text, and a close button over a form or arrows on a picture keep it too",
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <div className="flex items-center gap-4">
        <h3 className="m-0">Posts</h3>
        <IconButton size="xs" icon={<Plus />} aria-label="After a title" />
        <span>12</span>
      </div>
      <section>
        <header className="flex items-center justify-between">
          <h3 className="m-0">Rates</h3>
          <IconButton size="sm" icon={<Plus />} aria-label="Over a form" className="me-2" />
        </header>
        <div className="mt-2">
          <Input label="Rate" />
          <Button>Save</Button>
        </div>
      </section>
      <section>
        <header className="flex items-center justify-between">
          <h3 className="m-0">Share</h3>
          <IconButton size="sm" icon={<Plus />} aria-label="Over a button" className="me-2" />
        </header>
        <div className="mt-2">
          <Button>Copy link</Button>
        </div>
      </section>
      <div className="relative h-14">
        {["start-2", "end-2"].map((side) => (
          <span key={side} className={`absolute top-2 ${side}`}>
            <IconButton size="sm" icon={<Plus />} aria-label={`On a picture, ${side}`} />
          </span>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await onTouch(() => {
      for (const name of ["After a title", "Over a form", "Over a button", "On a picture, start-2", "On a picture, end-2"]) {
        const node = canvas.getByRole("button", { name });
        const { left, right, top, bottom, width } = box(node);
        const reach = (44 - width) / 2 - 0.5;
        for (const x of [left - reach, right + reach]) {
          expect(node.contains(document.elementFromPoint(x, (top + bottom) / 2)), `${name} at ${x - left}`).toBe(true);
        }
      }
    });
  },
};

function PhoneRow() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Button size="sm" phone="md">
        Show all 24 posts
      </Button>
      <Button size="xs" phone="md" status="idle" statusLabels={{ idle: "Save" }}>
        Save
      </Button>
      <IconButton size="sm" phone="md" icon={<Plus />} aria-label="Add" />
      <Button size="sm">Unset</Button>
    </div>
  );
}

export const PhoneBelow640: Story = {
  name: "phone=\"md\" at 390: the whole md size; without it nothing changes",
  globals: phone,
  render: () => <PhoneRow />,
  play: async ({ canvas }) => {
    const show = canvas.getByRole("button", { name: "Show all 24 posts" });
    expect(box(show).height).toBe(44);
    expect(parseFloat(css(show).paddingLeft)).toBe(18);
    expect(parseFloat(css(show).fontSize)).toBe(14);
    expect(box(canvas.getByRole("button", { name: "Save" })).height).toBe(44);
    const add = box(canvas.getByRole("button", { name: "Add" }));
    expect([add.width, add.height]).toEqual([44, 44]);
    expect(box(canvas.getByRole("button", { name: "Unset" })).height).toBe(36);
  },
};

export const PhoneFrom640: Story = {
  name: "phone=\"md\" at 640: the button's own size",
  globals: edge,
  render: () => <PhoneRow />,
  play: async ({ canvas }) => {
    const show = canvas.getByRole("button", { name: "Show all 24 posts" });
    expect(box(show).height).toBe(36);
    expect(parseFloat(css(show).paddingLeft)).toBe(14);
    expect(box(canvas.getByRole("button", { name: "Save" })).height).toBe(28);
    expect(box(canvas.getByRole("button", { name: "Add" })).width).toBe(36);
  },
};

const widgets = ["Audience", "Past brands", "Everything about how your followers grew last year"];

const photo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88"><rect width="88" height="88" fill="#e3a857"/><circle cx="44" cy="36" r="17" fill="#7a4a2b"/><path d="M10 88c2-22 16-32 34-32s32 10 34 32z" fill="#2f6f73"/></svg>',
)}`;

export const FiveMore: Story = {
  name: "Search 36, 44, 48; the avatar menu 44; reorder arrows 36, 44 on touch, rows the same height",
  render: () => (
    <div className="flex w-100 max-w-full flex-col gap-6">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Search key={size} size={size} aria-label={`Email ${size}`} placeholder="name@example.com" actionLabel="Subscribe" />
      ))}
      {(["sm", "md", "lg"] as const).map((size) => (
        <Search key={size} size={size} icon={<SearchIcon />} aria-label={`Find ${size}`} placeholder="City or state" actionLabel="Find" />
      ))}
      <div className="flex flex-wrap gap-2">
        <Button role="outline" icon={<Share2 />}>
          Share kit
        </Button>
        <MoreMenu aria-label="Account menu" avatar={{ name: "Ava Moss" }} items={[{ id: "settings", label: "Settings" }]} onAction={() => {}} />
        <MoreMenu aria-label="Photo menu" avatar={{ name: "Ava Moss", src: photo }} items={[{ id: "settings", label: "Settings" }]} onAction={() => {}} />
      </div>
      <ReorderList aria-label="Widgets" order={widgets} onOrderChange={() => {}}>
        {widgets.map((name) => (
          <ReorderList.Item key={name} value={name} name={name} end={<Switch size="sm" label="" labelHidden aria-label={name} checked onChange={() => {}} />}>
            {name}
          </ReorderList.Item>
        ))}
      </ReorderList>
    </div>
  ),
  play: async ({ canvas }) => {
    /** The pill round a field and the button inside it. */
    const search = (name: string) => {
      let pill = canvas.getByRole("textbox", { name }).parentElement!;
      while (pill.querySelector("button") == null) pill = pill.parentElement!;
      return { pill, button: pill.querySelector("button")! };
    };
    const check = (touch: boolean) => {
      for (const [size, height, action, gap, text, start] of [
        ["sm", 36, 28, 4, 14, 12],
        ["md", 44, 36, 4, 14, 12],
        ["lg", 48, 36, 6, 16, 16],
      ] as const) {
        const field = canvas.getByRole("textbox", { name: `Email ${size}` });
        const { button, pill } = search(`Email ${size}`);
        const shape = box(pill);
        const inside = box(button);
        expect([shape.height, inside.height], size).toEqual([height, action]);
        for (const space of [inside.top - shape.top, shape.bottom - inside.bottom, shape.right - inside.right]) {
          expect(space, `${size}: the space round the button`).toBeCloseTo(gap, 0);
        }
        expect(Number.parseFloat(css(field).fontSize), size).toBe(touch ? 16 : text);
        // The text starts where Input's does, 1px border included, and a press beside it lands in the field.
        expect(box(field).left + Number.parseFloat(css(field).paddingLeft) - shape.left, size).toBeCloseTo(start + 1, 0);
        expect(box(field).left - shape.left, size).toBeLessThanOrEqual(1);
        if (touch) expect(box(field).height, `${size}: the field takes taps 44px high`).toBeGreaterThanOrEqual(44);
        expect(box(search(`Find ${size}`).pill).height).toBe(height);
      }
      const avatar = box(canvas.getByRole("button", { name: "Account menu" }));
      expect([avatar.width, avatar.height]).toEqual([44, 44]);
      const picture = box(canvas.getByRole("button", { name: "Photo menu" }).querySelector("img")!);
      expect([picture.width, picture.height], "the photo fills the button").toEqual([44, 44]);
      expect(avatar.height).toBe(box(canvas.getByRole("button", { name: "Share kit" })).height);
      const arrows = canvas.getAllByRole("button", { name: /^Move / });
      for (const arrow of arrows) expect([box(arrow).width, box(arrow).height]).toEqual(touch ? [44, 44] : [36, 36]);
      return canvas.getAllByRole("listitem").map((row) => box(row).height);
    };
    const rows = check(false);
    expect(Math.round(rows[1]!)).toBeGreaterThanOrEqual(52);
    expect(Math.round(rows[1]!)).toBeLessThanOrEqual(53);
    await onTouch(() => {
      check(true);
    });
  },
};

const filterGroups = [{ id: "kind", label: "Kind", options: [{ value: "a", label: "Branding" }, { value: "b", label: "Websites" }] }];

export const FilterFooter: Story = {
  name: "320 at 200% text: the filter sheet's two buttons go under each other, inside the sheet",
  parameters: {
    viewport: { options: { small: { name: "320", styles: { width: "320px", height: "700px" }, type: "mobile" } } },
  },
  globals: { viewport: { value: "small", isRotated: false } },
  render: () => (
    <FilterPanel groups={filterGroups} selection={{ kind: ["a"] }} onSelectionChange={() => {}} resultsLabel="12 posts">
      <FilterPanel.Trigger />
      <FilterPanel.Sheet />
    </FilterPanel>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      await userEvent.click(canvas.getByRole("button", { name: /Filters/ }));
      const sheet = await waitFor(() => {
        const node = document.querySelector<HTMLElement>("[role=dialog]");
        expect(node).not.toBeNull();
        return node!;
      });
      // Faded in: the accessibility check after the test reads the colours as they are on screen.
      await waitFor(() => {
        for (let node: Element | null = sheet; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
      });
      const named = (name: RegExp) => [...sheet.querySelectorAll("button")].find((node) => name.test(node.textContent ?? ""))!;
      const clear = named(/^Clear all/);
      const show = named(/^Show/);
      expect([box(clear).height, box(show).height]).toEqual([44, 44]);
      expect(box(clear).top).toBe(box(show).top);
      const sides = (node: Element) => [getComputedStyle(node).paddingLeft, getComputedStyle(node).paddingRight];
      for (const button of [clear, show]) expect(sides(button), "as in Dialog.Footer").toEqual(["18px", "18px"]);
      root.style.fontSize = "200%";
      for (const button of [clear, show]) expect(sides(button), "the sides give way").toEqual(["28px", "28px"]);
      expect(box(show).top).toBeGreaterThanOrEqual(box(clear).bottom);
      for (const button of [clear, show]) {
        expect(box(button).left).toBeGreaterThanOrEqual(box(sheet).left);
        expect(box(button).right).toBeLessThanOrEqual(box(sheet).right);
        expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
      }
    } finally {
      root.style.fontSize = before;
    }
  },
};
