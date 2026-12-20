import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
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

function DividedCard({ loading = false, name = "Insights metrics" }: { loading?: boolean; name?: string }) {
  const [metric, setMetric] = useState("reach");
  return (
    <Card variant="outlined" as="section" aria-label={`${name} card`} data-card={name}>
      <Card.Media>
        <Stat.Group aria-label={name} columns={4} variant="divided" value={metric} onValueChange={setMetric}>
          <Stat.Tab size="lg" tabValue="reach" label="Reach" value="61.4K" context="+38% vs previous" loading={loading} />
          <Stat size="lg" label="Typical reach" value="11.2K" context="+9%" loading={loading} />
          <Stat.Tab size="lg" tabValue="followers" label="Followers" value="18,412" context="+612" loading={loading} />
          <Stat size="lg" label="Engagement" value="6.1%" context="−0.4 pts" loading={loading} />
        </Stat.Group>
      </Card.Media>
      <Card.Header start={<h2 className="type-label text-fg">Reach per day</h2>} />
      <Card.Body>
        <div className="min-h-24" />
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

export const ArrowsAcrossNonAdjacentTabs: Story = {
  name: "tabs in columns 1 and 3, plain tiles between: arrows move between the tabs in visual order",
  render: () => <DividedCard />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Insights metrics" });
    const tablist = canvas.getByRole("tablist", { name: "Insights metrics" });
    const reach = canvas.getByRole("tab", { name: "Reach, 61.4K, +38% vs previous" });
    const followers = canvas.getByRole("tab", { name: "Followers, 18,412, +612" });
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
  },
};

export const FocusRingInsideCard: Story = {
  name: "the focus ring on the selected corner tab is inset, above the bar and inside the card's rounded corner",
  render: () => <DividedCard />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.tab();
    const reach = canvas.getByRole("tab", { name: "Reach, 61.4K, +38% vs previous" });
    await expect(reach).toHaveFocus();
    await expect(reach.matches(":focus-visible")).toBe(true);
    await expect(reach).toHaveAttribute("aria-selected", "true");

    const card = canvasElement.querySelector<HTMLElement>("[data-card]");
    if (card == null) throw new Error("card missing");
    const cardRect = card.getBoundingClientRect();
    const tabRect = reach.getBoundingClientRect();
    const ring = getComputedStyle(reach, "::before");
    const after = getComputedStyle(reach, "::after");

    // Inset 2px ring on a layer that covers the tab and sits above the bar.
    await expect(ring.boxShadow).toMatch(/0px 0px 0px 2px inset/);
    await expect(ring.position).toBe("absolute");
    await expect(Number.parseInt(ring.zIndex, 10)).toBeGreaterThan(Number.parseInt(after.zIndex, 10) || 0);
    await expect(px(ring.top)).toBe(0);
    await expect(px(ring.left)).toBe(0);

    // The tab sits in the card's top-start corner, inside the card's box (nothing outside to clip).
    await expect(Math.abs(tabRect.top - cardRect.top)).toBeLessThanOrEqual(1);
    await expect(Math.abs(tabRect.left - cardRect.left)).toBeLessThanOrEqual(1);
    await expect(tabRect.right).toBeLessThanOrEqual(cardRect.right);
    // In that corner the ring follows the card's radius, so the card's rounded clip never cuts it.
    const cardRadius = px(getComputedStyle(card).borderTopLeftRadius);
    await expect(cardRadius).toBeGreaterThan(0);
    await expect(px(ring.borderTopLeftRadius)).toBeGreaterThanOrEqual(cardRadius);
    // Inner corners stay square.
    await expect(px(ring.borderBottomLeftRadius)).toBe(0);
    await expect(px(ring.borderBottomRightRadius)).toBe(0);
  },
};

export const SelectedBarOnRule: Story = {
  name: "the selected bar covers the rule under its cell, full cell width; unselected tabs have no bar at rest",
  render: () => <DividedCard />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Insights metrics" });
    const reach = canvas.getByRole("tab", { name: "Reach, 61.4K, +38% vs previous" });
    const followers = canvas.getByRole("tab", { name: "Followers, 18,412, +612" });

    const bar = barRect(reach);
    const rule = ruleUnder(reach, group);
    await expect(bar.color).not.toBe(transparent);
    await expect(bar.bottom - bar.top).toBe(2);
    // The bar's bottom edge is the rule's bottom edge: the 1px rule is under the bar.
    await expect(Math.abs(bar.bottom - rule.bottom)).toBeLessThanOrEqual(0.5);
    await expect(bar.top).toBeLessThanOrEqual(rule.top);
    // Full cell width (between the dividers).
    const { rect, border } = box(reach);
    await expect(bar.left).toBe(rect.left + border.left);
    await expect(bar.right).toBe(rect.right - border.right);

    await expect(barRect(followers).color).toBe(transparent);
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
    const loading = canvas.getByRole("group", { name: "Loading metrics" });
    const loaded = canvas.getByRole("group", { name: "Loaded metrics" });
    await expect(loading.querySelectorAll("[aria-busy='true']")).toHaveLength(4);

    // The same cells, in the same order: the row's tabs (in the tablist) and plain tiles, by position.
    const cells = (group: HTMLElement) =>
      [...group.querySelectorAll<HTMLElement>("[role='tab'], article")].sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return ra.top - rb.top || ra.left - rb.left;
      });
    const loadingCells = cells(loading);
    const loadedCells = cells(loaded);
    await expect(loadingCells).toHaveLength(4);

    // No jump: the loading row and each cell are the loaded row's height.
    await expect(Math.abs(loading.getBoundingClientRect().height - loaded.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
    loadingCells.forEach((cell, index) => {
      const target = loadedCells[index];
      if (target == null) throw new Error("cell missing");
      expect(Math.abs(cell.getBoundingClientRect().height - target.getBoundingClientRect().height)).toBeLessThanOrEqual(1);
    });

    // Placeholders line up across the row: each cell's three bars (label, value, the line under it) sit at the same offsets.
    const bars = (cell: HTMLElement) =>
      [...cell.querySelectorAll<HTMLElement>(":has(> [data-skeleton-shimmer])")].map((el) => Math.round(el.getBoundingClientRect().top - cell.getBoundingClientRect().top));
    const offsets = loadingCells.map(bars);
    await expect(offsets[0]?.length).toBe(3);
    for (const offset of offsets) await expect(offset).toEqual(offsets[0]);
  },
};
