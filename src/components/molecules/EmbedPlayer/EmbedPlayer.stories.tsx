import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState, type ReactNode } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { LinkedVideos, type LinkedVideo } from "../../../storybook/LinkedVideosExample";
import { Button } from "../../atoms/Button/Button";
import { EmbedPlayer, embedPlayerFits } from "./EmbedPlayer";

/** A page of our own in place of another site's: the stories contact nobody. */
const player = "/sample/embed-player.html";
const still = "/sample/still-wide.svg";
const uprightStill = "/sample/still-upright.svg";

const meta = {
  title: "Components/EmbedPlayer",
  component: EmbedPlayer,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    fit: { control: "inline-radio", options: [...embedPlayerFits] },
  },
  args: { title: "One pot, four dinners", src: player, poster: still },
  decorators: [
    (Story) => (
      <div className="w-[496px] max-w-full">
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

A place for another site's player, such as a video from a video service. It shows your still and a play button. **The other site is asked for nothing before the press**: no iframe, no early connection. Then its player takes the place of both.

The play button is the only thing over the still. It knows no video service. Your app builds the player's address and keeps the service's mark and rules. Not for your own video files.

| Pattern | Props |
|---------|--------|
| **Player** | \`src\` — the address of the other site's player, for its iframe |
| **Name** | \`title\` — what the video is called. Names the player, and follows the button's words: "Play video: One pot, four dinners" |
| **Still** | \`poster\` — from your own address, or the visitor's browser contacts the other site for it |
| **Shape** | \`ratio\` — \`16 / 9\` by default, \`9 / 16\` for an upright video. Give the still's own: it is shown whole, never cropped |
| **Size** | \`fit="width"\` (default) fills the width; \`fit="box"\` shows it whole and centred in a place with a set width and height |
| **Grey behind the picture** | The frame has its own. \`ground={false}\` when the box around the player has one (\`bg-neutral\`), so there is one grey and not a darker one on top |
| **Can't play here** | No \`src\` — the still alone, with no button on it. Put the link to the video beside it, such as in the dialog's footer |
| **What the player may do** | \`allow\` — nothing extra by default. For a video: \`"autoplay; encrypted-media; fullscreen; picture-in-picture"\` |
| **What the other site learns** | \`referrerPolicy\` — see below |

## Anatomy

\`\`\`
EmbedPlayer
└── frame — the video's shape, rounded with the surface knob
    ├── still
    ├── play button — a ghost Button on a surface pill, 10px over the edge
    └── player — the iframe, in place of both after the press
\`\`\`

## What the other site learns

\`referrerPolicy\` is \`strict-origin-when-cross-origin\` unless you say otherwise. The other site gets your site's name ("https://example.com") and never the page. That matters when a page's address is private, such as a link sent to one person. It is written on the iframe, so a setting for the whole page can't change it.

- **\`no-referrer\`** sends nothing, and some players then refuse to play.
- **\`unsafe-url\`** sends the whole address. Don't use it.
- **A script player gives the page's address away.** Many services also offer a script that makes the iframe for you. It runs in your page, reads the page's address and can put it in the player's own, and no policy stops that. Use the plain iframe address, and don't put your page's address in it.

## Behaviour

- **The press** moves the focus into the player, without scrolling. Keys then belong to the other site; Tab leads out again.
- **A new \`src\`** removes the player and shows the still. So does coming back to an earlier video. If the focus was in the player, it goes to the play button, or stays at the still when there is none.
- **Taking it off the page**, as a closing dialog does, removes the player and stops it.
- **Starting by itself:** put the service's own setting in the address and \`autoplay\` in \`allow\`, or people press twice. Some browsers, such as Safari, still ask for the second press.
- **Never under 200px:** a side of the running player that would be smaller grows to 200px, in the middle of its place, or to the room there is. The player fills its own edges. With \`fit="width"\` a player in a place under 356px wide is 200px high, so what is below moves down.
- **No still, or one that fails:** the plain frame, with the button on it.
- **Large text:** the button breaks its line between words only. When a word doesn't fit, the sign gives its room, and a still too low for the button grows around it.

## Best practices

- **Do** give the video's own title. "Video" says nothing in a list of frames.
- **Do** serve the still yourself.
- **Do** set \`ground={false}\` in a box with a ground of its own, and keep that ground at every width: it is all there is behind a missing still.
- **Don't** put anything over the player: many services forbid it.
- **Don't** leave out the link to the video when it can't play here: the still alone doesn't say where to go.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof EmbedPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

const videos: LinkedVideo[] = [
  { id: "a", title: "One pot, four dinners: how I cook on a Sunday for the whole week", picture: still, playerSrc: `${player}?video=a`, href: player },
  { id: "b", title: "The 20-minute pasta I make when nobody has gone shopping", picture: uprightStill, upright: true, playerSrc: `${player}?video=b`, href: player },
  { id: "c", title: "Five breakfast tacos, made in one pan before school", picture: still, playerSrc: null, href: player },
];

export const LinkedVideosPattern: Story = {
  name: "Pattern — linked videos in a dialog",
  render: function LinkedVideosRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Show the videos</Button>
        <LinkedVideos videos={videos} site="Acme" open={open} onOpenChange={setOpen} />
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A wide video, an upright one, and one that can't play here. Moving on or closing removes the player. That one is its still alone; the footer's link says Watch.",
        },
      },
    },
    `
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, SquareArrowOutUpRight } from "lucide-react";
import { Button, Dialog, EmbedPlayer, IconButton } from "@thewhatmatters/wmds";

export interface LinkedVideo {
  id: string;
  /** The video's own title. */
  title: string;
  /** Its picture, served from your own address. */
  picture: string;
  /** Upright (9:16); a wide video is 16:9. */
  upright?: boolean;
  /** The player's address, or \`null\` when the video can't play on your site. */
  playerSrc: string | null;
  /** Where to watch it. */
  href: string;
}

export interface LinkedVideosProps {
  videos: LinkedVideo[];
  /** The other site's name: "Acme". */
  site: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LinkedVideos({ videos, site, open, onOpenChange }: LinkedVideosProps) {
  const [index, setIndex] = useState(0);
  const video = videos[index];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="xl" title={\`\${site} video\`} initialFocus="dialog">
        <Dialog.Body
          label="About the video"
          media={
            <div
              className={
                video.upright
                  ? "h-[62dvh] rounded-[var(--radius-card-body)] bg-neutral"
                  : "grid grid-cols-[minmax(0,1fr)] items-center rounded-[var(--radius-card-body)] bg-neutral h-[62dvh] max-sm:h-auto"
              }
            >
              <EmbedPlayer
                title={video.title}
                src={video.playerSrc ?? undefined}
                poster={video.picture}
                ratio={video.upright ? 9 / 16 : 16 / 9}
                fit={video.upright ? "box" : "width"}
                ground={false}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              />
            </div>
          }
        >
          <p>{video.title}</p>
        </Dialog.Body>
        <Dialog.Footer
          start={
            <div className="-ms-3 flex items-center gap-1">
              <IconButton
                icon={<ChevronLeft strokeWidth={2} />}
                aria-label="Previous video"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              />
              <IconButton
                icon={<ChevronRight strokeWidth={2} />}
                aria-label="Next video"
                disabled={index === videos.length - 1}
                onClick={() => setIndex(index + 1)}
              />
              <p aria-live="polite" className="type-supporting ms-1 text-muted">
                <span className="max-sm:sr-only">Video </span>
                {index + 1} of {videos.length}
              </p>
            </div>
          }
        >
          <Button
            role="ghost"
            external
            externalIcon={false}
            icon={<SquareArrowOutUpRight strokeWidth={2} />}
            render={<a href={video.href} />}
            className="max-sm:!w-auto max-sm:justify-self-end -me-4 !pe-4 max-sm:-ms-2 max-sm:justify-end"
          >
            {video.playerSrc != null ? "View" : "Watch"} on {site}
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog>
  );
}
`,
  ),
};

export const Wide: Story = { name: "Reference — wide" };

export const Upright: Story = {
  name: "Reference — upright, whole in a box",
  args: { ratio: 9 / 16, fit: "box", poster: uprightStill },
  decorators: [
    (Story) => (
      <div className="h-[594px] w-[496px] max-w-full rounded-[var(--radius-card-body)] bg-neutral">
        <Story />
      </div>
    ),
  ],
};

/** The box has the grey, the player none: an upright still, a wide one and none, for both fits. */
export const InAGround: Story = {
  name: "Reference — in a box with its own ground",
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[uprightStill, still, undefined].map((poster) =>
        ([["box", 9 / 16], ["width", 16 / 9]] as const).map(([fit, ratio]) => (
          <div key={`${fit}-${poster}`} className="grid h-[300px] w-[232px] items-center rounded-[var(--radius-card-body)] bg-neutral">
            <EmbedPlayer title={`${fit}, ${poster ?? "no still"}`} src={player} poster={poster} ratio={ratio} fit={fit} ground={false} />
          </div>
        )),
      )}
    </div>
  ),
};

export const CannotPlay: Story = { name: "Reference — can't play here", args: { src: undefined } };

export const NoStill: Story = { name: "Reference — no still", args: { poster: undefined } };

/** With and without a play button at one width, side by side. */
function States({ width }: { width: number }) {
  return (
    <div className="flex flex-wrap gap-4">
      <div style={{ width }} className="max-w-full">
        <EmbedPlayer title={`Wide, ${width}`} src={player} poster={still} />
      </div>
      <div style={{ width }} className="max-w-full">
        <EmbedPlayer title={`Wide, not here, ${width}`} poster={still} />
      </div>
      <div style={{ width }} className="max-w-full">
        <EmbedPlayer title={`Upright, ${width}`} src={player} poster={uprightStill} ratio={9 / 16} />
      </div>
    </div>
  );
}

export const Themes: Story = {
  name: "Reference — themes",
  decorators: [],
  parameters: { wmdsLayout: "padded" },
  render: () => (
    <div className="grid gap-6">
      {["light", "dark", "pitchkit", "paper", "studio", "report"].map((theme) => (
        <div key={theme} data-theme={theme} className="bg-surface p-6 text-fg">
          <p className="type-label pb-3">{theme}</p>
          <States width={280} />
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
        <States width={136} />
      </div>
    </LargeText>
  ),
};
