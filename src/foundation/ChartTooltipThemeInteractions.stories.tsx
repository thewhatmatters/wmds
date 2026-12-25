import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, waitFor } from "storybook/test";
import { Chart } from "../components/organisms/Chart/Chart";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import type { ChartSeriesConfig } from "../lib/chartTheme";

/**
 * A chart in a part of the page with its own `data-theme`: its tooltip, drawn outside that part, has that theme's
 * colours. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Chart tooltip theme",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const themes = ["studio", "paper", "report", "pitchkit", "soft", "dark", "light"] as const;
const color = "var(--color-chart-categorical-1)";
const config: ChartSeriesConfig = { followers: { label: "Followers", color }, reach: { label: "Reach", color: "var(--color-brand)" } };
const data = [140, 148, 156, 163, 174, 184].map((followers, month) => ({ date: new Date(2026, month + 6, 1), followers, reach: followers / 2 }));
const axis = (labels: string[]) => labels.map((label) => ({ key: label, label }));
const cells = ["Mon", "Tue"].flatMap((rowKey, row) =>
  ["Morning", "Evening"].map((columnKey, column) => ({ rowKey, columnKey, value: 4 + row * 3 + column })),
);

const Line = () => <Chart.Cartesian data={data} config={config} animate="none" minHeight={200} aria-label="Followers" />;
const Heat = () => (
  <Chart.Heatmap rows={axis(["Mon", "Tue"])} columns={axis(["Morning", "Evening"])} cells={cells} minHeight={200} aria-label="Posts" />
);

/** The chart, and the same panel drawn in place: what the tooltip has to look like. */
function Themed({ theme, children }: { theme?: string; children: ReactNode }) {
  return (
    <div data-theme={theme} data-part="" className="w-full bg-body p-4 text-fg">
      {children}
      <div data-in-place="" className="mt-4">
        <Chart.Tooltip.Content label="Oct 1" items={[{ key: "followers", label: "Followers", value: "163", color }]} />
      </div>
    </div>
  );
}

const part = () => document.querySelector<HTMLElement>("[data-part]")!;
const anchor = () => document.querySelector<HTMLElement>(".visx-tooltip")!;

/** Puts the mouse on the chart and waits for its tooltip. */
async function open() {
  await waitFor(() => expect(part().querySelector("svg rect, svg path")).not.toBeNull());
  await waitFor(() => {
    const box = part().querySelector("svg")!.getBoundingClientRect();
    const clientX = box.left + box.width * 0.62;
    const clientY = box.top + box.height * 0.62;
    const target = document.elementFromPoint(clientX, clientY)!;
    for (const type of ["pointerover", "pointermove", "mouseover", "mousemove"]) {
      const Kind = type.startsWith("pointer") ? PointerEvent : MouseEvent;
      target.dispatchEvent(new Kind(type, { bubbles: true, clientX, clientY, pointerType: "mouse" } as PointerEventInit));
    }
    expect(anchor()).not.toBeNull();
  });
}

/** What a theme sets on a panel: its fill, edge, corners and shadow, and the ink of the label, name, value and dot. */
function look(root: Element) {
  const panel = root.querySelector(".bg-popover")!;
  const { backgroundColor, borderColor, borderRadius, boxShadow } = getComputedStyle(panel);
  const ink = (selector: string) => getComputedStyle(panel.querySelector(selector)!).color;
  return {
    backgroundColor,
    borderColor,
    borderRadius,
    boxShadow,
    label: ink("p"),
    name: ink("[data-tooltip-name]"),
    value: ink("[data-tooltip-name] + span"),
    dot: getComputedStyle(panel.querySelector("li > [aria-hidden]")!).backgroundColor,
  };
}

const inPlace = () => look(document.querySelector("[data-in-place]")!);

/** The heatmap's dot has its cell's colour, so it is compared by its token instead. */
const withoutDot = ({ dot: _dot, ...rest }: ReturnType<typeof look>) => rest;

/** Each row's dot has the colour its line is drawn in. */
async function expectDotsAsLines() {
  const dots = [...anchor().querySelectorAll("li > [aria-hidden]")].map((dot) => getComputedStyle(dot).backgroundColor);
  const lines = [...part().querySelectorAll("svg path")]
    .map((path) => getComputedStyle(path).stroke)
    .filter((stroke) => stroke !== "none" && stroke !== "rgba(0, 0, 0, 0)");
  await expect(dots).toHaveLength(2);
  await expect(dots).toEqual(lines);
}

/** An overlay's fade in is over (the contrast check after the story reads the colours). */
const faded = () =>
  waitFor(() => {
    for (let node: Element | null = part(); node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
  });

const line = (theme: (typeof themes)[number]): Story => ({
  render: () => <Themed theme={theme}><Line /></Themed>,
  play: async () => {
    await open();
    await expect(look(anchor())).toEqual(inPlace());
    await expectDotsAsLines();
  },
});

export const Studio = line("studio");
export const Paper = line("paper");
export const Report = line("report");
export const Pitchkit = line("pitchkit");
export const Soft = line("soft");
export const Dark = line("dark");

export const HeatmapInStudio: Story = {
  render: () => <Themed theme="studio"><Heat /></Themed>,
  play: async () => {
    await open();
    await expect(withoutDot(look(anchor()))).toEqual(withoutDot(inPlace()));
  },
};

/** The page is dark and the chart's part is light. */
export const LightInADarkPage: Story = {
  globals: { theme: "dark" },
  render: () => <Themed theme="light"><Line /></Themed>,
  play: async () => {
    await open();
    await expect(look(anchor())).toEqual(inPlace());
    await expect(look(anchor()).backgroundColor).toBe("rgb(255, 255, 255)");
  },
};

/** The nearest theme counts, also inside an overlay with none or another one. */
export const PartOfADialog: Story = {
  render: () => (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content title="Followers">
        <Dialog.Body>
          <div data-theme="report"><Themed theme="studio"><Line /></Themed></div>
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    await faded();
    await open();
    await expect(anchor().parentElement).not.toBe(document.body);
    await expect(look(anchor())).toEqual(inPlace());
  },
};

function Kit({ children }: { children: ReactNode }) {
  const [kit, setKit] = useState<HTMLElement | null>(null);
  return (
    <div ref={setKit} data-theme="studio">
      <Dialog open onOpenChange={() => {}} container={kit}>
        <Dialog.Content title="Followers">
          <Dialog.Body>{children}</Dialog.Body>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}

/** The dialog is in the themed part already: the tooltip has the theme from there and sets none itself. */
export const DialogInAThemedPart: Story = {
  render: () => <Kit><Themed><Line /></Themed></Kit>,
  play: async () => {
    await faded();
    await open();
    await expect(anchor().hasAttribute("data-theme")).toBe(false);
    await expect(look(anchor())).toEqual(inPlace());
  },
};

/** The theme changes while the tooltip is open: to another, and to none. */
export const FollowsAChange: Story = {
  render: () => <Themed theme="studio"><Line /></Themed>,
  play: async () => {
    await open();
    const first = look(anchor());
    for (const theme of ["report", "paper"]) {
      part().dataset.theme = theme;
      await waitFor(() => expect(look(anchor())).toEqual(inPlace()));
      await expect(look(anchor()).backgroundColor).not.toBe(first.backgroundColor);
    }
    delete part().dataset.theme;
    await waitFor(() => expect(anchor().hasAttribute("data-theme")).toBe(false));
    await expect(look(anchor())).toEqual(inPlace());
  },
};

const box = () => {
  const { backgroundColor, backgroundImage, borderWidth, boxShadow, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, padding, width, height } =
    getComputedStyle(anchor());
  return { backgroundColor, backgroundImage, borderWidth, boxShadow, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, padding, width, height };
};

/** No theme around the chart: no attribute. And with each theme the anchor stays an unseen box of the same size and type. */
export const TheAnchorHasNoLookOfItsOwn: Story = {
  render: () => <Themed><Line /></Themed>,
  play: async () => {
    await open();
    await expect(anchor().hasAttribute("data-theme")).toBe(false);
    const plain = box();
    await expect(plain.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    for (const theme of themes) {
      part().dataset.theme = theme;
      await waitFor(() => expect(anchor().dataset.theme).toBe(theme));
      await expect(box(), theme).toEqual(plain);
    }
  },
};

/** The page's own theme is on `<html>`: the tooltip has it from there. */
export const ThemeOnThePage: Story = {
  render: () => <Themed><Line /></Themed>,
  play: async () => {
    document.documentElement.dataset.theme = "dark";
    try {
      await open();
      await expect(anchor().hasAttribute("data-theme")).toBe(false);
      await expect(look(anchor())).toEqual(inPlace());
      await expect(look(anchor()).backgroundColor).toBe("rgb(27, 27, 27)");
    } finally {
      delete document.documentElement.dataset.theme;
    }
  },
};
