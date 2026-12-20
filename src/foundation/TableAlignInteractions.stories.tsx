import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/atoms/Table/Table";

/** Table `align` on header cells: a head lines up with its column's cells. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Table align",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The box of an element's text, not of the cell around it. */
function textBox(element: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

export const HeadAlignMatchesCells: Story = {
  name: "TableHead align start, center and end set the head's text-align and line up with the cells",
  render: () => (
    <div className="w-[480px]">
      <Table aria-label="Posts">
        <TableHeader>
          <TableRow>
            <TableHead data-testid="head-default">Post</TableHead>
            <TableHead align="start" data-testid="head-start">Author</TableHead>
            <TableHead align="center" data-testid="head-center">Status</TableHead>
            <TableHead align="end" data-testid="head-end">Words</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Field notes</TableCell>
            <TableCell>Maya Chen</TableCell>
            <TableCell align="center" data-testid="cell-center">Draft</TableCell>
            <TableCell align="end" data-testid="cell-end">1,240</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvas }) => {
    const textAlign = (id: string) => getComputedStyle(canvas.getByTestId(id)).textAlign;
    expect(textAlign("head-default")).toBe("start");
    expect(textAlign("head-start")).toBe("start");
    expect(textAlign("head-center")).toBe("center");
    expect(textAlign("head-end")).toBe("end");

    // The end head's label ends where its column's figures end; the center head is centred over its cells.
    const headEnd = textBox(canvas.getByTestId("head-end"));
    const cellEnd = textBox(canvas.getByTestId("cell-end"));
    expect(Math.abs(headEnd.right - cellEnd.right)).toBeLessThanOrEqual(1);
    const headCenter = textBox(canvas.getByTestId("head-center"));
    const cellCenter = textBox(canvas.getByTestId("cell-center"));
    expect(Math.abs((headCenter.left + headCenter.right) / 2 - (cellCenter.left + cellCenter.right) / 2)).toBeLessThanOrEqual(1);
  },
};
