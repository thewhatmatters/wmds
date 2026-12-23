/** @vitest-environment happy-dom */
import { act, createElement, type ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MotionConfig } from "motion/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "./atoms/Button/Button";
import { Skeleton } from "./atoms/Skeleton/Skeleton";
import { ReorderList } from "./molecules/ReorderList/ReorderList";
import { StickyHeader } from "./molecules/StickyHeader/StickyHeader";
import { TileGrid } from "./molecules/TileGrid/TileGrid";
import { Chart } from "./organisms/Chart/Chart";
import { chartSeriesConfigFromKeys } from "../lib/chartTheme";
import { HeroTileStack } from "./organisms/HeroTileStack/HeroTileStack";
import { Tab } from "./organisms/Tab/Tab";

/**
 * Components that read Motion's `useReducedMotion()` in render. It is false on the server and true on the first
 * client render of a reader who prefers reduced motion, so anything it decides must not change the markup: the server
 * HTML has to hydrate for that reader without a mismatch (React error 418 and a client re-render in production).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Motion reads the setting once and then follows the query's change events, so the stub keeps its listeners. */
let reducedMotion = false;
const motionListeners = new Set<() => void>();

function setReducedMotion(next: boolean) {
  reducedMotion = next;
  for (const listener of motionListeners) listener();
}

const cases: Record<string, () => ReactElement> = {
  Skeleton: () => createElement(Skeleton, { width: 120, height: 16 }),
  "Button status loading": () =>
    createElement(Button, { status: "loading", statusLabels: { loading: "Saving" }, children: "Save" }),
  "StickyHeader under MotionConfig user": () =>
    createElement(
      MotionConfig,
      { reducedMotion: "user" },
      createElement(StickyHeader, { expanded: "Profile", collapsed: "Name", "aria-label": "Profile" }),
    ),
  HeroTileStack: () =>
    createElement(HeroTileStack, {
      tiles: [
        { src: "/a.png", alt: "A" },
        { src: "/b.png", alt: "B" },
      ],
    }),
  ReorderList: () =>
    createElement(ReorderList, {
      order: ["b", "a"],
      onOrderChange: () => {},
      "aria-label": "Sections",
      children: [
        createElement(ReorderList.Item, { key: "a", value: "a", name: "A", children: "A" }),
        createElement(ReorderList.Item, { key: "b", value: "b", name: "B", children: "B" }),
        createElement(ReorderList.Fixed, { key: "f", after: 1, children: "Stays" }),
      ],
    }),
  TileGrid: () =>
    createElement(TileGrid, { "aria-label": "Tiles" }, createElement(TileGrid.Item, { key: "a" }, "A")),
  "Chart.RankedBars": () => createElement(Chart.RankedBars, { "aria-label": "Share", items: [{ label: "Design", value: 40 }] }),
  "Chart.RankedBars animate initial": () =>
    createElement(Chart.RankedBars, {
      "aria-label": "Share",
      animate: "initial",
      items: [
        { label: "Design", value: 40 },
        { label: "Build", value: 25 },
      ],
    }),
  "Chart.SegmentedBar animate initial": () =>
    createElement(Chart.SegmentedBar, { value: 30, max: 60, animate: "initial" }),
  "Chart.SegmentedRing animate initial": () =>
    createElement(Chart.SegmentedRing, { value: 30, max: 60, animate: "initial" }),
  "Chart.Cartesian animate initial": () =>
    createElement(Chart.Cartesian, {
      "aria-label": "Reach",
      animate: "initial",
      config: chartSeriesConfigFromKeys([{ key: "reach", label: "Reach" }]),
      data: [
        { date: new Date("2026-12-01T00:00:00Z"), reach: 4 },
        { date: new Date("2026-12-02T00:00:00Z"), reach: 6 },
      ],
    }),
  Tab: () =>
    createElement(
      Tab.Group,
      {
        value: "a",
        onValueChange: () => {},
        "aria-label": "Views",
        children: [createElement(Tab, { key: "a", value: "a", children: "A" }), createElement(Tab, { key: "b", value: "b", children: "B" })],
      },
    ),
};

describe("reduced motion hydration", () => {
  beforeAll(() => {
    window.matchMedia = ((query: string) => {
      const motionQuery = query.includes("prefers-reduced-motion");
      return {
        get matches() {
          return motionQuery && reducedMotion;
        },
        media: query,
        addEventListener: (_type: string, listener: () => void) => {
          if (motionQuery) motionListeners.add(listener);
        },
        removeEventListener: (_type: string, listener: () => void) => {
          motionListeners.delete(listener);
        },
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
        onchange: null,
      };
    }) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  for (const [name, tree] of Object.entries(cases)) {
    it(`${name} hydrates its server markup for a reader who prefers reduced motion`, async () => {
      // The server can't know the setting: its markup is the no-preference one.
      setReducedMotion(false);
      const container = document.createElement("div");
      container.innerHTML = renderToString(tree());
      document.body.append(container);

      setReducedMotion(true);
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
      const onRecoverableError = vi.fn();
      const root = await act(async () => hydrateRoot(container, tree(), { onRecoverableError }));

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      await act(async () => root.unmount());
    });
  }

  it("Chart.RankedBars with animate initial fills its bars at once for a reader who prefers reduced motion", async () => {
    setReducedMotion(false);
    const tree = () =>
      createElement(Chart.RankedBars, { "aria-label": "Share", animate: "initial", items: [{ label: "Design", value: 40 }] });
    const container = document.createElement("div");
    container.innerHTML = renderToString(tree());
    document.body.append(container);
    const fill = () => container.querySelector<HTMLElement>("[role=meter] > span")!;
    expect(fill().style.transform).toContain("scaleX(0)");

    setReducedMotion(true);
    const root = await act(async () => hydrateRoot(container, tree()));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(fill().style.transform).not.toContain("scaleX(0)");
    await act(async () => root.unmount());
  });

  it("Skeleton keeps its shimmer band in the markup and hides it with CSS under reduced motion", () => {
    setReducedMotion(true);
    const html = renderToString(createElement(Skeleton, { width: 120, height: 16 }));
    expect(html).toContain("data-skeleton-shimmer");
    expect(html).toContain("motion-reduce:hidden");
  });
});
