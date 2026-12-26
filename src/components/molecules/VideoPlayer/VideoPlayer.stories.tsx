import type { Meta, StoryObj } from "@storybook/react-vite";
import { SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { Button } from "../../atoms/Button/Button";
import { VideoPlayer, videoPlayerFits, type VideoPlayerSource } from "./VideoPlayer";

const clip = "/sample/upright-clip.webm";
const cover = "/sample/upright-clip-poster.webp";
const ready: VideoPlayerSource = { status: "ready", src: clip };

const watchElsewhere = (
  <Button role="ghost" icon={<SquareArrowOutUpRight />} external externalIcon={false} render={<a href="https://example.com" />}>
    Watch on Instagram
  </Button>
);

const meta = {
  title: "Components/VideoPlayer",
  component: VideoPlayer,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    source: { control: false },
    action: { control: false },
    labels: { control: false },
    playRef: { control: false },
    fit: { control: "inline-radio", options: [...videoPlayerFits] },
  },
  args: { "aria-label": "Reel: colours at dusk", source: ready, poster: cover, action: watchElsewhere },
  decorators: [
    (Story) => (
      <div className="w-[294px] max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

An upright video someone opened, such as a reel in a dialog. It is shown whole, never cropped, with one bar on the picture: play or pause, position, and sound.

**Not for moving backgrounds.** A video behind a heading or in a card has no controls and is not this part. The pause button here is an exception for a video a person chose to watch.

| Pattern | Props |
|---------|--------|
| **Address** | \`source\` — \`{ status: "pending" }\` while you ask for it, \`{ status: "ready", src }\`, or \`{ status: "none" }\` |
| **Cover** | \`poster\` — shown until the video has a picture, and in full when there is no video |
| **No video** | \`action\` — one ghost **Button**, where the bar would be |
| **Starts by itself** | \`autoPlay\`, with \`loop\` — sound off, and never with reduced motion |
| **Sound** | \`defaultMuted\` (on), or \`muted\` with \`onMutedChange\` to keep the choice for the next video |
| **Size** | \`fit="width"\` (default) fills the width; \`fit="box"\` shows it whole and centred in a place with a set width and height |
| **Shape before anything loads** | \`ratio\` — \`9 / 16\` by default; then the cover's own shape, then the video's |
| **Grey behind the picture** | The frame has its own. \`ground={false}\` when the box around the player has one (\`bg-neutral\`), so a missing cover shows one grey and not two |

## Anatomy

\`\`\`
VideoPlayer
└── frame — the video's own shape, rounded with the surface knob
    ├── video, under its cover until it plays — a press plays or pauses; not a tab stop
    ├── bar — surface pill, 44px, 10px from the edges
    │   ├── play or pause (a spinner when loading takes a moment) — IconButton
    │   ├── position — Slider; an empty track while loading
    │   └── sound — IconButton
    ├── action — in place of the bar when there is no video
    └── status line, for screen readers
\`\`\`

## States

| State | When | Shows |
|---|---|---|
| \`loading\` | \`pending\`, or the video hasn't answered, or it failed and you haven't given a new source | Cover, empty track. Pause if the video will start by itself, else Play; after a short wait a spinner in its place, with the same name |
| \`playing\` | The video plays | Pause |
| \`paused\` | It is still, also when the browser refused to start it (a phone saving power) | Play |
| \`none\` | You said \`none\` | Cover in full, your action |

## What the app does

- **Time limits and retries are yours.** The player waits for as long as the source is \`pending\` or the video loads. \`onStateChange\` tells you when loading starts and ends; set your own limit and give \`{ status: "none" }\` when it passes.
- **\`onFail(src)\`** comes once per address that can't be loaded or played, also when it breaks off halfway. The player shows loading until you answer with another address or \`none\`. Without an answer it stays there.
- **The next video:** give the same player a new \`source\`, \`poster\` and \`aria-label\`. Don't give it a new \`key\`: iPhone allows sound per video element, and the play button would lose the focus.

## Behaviour

- **The buttons follow the video**, not the last press: a pause from the system, a headset or another tab shows too.
- **A press while it loads** counts, in the short wait and on the spinner: Pause stops the start, and the video is paused when it comes; Play asks for the start. It holds over a new address for the same video (a retry) and ends with a new \`aria-label\`: that is another video.
- **Sound refused:** if the browser won't play with sound, the video goes on without, the button says so, and \`onMutedChange(true)\` runs.
- **Reduced motion** switched on while it plays by itself pauses it. A video someone started goes on.
- **Focus:** the play button keeps it from loading to playing. If the bar goes away with the focus in it, the focus goes to the action. To start on play, use \`playRef\`, or \`initialFocus="[data-video-player-play]"\` on **Dialog.Content**.
- **Position:** an arrow moves one second, Page Up and Page Down ten. A drag moves a still picture along; a playing one jumps when you let go.
- **The action** breaks its line between words only. When a word doesn't fit, the sign gives its room.
- **Right-to-left pages:** the bar stays left to right, as time does on a player.
- **Changing the source or removing the player** stops the video and its download.

## Best practices

- **Do** name the video with \`aria-label\`, in the words people know it by.
- **Do** leave the sound off at the start.
- **Do** set \`ground={false}\` in a box with a ground of its own, and keep that ground at every width: it is all there is behind a missing cover.
- **Don't** put more than one action in \`action\`, and no error words: the cover and the way out are enough.
- **Don't** put text or badges over the picture.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

interface PostVideoProps {
  name: string;
  cover: string;
  /** Where to watch it when there is no video here. */
  postHref: string;
  /** Asks your server for the address; `null` when there is none. Keep the same function between renders. */
  askForVideo: () => Promise<string | null>;
}

function PostVideo({ name, cover: coverSrc, postHref, askForVideo }: PostVideoProps) {
  const [source, setSource] = useState<VideoPlayerSource>({ status: "pending" });
  const [asked, setAsked] = useState(1);
  const [loading, setLoading] = useState(true);

  // An answer after we gave up changes nothing.
  useEffect(() => {
    let current = true;
    const answer = (next: VideoPlayerSource) => {
      if (current) setSource((last) => (last.status === "pending" ? next : last));
    };
    askForVideo().then(
      (src) => answer(src == null ? { status: "none" } : { status: "ready", src }),
      () => answer({ status: "none" }),
    );
    return () => {
      current = false;
    };
  }, [askForVideo, asked]);

  useEffect(() => {
    if (!loading) return;
    const limit = setTimeout(() => setSource({ status: "none" }), 8000);
    return () => clearTimeout(limit);
  }, [loading]);

  return (
    <VideoPlayer
      aria-label={name}
      source={source}
      poster={coverSrc}
      autoPlay
      loop
      onStateChange={(state) => setLoading(state === "loading")}
      onFail={() => {
        // An address can run out: ask for a new one, once.
        setSource({ status: asked < 2 ? "pending" : "none" });
        setAsked(2);
      }}
      action={
        <Button
          role="ghost"
          icon={<SquareArrowOutUpRight />}
          external
          externalIcon={false}
          render={<a href={postHref} />}
        >
          Watch on Instagram
        </Button>
      }
    />
  );
}

const answerSoon = () => new Promise<string>((resolve) => setTimeout(() => resolve(clip), 1200));

export const PostVideoPattern: Story = {
  name: "Pattern — post video",
  render: () => <PostVideo name="Reel: colours at dusk" cover={cover} postHref="https://example.com" askForVideo={answerSoon} />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Asks for the address when it opens, asks once more if that address fails, and gives up after eight seconds of loading. Then the cover stays, with the way to the post.",
        },
      },
    },
    `
"use client";

import { SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, VideoPlayer, type VideoPlayerSource } from "@thewhatmatters/wmds";

export interface PostVideoProps {
  name: string;
  cover: string;
  /** Where to watch it when there is no video here. */
  postHref: string;
  /** Asks your server for the address; \`null\` when there is none. Keep the same function between renders. */
  askForVideo: () => Promise<string | null>;
}

export function PostVideo({ name, cover, postHref, askForVideo }: PostVideoProps) {
  const [source, setSource] = useState<VideoPlayerSource>({ status: "pending" });
  const [asked, setAsked] = useState(1);
  const [loading, setLoading] = useState(true);

  // An answer after we gave up changes nothing.
  useEffect(() => {
    let current = true;
    const answer = (next: VideoPlayerSource) => {
      if (current) setSource((last) => (last.status === "pending" ? next : last));
    };
    askForVideo().then(
      (src) => answer(src == null ? { status: "none" } : { status: "ready", src }),
      () => answer({ status: "none" }),
    );
    return () => {
      current = false;
    };
  }, [askForVideo, asked]);

  useEffect(() => {
    if (!loading) return;
    const limit = setTimeout(() => setSource({ status: "none" }), 8000);
    return () => clearTimeout(limit);
  }, [loading]);

  return (
    <VideoPlayer
      aria-label={name}
      source={source}
      poster={cover}
      autoPlay
      loop
      onStateChange={(state) => setLoading(state === "loading")}
      onFail={() => {
        // An address can run out: ask for a new one, once.
        setSource({ status: asked < 2 ? "pending" : "none" });
        setAsked(2);
      }}
      action={
        <Button
          role="ghost"
          icon={<SquareArrowOutUpRight />}
          external
          externalIcon={false}
          render={<a href={postHref} />}
        >
          Watch on Instagram
        </Button>
      }
    />
  );
}
`,
  ),
};

export const Playing: Story = { name: "Reference — playing", args: { autoPlay: true, loop: true } };

export const Paused: Story = { name: "Reference — paused" };

export const Loading: Story = { name: "Reference — loading", args: { source: { status: "pending" } } };

export const NoVideo: Story = { name: "Reference — no video", args: { source: { status: "none" } } };

/** The four states at one width, side by side. */
function States({ width }: { width: number }) {
  const shared = { poster: cover, action: watchElsewhere };
  return (
    <div className="flex flex-wrap gap-4">
      {(
        [
          ["playing", ready, true],
          ["paused", ready, false],
          ["loading", { status: "pending" }, false],
          ["no video", { status: "none" }, false],
        ] as const
      ).map(([name, source, autoPlay]) => (
        <div key={name} style={{ width }} className="max-w-full">
          <VideoPlayer {...shared} aria-label={`Reel, ${name}`} source={source} autoPlay={autoPlay} loop />
        </div>
      ))}
    </div>
  );
}

export const Widths: Story = {
  name: "Reference — 334, 294 and 176 wide",
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <div className="grid gap-8">
      {[334, 294, 176].map((width) => (
        <States key={width} width={width} />
      ))}
    </div>
  ),
};

export const InABox: Story = {
  name: "Reference — whole in a box",
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <div className="h-[594px] w-[496px] max-w-full rounded-2xl bg-neutral">
        <VideoPlayer aria-label="Reel in a wide box" source={ready} poster={cover} fit="box" />
      </div>
      <div className="h-[400px] w-[160px] rounded-2xl bg-neutral">
        <VideoPlayer aria-label="Reel in a narrow box" source={ready} poster={cover} fit="box" />
      </div>
    </div>
  ),
};

export const Themes: Story = {
  name: "Reference — themes",
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <div className="grid gap-6">
      {["light", "dark", "pitchkit", "paper", "studio", "report"].map((theme) => (
        <div key={theme} data-theme={theme} className="bg-surface p-6 text-fg">
          <p className="type-label pb-3">{theme}</p>
          <States width={220} />
        </div>
      ))}
    </div>
  ),
};

/** The page's text at twice its size, as a browser setting does. */
function LargeText({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = "200%";
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return children;
}

export const LargeTextStory: Story = {
  name: "Reference — 320 wide, and text at 200%",
  tags: ["!autodocs"],
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <LargeText>
      <div className="grid gap-4">
        <States width={272} />
        <States width={176} />
      </div>
    </LargeText>
  ),
};
