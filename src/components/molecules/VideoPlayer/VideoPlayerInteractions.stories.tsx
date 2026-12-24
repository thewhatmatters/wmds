import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { VideoPlayer, type VideoPlayerProps } from "./VideoPlayer";

/** Browser interaction tests for VideoPlayer — run via `npm run test:interactions`, and in WebKit with `npm run check:video-webkit`. */
const clip = "/sample/upright-clip.webm";
const cover = "/sample/upright-clip-poster.webp";

const onFail = fn();
const onMutedChange = fn();
const onStateChange = fn();

let change: (next: Partial<VideoPlayerProps> | null) => void = () => {};

/** One player the test can give new props; `null` takes it off the page. */
function Stage(first: Partial<VideoPlayerProps>) {
  const [props, setProps] = useState<Partial<VideoPlayerProps> | null>(first);
  change = (next) => setProps((last) => (next == null ? null : { ...last, ...next }));
  return (
    <div style={{ width: 294 }}>
      <button type="button">Next post</button>
      {props == null ? null : (
        <VideoPlayer
          aria-label="Reel"
          source={{ status: "pending" }}
          poster={cover}
          action={<a href="https://example.com">Watch on Instagram</a>}
          onFail={onFail}
          onMutedChange={onMutedChange}
          onStateChange={onStateChange}
          {...props}
        />
      )}
    </div>
  );
}

const meta = {
  title: "Internal/Interactions/VideoPlayer",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
  beforeEach: () => {
    onFail.mockClear();
    onMutedChange.mockClear();
    onStateChange.mockClear();
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const ready = (src = clip) => ({ status: "ready", src }) as const;
const videoOf = (root: HTMLElement) => root.querySelector("video")!;
const stateOf = (root: HTMLElement) => root.querySelector<HTMLElement>("[data-video-player]")?.dataset.videoPlayer;
const isState = (root: HTMLElement, state: string) => waitFor(() => expect(stateOf(root)).toBe(state), { timeout: 8000 });
const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const refusal = (name: string) => new DOMException("Refused by the test", name);

/** Puts something in place of `play()` until the test is over. */
function withPlay(replacement: (video: HTMLVideoElement, real: () => Promise<void>) => Promise<void>) {
  const real = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLVideoElement) {
    return replacement(this, () => real.call(this));
  };
  return () => {
    HTMLMediaElement.prototype.play = real;
  };
}

export const StartsAndFollows: Story = {
  name: "starts muted by itself, keeps the focus on play, and follows the video",
  render: () => <Stage autoPlay loop />,
  play: async ({ canvas, canvasElement }) => {
    const video = videoOf(canvasElement);
    const button = canvas.getByRole("button", { name: "Play" });
    button.focus();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(canvas.queryByRole("slider")).toBeNull();
    // Before the address: iPhone needs both to start by itself.
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute("muted");
    expect(video).toHaveAttribute("playsinline");
    expect(video).not.toHaveAttribute("src");

    change({ source: ready() });
    await isState(canvasElement, "playing");
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName("Pause");
    expect(canvasElement.querySelector('[data-slot="cover"]')).toBeNull();
    await waitFor(() => expect(Number(canvas.getByRole("slider").getAttribute("aria-valuenow"))).toBeGreaterThan(0.2));
    expect(canvas.getByRole("slider", { name: "Position" }).getAttribute("aria-valuetext")).toMatch(/^0:0\d of 0:06$/);

    // A pause and a start that are not ours.
    video.pause();
    await waitFor(() => expect(button).toHaveAccessibleName("Play"));
    await video.play();
    await waitFor(() => expect(button).toHaveAccessibleName("Pause"));
    expect(onFail).not.toHaveBeenCalled();
  },
};

export const Presses: Story = {
  name: "the picture, Space and Enter play and pause; the picture is no tab stop",
  render: () => <Stage source={ready()} />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "paused");
    const video = videoOf(canvasElement);
    await userEvent.click(video);
    await isState(canvasElement, "playing");
    await userEvent.click(video);
    await isState(canvasElement, "paused");
    canvas.getByRole("button", { name: "Next post" }).focus();
    const stops: (string | null)[] = [];
    for (let press = 0; press < 3; press += 1) {
      await userEvent.tab();
      stops.push(document.activeElement!.getAttribute("aria-label"));
    }
    expect(stops).toEqual(["Play", "Position", "Unmute"]);
    canvas.getByRole("button", { name: "Play" }).focus();
    await userEvent.keyboard(" ");
    await isState(canvasElement, "playing");
    await userEvent.keyboard("{Enter}");
    await isState(canvasElement, "paused");
    await userEvent.click(canvas.getByRole("button", { name: "Unmute" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Mute" })).toBeVisible());
    expect(video.muted).toBe(false);
    expect(onMutedChange.mock.calls).toEqual([[false]]);
  },
};

export const RefusedStart: Story = {
  name: "a browser that refuses to start it shows paused, not a failure",
  beforeEach: () => {
    let refused = false;
    return withPlay((_video, real) => {
      if (refused) return real();
      refused = true;
      return Promise.reject(refusal("NotAllowedError"));
    });
  },
  render: () => <Stage source={ready()} autoPlay />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "paused");
    await later(300);
    expect(stateOf(canvasElement)).toBe("paused");
    expect(onFail).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Play" }));
    await isState(canvasElement, "playing");
  },
};

export const RefusedSound: Story = {
  name: "a browser that refuses sound: it plays without, and the button and the app know",
  beforeEach: () => withPlay((video, real) => (video.muted ? real() : Promise.reject(refusal("NotAllowedError")))),
  render: () => <Stage source={ready()} autoPlay loop muted={false} />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "playing");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Unmute" })).toBeVisible());
    expect(onMutedChange.mock.calls).toEqual([[true]]);
    expect(onFail).not.toHaveBeenCalled();
    // The app never took the news: a press still works. Still, because a test's press is no real one: Chromium would
    // refuse the sound of a playing video again.
    videoOf(canvasElement).pause();
    await isState(canvasElement, "paused");
    await userEvent.click(canvas.getByRole("button", { name: "Unmute" }));
    await waitFor(() => expect(videoOf(canvasElement).muted).toBe(false));
  },
};

export const RefusedUnmute: Story = {
  name: "sound switched on from outside that makes the browser pause: it goes on without",
  beforeEach: () => {
    const real = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "muted")!;
    Object.defineProperty(HTMLMediaElement.prototype, "muted", {
      ...real,
      set(this: HTMLMediaElement, next: boolean) {
        real.set!.call(this, next);
        if (!next && !this.paused) this.pause();
      },
    });
    return () => Object.defineProperty(HTMLMediaElement.prototype, "muted", real);
  },
  render: () => <Stage source={ready()} autoPlay loop muted />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "playing");
    change({ muted: false });
    await waitFor(() => expect(onMutedChange).toHaveBeenLastCalledWith(true));
    await later(200);
    expect(videoOf(canvasElement).paused).toBe(false);
    expect(videoOf(canvasElement).muted).toBe(true);
    expect(stateOf(canvasElement)).toBe("playing");
    expect(canvas.getByRole("button", { name: "Unmute" })).toBeVisible();
  },
};

/** A `play()` the test answers itself. */
let answers: ((name: string) => void)[] = [];

export const SourceChangesWhileLoading: Story = {
  name: "a new address or leaving while it loads is no failure, and lets go of the old one",
  beforeEach: () => {
    answers = [];
    return withPlay((video, real) =>
      video.src.includes("?slow")
        ? new Promise((_resolve, reject) => answers.push((name) => reject(refusal(name))))
        : real(),
    );
  },
  render: () => <Stage source={ready(`${clip}?slow`)} autoPlay loop />,
  play: async ({ canvasElement }) => {
    const video = videoOf(canvasElement);
    expect(stateOf(canvasElement)).toBe("loading");
    change({ source: { status: "pending" } });
    await waitFor(() => expect(video).not.toHaveAttribute("src"));
    // The old address answers late, in the worst words.
    answers[0]!("NotSupportedError");
    await later(100);
    expect(onFail).not.toHaveBeenCalled();
    expect(stateOf(canvasElement)).toBe("loading");

    change({ source: ready(`${clip}?slow=2`) });
    await waitFor(() => expect(answers).toHaveLength(2));
    // The next one is already loading when the old one answers.
    change({ source: ready(`${clip}?slow=3`) });
    await waitFor(() => expect(answers).toHaveLength(3));
    answers[1]!("NotSupportedError");
    await later(100);
    expect(onFail).not.toHaveBeenCalled();
    change({ source: ready() });
    answers[2]!("AbortError");
    await isState(canvasElement, "playing");
    expect(video.src).toMatch(/upright-clip\.webm$/);

    change(null);
    await waitFor(() => expect(canvasElement.querySelector("video")).toBeNull());
    expect(video.paused).toBe(true);
    expect(video).not.toHaveAttribute("src");
    await waitFor(() => expect([HTMLMediaElement.NETWORK_EMPTY, HTMLMediaElement.NETWORK_NO_SOURCE]).toContain(video.networkState));
    expect(onFail).not.toHaveBeenCalled();
  },
};

export const FailsOnce: Story = {
  name: "a bad address is told once, and the next one gets its own chance",
  render: () => <Stage source={ready("/sample/no-such-clip.webm")} autoPlay loop />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(onFail).toHaveBeenCalledTimes(1), { timeout: 8000 });
    expect(onFail).toHaveBeenCalledWith("/sample/no-such-clip.webm");
    expect(stateOf(canvasElement)).toBe("loading");
    // The same address in a new object, and a second error event.
    change({ source: ready("/sample/no-such-clip.webm") });
    await later(200);
    fireEvent.error(videoOf(canvasElement));
    await later(100);
    expect(onFail).toHaveBeenCalledTimes(1);

    change({ source: ready("/sample/no-such-clip-2.webm") });
    await waitFor(() => expect(onFail).toHaveBeenCalledTimes(2), { timeout: 8000 });
    expect(onFail).toHaveBeenLastCalledWith("/sample/no-such-clip-2.webm");
    change({ source: ready() });
    await isState(canvasElement, "playing");
    expect(onFail).toHaveBeenCalledTimes(2);
  },
};

/** An address that stays open and never sends anything. */
let silent = "";

export const LoadsNothingBeforeAPress: Story = {
  name: "a browser that loads nothing before a press shows play; a bad address never looks playable",
  beforeEach: () => {
    silent = URL.createObjectURL(new MediaSource());
    return () => URL.revokeObjectURL(silent);
  },
  render: () => <Stage />,
  play: async ({ canvasElement }) => {
    const video = videoOf(canvasElement);
    change({ source: ready(silent) });
    await waitFor(() => expect(video).toHaveAttribute("src", silent));
    await later(400);
    expect(stateOf(canvasElement)).toBe("loading");
    // What an iPhone saving data says.
    Object.defineProperty(video, "networkState", { configurable: true, value: HTMLMediaElement.NETWORK_IDLE });
    fireEvent(video, new Event("suspend"));
    await isState(canvasElement, "paused");
    Reflect.deleteProperty(video, "networkState");

    change({ source: { status: "pending" } });
    await isState(canvasElement, "loading");
    onStateChange.mockClear();
    change({ source: ready("/sample/no-such-clip.webm") });
    await waitFor(() => expect(onFail).toHaveBeenCalledTimes(1), { timeout: 8000 });
    await later(400);
    expect(onStateChange).not.toHaveBeenCalled();
  },
};

export const FocusMoves: Story = {
  name: "focus in the bar goes to the action when the bar goes, and back to play; focus elsewhere stays",
  render: () => <Stage />,
  play: async ({ canvas, canvasElement }) => {
    const action = () => canvas.getByRole("link", { name: "Watch on Instagram" });
    canvas.getByRole("button", { name: "Play" }).focus();
    change({ source: { status: "none" } });
    await waitFor(() => expect(action()).toHaveFocus());
    expect(canvas.getByRole("img", { name: "Reel" })).toBeVisible();
    change({ source: { status: "pending" } });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Play" })).toHaveFocus());

    // The track goes away with the focus on it: a new address loads.
    change({ source: ready() });
    await isState(canvasElement, "paused");
    (await canvas.findByRole("slider")).focus();
    change({ source: { status: "pending" } });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Play" })).toHaveFocus());

    // No action yet: the video holds the focus until there is one.
    const link = <a href="https://example.com">Watch on Instagram</a>;
    change({ source: { status: "none" }, action: undefined });
    await waitFor(() => expect(videoOf(canvasElement)).toHaveFocus());
    change({ action: link });
    await waitFor(() => expect(action()).toHaveFocus());

    const next = canvas.getByRole("button", { name: "Next post" });
    change({ source: { status: "pending" } });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Play" })).toBeVisible());
    next.focus();
    change({ source: { status: "none" } });
    await waitFor(() => expect(action()).toBeVisible());
    expect(next).toHaveFocus();
  },
};

type MotionChoice = "reduce" | "no-preference";
const setMotion = (globalThis as { __wmdsEmulateReducedMotion?: (value: MotionChoice) => Promise<void> })
  .__wmdsEmulateReducedMotion;

/** Waits until the page has heard, so a late change event can't do the player's work for it. */
async function emulate(value: MotionChoice) {
  await setMotion?.(value);
  await waitFor(() => expect(matchMedia(`(prefers-reduced-motion: ${value})`).matches).toBe(true));
  await later(150);
}

let starts = 0;

export const ReducedMotion: Story = {
  name: "reduced motion: never starts by itself, stops when it is switched on, and leaves a chosen video alone",
  beforeEach: () => {
    starts = 0;
    const giveBack = withPlay((_video, real) => {
      starts += 1;
      return real();
    });
    return async () => {
      giveBack();
      await setMotion?.("no-preference");
    };
  },
  render: () => <Stage autoPlay loop />,
  play: async ({ canvas, canvasElement }) => {
    if (setMotion == null) return;
    await emulate("reduce");
    change({ source: ready() });
    await isState(canvasElement, "paused");
    await later(300);
    expect(videoOf(canvasElement).paused).toBe(true);
    expect(starts).toBe(0);

    await emulate("no-preference");
    change({ source: ready(`${clip}?2`) });
    await isState(canvasElement, "playing");
    await emulate("reduce");
    await isState(canvasElement, "paused");
    await userEvent.click(canvas.getByRole("button", { name: "Play" }));
    await isState(canvasElement, "playing");
    await emulate("no-preference");
    await emulate("reduce");
    await later(300);
    expect(videoOf(canvasElement).paused).toBe(false);
  },
};

export const DragThenRelease: Story = {
  name: "a drag holds the thumb against the playing video and seeks once, on release",
  render: () => <Stage source={ready()} autoPlay loop />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "playing");
    const video = videoOf(canvasElement);
    const slider = canvas.getByRole("slider");
    const track = canvasElement.querySelector<HTMLElement>('[data-slot="track"]')!;
    const area = track.parentElement!.parentElement!;
    const at = (part: number) => {
      const box = track.getBoundingClientRect();
      return { clientX: box.left + 6 + (box.width - 12) * part, clientY: box.top, button: 0, pointerType: "mouse" };
    };
    const seeks = fn();
    video.addEventListener("seeking", seeks);
    fireEvent.pointerDown(area, { ...at(0.4), buttons: 1 });
    fireEvent.pointerMove(document, { ...at(0.6), buttons: 1 });
    fireEvent.pointerMove(document, { ...at(0.75), buttons: 1 });
    await waitFor(() => expect(Number(slider.getAttribute("aria-valuenow"))).toBeCloseTo(4.5, 0));
    const held = slider.getAttribute("aria-valuenow");
    const before = video.currentTime;
    await later(500);
    expect(video.currentTime).toBeGreaterThan(before);
    expect(slider.getAttribute("aria-valuenow")).toBe(held);
    expect(seeks).not.toHaveBeenCalled();
    expect(stateOf(canvasElement)).toBe("playing");
    fireEvent.pointerUp(document, at(0.75));
    await waitFor(() => expect(seeks).toHaveBeenCalledTimes(1));
    expect(video.currentTime).toBeGreaterThan(4.3);
    // It follows the video again.
    await waitFor(() => expect(slider.getAttribute("aria-valuenow")).not.toBe(held));

    // Still, the picture comes along while dragging.
    video.pause();
    await isState(canvasElement, "paused");
    fireEvent.pointerDown(area, { ...at(0.2), buttons: 1 });
    await waitFor(() => expect(video.currentTime).toBeCloseTo(1.2, 0));
    fireEvent.pointerUp(document, at(0.2));
    // An arrow is one second.
    const from = video.currentTime;
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(video.currentTime - from).toBeCloseTo(1, 1));
  },
};

export const SaidOnce: Story = {
  name: "loading and no video are each said once",
  render: () => <Stage />,
  play: async ({ canvasElement }) => {
    const line = within(canvasElement).getByRole("status");
    const said: string[] = [];
    const observer = new MutationObserver(() => {
      if (line.textContent !== "") said.push(line.textContent!);
    });
    observer.observe(line, { childList: true, characterData: true, subtree: true });
    await waitFor(() => expect(said).toEqual(["Loading video"]));
    // Still loading: the address came and is no good.
    change({ source: ready("/sample/no-such-clip.webm") });
    await waitFor(() => expect(onFail).toHaveBeenCalled(), { timeout: 8000 });
    change({ source: { status: "none" } });
    await waitFor(() => expect(said).toEqual(["Loading video", "Video not available"]));
    change({ source: { status: "none" }, poster: undefined });
    await later(500);
    expect(said).toHaveLength(2);
    observer.disconnect();
    expect(onStateChange.mock.calls).toEqual([["loading"], ["none"]]);
  },
};

export const WholeAndRoomy: Story = {
  name: "the picture is whole at every width, and the bar stays inside it at 200% text",
  render: () => (
    <div className="flex gap-4 *:shrink-0">
      {[334, 294, 176].map((width) => (
        <div key={width} style={{ width }}>
          <VideoPlayer aria-label={`Reel ${width}`} source={ready()} />
        </div>
      ))}
      <div style={{ width: 300, height: 320 }}>
        <VideoPlayer aria-label="Reel in a box" source={ready()} fit="box" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    try {
      await waitFor(() => expect(canvasElement.querySelectorAll('[role="status"]')).toHaveLength(4));
      await waitFor(() => expect(canvasElement.querySelectorAll('input[type="range"]')).toHaveLength(4), { timeout: 8000 });
      for (const size of ["100%", "200%"]) {
        root.style.fontSize = size;
        await later(100);
        for (const frame of canvasElement.querySelectorAll<HTMLElement>('[data-slot="frame"]')) {
          const outer = frame.getBoundingClientRect();
          expect(outer.width / outer.height).toBeCloseTo(360 / 640, 2);
          for (const control of frame.querySelectorAll("button")) {
            const box = control.getBoundingClientRect();
            expect([box.width, box.height]).toEqual([44, 44]);
            expect(box.left).toBeGreaterThanOrEqual(outer.left + 9.5);
            expect(box.right).toBeLessThanOrEqual(outer.right - 9.5);
          }
        }
        const narrow = canvasElement.querySelectorAll('[data-slot="track"]')[2]!;
        expect(Math.round(narrow.getBoundingClientRect().width)).toBe(60);
      }
      const box = canvasElement.querySelectorAll<HTMLElement>('[data-slot="frame"]')[3]!.getBoundingClientRect();
      expect(Math.round(box.height)).toBe(320);
    } finally {
      root.style.fontSize = before;
    }
  },
};
