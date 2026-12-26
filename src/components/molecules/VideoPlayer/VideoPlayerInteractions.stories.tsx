import type { Meta, StoryObj } from "@storybook/react-vite";
import { SquareArrowOutUpRight } from "lucide-react";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../atoms/Button/Button";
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
    const button = canvas.getByRole("button", { name: "Pause" });
    button.focus();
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

/** How long the browser takes to refuse the next start; `null` lets it play. */
let refuseAfter: number | null = null;

export const RefusedStart: Story = {
  name: "a browser that refuses to start it (Low Power Mode) shows paused and Play, not a failure, and a press starts it",
  beforeEach: () => {
    refuseAfter = 0;
    silent = URL.createObjectURL(new MediaSource());
    const putBack = withPlay((_video, real) => {
      if (refuseAfter == null) return real();
      const wait = refuseAfter;
      refuseAfter = null;
      return later(wait).then(() => Promise.reject(refusal("NotAllowedError")));
    });
    return () => {
      putBack();
      URL.revokeObjectURL(silent);
    };
  },
  render: () => <Stage source={ready()} autoPlay />,
  play: async ({ canvas, canvasElement }) => {
    const watch = watchButton(canvasElement);
    const restsOnPlay = async () => {
      await isState(canvasElement, "paused");
      await waitFor(() => expect(watch.read()).toBe("play, Play"));
      // It stays so when the rest of the video comes in.
      watch.seen.length = 0;
      await later(700);
      expect(watch.seen).toEqual([]);
      expect(stateOf(canvasElement)).toBe("paused");
      expect(canvas.getByRole("status")).toHaveTextContent("");
      expect(onFail).not.toHaveBeenCalled();
    };
    const pressStartsIt = async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Play" }));
      await isState(canvasElement, "playing");
      expect(videoOf(canvasElement).paused).toBe(false);
      expect(onFail).not.toHaveBeenCalled();
    };

    // At once: the spinner never shows.
    await isState(canvasElement, "paused");
    expect(watch.seen.join()).not.toContain("spinner");
    await restsOnPlay();
    await pressStartsIt();

    // Late, while the spinner turns.
    refuseAfter = 900;
    change({ "aria-label": "Second reel", source: ready(`${clip}?late`) });
    await waitFor(() => expect(watch.read()).toBe("spinner, Pause"));
    await restsOnPlay();
    await pressStartsIt();

    // Before anything of the video has come in.
    refuseAfter = 0;
    change({ "aria-label": "Third reel", source: ready(silent) });
    await waitFor(() => expect(videoOf(canvasElement)).toHaveAttribute("src", silent));
    await restsOnPlay();
    expect(videoOf(canvasElement).readyState).toBe(0);
    watch.stop();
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

/** Every sign and name the button shows, in order. */
function watchButton(root: HTMLElement) {
  const button = root.querySelector<HTMLElement>("[data-video-player-play]")!;
  const read = () => {
    const sign = button.querySelector(".animate-spin") ? "spinner" : button.querySelector(".lucide-pause") ? "pause" : "play";
    return `${sign}, ${button.getAttribute("aria-label")}`;
  };
  const seen = [read()];
  const observer = new MutationObserver(() => {
    if (seen.at(-1) !== read()) seen.push(read());
  });
  observer.observe(button, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] });
  return { button, read, seen, stop: () => observer.disconnect() };
}

export const WaitShowsPause: Story = {
  name: "a video that will start by itself shows Pause from the first moment, and never Play",
  render: () => <Stage autoPlay loop />,
  play: async ({ canvasElement }) => {
    const watch = watchButton(canvasElement);
    expect(watch.seen).toEqual(["pause, Pause"]);
    change({ source: ready() });
    await isState(canvasElement, "playing");
    await waitFor(() => expect(watch.read()).toBe("pause, Pause"));
    // A slow one shows the spinner in between, with the same name.
    change({ source: { status: "pending" }, "aria-label": "Next reel" });
    await waitFor(() => expect(watch.read()).toBe("spinner, Pause"));
    const spinner = watch.button.querySelector<HTMLElement>(".animate-spin")!;
    expect([spinner.offsetWidth, spinner.offsetHeight]).toEqual([16, 16]);
    change({ source: ready(`${clip}?2`) });
    await isState(canvasElement, "playing");
    await waitFor(() => expect(watch.read()).toBe("pause, Pause"));
    expect(watch.seen.filter((face) => face.endsWith("Play"))).toEqual([]);
    watch.stop();
  },
};

export const WaitShowsPlay: Story = {
  name: "without a start of its own Play stays; a press asks for the start",
  render: () => <Stage />,
  play: async ({ canvasElement }) => {
    const watch = watchButton(canvasElement);
    await waitFor(() => expect(watch.read()).toBe("spinner, Play"));
    expect(watch.seen).toEqual(["play, Play", "spinner, Play"]);
    await userEvent.click(watch.button);
    expect(watch.button).toHaveAccessibleName("Pause");
    change({ source: ready() });
    await isState(canvasElement, "playing");
    // Asked once. The next video waits again.
    change({ source: ready(`${clip}?2`), "aria-label": "Next reel" });
    await isState(canvasElement, "paused");
    watch.stop();
  },
};

/** Time for a start that should not come. */
async function staysPaused(root: HTMLElement) {
  await isState(root, "paused");
  await later(500);
  expect(stateOf(root)).toBe("paused");
  expect(videoOf(root).paused).toBe(true);
  expect(videoOf(root).currentTime).toBe(0);
}

export const StoppedBeforeTheAddress: Story = {
  name: "Pause in the wait or on the spinner, before there is an address: the video doesn't start when it comes",
  render: () => <Stage autoPlay loop />,
  play: async ({ canvasElement }) => {
    const watch = watchButton(canvasElement);
    await userEvent.click(watch.button);
    expect(watch.read()).toBe("play, Play");
    // No spinner after that.
    await later(600);
    expect(watch.read()).toBe("play, Play");
    change({ source: ready() });
    await staysPaused(canvasElement);

    // The next video, and this time on the spinner, with a retry in between.
    change({ source: { status: "pending" }, "aria-label": "Next reel" });
    await waitFor(() => expect(watch.read()).toBe("spinner, Pause"));
    watch.button.focus();
    await userEvent.keyboard(" ");
    expect(watch.read()).toBe("play, Play");
    change({ source: ready("/sample/no-such-clip.webm") });
    await waitFor(() => expect(onFail).toHaveBeenCalledTimes(1), { timeout: 8000 });
    change({ source: { status: "pending" } });
    change({ source: ready(`${clip}?2`) });
    await staysPaused(canvasElement);
    expect(watch.button).toHaveFocus();

    // A press starts it, and the video after it starts by itself again.
    await userEvent.click(watch.button);
    await isState(canvasElement, "playing");
    change({ source: ready(`${clip}?3`), "aria-label": "Third reel" });
    await isState(canvasElement, "playing");
    watch.stop();
  },
};

export const StoppedWhileItLoads: Story = {
  name: "Pause while the address loads: play() is let go, and the data that comes later starts nothing",
  render: () => <Stage autoPlay loop />,
  play: async ({ canvasElement }) => {
    const video = videoOf(canvasElement);
    const watch = watchButton(canvasElement);
    // The press comes in the same breath as the address, before any data.
    video.addEventListener("loadstart", () => watch.button.click(), { once: true });
    change({ source: ready(`${clip}?late`) });
    await staysPaused(canvasElement);
    expect(watch.read()).toBe("play, Play");
    expect(onFail).not.toHaveBeenCalled();
    expect(onStateChange.mock.calls).toEqual([["loading"], ["paused"]]);

    // Stop, and start again at once: the last press counts.
    video.addEventListener(
      "loadstart",
      () => {
        watch.button.click();
        setTimeout(() => watch.button.click());
      },
      { once: true },
    );
    change({ source: ready(`${clip}?late=2`), "aria-label": "Next reel" });
    await isState(canvasElement, "playing");
    await later(300);
    expect(stateOf(canvasElement)).toBe("playing");

    // A pause that isn't ours, from the system or a headset.
    video.addEventListener("loadstart", () => video.pause(), { once: true });
    change({ source: ready(`${clip}?late=3`), "aria-label": "Third reel" });
    await staysPaused(canvasElement);
    expect(watch.button).toHaveAccessibleName("Play");
    watch.stop();
  },
};

const longWords = (
  <Button role="ghost" icon={<SquareArrowOutUpRight />} render={<a href="https://example.com" />}>
    Watch on Instagram
  </Button>
);

export const ActionKeepsItsWords: Story = {
  name: "no word of the action breaks: the sign goes when a word needs its room, and comes back",
  render: () => <Stage source={{ status: "none" }} action={longWords} />,
  play: async ({ canvas, canvasElement }) => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    const place = canvasElement.querySelector<HTMLElement>("[data-video-player]")!.parentElement!;
    const pill = () => canvasElement.querySelector<HTMLElement>('[data-slot="action"]')!;
    const words = () => canvas.getByText("Watch on Instagram");
    const lines = () => {
      const text = words().firstChild!;
      return "Watch on Instagram".split(" ").map((word) => {
        const range = document.createRange();
        const start = text.textContent!.indexOf(word);
        range.setStart(text, start);
        range.setEnd(text, start + word.length);
        return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      });
    };
    const sign = () => pill().querySelector("svg")!.getClientRects().length > 0;
    try {
      const cases: [string, number, boolean][] = [
        ["100%", 334, true],
        ["100%", 176, true],
        ["200%", 334, true],
        ["200%", 272, false],
        ["200%", 176, false],
        ["100%", 294, true],
      ];
      for (const [size, width, hasSign] of cases) {
        root.style.fontSize = size;
        place.style.width = `${width}px`;
        await waitFor(() => expect({ size, width, sign: sign() }).toEqual({ size, width, sign: hasSign }));
        expect({ size, width, lines: lines() }).toEqual({ size, width, lines: [1, 1, 1] });
        const outer = pill().parentElement!.getBoundingClientRect();
        const inner = pill().firstElementChild!.getBoundingClientRect();
        expect(inner.width).toBeLessThanOrEqual(outer.width + 0.5);
        expect(words().scrollWidth).toBeLessThanOrEqual(words().clientWidth + 1);
      }
      // The width of the words decides, not the width of the picture.
      place.style.width = "176px";
      change({
        action: (
          <Button role="ghost" icon={<SquareArrowOutUpRight />} render={<a href="https://example.com" />}>
            Veröffentlichung ansehen
          </Button>
        ),
      });
      await waitFor(() => expect(sign()).toBe(false));
    } finally {
      root.style.fontSize = before;
    }
  },
};

/** The drawn colour of `ink` on `ground`, against `ground`. */
function contrast(ground: string, ink: string) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const light = (colours: string[]) => {
    for (const colour of colours) {
      context.fillStyle = colour;
      context.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
      const part = value / 255;
      return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [a, b] = [light([ground]), light([ground, ink])].sort((x, y) => y - x);
  return (a! + 0.05) / (b! + 0.05);
}

export const RingsInside: Story = {
  name: "keyboard focus: one ring, inside the button and the action, seen in every theme and clear of the words",
  render: () => <Stage source={ready()} />,
  play: async ({ canvas, canvasElement }) => {
    const root = document.documentElement;
    const before = { size: root.style.fontSize, theme: root.dataset.theme };
    const place = canvasElement.querySelector<HTMLElement>("[data-video-player]")!.parentElement!;
    const ringOf = (control: HTMLElement) => {
      const style = getComputedStyle(control);
      return [style.outlineStyle, style.outlineWidth, style.outlineOffset];
    };
    const inside = ["solid", "2px", "-4px"];
    // A shadow with a size would be a second ring, on the picture.
    const shadows = (control: HTMLElement) =>
      getComputedStyle(control).boxShadow.match(/(?:-?[\d.]+px ?){4}/g)?.filter((shadow) => /[1-9]/.test(shadow)) ?? [];
    const seen = async (control: HTMLElement, ground: Element) => {
      for (const theme of ["light", "dark", "pitchkit", "paper", "studio", "report"]) {
        root.dataset.theme = theme;
        // The colour fades in.
        await later(250);
        const ratio = contrast(getComputedStyle(ground).backgroundColor, getComputedStyle(control).outlineColor);
        expect({ theme, enough: ratio >= 3, ratio }).toEqual({ theme, enough: true, ratio });
      }
    };
    const focusByKey = async (control: HTMLElement) => {
      await userEvent.keyboard("{Shift}");
      control.focus();
      await waitFor(() => expect(control.matches(":focus-visible")).toBe(true));
    };
    try {
      await canvas.findByRole("slider", undefined, { timeout: 8000 });
      for (const name of ["Play", "Unmute"]) {
        const button = canvas.getByRole("button", { name });
        expect(getComputedStyle(button).outlineStyle).toBe("none");
        await focusByKey(button);
        expect({ name, ring: ringOf(button) }).toEqual({ name, ring: inside });
        await seen(button, button.parentElement!);
        expect(shadows(button)).toEqual([]);
      }

      change({ source: { status: "none" }, action: longWords });
      const action = await canvas.findByRole("link", { name: /Watch on Instagram/ });
      canvas.getByRole("button", { name: "Next post" }).focus();
      expect(getComputedStyle(action).outlineStyle).toBe("none");
      await focusByKey(action);
      expect(ringOf(action)).toEqual(inside);
      await seen(action, canvasElement.querySelector('[data-slot="action"]')!);
      expect(shadows(action)).toEqual([]);

      root.style.fontSize = "200%";
      place.style.width = "176px";
      await waitFor(() => expect(canvasElement.querySelector('[data-slot="action"]')).toHaveAttribute("data-fit", "words"));
      const clearOfWords = (link: HTMLElement, words: string) => {
        const edge = link.getBoundingClientRect();
        const label = canvas.getByText(words).getBoundingClientRect();
        // The ring ends 4px in from the edge; 2px more is room to see.
        expect(label.left - edge.left).toBeGreaterThanOrEqual(6);
        expect(edge.right - label.right).toBeGreaterThanOrEqual(6);
      };
      clearOfWords(action, "Watch on Instagram");
      // A word too long for the line fills it: the closest the words get.
      change({
        action: (
          <Button role="ghost" icon={<SquareArrowOutUpRight />} render={<a href="https://example.com" />}>
            Veröffentlichung ansehen
          </Button>
        ),
      });
      clearOfWords(await canvas.findByRole("link", { name: /Veröffentlichung/ }), "Veröffentlichung ansehen");
    } finally {
      root.style.fontSize = before.size;
      if (before.theme == null) delete root.dataset.theme;
      else root.dataset.theme = before.theme;
    }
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

export const TapWhilePlaying: Story = {
  name: "a tap on the track while it plays: the video jumps there, plays on, and the thumb follows",
  beforeEach: () => {
    const real = Element.prototype.setPointerCapture;
    Element.prototype.setPointerCapture = () => {};
    return () => {
      Element.prototype.setPointerCapture = real;
    };
  },
  render: () => <Stage source={ready()} autoPlay loop />,
  play: async ({ canvas, canvasElement }) => {
    await isState(canvasElement, "playing");
    const slider = await canvas.findByRole("slider");
    const video = videoOf(canvasElement);
    const area = canvasElement.querySelector('[data-slot="track"]')!.parentElement!.parentElement!;
    for (const [at, ends] of [
      [0.6, ["pointerup", "touchend"]],
      [0.2, ["pointercancel", "touchcancel"]],
    ] as const) {
      const box = area.getBoundingClientRect();
      const place = { clientX: box.left + 6 + (box.width - 12) * at, clientY: box.top + 22 };
      const goal = video.duration * at;
      const send = (type: string) => {
        const touch = { changedTouches: { value: [{ identifier: 1, ...place }] } };
        const pointer = { ...place, bubbles: true, cancelable: true, pointerId: 5, pointerType: "touch" };
        area.dispatchEvent(
          type.startsWith("pointer")
            ? new PointerEvent(type, { ...pointer, buttons: type === "pointerdown" ? 1 : 0 })
            : Object.defineProperties(new Event(type, { bubbles: true }), touch),
        );
      };
      send("pointerdown");
      await waitFor(() => expect(Math.abs(Number(slider.getAttribute("aria-valuenow")) - goal)).toBeLessThan(0.05));
      send("touchstart");
      ends.forEach(send);
      await waitFor(() => expect(Math.abs(video.currentTime - goal)).toBeLessThan(0.6));
      // It plays on from there, with the thumb on the video's own time.
      await waitFor(() => expect(video.currentTime).toBeGreaterThan(goal + 0.3), { timeout: 4000 });
      expect(Math.abs(Number(slider.getAttribute("aria-valuenow")) - video.currentTime)).toBeLessThan(0.2);
      expect(stateOf(canvasElement)).toBe("playing");
    }
  },
};

export const EndsTwice: Story = {
  name: "without loop it shows Play at every end, and one press starts it again",
  render: () => <Stage source={ready()} />,
  play: async ({ canvas, canvasElement }) => {
    const video = videoOf(canvasElement);
    await isState(canvasElement, "paused");
    // WebKit sends no `pause` and no `ended` from the second end on.
    for (let end = 1; end <= 3; end += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Play" }));
      await isState(canvasElement, "playing");
      await waitFor(() => expect(video.currentTime).toBeGreaterThan(0));
      expect({ end, fromTheStart: video.currentTime < 2 }).toEqual({ end, fromTheStart: true });
      video.currentTime = video.duration - 0.5;
      await waitFor(() => expect(video.ended).toBe(true), { timeout: 5000 });
      await waitFor(() => expect({ end, state: stateOf(canvasElement) }).toEqual({ end, state: "paused" }));
      expect(canvas.getByRole("button", { name: "Play" })).toBeVisible();
      expect(video.paused).toBe(true);
    }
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

/** An address with nothing behind it, so the cover fails. */
const noCover = "data:image/png;base64,AAAA";

export const OneGrey: Story = {
  name: "ground={false} in a box with its own grey: one grey when the cover is missing; by default the frame has its own",
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[false, undefined].map((ground) =>
        [noCover, undefined, cover].map((poster, index) => (
          <div key={`${ground}-${index}`} className="h-[300px] w-[240px] bg-neutral" data-testid="place">
            <VideoPlayer aria-label={`Reel ${index}`} source={{ status: "none" }} poster={poster} fit="box" ground={ground} />
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const grey = (element: Element) => getComputedStyle(element).backgroundColor;
    const places = canvas.getAllByTestId("place");
    await waitFor(() => expect(places[0]!.querySelector("[data-slot='cover']")).toBeNull());
    for (const [index, place] of places.entries()) {
      place.scrollIntoView({ block: "center" });
      const box = place.getBoundingClientRect();
      const frame = place.querySelector<HTMLElement>("[data-slot='frame']")!;
      const at = frame.getBoundingClientRect();
      expect(at.left, "a strip of the box shows beside the frame").toBeGreaterThan(box.left + 10);
      /** Every ground of ours at a point, one on top of the other. */
      const grounds = (x: number, y: number) =>
        document
          .elementsFromPoint(x, y)
          .filter((element) => place.contains(element) && grey(element) !== "rgba(0, 0, 0, 0)")
          .map(grey);
      const own = index < 3 ? [] : [grey(frame)];
      expect(own).not.toContain("rgba(0, 0, 0, 0)");
      expect(grounds(box.left + 2, box.top + 2)).toEqual([grey(place)]);
      expect(grounds(at.left + at.width / 2, at.top + 20), `in the frame ${index}`).toEqual([...own, grey(place)]);
    }
  },
};
