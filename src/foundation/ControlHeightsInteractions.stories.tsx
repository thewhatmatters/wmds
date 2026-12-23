import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { expect } from "storybook/test";
import { Button, type ButtonSize } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { Select } from "../components/molecules/Select/Select";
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
        else expect(area.width, name).toBeLessThanOrEqual(drawn[index][0] + 2);
      });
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
