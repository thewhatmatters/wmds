import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Info } from "lucide-react";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { cardLayoutBodyOccupantInsetXClasses } from "../components/molecules/Card/cardStyles";
import { Card } from "../components/molecules/Card/Card";
import { Stat } from "../components/molecules/Stat/Stat";

/**
 * **Stat.Group** `variant="divided"` inside a **Card**: tabs between plain tiles, the arrows across
 * them, the focus ring inside the card, the selected bar on the rule, and the loading row lined up
 * with the loaded one. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Stat divided",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function info(name: string) {
  return <IconButton role="ghost" size="sm" icon={<Info />} aria-label={`About ${name}`} />;
}

function DividedCard({
  loading = false,
  name = "Insights metrics",
  wide = false,
  wraps = false,
  knownText = true,
  noLines = false,
  cardClassName,
}: {
  loading?: boolean;
  name?: string;
  /** `--stat-divided-inset` at 24px, at every width. */
  wide?: boolean;
  /**
   * Context lines that wrap to two lines below lg, the loading row told so with `loadingLines`: `tile` — Daily
   * reach only, on its tile; `group` — Daily reach and Followers (both 2×2 rows), on the group.
   */
  wraps?: false | "tile" | "group" | "narrow" | "app";
  /**
   * Pass `context` while loading (Refresh: the app still has the last line). `false` leaves it out (first load),
   * so the row falls back on `loadingLines`.
   */
  knownText?: boolean;
  /** Knobs on the **Card** (`--card-inset`, `--card-media-gap`). */
  cardClassName?: string;
  /**
   * Followers and Engagement (the second 2×2 row below lg) have no line under the figure, loaded or loading;
   * loading, they say so with `loadingLines={0}`.
   */
  noLines?: boolean;
}) {
  const [metric, setMetric] = useState("reach");
  // The artboard copy; `narrow`: a 24-character line that wraps in a 144px cell (320) and not at 390.
  // `app`: PitchKit's measured lines — row 1 and row 2 wrap at 320 (144px cells); Typical reach wraps at 1024 with
  // a 24px inset in the four-up row.
  const app = wraps === "app";
  const reach = app
    ? "+38% vs Oct 21 to Nov 18"
    : wraps === "tile" || wraps === "group"
      ? "+38% vs the previous 30 days"
      : wraps === "narrow"
        ? "+38% vs previous 30 days"
        : "+38% vs previous";
  const followers = app
    ? "Daily numbers start at 100"
    : wraps === "group"
      ? "+612 since the 1st of the month"
      : "+612 in this period";
  const line = (text: string) => (loading && !knownText ? undefined : text);
  const lineless = (text: string) => (noLines ? undefined : line(text));
  return (
    <Card variant="outlined" as="section" aria-label={`${name} card`} data-card={name} className={cardClassName}>
      <Card.Media>
        <Stat.Group
          aria-label={name}
          columns={4}
          variant="divided"
          value={metric}
          onValueChange={setMetric}
          className={wide ? "[--stat-divided-inset:1.5rem]" : undefined}
          loadingLines={wraps === "group" ? { base: 2, lg: 1 } : undefined}
        >
          <Stat.Tab size="xl" tabValue="reach" label="Daily reach" value="61.4K" context={line(reach)} contextTone="success" loadingLines={wraps === "tile" ? { base: 2, lg: 1 } : undefined} action={info("daily reach")} loading={loading} />
          <Stat size="xl" label="Typical reach" value="11.2K" context={line(app ? "median of 2 posts, newest Apr 2024" : "+9% vs previous")} contextTone="success" action={info("typical reach")} loading={loading} />
          <Stat.Tab size="xl" tabValue="followers" label="Followers" value="18,412" context={lineless(followers)} contextTone="success" loadingLines={noLines ? 0 : undefined} action={info("followers")} loading={loading} />
          <Stat size="xl" label="Engagement" value="6.1%" context={lineless(app ? "2 posts, newest Apr 2024" : "−0.4 pts vs previous")} contextTone="destructive" loadingLines={noLines ? 0 : undefined} action={info("engagement")} loading={loading} />
        </Stat.Group>
      </Card.Media>
      <Card.Header start={<h2 className="type-label text-fg">Reach per day</h2>} />
      <Card.Body>
        <div className={`min-h-24 ${cardLayoutBodyOccupantInsetXClasses}`} data-occupant>
          <p className="type-body">Reach per day, last 30 days</p>
        </div>
      </Card.Body>
    </Card>
  );
}

function px(value: string) {
  return Number.parseFloat(value) || 0;
}

/** Top-left x, y of an element's border box and its border widths. */
function box(element: Element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    rect,
    border: {
      left: px(style.borderLeftWidth),
      right: px(style.borderRightWidth),
      bottom: px(style.borderBottomWidth),
    },
  };
}

/** The selected bar (`::after`) in page coordinates, from its computed offsets inside the tab's padding box. */
function barRect(tab: HTMLElement) {
  const { rect, border } = box(tab);
  const after = getComputedStyle(tab, "::after");
  const bottom = rect.bottom - border.bottom - px(after.bottom);
  return {
    left: rect.left + border.left,
    right: rect.right - border.right,
    bottom,
    top: bottom - px(after.height),
    color: after.backgroundColor,
  };
}

/** The hairline under a cell: its own bottom border, or the group's rule when the cell is in the last row. */
function ruleUnder(tab: HTMLElement, group: HTMLElement) {
  const { rect, border } = box(tab);
  if (border.bottom > 0) return { top: rect.bottom - border.bottom, bottom: rect.bottom };
  const groupBox = box(group);
  return { top: groupBox.rect.bottom - groupBox.border.bottom, bottom: groupBox.rect.bottom };
}

const transparent = "rgba(0, 0, 0, 0)";

const reachName = "Daily reach, 61.4K, +38% vs previous";

export const ArrowsAcrossNonAdjacentTabs: Story = {
  name: "tabs in columns 1 and 3, plain tiles between: arrows (Right, Left, Down, Up, Home, End) move between the tabs in visual order",
  render: () => <DividedCard />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Insights metrics" });
    const tablist = canvas.getByRole("tablist", { name: "Insights metrics" });
    const reach = canvas.getByRole("tab", { name: reachName });
    const followers = canvas.getByRole("tab", { name: "Followers, 18,412, +612 in this period" });
    const typical = canvas.getByText("Typical reach").closest("article");
    const engagement = canvas.getByText("Engagement").closest("article");
    if (typical == null || engagement == null) throw new Error("plain tiles missing");

    // Roles: the two tabs are the tablist's only children; plain tiles are articles outside it, in the group.
    await expect(tablist.querySelectorAll("[role='tab']")).toHaveLength(2);
    await expect(tablist.contains(typical)).toBe(false);
    await expect(group.contains(typical)).toBe(true);
    await expect(typical).not.toHaveAttribute("role");
    await expect(typical).not.toHaveAttribute("tabindex");

    // Visual order follows the children: Reach, Typical reach, Followers, Engagement (reading order, then rows).
    const order = [reach, typical, followers, engagement].map((cell) => {
      const rect = cell.getBoundingClientRect();
      return [Math.round(rect.top), Math.round(rect.left)] as const;
    });
    const sorted = [...order].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    await expect(order).toEqual(sorted);

    await userEvent.tab();
    await expect(reach).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(followers).toHaveAttribute("aria-selected", "true"));
    await expect(followers).toHaveFocus();
    await expect(reach).toHaveAttribute("tabindex", "-1");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(reach).toHaveFocus());
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(followers).toHaveFocus());
    await userEvent.keyboard("{Home}");
    await waitFor(() => expect(reach).toHaveFocus());
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(followers).toHaveFocus());
    await expect(followers).toHaveAttribute("aria-selected", "true");
    // Down and Up (the two-by-two phone row): next and previous, wrapping.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(reach).toHaveFocus());
    await expect(reach).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(followers).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(reach).toHaveFocus());
  },
};



/** Keyboard focus on the selected corner tab: an inset 2px ring above the bar, inside the card's rounded corner. */
async function expectRingInsideCard(root: HTMLElement) {
  await userEvent.tab();
  const reach = within(root).getByRole("tab", { name: reachName });
  expect(reach).toHaveFocus();
  expect(reach.matches(":focus-visible")).toBe(true);
  expect(reach).toHaveAttribute("aria-selected", "true");

  const card = root.querySelector<HTMLElement>("[data-card]");
  if (card == null) throw new Error("card missing");
  const cardRect = card.getBoundingClientRect();
  const tabRect = reach.getBoundingClientRect();
  const ring = getComputedStyle(reach, "::before");
  const after = getComputedStyle(reach, "::after");

  expect(ring.boxShadow).toMatch(/0px 0px 0px 2px inset/);
  expect(ring.position).toBe("absolute");
  expect(Number.parseInt(ring.zIndex, 10)).toBeGreaterThan(Number.parseInt(after.zIndex, 10) || 0);
  expect(px(ring.top)).toBe(0);
  expect(px(ring.left)).toBe(0);

  // The tab sits in the card's top-start corner, inside the card's box (nothing outside to clip).
  expect(Math.abs(tabRect.top - cardRect.top)).toBeLessThanOrEqual(1);
  expect(Math.abs(tabRect.left - cardRect.left)).toBeLessThanOrEqual(1);
  expect(tabRect.right).toBeLessThanOrEqual(cardRect.right);
  // In that corner the ring follows the card's radius, so the card's rounded clip never cuts it.
  const cardRadius = px(getComputedStyle(card).borderTopLeftRadius);
  expect(cardRadius).toBeGreaterThan(0);
  expect(px(ring.borderTopLeftRadius)).toBeGreaterThanOrEqual(cardRadius);
  // Inner corners stay square.
  expect(px(ring.borderBottomLeftRadius)).toBe(0);
  expect(px(ring.borderBottomRightRadius)).toBe(0);
}

/** The selected bar covers the rule under its cell, full cell width; an unselected tab has no bar at rest. */
function expectBarOnRule(root: HTMLElement) {
  const view = within(root);
  const group = view.getByRole("group");
  const reach = view.getByRole("tab", { name: reachName });
  const followers = view.getByRole("tab", { name: "Followers, 18,412, +612 in this period" });

  const bar = barRect(reach);
  const rule = ruleUnder(reach, group);
  expect(bar.color).not.toBe(transparent);
  expect(bar.bottom - bar.top).toBe(3);
  // The bar's bottom edge is the rule's bottom edge: the 1px rule is under the bar.
  expect(Math.abs(bar.bottom - rule.bottom)).toBeLessThanOrEqual(0.5);
  expect(bar.top).toBeLessThanOrEqual(rule.top);
  // Full cell width (between the dividers).
  const { rect, border } = box(reach);
  expect(bar.left).toBe(rect.left + border.left);
  expect(bar.right).toBe(rect.right - border.right);

  expect(barRect(followers).color).toBe(transparent);
}

/** Every cell's padding, and the text's offset from the cell's start edge (inside any divider). */
function expectInset(root: HTMLElement, inset: number) {
  for (const cell of root.querySelectorAll<HTMLElement>("[role='tab'], article")) {
    const style = getComputedStyle(cell);
    expect(px(style.paddingTop)).toBe(inset);
    expect(px(style.paddingInlineStart)).toBe(inset);
    expect(px(style.paddingInlineEnd)).toBe(inset);
    expect(px(style.paddingBottom)).toBe(inset);
  }
}

/** Loading row against the loaded row: same heights, and the placeholders at the same offsets in every cell. */
function expectLoadingAligned(loading: HTMLElement, loaded: HTMLElement, inset: number) {
  expect(loading.querySelectorAll("[aria-busy='true']")).toHaveLength(4);
  // No bar on a loading tab, selected or not; the selection stays exposed (`aria-selected`, `aria-busy`).
  const loadingTabs = [...loading.querySelectorAll<HTMLElement>("[role='tab']")];
  expect(loadingTabs.filter((tab) => tab.getAttribute("aria-selected") === "true")).toHaveLength(1);
  for (const tab of loadingTabs) {
    expect(tab.getAttribute("aria-busy")).toBe("true");
    expect(getComputedStyle(tab, "::after").display).toBe("none");
  }
  expect(px(getComputedStyle(loading).borderBottomWidth)).toBe(1);
  const cells = (group: HTMLElement) =>
    [...group.querySelectorAll<HTMLElement>("[role='tab'], article")].sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return ra.top - rb.top || ra.left - rb.left;
    });
  const loadingCells = cells(loading);
  const loadedCells = cells(loaded);
  expect(loadingCells).toHaveLength(4);

  expect(Math.abs(loading.getBoundingClientRect().height - loaded.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
  loadingCells.forEach((cell, index) => {
    const target = loadedCells[index];
    if (target == null) throw new Error("cell missing");
    expect(Math.abs(cell.getBoundingClientRect().height - target.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
  });

  // Each cell's visible bars (label, value, the line under it — a second line only with `loadingLines` 2) start
  // at the inset, like the text.
  const bars = (cell: HTMLElement) => {
    const origin = cell.getBoundingClientRect();
    const start = px(getComputedStyle(cell).borderInlineStartWidth);
    return [...cell.querySelectorAll<HTMLElement>(".wmds-skeleton-host")]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => Math.round(el.getBoundingClientRect().left - origin.left - start));
  };
  for (const cell of loadingCells) {
    const lefts = bars(cell);
    expect(lefts.length).toBeGreaterThanOrEqual(3);
    for (const left of lefts) expect(left).toBe(inset);
  }

  // The bars sit in the line boxes the loaded text takes: label row, figure and the line under it start at the
  // same offsets from the cell's top, loaded and loading.
  const lineTops = (cell: HTMLElement, loadingCell: boolean) => {
    const origin = cell.getBoundingClientRect().top;
    const parts = [
      cell.querySelector<HTMLElement>("[data-stat-label-row]"),
      cell.querySelector<HTMLElement>(".type-display-3"),
      loadingCell
        ? (cell.querySelector(".type-display-3")?.nextElementSibling as HTMLElement | null)
        : cell.querySelector<HTMLElement>("p"),
    ];
    return parts.map((el) => {
      if (el == null) throw new Error("line missing");
      return Math.round(el.getBoundingClientRect().top - origin);
    });
  };
  loadingCells.forEach((cell, index) => {
    const target = loadedCells[index];
    if (target == null) throw new Error("cell missing");
    const got = lineTops(cell, true);
    const want = lineTops(target, false);
    got.forEach((top, line) => expect(Math.abs(top - (want[line] ?? 0))).toBeLessThanOrEqual(1));
  });

  // Cells in a visual row share one height, loaded and loading.
  for (const group of [loading, loaded]) {
    const byTop = new Map<number, number[]>();
    for (const cell of cells(group)) {
      const rect = cell.getBoundingClientRect();
      byTop.set(Math.round(rect.top), [...(byTop.get(Math.round(rect.top)) ?? []), rect.height]);
    }
    for (const heights of byTop.values()) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(0.5);
  }
}

export const FocusRingInsideCard: Story = {
  name: "the focus ring on the selected corner tab is inset, above the bar and inside the card's rounded corner",
  render: () => <DividedCard />,
  play: async ({ canvasElement }) => {
    await expectRingInsideCard(canvasElement);
  },
};

export const SelectedBarOnRule: Story = {
  name: "the selected bar covers the rule under its cell, full cell width; unselected tabs have no bar at rest",
  render: () => <DividedCard />,
  play: async ({ canvasElement }) => {
    expectInset(canvasElement, 16);
    expectBarOnRule(canvasElement);
  },
};

export const LoadingRowAligned: Story = {
  name: "loading: plain and tab placeholders line up in one row, at the loaded row's height",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard loading name="Loading metrics" />
      <DividedCard name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      16,
    );
  },
};

export const WideInset: Story = {
  name: "--stat-divided-inset at 24px: cells padded 24px, bar full width on the rule, ring inside the card",
  render: () => <DividedCard wide />,
  play: async ({ canvasElement }) => {
    expectInset(canvasElement, 24);
    expectBarOnRule(canvasElement);
    await expectRingInsideCard(canvasElement);
  },
};

export const WideInsetLoading: Story = {
  name: "--stat-divided-inset at 24px: the loading placeholders follow the inset and the loaded height",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard wide loading name="Loading metrics" />
      <DividedCard wide name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      24,
    );
  },
};

/** sRGB channels and alpha of a computed colour (`rgb()`, `rgba()` or `color(srgb …)`). */
function parseColor(value: string): [number, number, number, number] {
  const srgb = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(value);
  if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, srgb[4] ? Number(srgb[4]) : 1];
  const rgb = /rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? \/? ?([\d.]+))?\)/.exec(value);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] ? Number(rgb[4]) : 1];
  throw new Error(`unparsed colour ${value}`);
}

function over(top: [number, number, number, number], under: [number, number, number, number]): [number, number, number, number] {
  const a = top[3];
  return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1];
}

function luminance([r, g, b]: [number, number, number, number]) {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: [number, number, number, number], b: [number, number, number, number]) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Contrast of each toned context line against what is under it at rest: the card surface, and the cell's own fill if any. */
function toneContrasts(root: HTMLElement) {
  const card = root.querySelector<HTMLElement>("[data-card]");
  if (card == null) throw new Error("card missing");
  const surface = parseColor(getComputedStyle(card).backgroundColor);
  return [...root.querySelectorAll<HTMLElement>("p[data-tone]")].map((line) => {
    const cell = line.closest<HTMLElement>("[role='tab'], article");
    if (cell == null) throw new Error("cell missing");
    const fills = [...getComputedStyle(cell).backgroundImage.matchAll(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/g)].map((m) =>
      parseColor(m[1] ?? ""),
    );
    const ground = fills.length > 0 ? over(fills[0] as [number, number, number, number], surface) : surface;
    return { tone: line.dataset.tone, text: line.textContent, ratio: contrast(parseColor(getComputedStyle(line).color), ground) };
  });
}

function ToneCards() {
  return (
    <div className="flex flex-col gap-8">
      <div data-theme-probe="light">
        <DividedCard name="Light metrics" />
      </div>
      <div data-theme="dark" data-theme-probe="dark" className="bg-body p-4">
        <DividedCard name="Dark metrics" />
      </div>
    </div>
  );
}

export const ContextToneContrast: Story = {
  name: "contextTone success and destructive keep 4.5:1 at rest, selected and under the hover fill, light and dark",
  render: () => <ToneCards />,
  play: async ({ canvasElement }) => {
    for (const theme of ["light", "dark"]) {
      const root = canvasElement.querySelector<HTMLElement>(`[data-theme-probe='${theme}']`);
      if (root == null) throw new Error("theme probe missing");
      // Rest (the Reach tab is selected; selection adds no fill).
      const rest = toneContrasts(root);
      expect(rest.map((r) => r.tone).sort()).toEqual(["destructive", "success", "success", "success"]);
      for (const r of rest) expect(r.ratio, `${theme} rest ${r.text}`).toBeGreaterThanOrEqual(4.5);
      // Hover and focus on an unselected tab lay the ghost fill (`--color-ghost-hover`) over the surface under its
      // context line. A probe resolves the token in this theme (script events don't apply :hover).
      const card = root.querySelector<HTMLElement>("[data-card]");
      if (card == null) throw new Error("card missing");
      const probe = document.createElement("span");
      probe.style.backgroundColor = "var(--color-ghost-hover)";
      card.append(probe);
      const fill = parseColor(getComputedStyle(probe).backgroundColor);
      probe.remove();
      const ground = over(fill, parseColor(getComputedStyle(card).backgroundColor));
      for (const line of root.querySelectorAll<HTMLElement>("p[data-tone]")) {
        const ratio = contrast(parseColor(getComputedStyle(line).color), ground);
        expect(ratio, `${theme} hover ${line.textContent}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    // The tone is not the only signal: the sign stays in the text and in the tab's name.
    expect(within(canvasElement).getAllByRole("tab", { name: reachName })).toHaveLength(2);
  },
};

/**
 * Each cell's info button: in the cell's top-end corner inside its padding (its glyph's end edge on the text's
 * end edge, 10px into the padding, as in a `grid` row), its 44px touch area inside the cell and the card, and
 * its own Tab stop outside the tablist; a plain tile is not a stop itself.
 */
function expectInfoButtons(root: HTMLElement, inset: number) {
  const card = root.querySelector<HTMLElement>("[data-card]");
  if (card == null) throw new Error("card missing");
  const cardRect = card.getBoundingClientRect();
  const tablist = within(root).getByRole("tablist");
  const cells = [...root.querySelectorAll<HTMLElement>("[role='tab'], article")];
  for (const name of ["daily reach", "typical reach", "followers", "engagement"]) {
    const button = within(root).getByRole("button", { name: `About ${name}` });
    expect(tablist.contains(button)).toBe(false);
    expect(button.closest("[role='tab']")).toBeNull();
    const rect = button.getBoundingClientRect();
    const cell = cells.find((c) => {
      const r = c.getBoundingClientRect();
      return rect.left >= r.left && rect.right <= r.right && rect.top >= r.top && rect.bottom <= r.bottom;
    });
    if (cell == null) throw new Error(`About ${name} is not inside a cell`);
    const cellRect = cell.getBoundingClientRect();
    // End edge: the inset less the 10px overhang; top: the inset less the 8px overhang.
    expect(Math.round(cellRect.right - rect.right)).toBe(inset - 10);
    expect(Math.round(rect.top - cellRect.top)).toBe(inset - 8);
    // The 44px touch area (4px around the 36px button) stays inside the cell and the card.
    expect(rect.width).toBe(36);
    expect(rect.right + 4).toBeLessThanOrEqual(cellRect.right);
    expect(rect.top - 4).toBeGreaterThanOrEqual(cellRect.top);
    expect(rect.right + 4).toBeLessThanOrEqual(cardRect.right);
    expect(rect.top - 4).toBeGreaterThanOrEqual(cardRect.top);
    // The tab's name stays its figure: the button is not in it.
    if (cell.getAttribute("role") === "tab") expect(cell.textContent).not.toContain(`About ${name}`);
  }
}

/** Plain tiles in a divided row: no hover fill, the default cursor, no bar, not a Tab stop. */
function expectPlainTiles(root: HTMLElement) {
  for (const tile of root.querySelectorAll<HTMLElement>("article")) {
    expect(tile.tabIndex).toBe(-1);
    expect(tile.hasAttribute("tabindex")).toBe(false);
    expect(getComputedStyle(tile).cursor).toBe("auto");
    expect(tile.className).not.toMatch(/hover:/);
    expect(getComputedStyle(tile, "::after").content).toBe("none");
    expect(getComputedStyle(tile).backgroundImage).toBe("none");
  }
}

export const InfoButtonsAndPlainTiles: Story = {
  name: "info buttons sit in every cell's top-end corner as their own stops; plain tiles are inert figures",
  render: () => <DividedCard />,
  play: async ({ canvasElement }) => {
    expectInfoButtons(canvasElement, 16);
    expectPlainTiles(canvasElement);
    // size="xl": the figure is the display step between 28px (phones) and 40px (from 1280px).
    for (const figure of canvasElement.querySelectorAll<HTMLElement>(".type-display-3")) {
      const size = px(getComputedStyle(figure).fontSize);
      expect(size).toBeGreaterThanOrEqual(28);
      expect(size).toBeLessThanOrEqual(36);
    }
    // Tab order: the tablist (one stop), then the info buttons in the cells' visual order.
    await userEvent.tab();
    expect(within(canvasElement).getByRole("tab", { name: reachName })).toHaveFocus();
    const order: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      await userEvent.tab();
      order.push(document.activeElement?.getAttribute("aria-label") ?? "");
    }
    expect(order).toEqual(["About daily reach", "About typical reach", "About followers", "About engagement"]);
  },
};

export const InfoButtonsWideInset: Story = {
  name: "--stat-divided-inset at 24px: the info buttons follow the inset",
  render: () => <DividedCard wide />,
  play: async ({ canvasElement }) => {
    expectInfoButtons(canvasElement, 24);
  },
};

export const LoadingTwoLinesBelowLg: Story = {
  name: "Group loadingLines { base: 2, lg: 1 }: a context wraps in each 2×2 row; the loading row holds the loaded height",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard wraps="group" knownText={false} loading name="Loading metrics" />
      <DividedCard wraps="group" name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      16,
    );
  },
};
export const LoadingTwoLinesOnATile: Story = {
  name: "Tile loadingLines { base: 2, lg: 1 }: one context wraps below lg; the loading row holds the loaded height",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard wraps="tile" knownText={false} loading name="Loading metrics" />
      <DividedCard wraps="tile" name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      16,
    );
  },
};

export const LoadingFallbackRowAligned: Story = {
  name: "first load (no context known): one line per cell by default, at the loaded row's height",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard knownText={false} loading name="Loading metrics" />
      <DividedCard name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      16,
    );
  },
};

export const LoadingNoLineRow: Story = {
  name: "loadingLines 0: a 2×2 row whose tiles have no line under the figure loads at the loaded row's height",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard noLines knownText={false} loading name="Loading metrics" />
      <DividedCard noLines name="Loaded metrics" />
      <DividedCard knownText={false} loading name="Default loading metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    const loading = canvas.getByRole("group", { name: "Loading metrics" });
    const loaded = canvas.getByRole("group", { name: "Loaded metrics" });
    const cells = (group: HTMLElement) =>
      [...group.querySelectorAll<HTMLElement>("[role='tab'], article")].sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return ra.top - rb.top || ra.left - rb.left;
      });
    const loadingCells = cells(loading);
    const loadedCells = cells(loaded);
    expect(loadingCells).toHaveLength(4);
    // Below lg the row is two by two; the second row has no lines, so it is shorter than the first, loaded and loading.
    expect(loadingCells[2]!.getBoundingClientRect().top).toBeGreaterThan(loadingCells[0]!.getBoundingClientRect().top);
    expect(loadedCells[2]!.getBoundingClientRect().height).toBeLessThan(loadedCells[0]!.getBoundingClientRect().height - 8);
    expect(Math.abs(loading.getBoundingClientRect().height - loaded.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
    loadingCells.forEach((cell, index) => {
      expect(Math.abs(cell.getBoundingClientRect().height - loadedCells[index]!.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
    });
    // The lineless cells draw two bars (label, figure); the others three.
    const visibleBars = (cell: HTMLElement) =>
      [...cell.querySelectorAll<HTMLElement>(".wmds-skeleton-host")].filter((el) => el.getClientRects().length > 0).length;
    expect(loadingCells.map(visibleBars)).toEqual([3, 3, 2, 2]);
    // Default (no loadingLines): every cell still holds one line, as before.
    const defaults = cells(canvas.getByRole("group", { name: "Default loading metrics" }));
    expect(defaults.map(visibleBars)).toEqual([3, 3, 3, 3]);
  },
};

export const LoadingKnownTextWraps: Story = {
  name: "Refresh (context known): the unseen line wraps as the loaded one, a bar per line, hidden from assistive tech",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard wraps="narrow" loading name="Loading metrics" />
      <DividedCard wraps="narrow" name="Loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    const loading = canvas.getByRole("group", { name: "Loading metrics" });
    expectLoadingAligned(loading, canvas.getByRole("group", { name: "Loaded metrics" }), 16);
    // The unseen text is not read, not selectable and not painted (find-in-page skips it).
    const unseen = [...loading.querySelectorAll<HTMLElement>("[aria-hidden='true']")].filter((el) =>
      el.textContent?.includes("vs previous 30 days"),
    );
    expect(unseen).toHaveLength(1);
    const style = getComputedStyle(unseen[0] as HTMLElement);
    expect(style.visibility).toBe("hidden");
    // WebKit has it under its prefix only.
    expect(style.getPropertyValue("user-select") || style.getPropertyValue("-webkit-user-select")).toBe("none");
    expect(canvas.getByRole("tab", { name: "Daily reach" })).toBeVisible();
  },
};

export const LoadingKnownTextAppCases: Story = {
  name: "Refresh, PitchKit's lines (wrap at 320 in both rows; at 1024 with a 24px inset): loading matches, no loadingLines",
  render: () => (
    <div className="flex flex-col gap-8">
      <DividedCard wraps="app" loading name="Loading metrics" />
      <DividedCard wraps="app" name="Loaded metrics" />
      <DividedCard wraps="app" wide loading name="Wide loading metrics" />
      <DividedCard wraps="app" wide name="Wide loaded metrics" />
    </div>
  ),
  play: async ({ canvas }) => {
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Loading metrics" }),
      canvas.getByRole("group", { name: "Loaded metrics" }),
      16,
    );
    expectLoadingAligned(
      canvas.getByRole("group", { name: "Wide loading metrics" }),
      canvas.getByRole("group", { name: "Wide loaded metrics" }),
      24,
    );
  },
};

/** Each part's text start from the card's start edge, and the space from the metric row to the title row. */
function cardInsets(root: HTMLElement) {
  const card = root.querySelector<HTMLElement>("[data-card]");
  const group = root.querySelector<HTMLElement>("[role='group']");
  const label = root.querySelector<HTMLElement>("[data-stat-label-row]");
  const title = root.querySelector<HTMLElement>("h2");
  const occupant = root.querySelector<HTMLElement>("[data-occupant] > p");
  if (card == null || group == null || label == null || title == null || occupant == null) throw new Error("part missing");
  const edge = card.getBoundingClientRect().left + px(getComputedStyle(card).borderLeftWidth);
  // The title row's own top: the header box (the h2's line box sits at its top).
  const header = title.closest<HTMLElement>("[data-slot], div") ?? title;
  return {
    tile: Math.round(label.getBoundingClientRect().left - edge),
    title: Math.round(title.getBoundingClientRect().left - edge),
    body: Math.round(occupant.getBoundingClientRect().left - edge),
    gap: Math.round(header.getBoundingClientRect().top - group.getBoundingClientRect().bottom),
  };
}

export const CardInsetDefault: Story = {
  name: "Card: by default the tiles, title and body start 16px in, and the title row sits 12px under the metric row",
  render: () => <DividedCard />,
  play: async ({ canvasElement }) => {
    expect(cardInsets(canvasElement)).toEqual({ tile: 16, title: 16, body: 16, gap: 12 });
  },
};

export const CardInsetKnobs: Story = {
  name: "Card --card-inset and --card-media-gap at 24px: tiles, title and body share the inset; 24px under the row",
  render: () => <DividedCard cardClassName="[--card-inset:1.5rem] [--card-media-gap:1.5rem]" />,
  play: async ({ canvasElement }) => {
    expect(cardInsets(canvasElement)).toEqual({ tile: 24, title: 24, body: 24, gap: 24 });
    expectInset(canvasElement, 24);
    expectBarOnRule(canvasElement);
    await expectRingInsideCard(canvasElement);
  },
};
