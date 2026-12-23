import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  InsightCardRow,
  insightCards,
  rankedPosts,
  reachDays,
  ReachPerDayCard,
  TopPostsCard,
} from "../components/molecules/Card/cardBandSpecimen";
import { Card } from "../components/molecules/Card/Card";
import { contrastRatio, textContrastMinimum } from "../lib/contrast";

/**
 * Card `variant="band"`: the 52px band, the inset 6px inside the card, the rows a phone stacks, the table that scrolls
 * inside its panel, keyboard order, and the dark roles. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Card header band",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    layout: "fullscreen",
    wmdsLayout: "fullscreen",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const viewports = {
  phone390: {
    name: "Phone 390",
    styles: { width: "390px", height: "844px" },
    type: "mobile" as const,
  },
  desktop1280: {
    name: "Desktop 1280",
    styles: { width: "1280px", height: "900px" },
    type: "desktop" as const,
  },
  phone320: {
    name: "Phone 320",
    styles: { width: "320px", height: "700px" },
    type: "mobile" as const,
  },
};

function Cards({ width }: { width?: number | string }) {
  return (
    <div
      className="grid gap-6 bg-body p-4"
      style={width != null ? { width } : undefined}
    >
      <ReachPerDayCard days={reachDays} range="Nov 22 to Dec 21" meta="Nov 22 to Dec 21" />
      <TopPostsCard posts={rankedPosts} total={12} />
    </div>
  );
}

const box = (element: Element) => element.getBoundingClientRect();

function hex(color: string) {
  const [r, g, b] = color
    .match(/\d+(\.\d+)?/g)!
    .slice(0, 3)
    .map(Number);
  return `#${[r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

function parts(root: HTMLElement) {
  const cards = [
    ...root.querySelectorAll<HTMLElement>("[data-variant='band']"),
  ];
  return cards.map((card) => ({
    card,
    header: card.querySelector<HTMLElement>("[data-card-band-header]")!,
    inset: card.querySelector<HTMLElement>("[data-card-inset]")!,
    title: card.querySelector<HTMLElement>("h3")!,
    meta: card.querySelector<HTMLElement>("[data-card-band-meta]"),
  }));
}

/** 1440: one band line — title, info, range, then the legend and the switch at the end. */
export const DesktopBand: Story = {
  render: () => <Cards width={1200} />,
  play: async ({ canvasElement }) => {
    const [chart, table] = parts(canvasElement);
    await waitFor(() =>
      expect(
        chart.card.querySelector("svg[aria-label='Reach per day']"),
      ).not.toBeNull(),
    );
    for (const { card, header, inset } of [chart, table]) {
      await expect(Math.round(box(header).height)).toBe(52);
      const c = box(card);
      const i = box(inset);
      // 1px shell edge + 6px margin on the sides and bottom; the inset starts right under the band.
      await expect(i.left - c.left).toBeCloseTo(7, 0);
      await expect(c.right - i.right).toBeCloseTo(7, 0);
      await expect(c.bottom - i.bottom).toBeCloseTo(7, 0);
      await expect(i.top).toBeCloseTo(box(header).bottom, 0);
      await expect(getComputedStyle(inset).borderTopLeftRadius).toBe("10px");
      await expect(getComputedStyle(card).borderTopLeftRadius).toBe("14px");
    }
    // Title, range, legend and switch on one line.
    const line = box(chart.title).top;
    await expect(Math.abs(box(chart.meta!).top - line)).toBeLessThan(6);
    const legend = chart.card.querySelector("[role='list']")!;
    const switcher = chart.card.querySelector("[role='radiogroup']")!;
    await expect(Math.abs(box(legend).top - line)).toBeLessThan(10);
    await expect(box(legend).right).toBeLessThan(box(switcher).left);
    // "Pins mark posts" joins the legend while the chart has pins.
    await expect(legend.textContent).toContain("Pins mark posts");
    // The table's muted header row is 40px.
    const head = table.card.querySelector("thead tr")!;
    await expect(Math.round(box(head).height)).toBe(40);
  },
};

async function expectPhoneRows(canvasElement: HTMLElement, width: number) {
  const [chart, table] = parts(canvasElement);
  await waitFor(() =>
    expect(
      chart.card.querySelector("svg[aria-label='Reach per day']"),
    ).not.toBeNull(),
  );
  // Range under the title, legend under the range, the switch on the title line.
  await expect(box(chart.meta!).top).toBeGreaterThan(
    box(chart.title).bottom - 1,
  );
  const legend = chart.card.querySelector("[role='list']")!;
  await expect(box(legend).top).toBeGreaterThan(box(chart.meta!).bottom - 1);
  const switcher = chart.card.querySelector("[role='radiogroup']")!;
  await expect(box(switcher).top).toBeLessThan(box(chart.meta!).top);
  // Nothing in the band runs past the card; the page does not scroll sideways.
  const column = box(chart.card.parentElement!);
  await expect(window.innerWidth).toBe(width);
  for (const { card, header } of [chart, table]) {
    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    // The card stays inside the 16px page padding.
    await expect(box(card).right).toBeLessThanOrEqual(column.right - 16 + 0.5);
  }
  // The table scrolls inside its panel.
  const region = table.card.querySelector<HTMLElement>("[role='region']")!;
  await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  return { table, region };
}

/** The end fade's width: a calc of the fade size, times 0 when it is off (the start of the scroll-driven reveal). */
const fadeEndOn = (region: HTMLElement) => {
  const value = getComputedStyle(region)
    .getPropertyValue("--scroll-fade-e")
    .replace(/\s+/g, "");
  return value !== "" && value !== "0px" && !value.includes("(0*");
};

/** 390: the post title takes about 55% of the panel and wraps (three lines at most, shown in full), so Posted and Reach show unscrolled. */
async function expectTitleColumnAndFade(
  table: ReturnType<typeof parts>[number],
  region: HTMLElement,
) {
  const inset = box(table.inset);
  const heads = [...table.card.querySelectorAll<HTMLElement>("thead th")];
  const [post, posted, reach] = heads;
  await expect(box(post).width).toBeLessThanOrEqual(inset.width * 0.57);
  await expect(box(posted).right).toBeLessThanOrEqual(box(region).right + 0.5);
  await expect(box(reach).right).toBeLessThanOrEqual(box(region).right + 0.5);
  const title = table.card.querySelector<HTMLElement>("tbody td span")!;
  const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
  // The title wraps (three lines at most) and shows in full.
  await expect(Math.round(box(title).height / lineHeight)).toBeLessThanOrEqual(
    3,
  );
  await expect(box(title).height).toBeGreaterThan(lineHeight * 1.5);
  await expect(title.scrollHeight).toBeLessThanOrEqual(title.clientHeight + 1);
  // A soft fade on the panel's end edge while more is off to the right; none at the end of the scroll. A CSS mask:
  // nothing in the DOM, nothing to focus or announce.
  await expect(getComputedStyle(region).maskImage).toContain("linear-gradient");
  await waitFor(() => expect(fadeEndOn(region)).toBe(true));
  region.scrollLeft = region.scrollWidth;
  await waitFor(() => expect(fadeEndOn(region)).toBe(false));
  region.scrollLeft = 0;
  await waitFor(() => expect(fadeEndOn(region)).toBe(true));
}

/**
 * 320: every post title shows in full on three lines at most (no ellipsis), and Post, Posted and Reach end before the
 * 20px fade at the panel's edge, so no figure or label sits under it at the start of the scroll.
 */
async function expectColumnsFitAt320(
  table: ReturnType<typeof parts>[number],
  region: HTMLElement,
) {
  for (const title of table.card.querySelectorAll<HTMLElement>(
    "tbody td span",
  )) {
    const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
    await expect(title.scrollHeight).toBeLessThanOrEqual(
      title.clientHeight + 1,
    );
    await expect(
      Math.round(box(title).height / lineHeight),
    ).toBeLessThanOrEqual(3);
  }
  await document.fonts.ready;
  const fadeStart = box(region).right - 20;
  const rows = [...table.card.querySelectorAll<HTMLTableRowElement>("tr")];
  for (const row of rows) {
    const [post, posted, reach] = [...row.cells];
    for (const cell of [post, posted, reach]) {
      const style = getComputedStyle(cell);
      const textRight = box(cell).right - parseFloat(style.paddingRight);
      await expect(textRight).toBeLessThanOrEqual(fadeStart + 0.5);
      await expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
    }
  }
  await waitFor(() => expect(fadeEndOn(region)).toBe(true));
}

export const PhoneRowsAt390: Story = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <Cards />,
  play: async ({ canvasElement }) => {
    const { table, region } = await expectPhoneRows(canvasElement, 390);
    await expectTitleColumnAndFade(table, region);
  },
};

export const PhoneRowsAt320: Story = {
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  // 100vw wide: a phone's scrollbar overlays the page, so its layout width is 100vw. A desktop Chromium on Linux (CI)
  // keeps a 15px classic-scrollbar strip inside 100vw (grid.css `scrollbar-gutter: stable`); this lays the cards out
  // at the phone's width without touching the document.
  render: () => <Cards width="100vw" />,
  play: async ({ canvasElement }) => {
    const { table, region } = await expectPhoneRows(canvasElement, 320);
    await expectColumnsFitAt320(table, region);
  },
};

/** One-, two- and three-line titles, to check the shared band height (the pattern keeps its titles short). */
const unevenTitleCards = [
  insightCards[0],
  { ...insightCards[1], title: "Reach across every connected account this month" },
  {
    ...insightCards[2],
    title:
      "Saves and shares on the posts that went out in this range, compared with the same posts in the 30 days before it",
  },
];

const longRange =
  "Monday, November 22, 2026 to Monday, December 21, 2026, compared with the 30 days before";
const longTitle =
  "Reach per day across every connected account, compared with the previous period";
const longPostsTitle =
  "Posts that did the most work for the brand this month, ranked by accounts reached";
const longPostsMeta =
  "Monday, November 22, 2026 to Monday, December 21, 2026";

function LongCards() {
  return (
    <div className="grid gap-6 bg-body p-4">
      <ReachPerDayCard days={reachDays} range={longRange} meta={longRange} title={longTitle} />
      <TopPostsCard
        posts={rankedPosts}
        total={12}
        title={longPostsTitle}
        meta={longPostsMeta}
      />
    </div>
  );
}

/** Every line of the text is laid out in full: no ellipsis, nothing clipped, and the box holds every line. */
async function expectWraps(
  element: HTMLElement,
  text: string,
  minLines: number,
) {
  const style = getComputedStyle(element);
  await expect(element.textContent).toBe(text);
  await expect(style.textOverflow).not.toBe("ellipsis");
  await expect(style.whiteSpace).not.toBe("nowrap");
  if (style.display === "inline") {
    // The band title is inline (its info button follows the last word): count its line boxes.
    await expect(textLines(element).length).toBeGreaterThanOrEqual(minLines);
    return;
  }
  await expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
  await expect(element.scrollHeight).toBeLessThanOrEqual(
    element.clientHeight + 1,
  );
  const lineHeight = parseFloat(style.lineHeight);
  const lines = Math.round(
    (element.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom)) /
      lineHeight,
  );
  await expect(lines).toBeGreaterThanOrEqual(minLines);
}

/** The text's line boxes, top to bottom (one rect per line). */
function textLines(element: HTMLElement) {
  // The letters alone: an element in the heading may hold room of its own.
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const rects: DOMRect[] = [];
  for (let text = texts.nextNode(); text != null; text = texts.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(text);
    rects.push(...range.getClientRects());
  }
  const lines = new Map<number, DOMRect>();
  for (const rect of rects) {
    if (rect.width === 0) continue;
    const top = Math.round(rect.top);
    const line = lines.get(top);
    lines.set(
      top,
      line == null
        ? rect
        : new DOMRect(line.left, line.top, Math.max(line.right, rect.right) - line.left, line.height),
    );
  }
  return [...lines.values()].sort((a, b) => a.top - b.top);
}

async function expectLongHeaders(
  canvasElement: HTMLElement,
  width: number,
  switcherBeside: boolean,
) {
  const [chart, table] = parts(canvasElement);
  await waitFor(() =>
    expect(
      chart.card.querySelector("svg[aria-label='Reach per day']"),
    ).not.toBeNull(),
  );
  await expect(window.innerWidth).toBe(width);
  await expectWraps(chart.title, longTitle, 2);
  await expectWraps(chart.meta!, longRange, 2);
  await expectWraps(table.title, longPostsTitle, 2);
  await expectWraps(table.meta!, longPostsMeta, 2);
  for (const { card, header, title, meta } of [chart, table]) {
    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    // Title, then the range under it, inside the card.
    await expect(box(meta!).top).toBeGreaterThan(box(title).bottom - 1);
    await expect(box(title).right).toBeLessThanOrEqual(box(card).right);
    await expect(box(meta!).right).toBeLessThanOrEqual(box(card).right);
    // The info button follows the title's last word, 6px after it, centred on that line.
    const info = header.querySelector<HTMLElement>(
      "button[aria-label^='About']",
    )!;
    const last = textLines(title).at(-1)!;
    await expect(box(info).left - last.right).toBeCloseTo(6, 0);
    await expect(
      Math.abs(box(info).top + box(info).height / 2 - (last.top + last.height / 2)),
    ).toBeLessThan(2);
  }
  const switcher = chart.card.querySelector("[role='radiogroup']")!;
  const group = box(chart.title.parentElement!);
  await expect(box(switcher).bottom).toBeLessThanOrEqual(box(chart.meta!).top);
  await expect(box(switcher).right).toBeLessThanOrEqual(
    box(chart.header).right,
  );
  if (switcherBeside) {
    // 390: the switch stays on the title's first line, after the title.
    await expect(box(switcher).top).toBeLessThan(box(chart.title).top + 20);
    await expect(box(switcher).left).toBeGreaterThanOrEqual(group.right);
  } else {
    // 320: the title would have under 8rem beside the switch, so the switch takes its own line under the title.
    await expect(box(switcher).top).toBeGreaterThanOrEqual(group.bottom);
    await expect(group.width).toBeGreaterThan(200);
  }
}

export const LongHeaderWrapsAt390: Story = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <LongCards />,
  play: async ({ canvasElement }) => {
    await expectLongHeaders(canvasElement, 390, true);
  },
};

export const LongHeaderWrapsAt320: Story = {
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <LongCards />,
  play: async ({ canvasElement }) => {
    await expectLongHeaders(canvasElement, 320, false);
  },
};

/** An `end` that renders nothing — a control the app leaves out for this person. */
function NoControl() {
  return null;
}

/** Band cards with no end control: left out, `false`, and a component that renders nothing. */
function NoEndCards() {
  const cases = [
    { key: "none", end: undefined },
    { key: "false", end: false },
    { key: "empty", end: <NoControl /> },
  ];
  return (
    <div className="grid gap-6 bg-body p-4">
      {cases.map(({ key, end }) => (
        <Card key={key} variant="band" data-no-end={key}>
          <Card.Header
            title="Followers"
            info="Accounts following you at the end of each day."
            meta="Nov 22 to Dec 21"
            aside="12,480 followers"
            end={end}
          />
          <Card.Inset>
            <p className="type-body text-muted">Chart</p>
          </Card.Inset>
        </Card>
      ))}
    </div>
  );
}

/** 320: with no end content there is no slot — the range sits 2px under the title, as on a band without a switch. */
export const NoEndAt320: Story = {
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <NoEndCards />,
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll<HTMLElement>(
      "[data-no-end]",
    )) {
      const header = card.querySelector<HTMLElement>(
        "[data-card-band-header]",
      )!;
      const title = card.querySelector<HTMLElement>("h3")!;
      const group = title.parentElement!;
      const meta = card.querySelector<HTMLElement>("[data-card-band-meta]")!;
      const aside = card.querySelector<HTMLElement>("[data-card-band-aside]")!;
      // Nothing in the header but the title group, the range and the aside takes room.
      const parts = [...header.firstElementChild!.children].filter(
        (child) => box(child).height > 0,
      );
      await expect(parts).toEqual([group, meta, aside]);
      // The range 2px under the title row; the aside 8px under the range.
      await expect(box(meta).top - box(group).bottom).toBeCloseTo(2, 0);
      await expect(box(aside).top - box(meta).bottom).toBeCloseTo(8, 0);
      // The title group runs the full width of the header row.
      await expect(box(group).right).toBeCloseTo(
        box(header.firstElementChild!).right,
        0,
      );
    }
  },
};

/** A row of band cards in light and in dark; `twoUp` adds a two-column group of the same cards. */
function GroupRows({ twoUp = false }: { twoUp?: boolean }) {
  return (
    <div className="grid gap-8">
      {(["light", "dark"] as const).map((theme) => (
        <div
          key={theme}
          data-theme={theme}
          data-group-theme={theme}
          className="grid gap-8 bg-body p-4 text-fg"
        >
          <div data-group-layout="default">
            <InsightCardRow cards={unevenTitleCards} />
          </div>
          {twoUp ? (
            <div data-group-layout="two-up">
              <InsightCardRow cards={unevenTitleCards} columns={2} />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** The band's own height: its content plus the 10px block padding, at least 52px. */
function naturalBandHeight(header: HTMLElement) {
  return Math.max(52, box(header.firstElementChild!).height + 20);
}

function titleLines(header: HTMLElement) {
  const title = header.querySelector<HTMLElement>("h3")!;
  const style = getComputedStyle(title);
  const content =
    box(title).height -
    parseFloat(style.paddingTop) -
    parseFloat(style.paddingBottom);
  return Math.round(content / parseFloat(style.lineHeight));
}

/**
 * Every visual row of a group: the bands share the tallest band's height (its own content height), their tops and
 * bottoms line up, each panel starts right under its band, and the titles share their first line. A card alone in
 * its row keeps its own band height.
 */
async function expectGroupAligned(group: HTMLElement) {
  const cards = [
    ...group.querySelectorAll<HTMLElement>("[data-variant='band']"),
  ];
  const rows = new Map<number, HTMLElement[]>();
  for (const card of cards) {
    const top = Math.round(box(card).top);
    rows.set(top, [...(rows.get(top) ?? []), card]);
  }
  for (const row of rows.values()) {
    const headers = row.map((card) =>
      card.querySelector<HTMLElement>("[data-card-band-header]")!,
    );
    const tallest = Math.max(...headers.map(naturalBandHeight));
    for (const [index, header] of headers.entries()) {
      await expect(box(header).height).toBeCloseTo(tallest, 0);
      await expect(box(header).top).toBeCloseTo(box(headers[0]).top, 0);
      const inset = row[index].querySelector<HTMLElement>("[data-card-inset]")!;
      await expect(box(inset).top).toBeCloseTo(box(header).bottom, 0);
      await expect(box(header.querySelector("h3")!).top).toBeCloseTo(
        box(headers[0].querySelector("h3")!).top,
        0,
      );
    }
  }
  return rows;
}

async function expectGroups(
  canvasElement: HTMLElement,
  width: number,
  layout: "row" | "stacked",
) {
  await document.fonts.ready;
  await expect(window.innerWidth).toBe(width);
  for (const theme of ["light", "dark"]) {
    const scope = canvasElement.querySelector<HTMLElement>(
      `[data-group-theme='${theme}']`,
    )!;
    const group = scope.querySelector<HTMLElement>(
      "[data-group-layout='default'] [data-card-group]",
    )!;
    const headers = [
      ...group.querySelectorAll<HTMLElement>("[data-card-band-header]"),
    ];
    // One-, two- and three-line titles (three or more on the narrowest phone).
    const lines = headers.map(titleLines);
    await expect(lines[0]).toBe(1);
    await expect(lines[1]).toBe(2);
    await expect(lines[2]).toBeGreaterThanOrEqual(3);
    const rows = await expectGroupAligned(group);
    if (layout === "row") {
      await expect(rows.size).toBe(1);
      const heights = headers.map((header) => box(header).height);
      await expect(new Set(heights.map(Math.round)).size).toBe(1);
    } else {
      // Stacked: one card a row, each band at its own height.
      await expect(rows.size).toBe(3);
      for (const header of headers)
        await expect(box(header).height).toBeCloseTo(
          naturalBandHeight(header),
          0,
        );
      const twoUp = scope.querySelector<HTMLElement>(
        "[data-group-layout='two-up'] [data-card-group]",
      )!;
      const pairs = await expectGroupAligned(twoUp);
      await expect(pairs.size).toBe(2);
      const [first] = pairs.values();
      const firstHeights = first.map(
        (card) => box(card.querySelector("[data-card-band-header]")!).height,
      );
      await expect(Math.round(firstHeights[0])).toBe(
        Math.round(firstHeights[1]),
      );
    }
  }
}

/** 1280: three band cards with one-, two- and three-line titles share one band height, light and dark. */
export const GroupRowAt1280: Story = {
  globals: { viewport: { value: "desktop1280", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <GroupRows />,
  play: async ({ canvasElement }) => {
    await expectGroups(canvasElement, 1280, "row");
  },
};

/** 390: stacked, each band keeps its own height; two up, each pair shares one. */
export const GroupRowAt390: Story = {
  globals: { viewport: { value: "phone390", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <GroupRows twoUp />,
  play: async ({ canvasElement }) => {
    await expectGroups(canvasElement, 390, "stacked");
  },
};

/** 320: as at 390. */
export const GroupRowAt320: Story = {
  globals: { viewport: { value: "phone320", isRotated: false } },
  parameters: { viewport: { options: viewports } },
  render: () => <GroupRows twoUp />,
  play: async ({ canvasElement }) => {
    await expectGroups(canvasElement, 320, "stacked");
  },
};

/** Tab: info → switch; the info tooltip opens on focus; the switch swaps the chart for the table. */
export const KeyboardAndSwitch: Story = {
  render: () => <Cards width={1200} />,
  play: async ({ canvasElement }) => {
    const [chart] = parts(canvasElement);
    const scope = within(chart.card);
    const info = scope.getByRole("button", { name: "About Reach per day" });
    info.focus();
    await waitFor(() =>
      expect(document.body.textContent).toContain("A tick marks the same day"),
    );
    await userEvent.tab();
    const chartRadio = scope.getByRole("radio", { name: /Chart/ });
    await expect(chartRadio).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(chart.card.querySelector("table")).not.toBeNull(),
    );
    await expect(scope.getByRole("radio", { name: /Table/ })).toHaveFocus();
    // The table view has no chart legend.
    await expect(chart.card.querySelector("[role='list']")).toBeNull();
  },
};

/** Dark: the band on the muted fill, the inset on the surface, text at AA on both. */
export const DarkRoles: Story = {
  render: () => (
    <div data-theme="dark">
      <Cards width={1200} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [chart, table] = parts(canvasElement);
    const band = hex(getComputedStyle(table.card).backgroundColor);
    const inset = hex(getComputedStyle(table.inset).backgroundColor);
    await expect(band).toBe("#1b1b1b");
    await expect(inset).toBe("#262626");
    const title = hex(getComputedStyle(table.title).color);
    // The band's caption text: the chart card's range (the table card's band holds the title only).
    const aside = hex(
      getComputedStyle(chart.card.querySelector("[data-card-band-meta]")!)
        .color,
    );
    const cell = hex(
      getComputedStyle(table.card.querySelector("tbody td")!).color,
    );
    const headCell = hex(
      getComputedStyle(table.card.querySelector("thead th")!).color,
    );
    const headRow = hex(
      getComputedStyle(table.card.querySelector("thead tr")!).backgroundColor,
    );
    await expect(contrastRatio(title, band)).toBeGreaterThanOrEqual(
      textContrastMinimum,
    );
    await expect(contrastRatio(aside, band)).toBeGreaterThanOrEqual(
      textContrastMinimum,
    );
    await expect(contrastRatio(cell, inset)).toBeGreaterThanOrEqual(
      textContrastMinimum,
    );
    await expect(contrastRatio(headCell, headRow)).toBeGreaterThanOrEqual(
      textContrastMinimum,
    );
  },
};
