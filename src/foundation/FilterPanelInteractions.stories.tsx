import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  FilteredIndex,
  sampleGroups,
  samplePosts,
  type FilterSelection,
} from "../guides/FilterPanel/FilterPanelExample";
import { FilterPanel } from "../components/organisms/FilterPanel/FilterPanel";

/**
 * Browser interaction tests for **Guides/Filter panel → Pattern — filtered index** — run via
 * `npm run test:interactions`. The side panel and the phone Sheet share the same filter state; the
 * test reaches whichever one is off screen at this width with a direct click.
 */
const meta = {
  title: "Internal/Interactions/Filter panel",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "fullscreen",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function postTitles(canvasElement: HTMLElement) {
  const list = within(canvasElement).queryByRole("list", { name: "Posts" });
  return list == null ? [] : within(list).getAllByRole("heading").map((heading) => heading.textContent);
}

export const PanelFiltersAndClears: Story = {
  name: "the side panel filters the list, counts, and clears",
  render: () => <FilteredIndex title="Blog" posts={samplePosts} groups={sampleGroups} />,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector<HTMLElement>("aside");
    if (panel == null) throw new Error("Filter panel is missing");
    const status = within(canvasElement).getByRole("status");
    expect(status).toHaveTextContent("4 posts");
    expect(postTitles(canvasElement)).toHaveLength(4);

    // Counts are read with the label; Clear all waits for a filter.
    const guides = within(panel).getByRole("checkbox", { name: "Guides (2 posts)", hidden: true });
    const clear = within(panel).getByRole("button", { name: "Clear all", hidden: true });
    expect(clear).toHaveAttribute("aria-disabled", "true");

    guides.click();
    await waitFor(() => {
      expect(guides).toBeChecked();
    });
    expect(status).toHaveTextContent("2 posts");
    expect(postTitles(canvasElement)).toEqual(["How we scope a brand sprint", "Writing briefs people finish reading"]);
    expect(clear).not.toHaveAttribute("aria-disabled");

    // Groups combine: Guides from 2025 matches nothing, and the empty slot takes the list's place.
    within(panel).getByRole("checkbox", { name: "2025 (1 post)", hidden: true }).click();
    await waitFor(() => {
      expect(status).toHaveTextContent("0 posts");
    });
    expect(postTitles(canvasElement)).toEqual([]);
    expect(within(canvasElement).getByText("No posts match these filters.")).toBeInTheDocument();

    clear.click();
    await waitFor(() => {
      expect(status).toHaveTextContent("4 posts");
    });
    expect(guides).not.toBeChecked();
    expect(clear).toHaveAttribute("aria-disabled", "true");

    // A collapsed group's options leave the tab order.
    const topic = within(panel).getByRole("button", { name: "Topic", hidden: true });
    topic.click();
    await waitFor(() => {
      expect(topic).toHaveAttribute("aria-expanded", "false");
    });
    const collapse = document.getElementById(topic.getAttribute("aria-controls") ?? "")?.parentElement;
    if (collapse == null) throw new Error("Topic panel is missing");
    await waitFor(() => {
      expect(getComputedStyle(collapse).visibility).toBe("hidden");
    });
  },
};

export const SheetFiltersOnPhones: Story = {
  name: "the Filters button opens the same groups in a Sheet",
  render: () => <FilteredIndex title="Blog" posts={samplePosts} groups={sampleGroups} />,
  play: async ({ canvasElement }) => {
    // Hidden from md up, where the side panel shows; the Sheet works at any width.
    const filters = [...canvasElement.querySelectorAll<HTMLButtonElement>("header button")].find((button) =>
      button.textContent?.startsWith("Filters"),
    );
    if (filters == null) throw new Error("Filters button is missing");
    filters.click();
    const sheet = await waitFor(() => within(document.body).getByRole("dialog", { name: "Filters" }));

    // A post can carry several topics: the brief is in Guides and in Notes.
    await userEvent.click(within(sheet).getByRole("checkbox", { name: "Notes (2 posts)" }));
    expect(within(sheet).getByRole("checkbox", { name: "Notes (2 posts)" })).toBeChecked();
    expect(within(canvasElement).getByRole("status")).toHaveTextContent("2 posts");
    // The page's Filters button shows how many filters are on.
    expect(filters).toHaveTextContent("1");

    await userEvent.click(within(sheet).getByRole("button", { name: "Show 2 posts" }));
    await waitFor(() => {
      expect(within(document.body).queryByRole("dialog", { name: "Filters" })).toBeNull();
    });
    expect(postTitles(canvasElement)).toEqual([
      "A design system that ships with the site",
      "Writing briefs people finish reading",
    ]);

    // The side panel holds the same selection.
    const panel = canvasElement.querySelector<HTMLElement>("aside");
    if (panel == null) throw new Error("Filter panel is missing");
    expect(within(panel).getByRole("checkbox", { name: "Notes (2 posts)", hidden: true })).toBeChecked();
  },
};

export const StartingSelection: Story = {
  name: "a starting selection opens the page filtered",
  render: () => (
    <FilteredIndex title="Blog" posts={samplePosts} groups={sampleGroups} defaultSelection={{ topic: ["notes"] }} />
  ),
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector<HTMLElement>("aside");
    if (panel == null) throw new Error("Filter panel is missing");
    expect(within(canvasElement).getByRole("status")).toHaveTextContent("2 posts");
    expect(within(panel).getByRole("checkbox", { name: "Notes (2 posts)", hidden: true })).toBeChecked();
    expect(postTitles(canvasElement)).toEqual([
      "A design system that ships with the site",
      "Writing briefs people finish reading",
    ]);
    // It is only where the page starts: Clear all still clears it.
    within(panel).getByRole("button", { name: "Clear all", hidden: true }).click();
    await waitFor(() => {
      expect(within(canvasElement).getByRole("status")).toHaveTextContent("4 posts");
    });
  },
};

const onSelectionChange = fn();

/** The app holds the filters — as a page would in its URL. */
function ControlledIndex() {
  const [selection, setSelection] = useState<FilterSelection>({ topic: ["guides"] });
  return (
    <FilteredIndex
      title="Blog"
      posts={samplePosts}
      groups={sampleGroups}
      selection={selection}
      onSelectionChange={(next) => {
        onSelectionChange(next);
        setSelection(next);
      }}
    />
  );
}

export const ControlledSelection: Story = {
  name: "a controlled selection reports every change",
  render: () => <ControlledIndex />,
  play: async ({ canvasElement }) => {
    onSelectionChange.mockClear();
    const panel = canvasElement.querySelector<HTMLElement>("aside");
    if (panel == null) throw new Error("Filter panel is missing");
    expect(within(canvasElement).getByRole("status")).toHaveTextContent("2 posts");
    within(panel).getByRole("checkbox", { name: "2025 (1 post)", hidden: true }).click();
    await waitFor(() => {
      expect(onSelectionChange).toHaveBeenLastCalledWith({ topic: ["guides"], year: ["2025"] });
    });
    within(panel).getByRole("button", { name: "Clear all", hidden: true }).click();
    await waitFor(() => {
      expect(onSelectionChange).toHaveBeenLastCalledWith({});
      expect(within(canvasElement).getByRole("status")).toHaveTextContent("4 posts");
    });
  },
};

export const RouterLinks: Story = {
  name: "renderLink puts each post title on the router's link",
  render: () => (
    <FilteredIndex
      title="Blog"
      posts={samplePosts}
      groups={sampleGroups}
      renderLink={(post) => <a href={post.href} data-router={post.slug} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list", { name: "Posts" });
    const links = within(list).getAllByRole("link");
    expect(links).toHaveLength(samplePosts.length);
    expect(links.map((link) => link.getAttribute("data-router"))).toEqual(samplePosts.map((post) => post.slug));
    expect(links[0]).toHaveAttribute("href", samplePosts[0].href);
  },
};

const phones = {
  viewport: {
    options: {
      phone: { name: "390 × 844", styles: { width: "390px", height: "844px" }, type: "mobile" as const },
      small: { name: "320 × 568", styles: { width: "320px", height: "568px" }, type: "mobile" as const },
      // The header and footer take less than half at 200% text, so the header stays beside the close.
      tall: { name: "390 × 1200", styles: { width: "390px", height: "1200px" }, type: "mobile" as const },
    },
  },
};

function PhoneSheet({ title }: { title: string }) {
  const [selection, setSelection] = useState<FilterSelection>({});
  return (
    <FilterPanel groups={sampleGroups} selection={selection} onSelectionChange={setSelection} resultsLabel="4 posts" labels={{ title }}>
      <FilterPanel.Trigger />
      <FilterPanel.Sheet />
    </FilterPanel>
  );
}

/** The title's first line and the close share one centre line, at any text size and however long the title is. */
const titleOnTheCloseLine = (title: string, lines: number, text: string, viewport: "phone" | "tall" = "phone"): Story => ({
  parameters: phones,
  globals: { viewport: { value: viewport, isRotated: false } },
  render: () => <PhoneSheet title={title} />,
  play: async ({ canvas }) => {
    const root = document.documentElement;
    root.style.fontSize = text;
    try {
      await userEvent.click(canvas.getByRole("button", { name: title }));
      const sheet = await within(document.body).findByRole("dialog", { name: title });
      const range = document.createRange();
      range.selectNodeContents(within(sheet).getByRole("heading", { name: title }));
      const close = within(sheet).getByRole("button", { name: "Close sheet" });
      await waitFor(() => {
        const rects = [...range.getClientRects()];
        const box = close.getBoundingClientRect();
        expect(new Set(rects.map((rect) => Math.round(rect.top))).size).toBeGreaterThanOrEqual(lines);
        expect(Math.abs(rects[0]!.top + rects[0]!.height / 2 - (box.top + box.height / 2))).toBeLessThan(1);
      });
      // Faded in, so the accessibility pass reads the real colours.
      await waitFor(() => {
        for (let node: HTMLElement | null = sheet; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
      });
    } finally {
      root.style.fontSize = "";
    }
  },
});
export const SheetTitleLine: Story = { name: "390: the sheet's title is on the close button's line", ...titleOnTheCloseLine("Filters", 1, "100%") };
export const SheetTitleLineWraps: Story = {
  name: "390 × 1200 at 200% text: a title that wraps has its first line on the close button's line",
  ...titleOnTheCloseLine("Filter the posts by topic", 2, "200%", "tall"),
};
