import type { Meta, StoryObj } from "@storybook/react-vite";
import { EllipsisVertical, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Card } from "../components/molecules/Card/Card";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";
import { MoreMenu } from "../components/organisms/MoreMenu/MoreMenu";

/**
 * Card `variant="band"` alignment: every title sits at the same y whatever the band holds (info, aside, end, all of
 * them), alone or in a **Card.Group**; a fill-less control at the end of the band ends on the inset content's edge;
 * the info button follows the title's last word, wrapped or not. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Card band alignment",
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
  phone320: {
    name: "Phone 320",
    styles: { width: "320px", height: "900px" },
    type: "mobile" as const,
  },
  phone390: {
    name: "Phone 390",
    styles: { width: "390px", height: "900px" },
    type: "mobile" as const,
  },
  desktop1280: {
    name: "Desktop 1280",
    styles: { width: "1280px", height: "900px" },
    type: "desktop" as const,
  },
};

const at = (value: keyof typeof viewports) => ({
  globals: { viewport: { value, isRotated: false } },
  parameters: { viewport: { options: viewports } },
});

const cities = [
  { id: "all", label: "All cities" },
  { id: "lisbon", label: "Lisbon" },
  { id: "porto", label: "Porto" },
];

const shares = [
  { city: "Lisbon", share: "48%" },
  { city: "Porto", share: "31%" },
  { city: "Faro", share: "21%" },
];

/** Inset content whose last column ends on the inset's content edge. */
function Shares() {
  return (
    <ul className="grid gap-2">
      {shares.map((row) => (
        <li key={row.city} className="flex justify-between gap-4 type-body">
          <span>{row.city}</span>
          <span className="tabular-nums" data-inset-end="">
            {row.share}
          </span>
        </li>
      ))}
    </ul>
  );
}

function CityMenu() {
  return (
    <MoreMenu
      aria-label="City"
      trigger="text"
      label="All cities"
      items={cities}
    />
  );
}

function ViewSwitch() {
  const [view, setView] = useState("chart");
  return (
    <SegmentedControl
      aria-label="View"
      size="sm"
      value={view}
      onValueChange={setView}
    >
      <SegmentedControl.Item value="chart">Chart</SegmentedControl.Item>
      <SegmentedControl.Item value="table">Table</SegmentedControl.Item>
    </SegmentedControl>
  );
}

function BandCard({
  title,
  info,
  aside,
  end,
  testId,
}: {
  title: string;
  info?: string;
  aside?: ReactNode;
  end?: ReactNode;
  testId: string;
}) {
  return (
    <Card variant="band" data-testid={testId}>
      <Card.Header title={title} info={info} aside={aside} end={end} />
      <Card.Inset>
        <Shares />
      </Card.Inset>
    </Card>
  );
}

const infoText = "Nov 22 to Dec 21. Share of reach by city.";

/** The three-card group from PitchKit's Insights page: info, a text menu at the end, neither. */
function ThreeCards() {
  return (
    <Card.Group>
      <BandCard testId="info" title="Reach by city" info={infoText} />
      <BandCard testId="end" title="Top cities" end={<CityMenu />} />
      <BandCard testId="plain" title="Audience" />
    </Card.Group>
  );
}

/** Every combination of what a band holds beside its title. */
function Combinations() {
  const aside = <span>12 cities</span>;
  return (
    <Card.Group columns={{ base: 1, md: 2, lg: 3 }}>
      <BandCard testId="nothing" title="Audience" />
      <BandCard testId="info" title="Reach by city" info={infoText} />
      <BandCard testId="aside" title="Cities" aside={aside} />
      <BandCard testId="end" title="Top cities" end={<CityMenu />} />
      <BandCard
        testId="all"
        title="Every part"
        info={infoText}
        aside={aside}
        end={<CityMenu />}
      />
    </Card.Group>
  );
}

/** The same combinations, each card alone (no group). */
function Alone() {
  const aside = <span>12 cities</span>;
  return (
    <div className="grid gap-4">
      <BandCard testId="nothing" title="Audience" />
      <BandCard testId="info" title="Reach by city" info={infoText} />
      <BandCard testId="aside" title="Cities" aside={aside} />
      <BandCard testId="end" title="Top cities" end={<CityMenu />} />
      <BandCard
        testId="all"
        title="Every part"
        info={infoText}
        aside={aside}
        end={<CityMenu />}
      />
    </div>
  );
}

/** What can sit at the end of a band. */
function EndControls() {
  return (
    <div className="grid gap-4">
      <BandCard testId="menu" title="Menu" end={<CityMenu />} />
      <BandCard
        testId="ghost-md"
        title="Ghost md"
        end={
          <Button role="ghost" size="md">
            All cities
          </Button>
        }
      />
      <BandCard
        testId="ghost-sm"
        title="Ghost sm"
        end={
          <Button role="ghost" size="sm">
            All cities
          </Button>
        }
      />
      <BandCard
        testId="ghost-xs"
        title="Ghost xs"
        end={
          <Button role="ghost" size="xs">
            All cities
          </Button>
        }
      />
      <BandCard
        testId="kebab"
        title="Kebab"
        end={<MoreMenu aria-label="More" size="sm" items={cities} />}
      />
      <BandCard
        testId="icon-xs"
        title="Icon xs"
        end={
          <IconButton
            role="ghost"
            size="xs"
            aria-label="Add"
            icon={<Plus strokeWidth={2} />}
          />
        }
      />
      <BandCard
        testId="icon-md"
        title="Icon md"
        end={
          <IconButton
            role="ghost"
            size="md"
            aria-label="More"
            icon={<EllipsisVertical strokeWidth={2} />}
          />
        }
      />
      <BandCard
        testId="segmented"
        title="Segmented"
        end={
<ViewSwitch />
        }
      />
      <BandCard
        testId="secondary"
        title="Secondary"
        end={
          <Button role="secondary" size="sm">
            Export
          </Button>
        }
      />
    </div>
  );
}

/** Titles that wrap, with and without info, two cards across (PitchKit's narrow cards on a phone). */
function Wrapping() {
  return (
    <Card.Group columns={2}>
      <BandCard testId="one-line" title="Reach" info={infoText} />
      <BandCard testId="two-lines" title="Reach week by week" info={infoText} />
      <BandCard
        testId="long-word"
        title="Supercalifragilisticexpialidocious"
        info={infoText}
      />
      <BandCard
        testId="wrapped-end"
        title="Reach week by week"
        info={infoText}
        end={<CityMenu />}
      />
    </Card.Group>
  );
}

function Page({
  children,
  dir,
}: {
  children: ReactNode;
  dir?: "rtl";
}) {
  return (
    <div dir={dir} className="bg-body p-4 text-fg">
      {children}
    </div>
  );
}

const box = (element: Element) => element.getBoundingClientRect();

function cardsIn(scope: Element) {
  return [...scope.querySelectorAll<HTMLElement>("[data-testid]")];
}

/** The title's lines (text boxes), first to last. */
function titleLines(card: HTMLElement) {
  // The letters alone: an element in the heading may hold room of its own.
  const texts = document.createTreeWalker(card.querySelector("h3")!, NodeFilter.SHOW_TEXT);
  const rects: DOMRect[] = [];
  for (let text = texts.nextNode(); text != null; text = texts.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(text);
    rects.push(...[...range.getClientRects()].filter((rect) => rect.width > 0));
  }
  const lines: DOMRect[] = [];
  for (const rect of rects) {
    const line = lines.find((entry) => Math.abs(entry.top - rect.top) < 2);
    if (line == null) lines.push(rect);
    else
      lines[lines.indexOf(line)] = new DOMRect(
        Math.min(line.left, rect.left),
        line.top,
        Math.max(line.right, rect.right) - Math.min(line.left, rect.left),
        line.height,
      );
  }
  return lines;
}

/** The title's first line, from the card's top edge. */
const titleY = (card: HTMLElement) => titleLines(card)[0].top - box(card).top;

async function ready(width: number) {
  await document.fonts.ready;
  await expect(window.innerWidth).toBe(width);
}

/**
 * Every title sits at the same y — with nothing beside it, with info, with aside, with end, with all of them — in a
 * **Card.Group** and alone, and the same y in both.
 */
async function expectTitlesLevel(canvasElement: HTMLElement, width: number) {
  await ready(width);
  const grouped = cardsIn(canvasElement.querySelector("[data-layout='group']")!);
  const alone = cardsIn(canvasElement.querySelector("[data-layout='alone']")!);
  await expect(grouped).toHaveLength(5);
  await expect(alone).toHaveLength(5);
  const y = titleY(grouped[0]);
  for (const card of [...grouped, ...alone]) {
    await expect(titleLines(card)).toHaveLength(1);
    await expect(titleY(card)).toBeCloseTo(y, 0);
  }
  // A one-line band with a 44px menu at its end is still 52px.
  for (const card of alone.filter((entry) => entry.dataset.testid === "end"))
    await expect(
      box(card.querySelector("[data-card-band-header]")!).height,
    ).toBeCloseTo(52, 0);
}

function Levels() {
  return (
    <div className="grid gap-8">
      <div data-layout="group">
        <Combinations />
      </div>
      <div data-layout="alone">
        <Alone />
      </div>
    </div>
  );
}

/** 1280: the five combinations in a group (three across, then two) and alone. */
export const TitleLevelAt1280: Story = {
  ...at("desktop1280"),
  render: () => (
    <Page>
      <Levels />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectTitlesLevel(canvasElement, 1280);
  },
};

/** 390: the same, one card a row. */
export const TitleLevelAt390: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      <Levels />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectTitlesLevel(canvasElement, 390);
  },
};

/** The inset content's end edge: the end of the figures in the inset. */
function insetEdge(card: HTMLElement, rtl: boolean) {
  const figure = box(card.querySelector("[data-inset-end]")!);
  return rtl ? figure.left : figure.right;
}

/** The end of what a control draws: the label and chevron of a text button, the glyph of an icon button. */
function inkEdge(control: HTMLElement, rtl: boolean) {
  const ink = [...control.querySelectorAll<Element>("svg, span")]
    .filter((element) => element.closest("[role='status']") == null)
    .map(box)
    .filter((rect) => rect.width > 0);
  return rtl
    ? Math.min(...ink.map((rect) => rect.left))
    : Math.max(...ink.map((rect) => rect.right));
}

/**
 * A fill-less control at the end of the band ends its ink on the inset content's edge; its box, hover fill and the
 * 4px focus ring stay inside the card. A filled or outlined control keeps its box at the band's padding.
 */
async function expectEndEdges(
  canvasElement: HTMLElement,
  width: number,
  rtl = false,
) {
  await ready(width);
  const cards = cardsIn(canvasElement);
  const ghost = [
    "menu",
    "ghost-md",
    "ghost-sm",
    "ghost-xs",
    "kebab",
    "icon-xs",
    "icon-md",
  ];
  for (const card of cards) {
    const id = card.dataset.testid!;
    const header = card.querySelector<HTMLElement>("[data-card-band-header]")!;
    const button = header.querySelector<HTMLElement>(
      "[data-role]:not([aria-label^='About'])",
    );
    const control =
      button ?? header.querySelector<HTMLElement>("[role='radiogroup']");
    if (control == null) continue;
    const edge = insetEdge(card, rtl);
    const shell = box(card);
    const border = parseFloat(getComputedStyle(card).borderTopWidth);
    if (ghost.includes(id) || id === "end") {
      await expect(inkEdge(control, rtl)).toBeCloseTo(edge, 0);
      const rect = box(control);
      // The 2px ring sits 2px off the box: 4px out on every side, still inside the card.
      await expect(rect.left - 4).toBeGreaterThanOrEqual(shell.left + border - 0.5);
      await expect(rect.right + 4).toBeLessThanOrEqual(shell.right - border + 0.5);
      await expect(rect.top - 4).toBeGreaterThanOrEqual(shell.top + border - 0.5);
    } else {
      // Boxed controls: at the band's padding, as before.
      const padding = parseFloat(getComputedStyle(header).paddingInlineEnd);
      const inner = rtl
        ? box(header).left + padding
        : box(header).right - padding;
      const rect = box(control);
      await expect(rtl ? rect.left : rect.right).toBeCloseTo(inner, 0);
    }
  }
}

function Edges() {
  return (
    <div className="grid gap-8">
      <ThreeCards />
      <EndControls />
    </div>
  );
}

/** 1280: the "All cities" menu and every fill-less end control end on the figures under them. */
export const EndEdgeAt1280: Story = {
  ...at("desktop1280"),
  render: () => (
    <Page>
      <Edges />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectEndEdges(canvasElement, 1280);
  },
};

/** 390: the same with the band's 16px padding. */
export const EndEdgeAt390: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      <Edges />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectEndEdges(canvasElement, 390);
  },
};

/** 390, right to left: the controls end on the inset's left content edge. */
export const EndEdgeRtlAt390: Story = {
  ...at("phone390"),
  render: () => (
    <Page dir="rtl">
      <Edges />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectEndEdges(canvasElement, 390, true);
  },
};

/**
 * The info button follows the title's last word 6px after it, on that line (never a line of its own), wrapped or not,
 * and does not make the line taller; the heading is named by the title alone.
 */
async function expectInfoFollows(
  canvasElement: HTMLElement,
  width: number,
  rtl = false,
) {
  await ready(width);
  const cards = cardsIn(canvasElement);
  const expected: Record<string, number> = {
    "one-line": 1,
    "two-lines": 2,
    "wrapped-end": 2,
  };
  for (const card of cards) {
    const id = card.dataset.testid!;
    const lines = titleLines(card);
    if (id in expected) await expect(lines).toHaveLength(expected[id]);
    if (id === "long-word") await expect(lines.length).toBeGreaterThanOrEqual(2);
    const last = lines.at(-1)!;
    const info = box(
      within(card).getByRole("button", { name: /^About / }),
    );
    const gap = rtl ? last.left - info.right : info.left - last.right;
    await expect(gap, `${id}: info after the last line`).toBeCloseTo(6, 0);
    // Centred on the last line, so on it.
    await expect(info.top + info.height / 2).toBeCloseTo(
      last.top + last.height / 2,
      0,
    );
    // 20px lines, and the 28px row's 4px above and below: the button adds no height.
    const group = card.querySelector("h3")!.parentElement!;
    await expect(box(group).height).toBeCloseTo(lines.length * 20 + 8, 0);
    const heading = within(card).getByRole("heading", { level: 3 });
    await expect(heading).toHaveAccessibleName(
      heading.textContent!.trim(),
    );
  }
  // Two lines with the info button: the band is the same height as two lines without it would be.
  await expect(
    box(
      cards
        .find((card) => card.dataset.testid === "two-lines")!
        .querySelector("[data-card-band-header]")!,
    ).height,
  ).toBeCloseTo(12 + 48 + 8, 0);
}

/** 390, two cards across: "Reach week by week" wraps and the button follows "week". */
export const InfoAfterWrappedTitleAt390: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      <Wrapping />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectInfoFollows(canvasElement, 390);
  },
};

/** 320: the same, narrower. */
export const InfoAfterWrappedTitleAt320: Story = {
  ...at("phone320"),
  render: () => (
    <Page>
      <Wrapping />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectInfoFollows(canvasElement, 320);
  },
};

/** 390, right to left: the button follows the last word on its left. */
export const InfoAfterWrappedTitleRtlAt390: Story = {
  ...at("phone390"),
  render: () => (
    <Page dir="rtl">
      <Wrapping />
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await expectInfoFollows(canvasElement, 390, true);
  },
};

/** The three-card group for screenshots: info, a text menu at the end, neither. */
export const Group: Story = {
  render: () => (
    <Page>
      <ThreeCards />
    </Page>
  ),
};

/** Wrapped titles for screenshots. */
export const WrappedTitles: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      <Wrapping />
    </Page>
  ),
};

const sweepTitles = [
  "Reach week by week",
  "Supercalifragilisticexpialidocious",
  "Your recommendations",
  "Reach per day across every connected account",
];

/**
 * Every width from 120px to 360px: the info button stays on the title's last line, 6px after its last word, even
 * where the title alone just fills the line.
 */
export const InfoNeverAloneAnyWidth: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      {sweepTitles.map((title, index) => (
        <div key={title}>
          <div data-sweep="" style={{ width: 120 }}>
            <BandCard testId={`sweep-${index}`} title={title} info={infoText} />
          </div>
          <div data-sweep-rtl="" dir="rtl" style={{ width: 120 }}>
            <BandCard testId={`sweep-rtl-${index}`} title={title} info={infoText} />
          </div>
        </div>
      ))}
    </Page>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const frames = [
      ...canvasElement.querySelectorAll<HTMLElement>("[data-sweep], [data-sweep-rtl]"),
    ];
    for (const frame of frames) {
      const rtl = frame.dir === "rtl";
      const card = frame.querySelector<HTMLElement>("[data-testid]")!;
      const button = within(card).getByRole("button", { name: /^About / });
      // Whatever the heading holds inside, its name is the title.
      expect(button).toHaveAccessibleName(`About ${within(card).getByRole("heading").textContent}`);
      const misses: number[] = [];
      for (let width = 120; width <= 360; width += 1) {
        frame.style.width = `${width}px`;
        const last = titleLines(card).at(-1)!;
        const info = box(button);
        const gap = rtl ? last.left - info.right : info.left - last.right;
        const centre = info.top + info.height / 2 - (last.top + last.height / 2);
        if (Math.abs(gap - 6) > 1 || Math.abs(centre) > 1) misses.push(width);
      }
      await expect(misses, frame.textContent ?? "").toEqual([]);
    }
  },
};

/** The inset the stylesheet gives `pointer-coarse:after:-inset-2` under (pointer: coarse); this browser has a mouse. */
function coarseTapInset(): string | null {
  const visit = (rules: CSSRuleList, coarse: boolean): string | null => {
    for (const rule of Array.from(rules)) {
      if (
        rule instanceof CSSStyleRule &&
        coarse &&
        rule.selectorText.includes("pointer-coarse\\:after\\:-inset-2")
      )
        return rule.style.getPropertyValue("inset").trim();
      if (rule instanceof CSSGroupingRule) {
        const inCoarse =
          coarse ||
          (rule instanceof CSSMediaRule &&
            rule.conditionText.includes("pointer: coarse"));
        const found = visit(rule.cssRules, inCoarse);
        if (found != null) return found;
      }
    }
    return null;
  };
  for (const sheet of Array.from(document.styleSheets)) {
    const found = visit(sheet.cssRules, false);
    if (found != null) return found;
  }
  return null;
}

const tooltip = () => document.querySelector<HTMLElement>("[role='tooltip']");

/**
 * Touch, not hover: a tap on the header's info button opens its tooltip and a second tap keeps it; a tap elsewhere
 * closes it; a long press opens it; Escape closes it. Hover and the keyboard still open it. On a touch screen the
 * 28px button takes taps in a 44px square.
 */
export const InfoOpensOnTouch: Story = {
  ...at("phone390"),
  render: () => (
    <Page>
      <ThreeCards />
      <p className="mt-4 type-body">Elsewhere</p>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "About Reach by city" });
    const elsewhere = canvas.getByText("Elsewhere");

    // A tap opens it; it stays; a second tap keeps it; a tap elsewhere closes it.
    await userEvent.pointer({ keys: "[TouchA]", target: button });
    await waitFor(() => expect(tooltip()).toHaveTextContent(infoText));
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(tooltip()).not.toBeNull();
    await userEvent.pointer({ keys: "[TouchA]", target: button });
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(tooltip()).toHaveTextContent(infoText);
    await userEvent.pointer({ keys: "[TouchA]", target: elsewhere });
    await waitFor(() => expect(tooltip()).toBeNull());

    // A long press opens it; Escape closes it.
    const touch = { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 7, isPrimary: true };
    button.dispatchEvent(new PointerEvent("pointerdown", touch));
    await new Promise((resolve) => setTimeout(resolve, 700));
    button.dispatchEvent(new PointerEvent("pointerup", touch));
    await waitFor(() => expect(tooltip()).toHaveTextContent(infoText));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltip()).toBeNull());

    // Hover and focus still open it.
    await userEvent.hover(button);
    await waitFor(() => expect(tooltip()).toHaveTextContent(infoText));
    await userEvent.unhover(button);
    await waitFor(() => expect(tooltip()).toBeNull());
    button.focus();
    await waitFor(() => expect(tooltip()).toHaveTextContent(infoText));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltip()).toBeNull());

    // 44px of tap area on a touch screen: the 28px button plus an 8px layer on every side.
    await expect(box(button).width).toBeCloseTo(28, 0);
    await expect(box(button).height).toBeCloseTo(28, 0);
    const inset = coarseTapInset();
    await expect(inset).not.toBeNull();
    const probe = document.createElement("div");
    probe.style.width = inset!.replace(/^calc\((.*)\)$/, "calc(-1 * ($1))");
    document.body.append(probe);
    const layer = box(probe).width;
    probe.remove();
    await expect(28 + 2 * layer).toBeCloseTo(44, 0);
  },
};
