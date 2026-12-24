import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MotionConfig } from "motion/react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Carousel, type CarouselLabels } from "../components/organisms/Carousel/Carousel";

/**
 * Browser interaction tests for **Carousel** `controls="overlay"`. Real touch, hover, both engines and both sides of
 * 640px are in `scripts/check-carousel-overlay.mjs`.
 */
const meta = {
  title: "Internal/Interactions/Carousel overlay",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    a11y: {
      config: {
        rules: [
          {
            // The arrows scroll the row but sit beside it, so axe can't see that it is reachable. Off for that row only.
            id: "scrollable-region-focusable",
            selector: "*:not(select, textarea, [data-carousel-overlay] [data-carousel-viewport])",
          },
        ],
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const onIndexChange = fn();
const fills = ["#d9f26b", "#1f3fd6", "#ffffff", "#161616", "#efe6d6", "#7f9414"];

function Slides({
  ids = ["a", "b", "c", "d", "e"],
  labels,
  activeIndex,
}: {
  ids?: string[];
  labels?: Partial<CarouselLabels>;
  activeIndex?: number;
}) {
  return (
    <div className="h-60 w-80 overflow-hidden rounded-2xl">
      <Carousel controls="overlay" aria-label="Five salads, carousel" onIndexChange={onIndexChange} labels={labels} activeIndex={activeIndex}>
        {ids.map((id) => (
          <Carousel.Item key={id}>
            <div data-slide={id} className="size-full" style={{ background: fills[(id.codePointAt(0) ?? 97) - 97] }} />
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}

function parts(root: HTMLElement) {
  const get = (selector: string) => {
    const element = root.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`${selector} is missing`);
    return element;
  };
  return {
    group: get("[data-carousel]"),
    row: get("[data-carousel-viewport]"),
    previous: get("[data-carousel-previous]"),
    next: get("[data-carousel-next]"),
    count: get("[data-carousel-count]"),
    live: get("[data-carousel-announcement]"),
  };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Which slide fills the row, by `data-slide`; `null` between two. */
function showing(row: HTMLElement) {
  const edge = row.getBoundingClientRect().left;
  const slide = [...row.querySelectorAll<HTMLElement>("[data-slide]")].find((item) => Math.abs(item.getBoundingClientRect().left - edge) <= 1);
  return slide?.dataset.slide ?? null;
}

/** Everything the live region says from now on. */
function listen(live: HTMLElement) {
  const heard: string[] = [];
  const observer = new MutationObserver(() => heard.push(live.textContent ?? ""));
  observer.observe(live, { childList: true, characterData: true, subtree: true });
  return heard;
}

function pointer(target: Element, type: string, x: number, y: number) {
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y }),
  );
}

export const LayoutAndNames: Story = {
  name: "one slide fills the box, the group has the name, and the arrows are the only tab stops",
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <Button>Before</Button>
      <Slides />
      <Button>After</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { group, row, previous, next, count, live } = parts(canvasElement);
    expect(canvas.getByRole("group", { name: "Five salads, carousel" })).toBe(group);
    expect(canvasElement.querySelector("[data-carousel-progress]")).toBeNull();
    const box = group.parentElement!.getBoundingClientRect();
    for (const element of [group, row, row.querySelector("[data-slide]")!]) {
      const rect = element.getBoundingClientRect();
      expect([rect.width, rect.height, rect.left, rect.top]).toEqual([box.width, box.height, box.left, box.top]);
    }
    const slides = [...row.querySelectorAll("[data-slide]")].map((slide) => slide.getBoundingClientRect());
    expect(slides[1].left).toBeCloseTo(slides[0].right, 1);
    expect(getComputedStyle(row).maskImage).toBe("none");
    expect(getComputedStyle(row).overscrollBehaviorX).toBe("contain");
    expect(getComputedStyle(row.querySelector("[data-carousel-item]")!).scrollSnapStop).toBe("always");

    const [a, b, c] = [previous, next, count].map((element) => element.getBoundingClientRect());
    expect([a.width, a.height, b.width, b.height]).toEqual([36, 36, 36, 36]);
    expect(a.left - box.left).toBeCloseTo(10, 0);
    expect(box.right - b.right).toBeCloseTo(10, 0);
    expect(a.top + a.height / 2).toBeCloseTo(box.top + box.height / 2, 0);
    expect(c.height).toBe(24);
    expect(box.right - c.right).toBeCloseTo(10, 0);
    expect(box.bottom - c.bottom).toBeCloseTo(10, 0);
    expect(previous.querySelector("svg")!.getBoundingClientRect().width).toBe(16);
    expect(getComputedStyle(count).fontSize).toBe("12px");
    expect(getComputedStyle(count).fontVariantNumeric).toBe("tabular-nums");
    expect(getComputedStyle(previous).backgroundColor).toBe(getComputedStyle(count).backgroundColor);

    // The first slide: dimmed glyph, whole circle.
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(getComputedStyle(previous).opacity).toBe("1");
    expect(getComputedStyle(previous.querySelector("svg")!).opacity).toBe("0.4");
    expect(next).not.toHaveAttribute("aria-disabled");
    expect(count).toHaveTextContent("1 of 5");
    expect(live).toHaveTextContent("");

    canvas.getByRole("button", { name: "Before" }).focus();
    const stops: (string | null)[] = [];
    for (let press = 0; press < 3; press += 1) {
      await userEvent.tab();
      stops.push(document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? null);
    }
    expect(stops).toEqual(["Previous slide", "Next slide", "After"]);
  },
};

export const KeysAndEnds: Story = {
  name: "Left and Right work from either arrow, focus stays put, and the ends stop",
  render: () => <Slides />,
  play: async ({ canvasElement }) => {
    onIndexChange.mockClear();
    const { row, previous, next, count } = parts(canvasElement);
    next.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(showing(row)).toBe("b"));
    await waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(1, 5));
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(showing(row)).toBe("a"));
    await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
    expect(next).toHaveFocus();
    previous.focus();
    await userEvent.keyboard("{ArrowLeft}{Enter}");
    await wait(300);
    expect(showing(row)).toBe("a");
    expect(previous).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    await waitFor(() => expect(showing(row)).toBe("e"));
    expect(count).toHaveTextContent("5 of 5");
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"));
    expect(previous).toHaveFocus();
    // No loop: Next on the last slide stays.
    await userEvent.click(next);
    await wait(300);
    expect(showing(row)).toBe("e");
  },
};

export const SpokenOnce: Story = {
  name: "three quick presses say only the last slide; the count follows at halfway",
  render: () => <Slides />,
  play: async ({ canvasElement }) => {
    const { row, next, count, live } = parts(canvasElement);
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(count).toHaveAttribute("aria-hidden", "true");
    await wait(300);
    const heard = listen(live);
    for (let press = 0; press < 3; press += 1) {
      await userEvent.click(next);
      await wait(320);
    }
    await waitFor(() => expect(live).toHaveTextContent("Slide 4 of 5"), { timeout: 3000 });
    await wait(500);
    expect(heard).toEqual(["Slide 4 of 5"]);
    expect(next).toHaveFocus();

    // A mouse drag held partway: the count has changed, nothing is said until it rests.
    const box = row.getBoundingClientRect();
    const [x, y] = [box.left + box.width / 2, box.top + 20];
    pointer(row, "pointerdown", x, y);
    pointer(row, "pointermove", x + 10, y);
    pointer(row, "pointermove", x + 10 + box.width * 0.4, y);
    await waitFor(() => expect(count).toHaveTextContent("4 of 5"));
    pointer(row, "pointermove", x + 10 + box.width * 0.6, y);
    await waitFor(() => expect(count).toHaveTextContent("3 of 5"));
    await wait(900);
    expect(heard).toEqual(["Slide 4 of 5"]);
    // Dragged far past the next slide, it still goes one.
    pointer(row, "pointermove", x + 10 + box.width * 2.6, y);
    await wait(150);
    pointer(row, "pointerup", x + 10 + box.width * 2.6, y);
    await waitFor(() => expect(live).toHaveTextContent("Slide 3 of 5"), { timeout: 3000 });
    expect(showing(row)).toBe("c");
    expect(heard).toEqual(["Slide 4 of 5", "Slide 3 of 5"]);
  },
};

export const OwnWords: Story = {
  name: "the app's words replace the slide's, also when they change while it shows",
  render: function OwnWordsRender() {
    const [failed, setFailed] = useState<number[]>([2]);
    return (
      <div className="flex flex-col items-start gap-4">
        <Slides
          labels={{ announcement: (position, count) => `Slide ${position} of ${count}${failed.includes(position) ? ", picture not available" : ""}` }}
        />
        <Button onClick={() => setFailed((current) => [...current, 1, 3])}>Fail</Button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const { next, live } = parts(canvasElement);
    await wait(300);
    const heard = listen(live);
    await userEvent.click(next);
    await waitFor(() => expect(live).toHaveTextContent("Slide 2 of 5, picture not available"), { timeout: 3000 });
    await userEvent.click(next);
    await waitFor(() => expect(live.textContent).toBe("Slide 3 of 5"), { timeout: 3000 });
    canvas.getByRole("button", { name: "Fail" }).click();
    await waitFor(() => expect(live).toHaveTextContent("Slide 3 of 5, picture not available"), { timeout: 3000 });
    expect(heard).toEqual(["Slide 2 of 5, picture not available", "Slide 3 of 5", "Slide 3 of 5, picture not available"]);
  },
};

export const SlidesComeAndGo: Story = {
  name: "slides added or removed keep the one showing; the last one left has no controls",
  render: function SlidesComeAndGoRender() {
    const [ids, setIds] = useState(["a", "b", "c", "d"]);
    return (
      <div className="flex flex-col items-start gap-4">
        <Slides ids={ids} />
        <Button onClick={() => setIds((current) => current.slice(1))}>Remove first</Button>
        <Button onClick={() => setIds((current) => ["f", ...current])}>Add first</Button>
        <Button onClick={() => setIds((current) => current.slice(0, -1))}>Remove last</Button>
        <Button onClick={() => setIds((current) => [...current.slice(1), "e"])}>Swap</Button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const { row, next, previous, count } = parts(canvasElement);
    const press = (name: string) => canvas.getByRole("button", { name }).click();
    await userEvent.click(next);
    await userEvent.click(next);
    await waitFor(() => expect(showing(row)).toBe("c"));
    press("Remove first");
    await waitFor(() => expect(count).toHaveTextContent("2 of 3"));
    expect(showing(row)).toBe("c");
    press("Add first");
    await waitFor(() => expect(count).toHaveTextContent("3 of 4"));
    expect(showing(row)).toBe("c");
    press("Swap");
    await waitFor(() => expect(count).toHaveTextContent("2 of 4"));
    expect(showing(row)).toBe("c");
    press("Remove last");
    press("Remove last");
    await waitFor(() => expect(count).toHaveTextContent("2 of 2"));
    expect(showing(row)).toBe("c");
    // The slide showing goes: the one that takes its place shows.
    press("Remove last");
    await waitFor(() => expect(canvasElement.querySelector("[data-carousel-count]")).toBeNull());
    expect(showing(row)).toBe("b");
    expect(previous.isConnected || next.isConnected).toBe(false);
    press("Add first");
    await waitFor(() => expect(canvasElement.querySelector("[data-carousel-count]")).toHaveTextContent("2 of 2"));
    expect(showing(row)).toBe("b");
  },
};

export const RightToLeft: Story = {
  name: "right to left: Previous is on the right and Left goes on",
  render: () => (
    <div dir="rtl">
      <Slides />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { row, previous, next, count } = parts(canvasElement);
    expect(previous.getBoundingClientRect().left).toBeGreaterThan(next.getBoundingClientRect().left);
    expect(count.getBoundingClientRect().left - row.getBoundingClientRect().left).toBeCloseTo(10, 0);
    next.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(showing(row)).toBe("b"));
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(showing(row)).toBe("a"));
    await userEvent.click(next);
    await waitFor(() => expect(showing(row)).toBe("b"));
  },
};

export const ArrowTiming: Story = {
  name: "an arrow slides in about a quarter of a second, with no bounce",
  render: () => <Slides />,
  play: async ({ canvasElement }) => {
    const { row, next } = parts(canvasElement);
    await wait(200);
    const started = performance.now();
    next.click();
    expect(showing(row)).toBe("a");
    let furthest = 0;
    while (showing(row) !== "b" || "moving" in row.dataset) {
      furthest = Math.max(furthest, row.scrollLeft);
      if (performance.now() - started > 2000) throw new Error("The slide did not arrive");
      await new Promise(requestAnimationFrame);
    }
    expect(performance.now() - started).toBeGreaterThan(150);
    expect(furthest).toBeLessThanOrEqual(row.clientWidth + 1);
  },
};

export const ReducedMotion: Story = {
  name: "under reduced motion an arrow changes the slide at once",
  render: () => (
    <MotionConfig reducedMotion="always">
      <Slides />
    </MotionConfig>
  ),
  play: async ({ canvasElement }) => {
    const { row, next, count, live } = parts(canvasElement);
    await wait(200);
    const heard = listen(live);
    for (const slide of ["b", "c", "d"]) {
      next.click();
      expect(showing(row)).toBe(slide);
      await wait(250);
    }
    expect(count).toHaveTextContent("4 of 5");
    await waitFor(() => expect(live).toHaveTextContent("Slide 4 of 5"), { timeout: 3000 });
    expect(heard).toEqual(["Slide 4 of 5"]);
  },
};

export const BoxChangesWidth: Story = {
  name: "a box that changes width by itself, as in a dialog that goes to two columns, keeps its slide",
  render: () => (
    <div data-test-box="" style={{ width: 640 }} className="[&>div]:w-full">
      <Slides activeIndex={2} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { row, count } = parts(canvasElement);
    const box = canvasElement.querySelector<HTMLElement>("[data-test-box]")!;
    await waitFor(() => expect(showing(row)).toBe("c"));
    await wait(300);
    onIndexChange.mockClear();
    for (const width of [320, 640, 300]) {
      box.style.width = `${width}px`;
      await wait(400);
      expect(showing(row), `${width}px`).toBe("c");
      expect(count).toHaveTextContent("3 of 5");
    }
    expect(onIndexChange).not.toHaveBeenCalled();
  },
};

/** Sets its parent's width after the first layout, before the carousel beside it moves to its slide. */
function Narrows({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current!.parentElement!.style.width = `${to}px`;
  }, [to]);
  return <span ref={ref} hidden />;
}

export const BoxChangesWidthAsItOpens: Story = {
  name: "a box that changes width before the carousel has moved to activeIndex still opens on that slide",
  render: () => (
    <div className="grid gap-4">
      {[1, 2].map((index) => (
        <div key={index} data-test-box={index} className="[&>div]:w-full">
          <Narrows to={300} />
          <Slides activeIndex={index} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await wait(400);
    for (const [index, slide] of [[1, "b"], [2, "c"]] as const) {
      const { row, count } = parts(canvasElement.querySelector<HTMLElement>(`[data-test-box="${index}"]`)!);
      expect(showing(row)).toBe(slide);
      expect(count).toHaveTextContent(`${index + 1} of 5`);
    }
  },
};

export const BoxChangesWidthAsItRests: Story = {
  name: "a box that changes width just as the carousel comes to rest reports no other slide",
  render: () => (
    <div data-test-box="" style={{ width: 320 }} className="[&>div]:w-full">
      <Slides activeIndex={4} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { row } = parts(canvasElement);
    const box = canvasElement.querySelector<HTMLElement>("[data-test-box]")!;
    await waitFor(() => expect(showing(row)).toBe("e"));
    await wait(300);
    onIndexChange.mockClear();
    // Hold the callback that says the row is at rest, and run it between the new width and the measuring, as a
    // browser may. The row is then where the browser puts it: the end of the narrower row.
    const real = window.setTimeout;
    const held: (() => void)[] = [];
    window.setTimeout = ((callback: () => void) => held.push(callback)) as unknown as typeof window.setTimeout;
    row.dispatchEvent(new Event("scroll"));
    window.setTimeout = real;
    box.style.width = "160px";
    row.scrollLeft = row.scrollWidth;
    for (const callback of held) callback();
    await wait(500);
    expect(showing(row)).toBe("e");
    expect(onIndexChange).not.toHaveBeenCalled();
  },
};

/** What an app's own reduced-motion rule does: every change of size is a transition that lands a frame or more later. */
const lateSizes = <style>{"[data-test-late], [data-test-late] * { transition-duration: 0.01ms !important; }"}</style>;

export const SlidesFollowTheBox: Story = {
  name: "a slide has its box's width at once, also where a stylesheet makes every change a transition",
  render: () => (
    <>
      {lateSizes}
      <div data-test-late="">
        <div data-test-box="" style={{ width: 640, transitionProperty: "none" }} className="[&>div]:w-full">
          <Slides activeIndex={2} />
        </div>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const { row, count } = parts(canvasElement);
    const box = canvasElement.querySelector<HTMLElement>("[data-test-box]")!;
    const slide = row.querySelector<HTMLElement>("[data-carousel-item]")!;
    await waitFor(() => expect(showing(row)).toBe("c"));
    for (const width of [320, 640, 300]) {
      box.style.width = `${width}px`;
      expect(slide.getBoundingClientRect().width, `${width}px`).toBeCloseTo(row.clientWidth, 0);
      await wait(200);
      expect(showing(row), `${width}px`).toBe("c");
      expect(count).toHaveTextContent("3 of 5");
    }
  },
};

export const BoxWithNoHeightForAMoment: Story = {
  name: "a box that has no height for a moment as it changes width keeps its slide",
  render: () => (
    <div data-test-box="" style={{ width: 640, height: 240 }} className="overflow-hidden [&>div]:h-full [&>div]:w-full">
      <Slides activeIndex={2} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { row, count } = parts(canvasElement);
    const box = canvasElement.querySelector<HTMLElement>("[data-test-box]")!;
    await waitFor(() => expect(showing(row)).toBe("c"));
    await wait(300);
    onIndexChange.mockClear();
    // Long enough for the row to rest there too (120ms), and for the same width as for a new one.
    for (const width of [320, 320, 640]) {
      box.style.width = `${width}px`;
      box.style.height = "0px";
      await wait(300);
      expect(row.clientHeight).toBe(0);
      box.style.height = "240px";
      await wait(400);
      expect(showing(row), `${width}px`).toBe("c");
      expect(count).toHaveTextContent("3 of 5");
    }
    expect(onIndexChange).not.toHaveBeenCalled();
  },
};
