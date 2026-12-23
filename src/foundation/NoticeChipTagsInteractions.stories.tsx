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

/** The rects of each word of `host`'s text, in order. */
function wordRects(host: Element) {
  const words: DOMRect[][] = [];
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
    const text = node as Text;
    for (const match of text.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      words.push([...range.getClientRects()].filter((rect) => rect.width > 0));
    }
  }
  return words;
}

async function at200(play: () => Promise<void>) {
  const root = document.documentElement;
  const before = root.style.fontSize;
  root.style.fontSize = "200%";
  try {
    await play();
  } finally {
    root.style.fontSize = before;
  }
}

function BeekeepingNotice({ dismissible = false, actions = false }: { dismissible?: boolean; actions?: boolean }) {
  return (
    <Notice
      tone="info"
      title="We don't have “Beekeeping” yet"
      dismissible={dismissible}
      action={
        actions ? (
          <>
            <Button role="outline" size="sm">
              Add Gardening
            </Button>
            <Button role="outline" size="sm">
              Add Food &amp; drink
            </Button>
          </>
        ) : undefined
      }
    >
      Pick one of the closest tags instead.
    </Notice>
  );
}

export const NoticeNarrowWithClose: Story = {
  name: "notice: 288px at 200% text — with a close the words go under the icon, so no word breaks; without one nothing changes",
  render: () => (
    <div className="flex flex-col gap-3">
      <div data-testid="closable" className="w-[288px]">
        <BeekeepingNotice dismissible />
      </div>
      <div data-testid="plain" className="w-[288px]">
        <BeekeepingNotice />
      </div>
    </div>
  ),
  play: async ({ canvas }) =>
    at200(async () => {
      const parts = (id: string) => {
        const root = canvas.getByTestId(id).firstElementChild as HTMLElement;
        return { root, icon: root.firstElementChild as HTMLElement, copy: root.querySelector<HTMLElement>(":scope > div:not(:first-child)")! };
      };
      await waitFor(() => {
        const closable = parts("closable");
        // Under the icon: the copy starts on the icon's line and below it.
        expect(closable.copy.getBoundingClientRect().top).toBeGreaterThanOrEqual(closable.icon.getBoundingClientRect().bottom);
        expect(Math.round(closable.copy.getBoundingClientRect().left)).toBe(Math.round(closable.icon.getBoundingClientRect().left));
        // Every word whole, on one line.
        for (const rects of wordRects(closable.copy)) expect(new Set(rects.map((rect) => Math.round(rect.top))).size).toBe(1);
        // Without a close the copy stays beside the icon.
        const plain = parts("plain");
        expect(plain.copy.getBoundingClientRect().left).toBeGreaterThan(plain.icon.getBoundingClientRect().right);
      });
    }),
};

export const NoticeButtonGrows: Story = {
  name: "notice: 166px at 200% text — a button whose label wraps grows with it",
  render: () => (
    <div data-testid="column" className="w-[166px]">
      <BeekeepingNotice actions />
    </div>
  ),
  play: async ({ canvas }) =>
    at200(async () => {
      await waitFor(() => {
        for (const button of canvas.getAllByRole("button", { name: /^Add/ })) {
          const box = button.getBoundingClientRect();
          const label = button.querySelector("span")!.getBoundingClientRect();
          expect(label.top, button.textContent ?? "").toBeGreaterThanOrEqual(box.top);
          expect(label.bottom, button.textContent ?? "").toBeLessThanOrEqual(box.bottom);
        }
        // One of them really wraps, so the check means something.
        const heights = canvas.getAllByRole("button", { name: /^Add/ }).map((b) => b.getBoundingClientRect().height);
        expect(Math.max(...heights)).toBeGreaterThan(72 + 0.5);
      });
    }),
};

/** Every line of the button's label inside the button's box (half a pixel of rounding), and 8px in from its sides. */
function expectLabelInside(button: HTMLElement) {
  const box = button.getBoundingClientRect();
  for (const rects of wordRects(button))
    for (const rect of rects) {
      expect(rect.left, `${button.textContent}: left`).toBeGreaterThanOrEqual(box.left + 8 - 0.5);
      expect(rect.right, `${button.textContent}: right`).toBeLessThanOrEqual(box.right - 8 + 0.5);
    }
}

export const NoticeButtonLabelInside: Story = {
  name: "notice: 166px at 200% text — a word wider than its button takes the side padding down to 8px, then breaks; no label outside its button",
  render: () => (
    <div className="w-[166px]">
      <BeekeepingNotice actions />
    </div>
  ),
  play: async ({ canvas }) =>
    at200(async () => {
      await waitFor(() => {
        for (const button of canvas.getAllByRole("button", { name: /^Add/ })) expectLabelInside(button);
      });
    }),
};

export const ButtonPaddingGivesWay: Story = {
  name: "button: the side padding is the size's while the label fits, gives way to 8px before a word breaks, and breaks a word only when it is still too wide",
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <Button key={size} size={size} data-testid={`natural-${size}`}>
          Add Gardening
        </Button>
      ))}
      {/* "Gardening" (sm, 14px medium) is about 68px: it fits at 8px a side in 86px, not at 16px. */}
      {/* A parent that sets the button's width (a stretched column, as a narrow notice's actions). */}
      <div className="flex w-[86px] flex-col">
        <Button size="sm" data-testid="tight">
          Gardening
        </Button>
      </div>
      <div className="flex w-[48px] flex-col">
        <Button size="sm" data-testid="too-narrow">
          Gardening
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const pad = { xs: 14, sm: 16, md: 20, lg: 28 } as const;
    for (const size of ["xs", "sm", "md", "lg"] as const) {
      const button = canvas.getByTestId(`natural-${size}`);
      const box = button.getBoundingClientRect();
      const words = wordRects(button).flat();
      const left = Math.min(...words.map((rect) => rect.left));
      const right = Math.max(...words.map((rect) => rect.right));
      // The size's padding at both ends, and one line.
      expect(left - box.left, `${size}: start padding`).toBeCloseTo(pad[size], 0);
      expect(box.right - right, `${size}: end padding`).toBeCloseTo(pad[size], 0);
      expect(new Set(words.map((rect) => Math.round(rect.top))).size, `${size}: one line`).toBe(1);
    }
    const tight = canvas.getByTestId("tight");
    expectLabelInside(tight);
    // The padding gave way, the word did not break.
    for (const rects of wordRects(tight)) expect(new Set(rects.map((rect) => Math.round(rect.top))).size).toBe(1);
    expect(tight.getBoundingClientRect().width).toBeLessThanOrEqual(86 + 0.5);
    const narrow = canvas.getByTestId("too-narrow");
    expectLabelInside(narrow);
    expect(narrow.getBoundingClientRect().width).toBeLessThanOrEqual(48 + 0.5);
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
