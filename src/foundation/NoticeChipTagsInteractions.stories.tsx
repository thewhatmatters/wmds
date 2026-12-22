import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { useState } from "react";
import { Button } from "../components/atoms/Button/Button";
import { Chip } from "../components/molecules/Chip/Chip";
import { Notice } from "../components/molecules/Notice/Notice";

/** Notice actions at 200% text, and picked-tag chips. Run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Notice and Chip for tags",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoticeActionsAt200: Story = {
  name: "notice: at 200% text in a 358px column the actions take the full width and stay inside",
  render: () => (
    <div data-testid="column" className="w-[358px]">
      <Notice
        tone="info"
        title="We don't have “Beekeeping” yet"
        dismissible
        action={
          <>
            <Button role="outline" size="sm">
              Add Gardening
            </Button>
            <Button role="outline" size="sm">
              Add Food &amp; drink
            </Button>
          </>
        }
      >
        Pick one of the closest tags instead.
      </Notice>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    try {
      const column = canvas.getByTestId("column");
      // The column is fixed in px; double the text makes it narrow in rem.
      column.style.width = "358px";
      const notice = column.firstElementChild as HTMLElement;
      const icon = notice.firstElementChild as HTMLElement;
      await waitFor(() => {
        const box = notice.getBoundingClientRect();
        const inner = box.right - parseFloat(getComputedStyle(notice).paddingRight);
        for (const button of canvas.getAllByRole("button", { name: /^Add/ })) {
          expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(inner + 0.5);
        }
      });
      // The action row starts under the icon, not beside it.
      const row = canvas.getByRole("button", { name: "Add Gardening" }).parentElement!;
      await expect(Math.round(row.getBoundingClientRect().left)).toBe(Math.round(icon.getBoundingClientRect().left));
    } finally {
      root.style.fontSize = before;
    }
  },
};

export const NoticeCopyWidth: Story = {
  name: "notice: without a close or an icon the copy runs to the notice's edge (no empty column gap)",
  render: () => (
    <div className="flex w-[358px] flex-col gap-3">
      <div data-testid="plain">
        <Notice tone="info" title="Saved">
          Your changes are live.
        </Notice>
      </div>
      <div data-testid="bare">
        <Notice tone="neutral" icon={false} title="Saved">
          Your changes are live.
        </Notice>
      </div>
      <div data-testid="closable">
        <Notice tone="info" title="Saved" dismissible>
          Your changes are live.
        </Notice>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = (id: string) => {
      const root = canvas.getByTestId(id).firstElementChild!;
      const copy = root.querySelector(":scope > div")!;
      const r = root.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      // 16px padding plus the 1px border on each side.
      return { start: c.left - r.left, end: r.right - c.right };
    };
    const plain = box("plain");
    // Icon (22px) and one 12px gap before the copy; the copy ends on the padding.
    await expect(plain.start).toBeCloseTo(17 + 22 + 12, 0);
    await expect(plain.end).toBeCloseTo(17, 0);
    const bare = box("bare");
    await expect(bare.start).toBeCloseTo(17, 0);
    await expect(bare.end).toBeCloseTo(17, 0);
    const closable = box("closable");
    // The close (28px, pulled 4px into the padding) and its 12px gap.
    await expect(closable.end).toBeCloseTo(17 - 4 + 28 + 12, 0);
  },
};

export const NoticeActionsWide: Story = {
  name: "notice: wide, the actions line up with the copy",
  render: () => (
    <div className="w-[560px]">
      <Notice tone="info" title="Title" action={<Button size="sm">Act</Button>}>
        Body copy.
      </Notice>
    </div>
  ),
  play: async ({ canvas }) => {
    const copy = canvas.getByText("Title");
    const row = canvas.getByRole("button", { name: "Act" }).parentElement!;
    await expect(Math.round(row.getBoundingClientRect().left)).toBe(Math.round(copy.getBoundingClientRect().left));
  },
};

export const FilledTags: Story = {
  name: "chip: filled tags have the grey fill and no hairline; removeLabel names the ×; a wrapped label starts at the start",
  render: function FilledTagsRender() {
    const [tags, setTags] = useState(["Food", "Beekeeping", "Weeknight cooking under twenty dollars for two people"]);
    return (
      <div className="flex w-[260px] flex-wrap gap-2">
        {tags.map((tag) => (
          <Chip
            key={tag}
            size="sm"
            appearance="filled"
            removeLabel={tag === "Beekeeping" ? "Remove Beekeeping, waiting" : undefined}
            onRemove={() => setTags(tags.filter((item) => item !== tag))}
          >
            {tag === "Beekeeping" ? (
              <>
                Beekeeping <span>· Waiting</span>
              </>
            ) : (
              tag
            )}
          </Chip>
        ))}
        <Chip size="sm" onRemove={() => undefined}>
          Surface
        </Chip>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const food = canvas.getByText("Food").closest<HTMLElement>("[data-pattern]")!;
    const surface = canvas.getByText("Surface").closest<HTMLElement>("[data-pattern]")!;
    // No hairline: every shadow layer is transparent.
    const layers = getComputedStyle(food).boxShadow.match(/rgba?\([^)]*\)/g) ?? [];
    await expect(layers.every((layer) => /,\s*0\)$/.test(layer))).toBe(true);
    await expect(getComputedStyle(food).backgroundColor).not.toBe(getComputedStyle(surface).backgroundColor);
    const long = canvas.getByText(/Weeknight cooking/);
    await expect(getComputedStyle(long).textAlign).toBe("start");
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(20);
    await userEvent.click(canvas.getByRole("button", { name: "Remove Beekeeping, waiting" }));
    await waitFor(() => expect(canvas.queryByText("Beekeeping")).toBeNull());
  },
};
