import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SlidersHorizontal } from "lucide-react";
import { expect, waitFor, within } from "storybook/test";
import { Sheet } from "../components/organisms/Sheet/Sheet";

/** A **Sheet**'s title on the line of its close button. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Sheet title",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
        small: { name: "320 × 400", styles: { width: "320px", height: "400px" }, type: "mobile" as const },
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type Content = Omit<ComponentProps<typeof Sheet.Content>, "title"> & { title: string };

const open = (content: Content) => () => (
  <Sheet open onOpenChange={() => {}}>
    <Sheet.Content {...content}>
      <p>Body</p>
    </Sheet.Content>
  </Sheet>
);

const middle = (box: DOMRect) => box.top + box.height / 2;

function parts(title: string) {
  const sheet = within(document.body).getByRole("dialog", { name: title });
  const heading = within(sheet).getByRole("heading", { name: title });
  const range = document.createRange();
  range.selectNodeContents(heading);
  return { sheet, heading, lines: [...range.getClientRects()], close: within(sheet).getByRole("button", { name: "Close sheet" }) };
}

/** Faded in, so the accessibility pass reads the real colours. */
const settled = (title: string) =>
  waitFor(() => {
    for (let node: HTMLElement | null = parts(title).sheet; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
  });

const onTheCloseLine = (content: Content, { lines = 1, text = "100%" } = {}): Story => ({
  globals: { viewport: { value: "phone", isRotated: false } },
  render: open(content),
  play: async () => {
    document.documentElement.style.fontSize = text;
    try {
      await waitFor(() => {
        const at = parts(content.title);
        expect(new Set(at.lines.map((line) => Math.round(line.top))).size).toBeGreaterThanOrEqual(lines);
        expect(Math.abs(middle(at.lines[0]!) - middle(at.close.getBoundingClientRect()))).toBeLessThan(1);
        const icon = at.sheet.querySelector("[data-icon]");
        if (icon != null) expect(Math.abs(middle(icon.getBoundingClientRect()) - middle(at.close.getBoundingClientRect()))).toBeLessThan(1);
      });
      await settled(content.title);
    } finally {
      document.documentElement.style.fontSize = "";
    }
  },
});

export const TitleAlone: Story = { name: "a title alone is on the close's line", ...onTheCloseLine({ title: "Sections" }) };
export const WithDescription: Story = {
  name: "end sheet: a title over a description is on the close's line",
  ...onTheCloseLine({ side: "end", title: "Settings", description: "Workspace preferences" }),
};
export const WithIcon: Story = {
  name: "a leading icon is on that line too",
  ...onTheCloseLine({ title: "Filters", description: "Refine the view.", headerStart: <SlidersHorizontal data-icon="" /> }),
};
export const Wraps: Story = {
  name: "at 200% text: the first line of a title that wraps is on the close's line",
  ...onTheCloseLine({ title: "Choose what your kit shows", description: "Change it at any time." }, { lines: 2, text: "200%" }),
};

/** The close has its strip over the title: the title starts right under it, with no room of its own. */
export const UnderTheStrip: Story = {
  name: "320 at 200% text: under the close's strip the title has no extra room",
  globals: { viewport: { value: "small", isRotated: false } },
  render: open({ title: "Connect Instagram and your live media kit is ready to send", description: "Connect once and your kit stays up to date." }),
  play: async () => {
    const title = "Connect Instagram and your live media kit is ready to send";
    document.documentElement.style.fontSize = "200%";
    try {
      await waitFor(() => {
        const { sheet, heading } = parts(title);
        expect(sheet.querySelector("[data-close-strip]")).not.toBeNull();
        expect(getComputedStyle(heading).paddingTop).toBe("0px");
      });
      await settled(title);
    } finally {
      document.documentElement.style.fontSize = "";
    }
  },
};
