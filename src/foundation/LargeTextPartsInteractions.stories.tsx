import { useLayoutEffect, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { renderToString } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { CodeInput } from "../components/molecules/CodeInput/CodeInput";
import { Field } from "../components/molecules/Field/Field";

/**
 * 200% text (a 32px root) at 320 and 390: every part shows whole, inside its column. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Parts at 200% text",
  tags: ["test", "!dev", "!autodocs"],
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
