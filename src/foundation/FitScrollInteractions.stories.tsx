import { Component, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { CopyField } from "../components/molecules/CopyField/CopyField";
import { SelectableCard } from "../components/molecules/SelectableCard/SelectableCard";
import { SegmentedControl } from "../components/molecules/SegmentedControl/SegmentedControl";
import { useFit } from "../lib/useFit";

/**
 * A part that measures whether it fits (`useFit`) goes back to its resting shape for the measurement, which is often
 * shorter. With the part at the end of what scrolls, that must not move the scroll place: a window 320px wide at 200%
 * text, the part at the end of a scrolling box and at the end of the page, through a render and a window one pixel
 * narrower and wider. Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/Parts that measure keep the scroll place",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const frames = async (count: number) => {
  for (let index = 0; index < count; index += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
};

/** The window's own width: the tests run in a frame of the same origin, so this is a real resize. */
async function windowWidth(width: number) {
  const frame = window.frameElement as HTMLElement;
  const resized = new Promise((resolve) => window.addEventListener("resize", resolve, { once: true }));
  frame.style.width = `${width}px`;
  await resized;
  await frames(3);
}

function LargeText({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "32px";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <>{children}</>;
}

/** The part is the last thing in a scrolling box, or on the page. */
function AtTheEnd({ place, children }: { place: "box" | "page"; children: ReactNode }) {
  return (
    <LargeText>
      <div
        data-scroller={place}
        tabIndex={place === "box" ? 0 : undefined}
        role={place === "box" ? "region" : undefined}
        aria-label={place === "box" ? "Settings" : undefined}
        className={place === "box" ? "h-[160px] w-full overflow-y-auto px-4" : "w-full px-4"}
      >
        <div className="h-[1200px]" />
        {children}
      </div>
    </LargeText>
  );
}

/** The part on a button of its own state: a press renders the part again and changes nothing in it. */
function Again({ children }: { children: (count: number) => ReactNode }) {
  const [count, setCount] = useState(0);
  return (
    <div data-count={count}>
      <p className="absolute top-0 left-0 opacity-0">
        <button type="button" data-again onClick={() => setCount((now) => now + 1)}>
          Render again
        </button>
      </p>
      {children(count)}
    </div>
  );
}

interface Part {
  /** The element the shape is on. */
  shape: string;
  part: () => ReactNode;
  /** One more change people make: a copy, a pick. */
  press: string;
  pressed: (root: HTMLElement) => boolean;
}

const copyField: Part = {
  shape: "div:has(> button)",
  part: () => <CopyField aria-label="Kit link" value="pitchkit.so/maya-okafor" copyLabel="Copy link" />,
  press: "div:has(> button) > button",
  pressed: (root) => root.querySelector("div:has(> button)")!.textContent!.includes("Copied"),
};

function Range() {
  const [value, setValue] = useState("30 days");
  return (
    <SegmentedControl aria-label="Range" value={value} onValueChange={setValue}>
      {["7 days", "30 days", "90 days", "1 year"].map((range) => (
        <SegmentedControl.Item key={range} value={range}>
          {range}
        </SegmentedControl.Item>
      ))}
    </SegmentedControl>
  );
}

const segments: Part = {
  shape: "[role='radiogroup']",
  part: () => <Range />,
  press: "[role='radio']:last-of-type",
  pressed: (root) => [...root.querySelectorAll("[role='radio']")].at(-1)!.getAttribute("aria-checked") === "true",
};

function Posts() {
  const [values, setValues] = useState<string[]>([]);
  return (
    <SelectableCard.Group label="Posts" layout="list" values={values} onValuesChange={setValues}>
      {["Dish", "Market", "Table"].map((title) => (
        <SelectableCard
          key={title}
          value={title}
          title={title}
          description="612 likes"
          media={<img src="/sample/media-dish.svg" alt="" />}
        />
      ))}
    </SelectableCard.Group>
  );
}

const rows: Part = {
  shape: "div:has(> label)",
  part: () => <Posts />,
  press: "input[type='checkbox']",
  pressed: (root) => root.querySelector<HTMLInputElement>("input[type='checkbox']")!.checked,
};

function keepsThePlace({ shape, press, pressed }: Part, place: "box" | "page"): Story["play"] {
  return async ({ canvasElement }) => {
    // Only in the test run: Storybook's own window is the person's.
    const frame = window.frameElement as HTMLElement | null;
    if (frame == null) return;
    const before = { style: frame.getAttribute("style"), clipboard: Object.getOwnPropertyDescriptor(navigator, "clipboard") };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } });
    try {
      // Lower than the part: Chromium only loses the place when nothing around the part is in view.
      frame.style.height = "160px";
      await windowWidth(320);
      await document.fonts.ready;
      await Promise.all([...canvasElement.querySelectorAll("img")].map((image) => image.decode()));
      await frames(3);
      const scroller = place === "box" ? canvasElement.querySelector<HTMLElement>("[data-scroller]")! : document.scrollingElement!;
      const part = canvasElement.querySelector<HTMLElement>(shape)!;
      expect(window.innerWidth).toBe(320);
      expect(part.dataset.fit).toBe("stacked");

      const toTheEnd = async () => {
        scroller.scrollTop = scroller.scrollHeight;
        await frames(2);
        expect(scroller.scrollTop).toBeGreaterThan(500);
        expect(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop).toBeLessThan(1);
        return { top: scroller.scrollTop, height: part.offsetHeight, fit: part.dataset.fit };
      };
      const now = () => ({ top: scroller.scrollTop, height: part.offsetHeight, fit: part.dataset.fit });

      let start = await toTheEnd();
      canvasElement.querySelector<HTMLElement>("[data-again]")!.click();
      await frames(3);
      expect(canvasElement.querySelector("[data-count='1']")).not.toBeNull();
      expect(now(), "a render").toEqual(start);

      start = await toTheEnd();
      canvasElement.querySelector<HTMLElement>(press)!.click();
      await waitFor(() => expect(pressed(canvasElement)).toBe(true));
      await frames(3);
      expect(now(), "a press").toEqual(start);

      for (const width of [319, 320, 321, 320]) {
        start = await toTheEnd();
        await windowWidth(width);
        expect(now(), `the window ${width}px wide`).toEqual(start);
      }
      expect(part.style.minHeight).toBe("");
    } finally {
      if (before.style == null) frame.removeAttribute("style");
      else frame.setAttribute("style", before.style);
      if (before.clipboard == null) delete (navigator as { clipboard?: unknown }).clipboard;
      else Object.defineProperty(navigator, "clipboard", before.clipboard);
      window.scrollTo(0, 0);
      await frames(2);
    }
  };
}

const atTheEnd = (name: string, part: Part, place: "box" | "page"): Story => ({
  name: `${name} at the end of ${place === "box" ? "a scrolling box" : "the page"}: the place holds`,
  render: () => (
    <AtTheEnd place={place}>
      <Again>{() => part.part()}</Again>
    </AtTheEnd>
  ),
  play: keepsThePlace(part, place),
});

export const CopyFieldInABox: Story = atTheEnd("CopyField", copyField, "box");
export const CopyFieldOnThePage: Story = atTheEnd("CopyField", copyField, "page");
export const SegmentsInABox: Story = atTheEnd("SegmentedControl", segments, "box");
export const SegmentsOnThePage: Story = atTheEnd("SegmentedControl", segments, "page");
export const RowsInABox: Story = atTheEnd("SelectableCard rows", rows, "box");
export const RowsOnThePage: Story = atTheEnd("SelectableCard rows", rows, "page");

/** What the measurement saw: the height at each step, and what was left on the element right after it. */
const seen: { rest: number; tried: number }[] = [];

function Measured({ fails = false, style }: { fails?: boolean; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useFit(ref, (element, attempt) => {
    const rest = element.offsetHeight;
    attempt("low");
    seen.push({ rest, tried: element.offsetHeight });
    if (fails) throw new Error("The measurement failed");
    return "tall";
  });
  return <div ref={ref} data-measured className="h-[20px] w-full border-2 p-2 data-[fit=tall]:h-[120.5px]" style={style} />;
}

class Catch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Harness() {
  const [fails, setFails] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setFails(true)}>
        Fail
      </button>
      {/* As in a dialog on its way in: the height is the element's own, not the drawn one. */}
      <div className="origin-top scale-50">
        <div data-own="none">
          <Catch>
            <Measured fails={fails} />
          </Catch>
        </div>
        <div data-own="10px">
          <Catch>
            <Measured fails={fails} style={{ minHeight: "10px" }} />
          </Catch>
        </div>
        <div data-own="content-box">
          <Catch>
            <Measured fails={fails} style={{ boxSizing: "content-box" }} />
          </Catch>
        </div>
      </div>
    </div>
  );
}

export const TheHold: Story = {
  name: "The height is held while it measures, and an app's own min-height comes back, also when the measurement fails",
  render: () => <Harness />,
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    await frames(3);
    const parts = [...canvasElement.querySelectorAll<HTMLElement>("[data-measured]")];
    const own = ["", "10px", ""];
    const priority = () => parts.map((part) => part.style.getPropertyPriority("min-height"));
    expect(parts.map((part) => part.style.minHeight)).toEqual(own);
    expect(parts.map((part) => part.dataset.fit)).toEqual(["tall", "tall", "tall"]);
    const heights = parts.map((part) => part.offsetHeight);

    // Nothing is waited for: whatever the measurement does is over before the browser can draw.
    parts[1].style.setProperty("min-height", "10px", "important");
    seen.length = 0;
    window.dispatchEvent(new Event("resize"));
    expect(parts.map((part) => part.style.minHeight)).toEqual(own);
    expect(priority()).toEqual(["", "important", ""]);
    expect(seen).toEqual(heights.map((height) => ({ rest: height, tried: height })));
    expect(parts.map((part) => part.offsetHeight)).toEqual(heights);

    seen.length = 0;
    const log = console.error;
    console.error = () => {};
    try {
      canvasElement.querySelector("button")!.click();
      await waitFor(() => expect(canvasElement.querySelector("[data-measured]")).toBeNull());
    } finally {
      console.error = log;
    }
    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(parts.map((part) => part.style.minHeight)).toEqual(own);
    expect(priority()).toEqual(["", "important", ""]);
  },
};
