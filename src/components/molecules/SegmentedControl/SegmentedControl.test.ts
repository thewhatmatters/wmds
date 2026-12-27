/** @vitest-environment happy-dom */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it } from "vitest";
import { SegmentedControl, segmentedControlSizes } from "./SegmentedControl";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("SegmentedControl", () => {
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = undefined;
    container = undefined;
  });

  function render(node: ReturnType<typeof createElement>) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root?.render(createElement(MotionConfig, { reducedMotion: "always" }, node));
    });
    return container;
  }

  it("gives every segment a 44px-tall tap layer on a touch screen, at each size", () => {
    const view = render(
      createElement(
        "div",
        null,
        segmentedControlSizes.map((size) =>
          createElement(SegmentedControl, {
            key: size,
            "aria-label": `View ${size}`,
            size,
            value: "list",
            onValueChange: () => {},
            children: [
              createElement(SegmentedControl.Item, { key: "list", value: "list", children: "List" }),
              createElement(SegmentedControl.Item, { key: "grid", value: "grid", children: "Grid" }),
            ],
          }),
        ),
      ),
    );

    const segments = [...view.querySelectorAll("[role='radio']")];
    expect(segments).toHaveLength(segmentedControlSizes.length * 2);
    for (const segment of segments) {
      const classes = segment.className.split(/\s+/);
      // The layer hangs off the segment, 44px tall and centred on it, and only on coarse pointers.
      expect(classes).toContain("relative");
      expect(classes).toContain("pointer-coarse:after:absolute");
      expect(classes).toContain("pointer-coarse:after:h-11");
      expect(classes).toContain("pointer-coarse:after:top-1/2");
      expect(classes).toContain("pointer-coarse:after:-translate-y-1/2");
      expect(classes).toContain("pointer-coarse:after:content-['']");
      // No wider than the segment: its neighbours sit edge to edge.
      expect(classes).toContain("pointer-coarse:after:inset-x-0");
      // The track keeps its cluster height; nothing grows on touch.
      expect(classes.some((name) => name.startsWith("pointer-coarse:min-h") || name.startsWith("pointer-coarse:h-"))).toBe(false);
    }
  });

  it("selects a segment on click and leaves the selected one alone", () => {
    const picked: string[] = [];
    const view = render(
      createElement(SegmentedControl, {
        "aria-label": "View",
        value: "list",
        onValueChange: (value: string) => picked.push(value),
        children: [
          createElement(SegmentedControl.Item, { key: "list", value: "list", children: "List" }),
          createElement(SegmentedControl.Item, { key: "grid", value: "grid", children: "Grid" }),
        ],
      }),
    );
    const [list, grid] = [...view.querySelectorAll<HTMLButtonElement>("[role='radio']")];
    expect(list?.getAttribute("aria-checked")).toBe("true");
    act(() => {
      list?.click();
      grid?.click();
    });
    expect(picked).toEqual(["grid"]);
  });

  function renderThree(value: string, picked: string[], extra: { disabledGrid?: boolean } = {}) {
    return render(
      createElement(SegmentedControl, {
        "aria-label": "View",
        value,
        onValueChange: (next: string) => picked.push(next),
        children: [
          createElement(SegmentedControl.Item, { key: "list", value: "list", children: "List" }),
          createElement(SegmentedControl.Item, { key: "grid", value: "grid", disabled: extra.disabledGrid, children: "Grid" }),
          createElement(SegmentedControl.Item, { key: "board", value: "board", children: "Board" }),
        ],
      }),
    );
  }

  function press(target: Element, key: string) {
    act(() => {
      target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    });
  }

  it("keeps one tab stop: the selected segment", () => {
    const view = renderThree("grid", []);
    const tabIndexes = [...view.querySelectorAll<HTMLButtonElement>("[role='radio']")].map((el) => el.tabIndex);
    expect(tabIndexes).toEqual([-1, 0, -1]);
  });

  it("leaves every segment tabbable while none is selected", () => {
    const view = renderThree("none", []);
    const tabIndexes = [...view.querySelectorAll<HTMLButtonElement>("[role='radio']")].map((el) => el.tabIndex);
    expect(tabIndexes).toEqual([0, 0, 0]);
  });

  it("moves and selects with the arrow keys, wrapping, and skips disabled segments", () => {
    const picked: string[] = [];
    const view = renderThree("list", picked, { disabledGrid: true });
    const [list, , board] = [...view.querySelectorAll<HTMLButtonElement>("[role='radio']")];
    list?.focus();
    press(list!, "ArrowRight");
    expect(document.activeElement).toBe(board);
    press(list!, "ArrowLeft");
    press(list!, "ArrowDown");
    press(list!, "End");
    press(list!, "Home");
    expect(picked).toEqual(["board", "board", "board", "board"]);
    expect(document.activeElement).toBe(list);
  });

  /** 7 and 30 days are choices; 90 days and Year open something. */
  function renderRange(value: string, picked: string[], opened: string[], disabled = false) {
    return render(
      createElement(SegmentedControl, {
        "aria-label": "Range",
        value,
        disabled,
        onValueChange: (next: string) => picked.push(next),
        children: [
          createElement(SegmentedControl.Item, { key: "7", value: "7", children: "7 days" }),
          createElement(SegmentedControl.Item, { key: "30", value: "30", children: "30 days" }),
          ...["90 days", "Year"].map((label) =>
            createElement(SegmentedControl.Action, {
              key: label,
              start: createElement("svg"),
              startLabel: "Locked",
              "aria-haspopup": "dialog",
              onClick: () => opened.push(label),
              children: label,
            }),
          ),
        ],
      }),
    );
  }

  it("an action is a button, not a choice, and says what its icon means", () => {
    const view = renderRange("30", [], []);
    const [ninety] = [...view.querySelectorAll<HTMLButtonElement>("[role='radiogroup'] > button:not([role])")];
    expect(view.querySelectorAll("[role='radio']")).toHaveLength(2);
    expect(ninety?.hasAttribute("aria-checked")).toBe(false);
    expect(ninety?.getAttribute("aria-haspopup")).toBe("dialog");
    expect(ninety?.textContent).toBe("90 days,Locked");
    expect(ninety?.className).not.toContain("opacity-70");
  });

  it("pressing an action opens it and leaves the value alone", () => {
    const picked: string[] = [];
    const opened: string[] = [];
    const view = renderRange("30", picked, opened);
    act(() => view.querySelectorAll<HTMLButtonElement>("button")[2]?.click());
    expect(opened).toEqual(["90 days"]);
    expect(picked).toEqual([]);
    expect(view.querySelector("[aria-checked='true']")?.textContent).toBe("30 days");
  });

  it("arrow keys reach an action without opening or selecting it", () => {
    const picked: string[] = [];
    const opened: string[] = [];
    const view = renderRange("30", picked, opened);
    const [week, month, ninety, year] = [...view.querySelectorAll<HTMLButtonElement>("button")];
    act(() => month?.focus());
    press(month!, "ArrowRight");
    expect(document.activeElement).toBe(ninety);
    press(ninety!, "End");
    expect(document.activeElement).toBe(year);
    press(year!, "ArrowLeft");
    press(ninety!, "ArrowLeft");
    expect(document.activeElement).toBe(month);
    expect(picked).toEqual([]);
    press(month!, "End");
    press(year!, "ArrowRight");
    expect(document.activeElement).toBe(week);
    expect(picked).toEqual(["7"]);
    expect(opened).toEqual([]);
  });

  it("keeps one tab stop: the focused action, else the selected segment", () => {
    const view = renderRange("30", [], []);
    const buttons = [...view.querySelectorAll<HTMLButtonElement>("button")];
    const stops = () => buttons.map((el) => el.tabIndex);
    expect(stops()).toEqual([-1, 0, -1, -1]);
    act(() => buttons[2]?.focus());
    expect(stops()).toEqual([-1, -1, 0, -1]);
    act(() => buttons[2]?.blur());
    expect(stops()).toEqual([-1, 0, -1, -1]);
  });

  it("an action is off with the whole control", () => {
    const opened: string[] = [];
    const view = renderRange("30", [], opened, true);
    const ninety = view.querySelectorAll<HTMLButtonElement>("button")[2];
    expect(ninety?.disabled).toBe(true);
    act(() => ninety?.click());
    expect(opened).toEqual([]);
  });
});
