import { Component, Profiler, useLayoutEffect, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy } from "lucide-react";
import { expect } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { CopyField } from "../components/molecules/CopyField/CopyField";
import { copyFieldButtonClasses } from "../components/molecules/CopyField/copyFieldStyles";
import { Search } from "../components/molecules/Search/Search";
import { SelectableCard } from "../components/molecules/SelectableCard/SelectableCard";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";

/**
 * The parts that measure whether they fit (`useFit`) settle at every width: the choice at a width is the same whichever
 * shape they had before, so it never swings back and forth. One of each at every pixel from 120px to 260px at normal
 * text, and on to 480px in 2px steps at 200%, where the turning points are twice as wide. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Parts that measure settle",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const from = 120;
const to = 260;
const steps = Array.from({ length: to - from + 1 }, (_, index) => from + index);
const largeSteps = [...steps, ...Array.from({ length: 110 }, (_, index) => to + 2 * (index + 1))];
const widthsAt = (rootSize: number) => (rootSize > 16 ? largeSteps : steps);

/** Commits per place since the last reset. */
const commits = new Map<string, number>();
const errors: string[] = [];

class Catch extends Component<{ id: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    errors.push(`${this.props.id}: ${error.message.slice(0, 60)}`);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Sweep({ rootSize, once = false, children }: { rootSize: number; once?: boolean; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = `${rootSize}px`;
    return () => {
      root.style.fontSize = before;
    };
  }, [rootSize]);
  if (once) return <>{children}</>;
  return (
    <>
      {widthsAt(rootSize).map((width) => (
        <div key={width} data-place={width} className="[contain:layout]" style={{ width }}>
          <Catch id={`${width}px`}>
            <Profiler id={`${width}`} onRender={(id) => commits.set(id, (commits.get(id) ?? 0) + 1)}>
              {children}
            </Profiler>
          </Catch>
        </div>
      ))}
    </>
  );
}

const frames = async (count: number) => {
  for (let index = 0; index < count; index += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
};

/**
 * Each place takes its width from both sides and from far on both sides. At its width: at most one render for the new
 * shape, the same shape every time, and nothing changes once it is there.
 */
function settles(part: string, rootSize: number): Story["play"] {
  return async ({ canvasElement }) => {
    await document.fonts.ready;
    await frames(3);
    expect(errors.splice(0)).toEqual([]);
    const places = [...canvasElement.querySelectorAll<HTMLElement>("[data-place]")];
    expect(places).toHaveLength(widthsAt(rootSize).length);
    const fits = () => places.map((place) => place.querySelector<HTMLElement>(part)!.dataset.fit ?? "row");
    const mounted = fits();
    // The sweep crosses a turning point.
    expect(new Set(mounted).size).toBeGreaterThan(1);
    const most = new Map<string, number>();
    for (const start of [(width: number) => width - 1, (width: number) => width + 1, () => from, () => widthsAt(rootSize).at(-1)!]) {
      for (const place of places) place.style.width = `${start(Number(place.dataset.place))}px`;
      await frames(3);
      commits.clear();
      for (const place of places) place.style.width = `${place.dataset.place}px`;
      await frames(3);
      expect(errors.splice(0)).toEqual([]);
      expect(fits()).toEqual(mounted);
      for (const [id, count] of commits) most.set(id, Math.max(most.get(id) ?? 0, count));
      commits.clear();
      // At rest: nothing renders.
      await frames(4);
      expect([...commits]).toEqual([]);
    }
    expect([...most].filter(([, count]) => count > 1)).toEqual([]);
  };
}

// The shell: the element the shape is on.
const copyFieldShell = "div:has(> button)";
/** Short enough to be whole beside the button at some of the widths: there "cut" depends on the button's own width. */
const values = [
  { value: "MAYA", copyLabel: "Copy" },
  { value: "MAYA-24", copyLabel: "Copy" },
  { value: "MAYA-24", copyLabel: "Copy link" },
  { value: "pitchkit.so/maya-okafor", copyLabel: "Copy link" },
];

const copyFields = (rootSize: number, index: number): Story => ({
  name: `CopyField, ${values[index].value} with ${values[index].copyLabel}, ${rootSize / 0.16}% text: one choice at every width`,
  render: () => (
    <Sweep rootSize={rootSize}>
      <CopyField aria-label="Value" {...values[index]} />
    </Sweep>
  ),
  play: settles(copyFieldShell, rootSize),
});

export const CopyFieldShortest: Story = copyFields(16, 0);
export const CopyFieldShort: Story = copyFields(16, 1);
export const CopyFieldShortLongerLabel: Story = copyFields(16, 2);
export const CopyFieldLink: Story = copyFields(16, 3);
export const CopyFieldShortestLargeText: Story = copyFields(32, 0);
export const CopyFieldShortLargeText: Story = copyFields(32, 1);
export const CopyFieldShortLongerLabelLargeText: Story = copyFields(32, 2);
export const CopyFieldLinkLargeText: Story = copyFields(32, 3);

const buttonWidths = (rootSize: number): Story => ({
  name: `CopyField's button at rest is as wide with \`wrap\` as without, ${rootSize / 0.16}% text`,
  render: () => (
    <Sweep rootSize={rootSize} once>
      {["Copy", "Copy link", "Link kopieren und teilen"].flatMap((label) =>
        (["idle", "success"] as const).map((status) => (
          <div key={`${label} ${status}`} data-pair={`${label}, ${status}`}>
            {[false, true].map((wrap) => (
              <div key={String(wrap)} className="flex w-[1000px]">
                <Button
                  role="secondary"
                  size="sm"
                  wrap={wrap}
                  icon={<Copy strokeWidth={2} />}
                  status={status}
                  statusLabels={{ success: "Copied" }}
                  className={copyFieldButtonClasses}
                >
                  {label}
                </Button>
              </div>
            ))}
          </div>
        )),
      )}
    </Sweep>
  ),
  // CopyField measures at rest while its button still has the `wrap` of the last choice. The same width both ways is
  // what keeps the choice from depending on the last one.
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    await frames(3);
    const pairs = [...canvasElement.querySelectorAll<HTMLElement>("[data-pair]")];
    expect(pairs).toHaveLength(6);
    for (const pair of pairs) {
      const [plain, wrapping] = [...pair.querySelectorAll("button")].map((button) => button.getBoundingClientRect().width);
      expect(wrapping, pair.dataset.pair).toBeCloseTo(plain, 1);
    }
  },
});

export const ButtonAtRest: Story = buttonWidths(16);
export const ButtonAtRestLargeText: Story = buttonWidths(32);

const segments = (rootSize: number): Story => ({
  name: `SegmentedControl, ${rootSize / 0.16}% text: one choice at every width`,
  render: () => (
    <Sweep rootSize={rootSize}>
      <SegmentedControl aria-label="Range" size="xs" value="30d" onValueChange={() => {}}>
        {["7d", "30d", "90d", "1y"].map((range) => (
          <SegmentedControl.Item key={range} value={range}>
            {range}
          </SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </Sweep>
  ),
  play: settles("[role='radiogroup']", rootSize),
});

export const Segments: Story = segments(16);
export const SegmentsLargeText: Story = segments(32);

const rows = (rootSize: number): Story => ({
  name: `SelectableCard rows, ${rootSize / 0.16}% text: one choice at every width`,
  render: () => (
    <Sweep rootSize={rootSize}>
      <SelectableCard.Group label="Posts" layout="list" values={[]} onValuesChange={() => {}}>
        <SelectableCard value="a" title="8.4K reached" description="612 likes" media={<img src="/sample/media-dish.svg" alt="" />} />
      </SelectableCard.Group>
    </Sweep>
  ),
  play: settles("div:has(> [data-slot='selectable-card']), div:has(> label)", rootSize),
});

export const Rows: Story = rows(16);
export const RowsLargeText: Story = rows(32);

const searches = (rootSize: number, actionLabel: string, actionStatus?: "idle"): Story => ({
  name: `Search with ${actionLabel}${actionStatus ? " and a status" : ""}, ${rootSize / 0.16}% text: one choice at every width`,
  render: () => (
    <Sweep rootSize={rootSize}>
      <Search size="sm" label="Email address" actionLabel={actionLabel} actionStatus={actionStatus} actionStatusLabels={{ loading: "Go", success: "OK", error: "No" }} />
    </Sweep>
  ),
  play: settles("[class~='group/search']", rootSize),
});
export const SearchGo: Story = searches(16, "GO");
export const SearchSubscribe: Story = searches(16, "Join", "idle");
export const SearchGoLargeText: Story = searches(32, "GO");
export const SearchSubscribeLargeText: Story = searches(32, "Join", "idle");
