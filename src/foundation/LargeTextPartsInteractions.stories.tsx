import { useLayoutEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { renderToString } from "react-dom/server";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "../components/atoms/Badge/Badge";
import { Card } from "../components/molecules/Card/Card";
import { CodeInput } from "../components/molecules/CodeInput/CodeInput";
import { CopyField, copyFieldFallbackHint } from "../components/molecules/CopyField/CopyField";
import { Field } from "../components/molecules/Field/Field";
import {
  SelectableCard,
  type SelectableCardAppearance,
} from "../components/molecules/SelectableCard/SelectableCard";
import {
  SegmentedControl,
  type SegmentedControlLayout,
  type SegmentedControlSize,
} from "../components/molecules/SegmentedControl/SegmentedControl";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { ChartCalendarHeatmap } from "../components/organisms/Chart/ChartCalendarHeatmap";
import { phoneScrollbars } from "./phoneScrollbars";

/**
 * 200% text (a 32px root) at 320 and 390: every part shows whole, inside its column. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Parts at 200% text",
  tags: ["test", "!dev", "!autodocs"],
  beforeEach: phoneScrollbars,
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        phone320: { name: "Phone 320", styles: { width: "320px", height: "640px" }, type: "mobile" },
        phone390: { name: "Phone 390", styles: { width: "390px", height: "844px" }, type: "mobile" },
      },
    },
  },
  globals: { viewport: { value: "phone320", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const at390 = { viewport: { value: "phone390", isRotated: false } };

function LargeText({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <>{children}</>;
}

/** The lines of the text in `host`, as rects. */
function textRects(host: Node): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(host);
  return [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
}

const rowsOf = (elements: Element[]) => new Set(elements.map((element) => Math.round(element.getBoundingClientRect().top))).size;

function expectInside(outer: Element, inner: DOMRect, what: string) {
  const box = outer.getBoundingClientRect();
  expect(inner.left, `${what}: left`).toBeGreaterThanOrEqual(box.left - 0.5);
  expect(inner.right, `${what}: right`).toBeLessThanOrEqual(box.right + 0.5);
}

/** Every cell is whole, on top at its centre, and its digit keeps 8px on both sides. */
function expectWholeCells(field: Element, count: number) {
  const cells = [...field.querySelectorAll<HTMLElement>("[data-code-cell]")];
  expect(cells).toHaveLength(count);
  for (const cell of cells) {
    const box = cell.getBoundingClientRect();
    expectInside(cell.closest("[data-code-group]")!, box, `cell ${cell.dataset.codeCell}`);
    expectInside(field, box, `cell ${cell.dataset.codeCell} in the field`);
    const [digit] = textRects(cell);
    expect(digit.left - box.left, "room before the digit").toBeGreaterThanOrEqual(7.5);
    expect(box.right - digit.right, "room after the digit").toBeGreaterThanOrEqual(7.5);
  }
  return cells;
}

const codes: { name: string; length: number; groups?: number[]; rows: (width: number) => number }[] = [
  { name: "3 and 3", length: 6, groups: [3, 3], rows: () => 2 },
  { name: "6", length: 6, rows: () => 2 },
  { name: "4", length: 4, rows: () => 1 },
  { name: "5", length: 5, rows: (width) => (width < 390 ? 2 : 1) },
  { name: "7", length: 7, rows: () => 2 },
  { name: "8", length: 8, rows: () => 2 },
  { name: "4 and 4", length: 8, groups: [4, 4], rows: () => 2 },
];

function Codes() {
  return (
    <LargeText>
      <div className="flex flex-col gap-6">
        {codes.map(({ name, length, groups }) => (
          <Field key={name} label={name}>
            <CodeInput length={length} groups={groups} defaultValue={"48291305".slice(0, length)} />
          </Field>
        ))}
      </div>
    </LargeText>
  );
}

const codeFieldsWhole: Story["play"] = async ({ canvasElement }) => {
  const fields = [...canvasElement.querySelectorAll("[data-code-row]")];
  expect(fields).toHaveLength(codes.length);
  await waitFor(() => {
    fields.forEach((field, index) => {
      const { name, length } = codes[index];
      const rows = codes[index].rows(window.innerWidth);
      const cells = expectWholeCells(field, length);
      expect(rowsOf(cells), `${name}: rows`).toBe(rows);
      if (rows === 2) {
        const first = cells.filter((cell) => cell.getBoundingClientRect().top === cells[0].getBoundingClientRect().top);
        expect(first, `${name}: cells on the first row`).toHaveLength(Math.ceil(length / 2));
      }
      // One input over all of it.
      const inputs = field.querySelectorAll("input");
      expect(inputs).toHaveLength(1);
      expect(inputs[0].getBoundingClientRect().height).toBeCloseTo(field.getBoundingClientRect().height, 0);
    });
  });
};

export const CodeCells320: Story = {
  name: "CodeInput at 320: every cell shows, two rows when one is too narrow, one input over them",
  render: () => <Codes />,
  play: codeFieldsWhole,
};

export const CodeCells390: Story = {
  name: "CodeInput at 390: every cell shows, two rows when one is too narrow, one input over them",
  globals: at390,
  render: () => <Codes />,
  play: codeFieldsWhole,
};

export const CodeTyping: Story = {
  name: "CodeInput in two rows: typing, pasting and the arrow keys run on across the rows",
  render: () => (
    <LargeText>
      <CodeInput groups={[3, 3]} aria-label="Sign-in code, 6 digits" />
    </LargeText>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole<HTMLInputElement>("textbox", { name: "Sign-in code, 6 digits" });
    const cells = () => [...canvasElement.querySelectorAll("[data-code-cell]")];
    const active = () => cells().findIndex((cell) => cell.hasAttribute("data-active"));
    await userEvent.click(input);
    await userEvent.keyboard("482");
    // The next digit's cell is the first on the second row.
    await waitFor(() => expect(active()).toBe(3));
    expect(cells()[3].getBoundingClientRect().top).toBeGreaterThan(cells()[2].getBoundingClientRect().top);
    await userEvent.keyboard("913");
    expect(cells().map((cell) => cell.textContent)).toEqual(["4", "8", "2", "9", "1", "3"]);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    await waitFor(() => expect(active()).toBe(2));
    input.select();
    await userEvent.paste("123 456");
    expect(input.value).toBe("123456");
    expect(cells().map((cell) => cell.textContent)).toEqual(["1", "2", "3", "4", "5", "6"]);
  },
};

export const CodeBeforeScripts: Story = {
  name: "CodeInput before the page's scripts: the cells show whole, and the plain field shows the whole code",
  render: () => (
    <LargeText>
      <div className="flex flex-col gap-6">
        {[6, 8].map((length) => (
          <div
            key={length}
            dangerouslySetInnerHTML={{
              __html:
                renderToString(<CodeInput length={length} groups={[length / 2, length / 2]} aria-label={`Empty ${length}`} />) +
                renderToString(
                  <CodeInput
                    length={length}
                    groups={[length / 2, length / 2]}
                    aria-label={`Filled ${length}`}
                    defaultValue={"48291305".slice(0, length)}
                  />,
                ),
            }}
          />
        ))}
      </div>
    </LargeText>
  ),
  play: async ({ canvas }) => {
    for (const length of [6, 8]) {
      const empty = canvas.getByRole("textbox", { name: `Empty ${length}` }).parentElement!;
      const cells = [...empty.querySelectorAll("[data-code-cell]")];
      expect(cells).toHaveLength(length);
      expect(rowsOf(cells)).toBe(2);
      for (const cell of cells) expectInside(empty, cell.getBoundingClientRect(), "cell");
      const filled = canvas.getByRole<HTMLInputElement>("textbox", { name: `Filled ${length}` });
      expect(getComputedStyle(filled.parentElement!.querySelector("[data-code-cells]")!).visibility).toBe("hidden");
      expect(filled.scrollWidth, "the code is not cut").toBeLessThanOrEqual(filled.clientWidth);
    }
  },
};

function Segments({
  label,
  options,
  size = "xs",
  layout,
}: {
  label: string;
  options: string[];
  size?: SegmentedControlSize;
  layout?: SegmentedControlLayout;
}) {
  const [value, setValue] = useState(options[0]);
  return (
    <SegmentedControl aria-label={label} size={size} layout={layout} value={value} onValueChange={setValue}>
      {options.map((option) => (
        <SegmentedControl.Item key={option} value={option}>
          {option}
        </SegmentedControl.Item>
      ))}
    </SegmentedControl>
  );
}

const bands = [
  { label: "Range", options: ["7d", "30d", "90d", "1y"] },
  { label: "View", options: ["Chart", "Table"] },
  { label: "Measure", options: ["Reach", "Saves", "Shares"] },
];

function SegmentedBands() {
  return (
    <LargeText>
      <div className="-mx-4 flex flex-col gap-6">
        {bands.map(({ label, options }) => (
          <Card key={label} variant="band">
            <Card.Header title={label} end={<Segments label={label} options={options} />} />
            <Card.Inset>{label}</Card.Inset>
          </Card>
        ))}
        <Segments label="On the page" size="sm" options={["Fresh start", "Refresh it"]} />
        <Segments label="Stretched" size="sm" layout="stretch" options={["Overview", "Breakdown"]} />
      </div>
    </LargeText>
  );
}

const fitOf = (group: HTMLElement) => group.dataset.fit ?? "row";

/** Every segment is inside the control and the control inside its place; every label is whole; stacked rows are 44px. */
function expectWholeSegments(group: HTMLElement) {
  const name = group.getAttribute("aria-label") ?? "";
  expectInside(document.body, group.getBoundingClientRect(), name);
  const card = group.closest("[data-card-band-header]");
  if (card != null) expectInside(card, group.getBoundingClientRect(), `${name} in the band`);
  const segments = [...group.querySelectorAll<HTMLElement>("[role='radio']")];
  for (const segment of segments) {
    expectInside(group, segment.getBoundingClientRect(), segment.textContent ?? "");
    for (const line of textRects(segment)) expectInside(segment, line, `${segment.textContent} text`);
    if (fitOf(group) === "stacked") {
      const box = segment.getBoundingClientRect();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width, "full width").toBeCloseTo(group.clientWidth - 2 * parseFloat(getComputedStyle(group).paddingLeft), 0);
    }
  }
  expect(rowsOf(segments), `${name}: rows`).toBe(fitOf(group) === "stacked" ? segments.length : 1);
}

const segmentsWhole =
  (fits: Record<string, string>): Story["play"] =>
  async ({ canvas }) => {
    await waitFor(() => {
      for (const [name, fit] of Object.entries(fits)) {
        const group = canvas.getByRole("radiogroup", { name });
        expect(fitOf(group), name).toBe(fit);
        expectWholeSegments(group);
      }
    });
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    // The highlight is on the selected segment, and the arrow keys walk the options in both shapes.
    const user = userEvent.setup();
    for (const name of ["Range", "Measure"]) {
      const group = canvas.getByRole("radiogroup", { name });
      const segments = [...group.querySelectorAll<HTMLElement>("[role='radio']")];
      segments[0].focus();
      await user.keyboard("{ArrowDown}");
      expect(segments[1]).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(segments[2]).toHaveAttribute("aria-checked", "true");
      await waitFor(() => {
        const thumb = group.querySelector("[role='radio'] > span[aria-hidden]")!.getBoundingClientRect();
        const box = segments[2].getBoundingClientRect();
        for (const side of ["left", "top", "width", "height"] as const) expect(thumb[side]).toBeCloseTo(box[side], 0);
      });
    }
  };

export const Segmented320: Story = {
  name: "SegmentedControl at 320: 8px sides first, then one option per row, inside the card's band",
  render: () => <SegmentedBands />,
  play: segmentsWhole({ Range: "tight", View: "row", Measure: "stacked", "On the page": "stacked", Stretched: "stacked" }),
};

export const Segmented390: Story = {
  name: "SegmentedControl at 390: 8px sides first, then one option per row, inside the card's band",
  globals: at390,
  render: () => <SegmentedBands />,
  play: segmentsWhole({ Range: "tight", View: "row", Measure: "tight", "On the page": "tight", Stretched: "tight" }),
};

export const SegmentedResizes: Story = {
  name: "SegmentedControl follows its place both ways, and is untouched at normal text",
  render: () => (
    <div data-testid="place" className="w-[288px]">
      <Segments label="Measure" options={["Reach", "Saves", "Shares"]} />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Measure" });
    const place = canvas.getByTestId("place");
    const atRest = group.getBoundingClientRect().width;
    expect(fitOf(group)).toBe("row");
    place.style.width = `${atRest - 6}px`;
    await waitFor(() => expect(fitOf(group)).toBe("tight"));
    expectWholeSegments(group);
    place.style.width = `${atRest - 40}px`;
    await waitFor(() => expect(fitOf(group)).toBe("stacked"));
    expectWholeSegments(group);
    place.style.width = "288px";
    await waitFor(() => expect(fitOf(group)).toBe("row"));
    expect(group.getBoundingClientRect().width).toBeCloseTo(atRest, 1);
  },
};

const kitLink = "pitchkit.so/maya-okafor";

function CopyFields() {
  return (
    <LargeText>
      <CopyField label="Kit link" value={kitLink} copyLabel="Copy link" />
    </LargeText>
  );
}

const copyFieldWhole: Story["play"] = async ({ canvas }) => {
  const field = canvas.getByRole<HTMLInputElement>("textbox", { name: "Kit link" });
  const button = canvas.getByRole("button", { name: "Copy link" });
  const shell = button.parentElement!;
  const lines = shell.querySelector<HTMLElement>("[data-slot='copy-field-lines']")!;
  await waitFor(() => {
    expect(shell.dataset.fit).toBe("stacked");
    expectInside(document.body, shell.getBoundingClientRect(), "field");
    expect(lines.textContent).toBe(kitLink);
    const drawn = textRects(lines);
    for (const line of drawn) expectInside(shell, line, "address");
    // The button is under the last line, at the full width inside the pill's 8px.
    const box = button.getBoundingClientRect();
    expect(box.top).toBeGreaterThanOrEqual(Math.max(...drawn.map((line) => line.bottom)));
    const style = getComputedStyle(shell);
    expect(box.width).toBeCloseTo(shell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), 0);
    for (const line of textRects(button)) expectInside(button, line, "button label");
  });
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);

  // Still one field: a press on the drawn address focuses it and selects all of it, and the lines show it.
  const { left, top } = textRects(lines)[0];
  expect(document.elementFromPoint(left + 4, top + 4)).toBe(field);
  field.focus();
  const selected = () => field.value.slice(field.selectionStart!, field.selectionEnd!);
  expect(field).toHaveFocus();
  expect(selected()).toBe(kitLink);
  const ink = lines.firstElementChild!;
  expect(getComputedStyle(ink).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  field.blur();
  expect(getComputedStyle(ink).backgroundColor).toBe("rgba(0, 0, 0, 0)");

  // The clipboard refuses: the field is selected and the hint shows.
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  const execCommand = document.execCommand;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
  document.execCommand = () => false;
  try {
    await userEvent.click(button);
    expect(await canvas.findByText(copyFieldFallbackHint)).toBeVisible();
    expect(field).toHaveFocus();
    expect(selected()).toBe(kitLink);
  } finally {
    document.execCommand = execCommand;
    if (original != null) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  }
};

export const CopyField320: Story = {
  name: "CopyField at 320: the whole address, the button under it",
  render: () => <CopyFields />,
  play: copyFieldWhole,
};

export const CopyField390: Story = {
  name: "CopyField at 390: the whole address, the button under it",
  globals: at390,
  render: () => <CopyFields />,
  play: copyFieldWhole,
};

export const CopyFieldFollowsItsPlace: Story = {
  name: "CopyField follows its place both ways; a value that is whole beside its button stays there",
  render: () => (
    <div className="flex flex-col gap-6">
      <div data-testid="place" className="w-[288px]">
        <CopyField label="Kit link" value={kitLink} copyLabel="Copy link" />
      </div>
      <div className="w-[200px]">
        <CopyField label="Short code" value="MAYA" copyLabel="Copy" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const shellOf = (name: string) => canvas.getByRole("button", { name }).parentElement!;
    const place = canvas.getByTestId("place");
    expect(shellOf("Copy").dataset.fit).toBeUndefined();
    expect(canvas.getByRole("textbox", { name: "Short code" }).clientWidth).toBeLessThan(128);
    expect(shellOf("Copy link").dataset.fit).toBeUndefined();
    place.style.width = "200px";
    await waitFor(() => expect(shellOf("Copy link").dataset.fit).toBe("stacked"));
    place.style.width = "288px";
    await waitFor(() => expect(shellOf("Copy link").dataset.fit).toBeUndefined());
  },
};

const ranges = [
  { value: "7d", full: "7 days", short: "7d" },
  { value: "30d", full: "30 days", short: "30d" },
  { value: "90d", full: "90 days", short: "90d" },
  { value: "year", full: "Year", short: "1y" },
];

/** A dashboard's range switch: the page's 16px margins, short labels drawn in a narrow column, full ones as the names. */
function RangePage() {
  const [range, setRange] = useState("30d");
  return (
    <LargeText>
      <main className="absolute inset-x-0 top-0 px-[16px] py-4">
        <div className="@container w-full min-w-0" data-testid="range">
          <SegmentedControl aria-label="Date range" size="xs" value={range} onValueChange={setRange}>
            {ranges.map(({ value, full, short }) => (
              <SegmentedControl.Item key={value} value={value}>
                <span className="sr-only">{full}</span>
                <span aria-hidden>{short}</span>
              </SegmentedControl.Item>
            ))}
          </SegmentedControl>
        </div>
      </main>
    </LargeText>
  );
}

const rangeInsideMargins: Story["play"] = async ({ canvas }) => {
  const place = canvas.getByTestId("range");
  const track = canvas.getByRole("radiogroup", { name: "Date range" });
  await waitFor(() => {
    expect(place.getBoundingClientRect().left).toBe(16);
    expect(place.getBoundingClientRect().right).toBe(window.innerWidth - 16);
    expectInside(place, track.getBoundingClientRect(), "switch");
    for (const segment of canvas.getAllByRole("radio")) {
      expectInside(track, segment.getBoundingClientRect(), segment.textContent ?? "");
      expect(segment.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
    expect(document.documentElement.scrollWidth).toBe(window.innerWidth);
  });
  expect(rowsOf(canvas.getAllByRole("radio"))).toBe(1);
};

export const RangeSwitch320: Story = {
  name: "SegmentedControl at 320: 7d to 1y inside 16px page margins, the page doesn't scroll sideways",
  render: () => <RangePage />,
  play: rangeInsideMargins,
};

export const RangeSwitch390: Story = {
  name: "SegmentedControl at 390: 7d to 1y inside 16px page margins",
  globals: at390,
  render: () => <RangePage />,
  play: rangeInsideMargins,
};

const posts = [
  { value: "a", title: "8.4K reached", description: "612 likes, 41 comments", meta: "Reel · Dec\u00a016" },
  { value: "b", title: "115.4K reached", description: "1.2K likes, 86 comments", meta: "Feed post · Dec\u00a09" },
];

function PostPicker({ appearance }: { appearance: SelectableCardAppearance }) {
  const [picks, setPicks] = useState(["a"]);
  return (
    <SelectableCard.Group
      label={`Your posts, ${appearance}`}
      layout="responsive"
      appearance={appearance}
      mediaSize="lg"
      markSize="lg"
      numbered
      values={picks}
      onValuesChange={setPicks}
    >
      {posts.map((post) => (
        <SelectableCard key={post.value} {...post} media={<img src="/sample/media-dish.svg" alt="" />} />
      ))}
    </SelectableCard.Group>
  );
}

function PostPickers() {
  return (
    <LargeText>
      <div className="-mx-2 flex flex-col gap-8">
        <PostPicker appearance="flush" />
        <PostPicker appearance="cards" />
      </div>
    </LargeText>
  );
}

const postRowsWhole: Story["play"] = async ({ canvas, canvasElement }) => {
  const rows = [...canvasElement.querySelectorAll<HTMLElement>("label")];
  expect(rows).toHaveLength(4);
  await waitFor(() => {
    for (const row of rows) {
      const box = (slot: string) => row.querySelector(slot)!.getBoundingClientRect();
      const picture = box("[data-slot='selectable-card-media']");
      const mark = box("[data-mark-size] > *");
      const text = row.querySelector("[data-slot='selectable-card-text']")!;
      const style = getComputedStyle(row);
      const start = row.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
      const end = row.getBoundingClientRect().right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
      // Picture at the start, circle at the end, on one centre line, at their own sizes.
      expect(picture.left).toBeCloseTo(start, 0);
      expect(mark.right).toBeCloseTo(end, 0);
      expect(mark.top + mark.height / 2).toBeCloseTo(picture.top + picture.height / 2, 0);
      expect([picture.width, picture.height, mark.width, mark.height]).toEqual([120, 120, 56, 56]);
      // The text under them, 0.75rem down, at the full width; every line inside the row.
      const words = text.getBoundingClientRect();
      expect(words.top - picture.bottom).toBeCloseTo(24, 0);
      expect(words.left).toBeCloseTo(start, 0);
      expect(words.right).toBeCloseTo(end, 0);
      for (const line of textRects(text)) expectInside(row, line, "text");
    }
  });
  // The text, the circle and the room between are one target.
  const second = canvas.getAllByRole("checkbox", { name: "115.4K reached" })[0];
  const row = second.closest("label")!;
  await userEvent.click(row.querySelector("[data-slot='selectable-card-meta']")!);
  expect(second).toBeChecked();
  const { left, width } = row.getBoundingClientRect();
  const picture = row.querySelector("[data-slot='selectable-card-media']")!.getBoundingClientRect();
  row.scrollIntoView({ block: "center" });
  const y = row.querySelector("[data-slot='selectable-card-media']")!.getBoundingClientRect().top + picture.height / 2;
  expect(document.elementFromPoint(left + width * 0.6, y)?.closest("label")).toBe(row);
};

export const PostRows320: Story = {
  name: "SelectableCard rows at 320: picture and circle on the first line, the text under them",
  render: () => <PostPickers />,
  play: postRowsWhole,
};

export const PostRows390: Story = {
  name: "SelectableCard rows at 390: picture and circle on the first line, the text under them",
  globals: at390,
  render: () => <PostPickers />,
  play: postRowsWhole,
};

function StatusPills() {
  return (
    <LargeText>
      <div className="flex w-full flex-col items-start gap-4">
        {(["sm", "md"] as const).map((size) => (
          <Badge key={size} status="active" dot size={size} wrap>
            Live, updated 2 hours ago
          </Badge>
        ))}
        <Badge status="idle" dot wrap>
          Not connected yet, 14 days left
        </Badge>
        <Badge status="success" dot wrap>
          Live
        </Badge>
        <Badge status="success" dot>
          Live
        </Badge>
      </div>
    </LargeText>
  );
}

const statusPillsWhole: Story["play"] = async ({ canvasElement }) => {
  const pills = [...canvasElement.querySelectorAll<HTMLElement>("[data-pattern='status']")];
  await waitFor(() => {
    for (const pill of pills.slice(0, 3)) {
      const text = pill.lastElementChild!;
      const lines = textRects(text);
      const box = pill.getBoundingClientRect();
      expectInside(pill.parentElement!, box, "pill");
      expect(new Set(lines.map((line) => Math.round(line.top))).size).toBeGreaterThan(1);
      for (const line of lines) {
        expectInside(pill, line, "line");
        expect(line.top).toBeGreaterThanOrEqual(box.top);
        expect(line.bottom).toBeLessThanOrEqual(box.bottom);
      }
      // The dot is beside the first line, not the middle of the pill.
      const dot = pill.querySelector("[aria-hidden]")!.getBoundingClientRect();
      const first = lines[0];
      expect(Math.abs(dot.top + dot.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1.5);
      expect(dot.right).toBeLessThanOrEqual(first.left);
    }
  });
  // A label that fits is the same pill with and without `wrap`.
  const [wrapped, plain] = pills.slice(3).map((pill) => pill.getBoundingClientRect());
  expect([wrapped.width, wrapped.height]).toEqual([plain.width, plain.height]);
  expect(parseFloat(getComputedStyle(pills[3]).borderTopLeftRadius)).toBeGreaterThanOrEqual(wrapped.height / 2);
};

export const StatusPill320: Story = {
  name: "Badge status pill at 320: a long label wraps inside, the dot beside the first line",
  render: () => <StatusPills />,
  play: statusPillsWhole,
};

export const StatusPill390: Story = {
  name: "Badge status pill at 390: a long label wraps inside, the dot beside the first line",
  globals: at390,
  render: () => <StatusPills />,
  play: statusPillsWhole,
};

/** One value a day for `weeks` weeks up to 23 Dec 2026. */
const daysFor = (weeks: number) =>
  Array.from({ length: weeks * 7 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 11, 23 - index)).toISOString().slice(0, 10),
    value: index % 5,
  })).reverse();

/** The number of weeks sets the room between months, so a run of them holds pairs that nearly touch. */
const calendarWeeks = [18, 20, 22, 23, 24, 25, 26, 27, 30, 34];

function Calendars() {
  return (
    <LargeText>
      <div className="flex flex-col gap-8">
        {calendarWeeks.map((weeks) => (
          <ChartCalendarHeatmap
            key={weeks}
            aria-label={`Posts per day, ${weeks} weeks`}
            days={daysFor(weeks)}
            locale="en-US"
            dayLabel={(day) => `${day.value} posts`}
            levelLabels={["None", "1", "2", "3", "4 or more"]}
          />
        ))}
      </div>
    </LargeText>
  );
}

const monthsApart: Story["play"] = async ({ canvasElement }) => {
  const rows = () =>
    [...canvasElement.querySelectorAll<HTMLElement>("[aria-hidden]")].filter(
      (row) => row.children.length > 1 && [...row.children].every((label) => /^[A-Z][a-z]{2}$/.test(label.textContent ?? "")),
    );
  await waitFor(() => {
    expect(rows()).toHaveLength(calendarWeeks.length);
    for (const row of rows()) {
      const quarter = parseFloat(getComputedStyle(row).fontSize) / 4;
      expect(quarter).toBe(6);
      const shown = [...row.children].filter((label) => getComputedStyle(label).visibility !== "hidden");
      expect(shown.length).toBeGreaterThan(1);
      const boxes = shown.map((label) => label.getBoundingClientRect()).sort((a, b) => a.left - b.left);
      boxes.slice(1).forEach((box, index) => expect(box.left - boxes[index].right).toBeGreaterThanOrEqual(quarter - 0.01));
    }
  });
};

export const CalendarMonths320: Story = {
  name: "CalendarHeatmap at 320: month names keep a quarter of their size between them",
  render: () => <Calendars />,
  play: monthsApart,
};

export const CalendarMonths390: Story = {
  name: "CalendarHeatmap at 390: month names keep a quarter of their size between them",
  globals: at390,
  render: () => <Calendars />,
  play: monthsApart,
};

function DeleteDialog({ loadingLabel }: { loadingLabel?: string }) {
  return (
    <LargeText>
      <AlertDialog
        open
        onOpenChange={() => {}}
        title="Delete this version?"
        description="You can't get it back."
        confirmLabel="Delete"
        confirmRole="destructive"
        confirmStatus="loading"
        confirmLoadingLabel={loadingLabel}
        onConfirm={() => {}}
      />
    </LargeText>
  );
}

const confirmSays = (words: string): Story["play"] => async () => {
  await waitFor(() => {
    const dialog = document.querySelector<HTMLElement>("[role='alertdialog']")!;
    const confirm = within(dialog).getByRole("button", { name: words });
    expectInside(dialog, confirm.getBoundingClientRect(), "confirm");
    // Settled, so the contrast check reads the dialog and not its fade.
    for (let node: HTMLElement | null = confirm; node != null; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  });
};

export const ConfirmLoading320: Story = {
  name: "AlertDialog at 320: the confirm says what it is doing",
  render: () => <DeleteDialog loadingLabel="Deleting…" />,
  play: confirmSays("Deleting…"),
};

export const ConfirmLoading390: Story = {
  name: "AlertDialog at 390: the confirm says what it is doing",
  globals: at390,
  render: () => <DeleteDialog loadingLabel="Deleting…" />,
  play: confirmSays("Deleting…"),
};

export const ConfirmLoadingDefault: Story = {
  name: "AlertDialog without a loading label: Sending…, as before",
  render: () => <DeleteDialog />,
  play: confirmSays("Sending…"),
};
