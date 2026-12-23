import { useLayoutEffect, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Card } from "../components/molecules/Card/Card";
import { PriceList } from "../components/molecules/PriceList/PriceList";
import { Select } from "../components/molecules/Select/Select";
import { Stat } from "../components/molecules/Stat/Stat";
import { Chart } from "../components/organisms/Chart/Chart";
import { chartSeriesConfigFromTone } from "../lib/chartTheme";

/**
 * Issue 163, points 2 to 7: at 320px with 200% text (a 32px root) nothing is cut, crosses a rule or prints over
 * something else. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Reflow at 320 and 200% text",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: {
      options: {
        phone320: {
          name: "Phone 320",
          styles: { width: "320px", height: "640px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone320", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * 200% text: a 32px root. `wide` sets 0.16em of letter spacing on every span (a caption label already has 0.08em),
 * standing in for a face that draws wider than the test font (Linux CI, a phone's own font): the longest word of a
 * one-column label is then wider than its line here too.
 */
function RootFont32({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  if (!wide) return <>{children}</>;
  return (
    <div data-reflow-wide="">
      <style>{"[data-reflow-wide] span { letter-spacing: 0.16em !important; }"}</style>
      {children}
    </div>
  );
}

/** Each line box of the text in `host` (text nodes only, not element boxes), as rects. */
function textRects(host: Node): DOMRect[] {
  const rects: DOMRect[] = [];
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let node = host.nodeType === Node.TEXT_NODE ? host : walker.nextNode(); node != null; node = walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(node);
    rects.push(...[...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0));
  }
  return rects;
}

/** Every line of `host`'s text ends inside `box` (half a pixel of rounding). */
function expectTextInside(box: Element, host: Node, what: string) {
  const outer = box.getBoundingClientRect();
  for (const rect of textRects(host)) {
    expect(rect.left, `${what}: left`).toBeGreaterThanOrEqual(outer.left - 0.5);
    expect(rect.right, `${what}: right`).toBeLessThanOrEqual(outer.right + 0.5);
  }
}

/** No word of `host` is split over two lines: there are no more lines than words. */
function expectWholeWords(host: Element, what: string) {
  const words = (host.textContent ?? "").trim().split(/\s+/).length;
  const lines = new Set(textRects(host).map((rect) => Math.round(rect.top))).size;
  expect(lines, `${what}: lines ≤ words`).toBeLessThanOrEqual(words);
}

function overlaps(a: DOMRect, b: DOMRect) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** The labels still shown don't touch each other. */
function expectNoOverlap(labels: Element[], what: string) {
  const shown = labels
    .filter((label) => getComputedStyle(label).visibility !== "hidden")
    .map((label) => label.getBoundingClientRect());
  expect(shown.length, `${what}: at least two labels shown`).toBeGreaterThanOrEqual(2);
  for (let i = 1; i < shown.length; i++)
    expect(overlaps(shown[i - 1], shown[i]), `${what}: label ${i} touches ${i - 1}`).toBe(false);
}

const info = (name: string) => <IconButton size="sm" role="ghost" icon={<Info />} aria-label={`About ${name}`} />;

export const StatDividedNarrow: Story = {
  name: "Stat.Group divided: one column when a cell is too narrow; labels, figures and buttons stay in their cell",
  render: () => (
    <RootFont32 wide>
      <Card padding="none" className="w-full">
        <Card.Media>
          <Stat.Group variant="divided" aria-label="Insights">
            <Stat label="Followers" value="18.4K" context="Typical" action={info("followers")} />
            <Stat label="Engagement rate" value="9.5%" context="Typical" action={info("engagement rate")} />
            <Stat label="Reach" value="2.2K" context="Typical" />
            <Stat label="Posts" value="42" context="Typical" />
          </Stat.Group>
        </Card.Media>
      </Card>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    const cells = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll("article")];
      expect(found).toHaveLength(4);
      return found;
    });
    // The label layout re-measures a frame after the text size changes: wait for it to settle.
    await waitFor(() => {
      // One column: every cell starts at the same place.
      const lefts = new Set(cells.map((cell) => Math.round(cell.getBoundingClientRect().left)));
      expect(lefts.size).toBe(1);
      for (const cell of cells) {
        const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
          if ((node.textContent ?? "").trim() === "") continue;
          expectTextInside(cell, node, `"${node.textContent}"`);
        }
        const button = cell.querySelector("button");
        if (button != null) {
          const area = button.getBoundingClientRect();
          const outer = cell.getBoundingClientRect();
          expect(area.right).toBeLessThanOrEqual(outer.right + 0.5);
        }
      }
    });
  },
};

export const StatStandaloneLabel: Story = {
  name: "Stat with an info button: the label never runs under the button",
  render: () => (
    <RootFont32 wide>
      <div className="w-full">
        <Stat label="Engagement" value="9.5%" action={info("engagement")} />
      </div>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    // The label layout re-measures a frame after the text size changes: wait for it to settle.
    await waitFor(() => {
      const button = canvasElement.querySelector("article button");
      expect(button).not.toBeNull();
      // The glyph: an inline button's 36px circle overhangs the word by design; its glyph starts after it.
      const area = button!.querySelector("svg")!.getBoundingClientRect();
      // The label: the span whose own text starts with the word (inline, the button sits inside it, after the word).
      const label = [...canvasElement.querySelectorAll("article span")].find((element) =>
        (element.firstChild?.nodeType === Node.TEXT_NODE ? element.firstChild.textContent : "")?.startsWith("Engagement"),
      );
      expect(label).toBeDefined();
      for (const rect of textRects(label!)) expect(overlaps(rect, area)).toBe(false);
      expectTextInside(canvasElement.querySelector("article")!, label!, "label");
    });
  },
};

/** The width of `word` on one line in `host`'s type (its face, size, case and letter spacing). */
function naturalWidth(host: Element, word: string) {
  const probe = document.createElement("span");
  probe.textContent = word;
  probe.style.whiteSpace = "nowrap";
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  host.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

/** The width inside an element's padding. */
function contentWidth(element: Element) {
  const style = getComputedStyle(element);
  return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
}

export const StatNarrowPaddingInPx: Story = {
  name: "Stat at 200% text: a narrow divided cell and a narrow tile keep 16px padding, so a label word breaks only when it is wider than the box",
  render: () => (
    <RootFont32>
      <div className="flex flex-col gap-4">
        <Card padding="none" className="w-full">
          <Card.Media>
            <Stat.Group variant="divided" aria-label="Insights">
              <Stat label="Followers" value="18.4K" context="Typical" action={info("followers")} />
              <Stat label="Engagement rate" value="9.5%" context="Typical" action={info("engagement rate")} />
              <Stat label="Reach" value="2.2K" context="Typical" />
            </Stat.Group>
          </Card.Media>
        </Card>
        <div data-testid="tile" className="w-full">
          <Stat label="Engagement rate" value="9.5%" action={info("engagement rate tile")} />
        </div>
      </div>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const articles = [...canvasElement.querySelectorAll("article")];
      expect(articles).toHaveLength(4);
      for (const article of articles) {
        const style = getComputedStyle(article);
        for (const side of ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"] as const)
          expect(style[side], side).toBe("16px");
      }
      // Every word in a cell on one line, unless it is wider than the cell itself at 16px padding.
      for (const article of articles) {
        const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node != null; node = walker.nextNode()) {
          const text = node.textContent ?? "";
          for (const match of text.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const lines = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
            // A word may break only when, unbroken, it is wider than the cell's content box (a wide face, as on Linux).
            if (lines.size > 1)
              expect(naturalWidth(node.parentElement!, match[0]), `"${match[0]}" broke though it fits`).toBeGreaterThan(
                contentWidth(article),
              );
          }
          if (text.trim() !== "") expectTextInside(article, node, `"${text}"`);
        }
      }
    });
  },
};

export const StatPaddingAtNormalText: Story = {
  name: "Stat at normal text: a divided cell keeps 16px and a tile 20px, in a narrow row too (nothing changes)",
  render: () => (
    <div className="flex flex-col gap-4">
      <Card padding="none" className="w-[200px]">
        <Card.Media>
          <Stat.Group variant="divided" aria-label="Insights">
            <Stat label="Followers" value="18.4K" />
            <Stat label="Reach" value="2.2K" />
          </Stat.Group>
        </Card.Media>
      </Card>
      <div className="grid w-[200px] grid-cols-1 gap-2">
        <Stat size="md" label="Engagement rate" value="9.5%" />
        <Stat label="Reach" value="2.2K" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const articles = [...canvasElement.querySelectorAll("article")];
    expect(articles).toHaveLength(4);
    const expected = ["16px", "16px", "20px", "16px"];
    articles.forEach((article, index) => {
      const style = getComputedStyle(article);
      for (const side of ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"] as const)
        expect(style[side], `${index} ${side}`).toBe(expected[index]);
    });
  },
};

export const PriceListNarrow: Story = {
  name: "PriceList under 14rem: names break between words, prices on their own line inside the list",
  render: () => (
    <RootFont32>
      <section className="w-full">
        <PriceList aria-label="Rates">
          <PriceList.Item name="Carousel" note="Up to ten slides" price="$1,200–$1,800" />
          <PriceList.Item name="Whitelisting" note="Per month" price="$900" />
        </PriceList>
      </section>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    const list = await waitFor(() => canvasElement.querySelector("ul")!);
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    for (const item of list.querySelectorAll("li")) {
      for (const node of item.querySelectorAll("*")) {
        if (node.childElementCount > 0 || (node.textContent ?? "").trim() === "") continue;
        expectTextInside(list, node, `"${node.textContent}"`);
      }
    }
    const names = [...list.querySelectorAll("li")].map((item) =>
      [...item.querySelectorAll("*")].find(
        (node) => node.childElementCount === 0 && /^(Carousel|Whitelisting)$/.test(node.textContent ?? ""),
      )!,
    );
    for (const name of names) expectWholeWords(name, `"${name.textContent}"`);
  },
};

export const RankedBarsWrap: Story = {
  name: "Chart.RankedBars: a long label wraps instead of ending in an ellipsis",
  render: () => (
    <RootFont32>
      <Chart.RankedBars
        aria-label="Top audience cities"
        animate="none"
        items={[
          { label: "Austin, Texas", value: 42 },
          { label: "United States", value: 18 },
        ]}
      />
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    for (const text of ["Austin, Texas", "United States"]) {
      const label = await waitFor(() => {
        const found = [...canvasElement.querySelectorAll("*")].find(
          (node) => node.childElementCount === 0 && node.textContent === text,
        );
        expect(found).toBeDefined();
        return found!;
      });
      expect(getComputedStyle(label).textOverflow).not.toBe("ellipsis");
      expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
      expectTextInside(canvasElement.firstElementChild!, label, text);
    }
  },
};

export const ButtonWrap: Story = {
  name: "Button wrap: a large label wraps between words inside a narrow button",
  render: () => (
    <RootFont32>
      <div className="w-[176px]">
        <Button size="lg" wrap>
          Work with Demo
        </Button>
      </div>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    const button = await waitFor(() => canvasElement.querySelector("button")!);
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    expectTextInside(button, button, "label");
    expectWholeWords(button, "label");
    expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
  },
};

const signInLabels = { loading: "Sending your code…", success: "Code sent", error: "Try again" };
const statuses = ["idle", "loading", "success", "error"] as const;

export const ButtonStatusWrap: Story = {
  name: "Button wrap with statusLabels: every status label wraps between words, and the button keeps one size",
  render: () => (
    <RootFont32>
      <div className="flex w-[224px] flex-col gap-2">
        {statuses.map((status) => (
          <Button key={status} size="lg" wrap status={status} statusLabels={signInLabels} className="w-full">
            Email me a code
          </Button>
        ))}
      </div>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    const buttons = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll("button")];
      expect(found).toHaveLength(4);
      return found;
    });
    await document.fonts.ready;
    for (const button of buttons) {
      const text = button.textContent!;
      expect(button.scrollWidth, text).toBeLessThanOrEqual(button.clientWidth);
      const label = [...button.querySelectorAll("span")].find((node) => node.childElementCount === 0 && node.textContent === text)!;
      expectTextInside(button, label, text);
      // The box that clips the morph does not clip the label.
      expectTextInside(label.parentElement!, label, text);
      expectWholeWords(label, text);
    }
    const heights = new Set(buttons.map((button) => button.getBoundingClientRect().height));
    expect(heights.size, [...heights].join()).toBe(1);
  },
};

export const ButtonStatusWrapAlone: Story = {
  name: "Button wrap with statusLabels: a word that does not fit beside the glyph leaves the glyph alone",
  render: () => (
    <RootFont32>
      <div className="flex w-[160px] flex-col gap-2">
        {statuses.map((status) => (
          <Button key={status} size="lg" wrap status={status} statusLabels={signInLabels} className="w-full">
            Email me a code
          </Button>
        ))}
        <Button size="lg" wrap className="w-full">
          Email me a code
        </Button>
      </div>
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const [idle, loading, success, error, plain] = [...canvasElement.querySelectorAll("button")];
    const glyph = loading.querySelector("svg")!.getBoundingClientRect();
    const box = loading.getBoundingClientRect();
    expect(glyph.left + glyph.width / 2).toBeCloseTo(box.left + box.width / 2, 0);
    expect(glyph.top + glyph.height / 2).toBeCloseTo(box.top + box.height / 2, 0);
    expect(within(canvasElement).getByRole("button", { name: signInLabels.loading })).toBe(loading);
    // The words are out of sight, not cut in half.
    const label = [...loading.querySelectorAll("span")].find((node) => node.childElementCount === 0 && node.textContent === signInLabels.loading)!;
    const line = label.parentElement!.parentElement!.getBoundingClientRect();
    expect(label.getBoundingClientRect().top).toBeGreaterThanOrEqual(line.bottom - 0.5);
    // One size through all four, and the resting label alone sets it: the height of a plain button.
    const height = Math.round(plain.getBoundingClientRect().height);
    for (const button of [idle, loading, success, error]) {
      expect(Math.abs(button.getBoundingClientRect().height - height)).toBeLessThanOrEqual(1);
    }
  },
};

export const ButtonStatusWrapNormal: Story = {
  name: "Button wrap with statusLabels: at normal text size the same box as without wrap, in every size",
  render: () => (
    <div className="flex flex-col items-start gap-2">
      {(["xs", "sm", "md", "lg"] as const).map((size) =>
        [false, true].map((wrap) => (
          <Button key={`${size}-${wrap}`} size={size} wrap={wrap} status="idle" statusLabels={signInLabels}>
            Email me a code
          </Button>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const boxes = [...canvasElement.querySelectorAll("button")].map((button) => {
      const box = button.getBoundingClientRect();
      const label = [...button.querySelectorAll("span")].find((node) => node.childElementCount === 0 && node.textContent !== "")!;
      return [box.width, box.height, label.getBoundingClientRect().left - box.left];
    });
    for (let index = 0; index < boxes.length; index += 2) {
      boxes[index].forEach((value, part) => expect(boxes[index + 1][part]).toBeCloseTo(value, 1));
    }
  },
};

const calendarDays = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 0, 1 + index));
  return { date: date.toISOString().slice(0, 10), value: index % 5 };
});

export const CalendarMonthsNoOverlap: Story = {
  name: "Chart.CalendarHeatmap: month names that would touch the one before are left out",
  render: () => (
    <RootFont32>
      <Chart.CalendarHeatmap
        aria-label="Posts per day"
        days={calendarDays}
        start="2026-01-01"
        end="2026-12-31"
        locale="en-US"
        dayLabel={(day) => `${day.value} posts on ${day.date}`}
        levelLabels={["No posts", "1 post", "2 posts", "3 posts", "4 or more"]}
      />
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const row = [...canvasElement.querySelectorAll("[aria-hidden] > span")].filter((span) =>
        /^[A-Z][a-z]{2}$/.test(span.textContent ?? ""),
      );
      expect(row.length).toBeGreaterThan(2);
      expectNoOverlap(row, "months");
    });
  },
};

const historyConfig = chartSeriesConfigFromTone("followers", "Followers", "primary");
const history = Array.from({ length: 12 }, (_, index) => ({
  date: new Date(2026, index, 1),
  followers: 1000 + index * 120,
}));

export const CartesianTicksNoOverlap: Story = {
  name: "Chart.Cartesian: a tick per month at 320 and 200% text; labels that would touch are left out, the last kept",
  render: () => (
    <RootFont32>
      <Chart.Cartesian
        aria-label="Follower history"
        data={history}
        config={historyConfig}
        seriesKeys={["followers"]}
        animate="none"
        minHeight={200}
        xTickValues={history.map((point) => point.date)}
        xTickFormat={(date) => date.toLocaleString("en-US", { month: "short" })}
      />
    </RootFont32>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const ticks = [...canvasElement.querySelectorAll(".visx-axis-bottom .visx-axis-tick text")];
      expect(ticks).toHaveLength(12);
      expectNoOverlap(ticks, "months");
      expect(getComputedStyle(ticks.at(-1)!).visibility).not.toBe("hidden");
    });
  },
};

export const CartesianTicksTextResize: Story = {
  name: "Chart.Cartesian: the tick labels fit again when only their size changes (no new render)",
  render: () => (
    <Chart.Cartesian
      aria-label="Follower history"
      data={history}
      config={historyConfig}
      seriesKeys={["followers"]}
      animate="none"
      minHeight={200}
      xTickValues={history.map((point) => point.date)}
      xTickFormat={(date) => date.toLocaleString("en-US", { month: "short" })}
    />
  ),
  play: async ({ canvasElement }) => {
    const ticks = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll(".visx-axis-bottom .visx-axis-tick text")];
      expect(found).toHaveLength(12);
      return found;
    });
    const shownBefore = ticks.filter((tick) => getComputedStyle(tick).visibility !== "hidden").length;
    // Only the labels grow (as when the face loads late or a user stylesheet sets the text size): nothing renders again.
    const style = document.createElement("style");
    style.textContent = ".visx-axis-bottom .visx-axis-tick text { font-size: 32px !important; }";
    document.head.append(style);
    try {
      await waitFor(() => {
        expectNoOverlap(ticks, "months");
        expect(getComputedStyle(ticks.at(-1)!).visibility).not.toBe("hidden");
        expect(ticks.filter((tick) => getComputedStyle(tick).visibility !== "hidden").length).toBeLessThan(shownBefore);
      });
    } finally {
      style.remove();
    }
  },
};

const themes = [
  { value: "pitchkit", label: "PitchKit (default)" },
  { value: "paper", label: "Paper with a serif display" },
  { value: "studio", label: "Studio, deep ink and amber" },
];

export const SelectListInWindow: Story = {
  name: "Select at the end of a row: the list stays inside the window, 8px from its edges, and its labels wrap",
  render: () => (
    <RootFont32>
      <div className="flex justify-end">
        <Select label="Theme" options={themes} defaultValue="pitchkit" fieldWidth="6rem" />
      </div>
    </RootFont32>
  ),
  play: async () => {
    await userEvent.click(await screen.findByRole("combobox", { name: "Theme" }));
    const list = await screen.findByRole("listbox");
    await waitFor(() => {
      const box = list.getBoundingClientRect();
      const windowWidth = document.documentElement.clientWidth;
      expect(box.width).toBeGreaterThan(0);
      expect(box.left, "list: left").toBeGreaterThanOrEqual(8 - 0.5);
      expect(box.right, "list: right").toBeLessThanOrEqual(windowWidth - 8 + 0.5);
      for (const option of screen.getAllByRole("option")) expectTextInside(list, option, option.textContent ?? "option");
    });
    await userEvent.keyboard("{Escape}");
  },
};
