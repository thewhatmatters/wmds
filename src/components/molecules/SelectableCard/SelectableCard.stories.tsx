import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Tooltip } from "../../atoms/Tooltip/Tooltip";
import { Card } from "../Card/Card";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { SelectableCard, selectableCardLayouts } from "./SelectableCard";
import { typographyClass } from "../../../lib/typography";

const options = [
  {
    value: "brand",
    title: "Brand identity",
    description: "Name, mark, and a system you can actually use.",
  },
  {
    value: "website",
    title: "Website",
    description: "A site that explains the work and earns the next conversation.",
  },
  {
    value: "product",
    title: "Product design",
    description: "Flows, screens, and the details in between.",
  },
  {
    value: "marketing",
    title: "Marketing site",
    description: "A campaign page with one clear ask.",
  },
  {
    value: "system",
    title: "Design system",
    description: "Components, tokens, and the rules that keep them honest.",
  },
  {
    value: "other",
    title: "Other",
    description: "Something that does not fit the list yet.",
  },
] as const;

const meta = {
  title: "Components/Card/SelectableCard",
  component: SelectableCard,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

Multi-select card grid. Each card is a checkbox. Two columns on mobile, three from \`lg\` — or set \`columns\` (one number or \`{ base, md, lg }\`; four at \`lg\` for a post picker).

| Pattern | Props |
|---------|--------|
| **Cards with a line of detail** | \`title\`, \`description\` |
| **Pick from pictures** | \`media\` — an \`<img>\` or **Media**; square on top in a grid, a 40px thumbnail in a list row (group \`mediaSize="lg"\`: 60px) |
| **List row at larger text** | With a picture, when the words would get less than 8rem beside it and the mark (a phone at 200% text): the picture and the mark share the first line and the words go under them at the full width. Automatic, one target as before |
| **Pick order** | Group \`numbered\` — a picked card shows its place in \`values\` (1, 2, 3…) in its mark, in a grid card and a list row; screen readers hear "Pick 2" (\`labels.order\`) |
| **A limit** | Group \`max\` + \`limitReason\` — at the limit, unpicked cards are unavailable (dimmed, still focusable) and the reason shows over the cards and is read on each |
| **One option off** | \`disabled\` + \`disabledReason\` |
| **Phone list** | Group \`layout="list"\` (rows with the mark at the end: a tick, or the pick number with \`numbered\`), or \`"responsive"\` — list below \`md\`, grid from \`md\` |
| **Mark at the start** | Group \`markPosition="start"\` — a grid card's mark in the top-start corner, over the picture (a post picker); default \`end\` |
| **Flush** | Group \`appearance="flush"\` — no card. List rows (and \`responsive\` below \`md\`) on the page with a hairline between each and under the last, the pick in the mark alone; grid tiles (and \`responsive\` from \`md\`) the picture and words only, a picked picture ringed in primary. Flush marks hold 3:1 over light and dark photos; default \`cards\` |
| **Meta** | \`meta\` — a caption ("Reel · Aug 24") above the title in a grid, after the description in a row; keep the date whole with no-break spaces |
| **Columns** | Group \`columns\` — one number or \`{ base, md, lg }\`, each left out taking the one below; default \`{ base: 2, lg: 3 }\` (a \`responsive\` group: 3 from \`md\`) |
| **Empty slot** | Not part of the group: a **Card** \`variant="dashed"\` beside the list of picks ("Pick up to 2 more") |

The \`toggle\` slot sits above the grid. Put a hugged **SegmentedControl** there for Starting fresh / Refreshing what I have.

## Anatomy

\`\`\`
SelectableCard.Group
├── toggle — SegmentedControl layout="hug"
├── limit line — limitReason, while max is reached (polite)
└── grid | list
    └── SelectableCard — checkbox (aria-disabled when unavailable)
        ├── media — picture (optional)
        ├── title, description, disabledReason
        └── mark — empty circle | tick | pick number
\`\`\`

Checked cards show **Badge** \`iconOnly\` with a Lucide check. The shell owns that glyph. Unchecked cards keep an empty corner circle.

## Best practices

- **Do** use **SelectableCard** for several choices that each need a line of detail; short single answers are **PillGroup** or **RadioGroup** (Dropdowns C9). Put the question above the grid as a visible heading or legend.
- **Do** require at least one card before Continue.
- **Do** keep **SegmentedControl** on \`layout="hug"\`.
- **Don't** stretch the toggle across the grid.
- **Do** say why a card can't be picked: \`limitReason\` ("6 of 6. Remove one to pick another.") or \`disabledReason\`. A dimmed card without words is a dead end.
- **Do** keep \`values\` in pick order; with \`numbered\`, that order is the number on each card.
- **Do** use \`layout="responsive"\` for a picker that is a grid on desktop and a list on a phone.
- **Don't** use \`disabled\` (HTML) on the card for the limit — the group's \`max\` keeps the cards focusable so the reason is heard.
- **Don't** replace the check with a hand-rolled icon.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof SelectableCard>;


export default meta;
type Story = StoryObj<typeof meta>;

export const SelectableCardsPattern: Story = {
  name: "Pattern — selectable cards",
  args: {
    value: "brand",
    title: "Brand identity",
  },
  render: function SelectableCardsPatternRender() {
    const [mode, setMode] = useState("fresh");
    const [values, setValues] = useState<string[]>(["brand"]);

    return (
      <div className="w-full max-w-3xl">
        <SelectableCard.Group
          label="What do you need?"
          values={values}
          onValuesChange={setValues}
          toggle={
            <SegmentedControl
              aria-label="Project starting point"
              layout="hug"
              value={mode}
              onValueChange={setMode}
            >
              <SegmentedControl.Item value="fresh">Starting fresh</SegmentedControl.Item>
              <SegmentedControl.Item value="refresh">Refreshing what I have</SegmentedControl.Item>
            </SegmentedControl>
          }
        >
          {options.map((option) => (
            <SelectableCard
              key={option.value}
              value={option.value}
              title={option.title}
              description={option.description}
            />
          ))}
        </SelectableCard.Group>
      </div>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { SegmentedControl, SelectableCard } from "@thewhatmatters/wmds";

const options = [
  { value: "brand", title: "Brand identity", description: "Name, mark, and a system you can actually use." },
  { value: "website", title: "Website", description: "A site that explains the work and earns the next conversation." },
  { value: "product", title: "Product design", description: "Flows, screens, and the details in between." },
  { value: "marketing", title: "Marketing site", description: "A campaign page with one clear ask." },
  { value: "system", title: "Design system", description: "Components, tokens, and the rules that keep them honest." },
  { value: "other", title: "Other", description: "Something that does not fit the list yet." },
];

export function WhatYouNeed() {
  const [mode, setMode] = useState("fresh");
  const [values, setValues] = useState(["brand"]);

  return (
    <SelectableCard.Group
      label="What do you need?"
      values={values}
      onValuesChange={setValues}
      toggle={
        <SegmentedControl
          aria-label="Project starting point"
          layout="hug"
          value={mode}
          onValueChange={setMode}
        >
          <SegmentedControl.Item value="fresh">Starting fresh</SegmentedControl.Item>
          <SegmentedControl.Item value="refresh">Refreshing what I have</SegmentedControl.Item>
        </SegmentedControl>
      }
    >
      {options.map((option) => (
        <SelectableCard
          key={option.value}
          value={option.value}
          title={option.title}
          description={option.description}
        />
      ))}
    </SelectableCard.Group>
  );
}
`),
};

const posts = [
  { id: "p1", image: "/sample/media-dish.svg", caption: "Autumn menu, roasted vegetables", reach: "48.2k", likes: "3.1k", saves: "412" },
  { id: "p2", image: "/sample/media-room.svg", caption: "The dining room before service", reach: "31.9k", likes: "2.4k", saves: "380" },
  { id: "p3", image: "/sample/media-patio.svg", caption: "Patio in the evening", reach: "27.5k", likes: "1.9k", saves: "301" },
  { id: "p4", image: "/sample/post-hero.svg", caption: "A new studio corner", reach: "22.0k", likes: "1.6k", saves: "254" },
  { id: "p5", image: "/sample/media-dish.svg", caption: "Plating the tasting course", reach: "19.4k", likes: "1.2k", saves: "199" },
  { id: "p6", image: "/sample/media-room.svg", caption: "Window light at noon", reach: "15.8k", likes: "980", saves: "141" },
  { id: "p7", image: "/sample/media-patio.svg", caption: "Lanterns going up", reach: "12.1k", likes: "760", saves: "96" },
  { id: "p8", image: "/sample/post-hero.svg", caption: "Behind the counter", reach: "9.6k", likes: "540", saves: "71" },
  { id: "p9", image: "/sample/media-dish.svg", caption: "Sunday bread", reach: "7.3k", likes: "410", saves: "52" },
] as const;

export const FeaturedPostPicker: Story = {
  name: "Pattern — post picker with a limit",
  args: { value: "p1", title: "48.2k reach" },
  parameters: storyCopySource(`
"use client";

import { useState } from "react";
import { SelectableCard } from "@thewhatmatters/wmds";

export interface PickablePost {
  id: string;
  image: string;
  caption: string;
  reach: string;
  likes: string;
  saves: string;
}

export interface FeaturedPostPickerProps {
  posts: PickablePost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onPicksChange: (ids: string[]) => void;
}

const limit = 6;

export function FeaturedPostPicker({ posts, initialPicks, onPicksChange }: FeaturedPostPickerProps) {
  const [picks, setPicks] = useState(initialPicks);

  return (
    <SelectableCard.Group
      label="Your posts"
      layout="responsive"
      numbered
      max={limit}
      limitReason={\`\${picks.length} of \${limit}. Remove one to pick another.\`}
      values={picks}
      onValuesChange={(next) => {
        setPicks(next);
        onPicksChange(next);
      }}
    >
      {posts.map((post) => (
        <SelectableCard
          key={post.id}
          value={post.id}
          media={<img src={post.image} alt={post.caption} />}
          title={\`\${post.reach} reach\`}
          description={\`\${post.likes} likes · \${post.saves} saves\`}
        />
      ))}
    </SelectableCard.Group>
  );
}
`),
  render: function FeaturedPostPickerRender() {
    const [picks, setPicks] = useState<string[]>(["p2", "p1", "p4", "p3", "p6"]);
    return (
      <div className="flex w-full max-w-3xl flex-col gap-4">
        <p className={typographyClass("ui-label")}>Featured, {picks.length} of 6</p>
        <SelectableCard.Group
          label="Your posts"
          layout="responsive"
          numbered
          max={6}
          limitReason={`${picks.length} of 6. Remove one to pick another.`}
          values={picks}
          onValuesChange={setPicks}
        >
          {posts.map((post) => (
            <SelectableCard
              key={post.id}
              value={post.id}
              media={<img src={post.image} alt={post.caption} />}
              title={`${post.reach} reach`}
              description={`${post.likes} likes · ${post.saves} saves`}
            />
          ))}
        </SelectableCard.Group>
      </div>
    );
  },
};

export const LimitReached: Story = {
  name: "Limit reached",
  args: { value: "p1", title: "48.2k reach" },
  parameters: {
    docs: {
      description: {
        story:
          "Six of six picked: the unpicked cards are dimmed and can't be picked, but stay in the tab order. The reason shows over the cards and is each card's description. Remove a pick and they come back.",
      },
    },
  },
  render: function LimitReachedRender() {
    const [picks, setPicks] = useState<string[]>(["p1", "p2", "p3", "p4", "p5", "p6"]);
    return (
      <div className="w-full max-w-3xl">
        <SelectableCard.Group
          label="Your posts"
          numbered
          max={6}
          limitReason={`${picks.length} of 6. Remove one to pick another.`}
          values={picks}
          onValuesChange={setPicks}
        >
          {posts.map((post) => (
            <SelectableCard
              key={post.id}
              value={post.id}
              media={<img src={post.image} alt={post.caption} />}
              title={`${post.reach} reach`}
              description={`${post.likes} likes · ${post.saves} saves`}
            />
          ))}
        </SelectableCard.Group>
      </div>
    );
  },
};

export const Layouts: Story = {
  name: "Layouts — grid, list, responsive",
  args: { value: "p1", title: "48.2k reach" },
  parameters: {
    docs: {
      description: {
        story:
          "The same three posts in each `layout`. `list` is the phone picker: a 40px thumbnail, the words, and the mark at the end (the pick number here, with `numbered`). `responsive` is the list below `md` and the grid from `md`. The third post is `disabled` with its reason.",
      },
    },
  },
  render: function LayoutsRender() {
    const [picks, setPicks] = useState<string[]>(["p2", "p1"]);
    return (
      <div className="flex w-full max-w-3xl flex-col gap-10">
        {selectableCardLayouts.map((layout) => (
          <section key={layout} className="flex flex-col gap-3">
            <p className={typographyClass("eyebrow")}>{layout}</p>
            <SelectableCard.Group label={`Posts, ${layout}`} layout={layout} numbered values={picks} onValuesChange={setPicks}>
              {posts.slice(0, 3).map((post, index) => (
                <SelectableCard
                  key={post.id}
                  value={post.id}
                  media={<img src={post.image} alt={post.caption} />}
                  title={`${post.reach} reach`}
                  description={`${post.likes} likes · ${post.saves} saves`}
                  disabled={index === 2}
                  disabledReason={index === 2 ? "Hidden from your kit" : undefined}
                />
              ))}
            </SelectableCard.Group>
          </section>
        ))}
      </div>
    );
  },
};

const featuredPostsData: FeaturedPost[] = [
  { id: "f1", image: "/sample/media-dish.svg", alt: "Tacos on a board", kind: "Reel · Aug 24", reach: "12.4K", likes: "318", saves: "96" },
  { id: "f2", image: "/sample/media-room.svg", alt: "A salad from above", kind: "Carousel · Aug 26", reach: "9.8K", likes: "274", saves: "131" },
  { id: "f3", image: "/sample/media-patio.svg", alt: "Paella in a pan", kind: "Photo · Aug 28", reach: "8.1K", likes: "203", saves: "58" },
  { id: "f4", image: "/sample/post-hero.svg", alt: "Steak with greens", kind: "Photo · Aug 22", reach: "7.6K", likes: "189", saves: "44" },
  { id: "f5", image: "/sample/media-dish.svg", alt: "The market stall", kind: "Photo · Aug 20", reach: "6.2K", likes: "151", saves: "37" },
  { id: "f6", image: "/sample/media-room.svg", alt: "Dumplings and sauce", kind: "Photo · Aug 18", reach: "5.9K", likes: "142", saves: "29" },
  { id: "f7", image: "/sample/media-patio.svg", alt: "Tacos, close up", kind: "Reel · Aug 12", reach: "4.4K", likes: "97", saves: "21" },
  { id: "f8", image: "/sample/post-hero.svg", alt: "Paella, served", kind: "Carousel · Aug 9", reach: "3.7K", likes: "88", saves: "34" },
];

interface FeaturedPost {
  id: string;
  image: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  /** The post's type and date, "Reel · Aug 24". */
  kind: string;
  reach: string;
  likes: string;
  saves: string;
}

interface FeaturedPostsProps {
  posts: FeaturedPost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onPicksChange: (ids: string[]) => void;
}

const limit = 6;

/**
 * "Carousel · Aug 26": the date never splits or truncates. A narrow line breaks only after the dot
 * ("Carousel ·" then "Aug 26"); the type truncates only when its one word cannot fit.
 */
function PostKind({ kind }: { kind: string }) {
  const [type, date] = kind.split(" · ");
  return (
    <span className="flex min-w-0 flex-wrap gap-x-[0.25em]">
      <span className="max-w-full truncate">{date ? `${type} ·` : type}</span>
      {date ? <span className="whitespace-nowrap">{date.replace(/ /g, " ")}</span> : null}
    </span>
  );
}

function FeaturedPosts({ posts, initialPicks, onPicksChange }: FeaturedPostsProps) {
  const [picks, setPicks] = useState(initialPicks);
  const byId = new Map(posts.map((post) => [post.id, post]));
  const featured = picks.flatMap((id) => byId.get(id) ?? []);

  function change(next: string[]) {
    setPicks(next);
    onPicksChange(next);
  }

  function move(index: number, by: -1 | 1) {
    const to = index + by;
    if (to < 0 || to >= picks.length) return;
    const next = [...picks];
    const [id] = next.splice(index, 1);
    next.splice(to, 0, id);
    change(next);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <section aria-labelledby="your-posts" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="your-posts" className="type-heading-3">Your posts</h2>
          <p className="type-supporting text-muted">Last 90 days, {posts.length} posts. Numbers are from Instagram.</p>
        </div>
        <SelectableCard.Group
          label="Your posts"
          layout="responsive"
          appearance="flush"
          columns={{ md: 3, lg: 4 }}
          mediaSize="lg"
          markPosition="start"
          numbered
          max={limit}
          limitReason={`${picks.length} of ${limit}. Remove one to pick another.`}
          values={picks}
          onValuesChange={change}
        >
          {posts.map((post) => (
            <SelectableCard
              key={post.id}
              value={post.id}
              media={<img src={post.image} alt={post.alt} />}
              meta={<PostKind kind={post.kind} />}
              title={`${post.reach} reach`}
              description={`${post.likes} likes · ${post.saves} saves`}
            />
          ))}
        </SelectableCard.Group>
      </section>
      <section aria-labelledby="featured" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="featured" className="type-heading-3">Featured, {featured.length} of {limit}</h2>
          <p className="type-supporting text-muted">Brands see these on your kit in this order.</p>
        </div>
        <ol className="flex flex-col gap-2">
          {featured.map((post, index) => {
            const first = index === 0;
            const last = index === featured.length - 1;
            const name = post.kind;
            return (
              <li key={post.id} className="@container">
                <Card variant="outlined" padding="md" className="flex-row flex-wrap items-center gap-x-3 gap-y-1 py-2">
                  <span className="type-supporting w-4 text-muted tabular-nums">{index + 1}</span>
                  <img src={post.image} alt="" className="size-10 shrink-0 rounded-[var(--radius-surface-sm)] object-cover" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="type-label">
                      <PostKind kind={post.kind} />
                    </span>
                    <span className="type-supporting text-muted">{post.reach} reach</span>
                  </span>
                  {/* Up on the first row and Down on the last stay, disabled with the reason, so the columns line up. */}
                  {/* Under 20rem the buttons take their own line, so the title keeps room for "Carousel ·". */}
                  <span className="flex shrink-0 items-center gap-3 @max-xs:w-full @max-xs:justify-end">
                    <Tooltip>
                      <Tooltip.Trigger
                        render={
                          <IconButton
                            role="ghost"
                            size="sm"
                            aria-label={`Move ${name} up`}
                            aria-describedby={first ? `${post.id}-first` : undefined}
                            title=""
                            icon={<ArrowUp />}
                            disabled={first}
                            onClick={() => move(index, -1)}
                          />
                        }
                      />
                      <Tooltip.Content>{first ? "Already first" : "Move up"}</Tooltip.Content>
                    </Tooltip>
                    <Tooltip>
                      <Tooltip.Trigger
                        render={
                          <IconButton
                            role="ghost"
                            size="sm"
                            aria-label={`Move ${name} down`}
                            aria-describedby={last ? `${post.id}-last` : undefined}
                            title=""
                            icon={<ArrowDown />}
                            disabled={last}
                            onClick={() => move(index, 1)}
                          />
                        }
                      />
                      <Tooltip.Content>{last ? "Already last" : "Move down"}</Tooltip.Content>
                    </Tooltip>
                    <IconButton
                      role="ghost"
                      size="sm"
                      aria-label={`Remove ${name}`}
                      icon={<X />}
                      onClick={() => change(picks.filter((id) => id !== post.id))}
                    />
                  </span>
                  {first ? (
                    <span id={`${post.id}-first`} hidden>
                      Already first
                    </span>
                  ) : null}
                  {last ? (
                    <span id={`${post.id}-last`} hidden>
                      Already last
                    </span>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ol>
        {featured.length < limit ? (
          <Card variant="dashed" padding="md" className="min-h-15 items-center justify-center">
            <p className="type-supporting">Pick up to {limit - featured.length} more</p>
          </Card>
        ) : null}
      </section>
    </div>
  );
}

export const FeaturedPostPickerFull: Story = {
  name: "Pattern — featured post picker",
  args: { value: "f1", title: "12.4K reach" },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "PitchKit's featured posts. **Your posts** is a `responsive` group with `appearance=\"flush\"`: on a phone, rows on the page with a hairline between each, a 60px thumbnail (`mediaSize=\"lg\"`) and the pick number at the row's end; from `lg`, four columns (`columns={{ md: 3, lg: 4 }}`) of picture and words with no card, the ring on the picture when picked and the number over its top-start corner (`markPosition=\"start\"`). The number is a dark mark with a light halo and an unpicked circle one light 2px ring with a soft shadow, so both hold 3:1 over light and dark photos. `meta` (\"Reel · Aug 24\") sits above the reach in the grid and under the likes in a row, and the date never splits or truncates: a narrow line breaks after the dot, and only a type word too long for its line truncates. **Featured** lists the picks in kit order: Up on the first row and Down on the last stay in place, disabled with the reason in a tooltip, so the columns line up; then a `Card variant=\"dashed\"` slot for the picks left.",
        },
      },
    },
    `
"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Card, IconButton, SelectableCard, Tooltip } from "@thewhatmatters/wmds";

export interface FeaturedPost {
  id: string;
  image: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  /** The post's type and date, "Reel · Aug 24". */
  kind: string;
  reach: string;
  likes: string;
  saves: string;
}

export interface FeaturedPostsProps {
  posts: FeaturedPost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onPicksChange: (ids: string[]) => void;
}

const limit = 6;

/**
 * "Carousel · Aug 26": the date never splits or truncates. A narrow line breaks only after the dot
 * ("Carousel ·" then "Aug 26"); the type truncates only when its one word cannot fit.
 */
function PostKind({ kind }: { kind: string }) {
  const [type, date] = kind.split(" · ");
  return (
    <span className="flex min-w-0 flex-wrap gap-x-[0.25em]">
      <span className="max-w-full truncate">{date ? \`\${type} ·\` : type}</span>
      {date ? <span className="whitespace-nowrap">{date.replace(/ /g, " ")}</span> : null}
    </span>
  );
}

export function FeaturedPosts({ posts, initialPicks, onPicksChange }: FeaturedPostsProps) {
  const [picks, setPicks] = useState(initialPicks);
  const byId = new Map(posts.map((post) => [post.id, post]));
  const featured = picks.flatMap((id) => byId.get(id) ?? []);

  function change(next: string[]) {
    setPicks(next);
    onPicksChange(next);
  }

  function move(index: number, by: -1 | 1) {
    const to = index + by;
    if (to < 0 || to >= picks.length) return;
    const next = [...picks];
    const [id] = next.splice(index, 1);
    next.splice(to, 0, id);
    change(next);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <section aria-labelledby="your-posts" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="your-posts" className="type-heading-3">Your posts</h2>
          <p className="type-supporting text-muted">Last 90 days, {posts.length} posts. Numbers are from Instagram.</p>
        </div>
        <SelectableCard.Group
          label="Your posts"
          layout="responsive"
          appearance="flush"
          columns={{ md: 3, lg: 4 }}
          mediaSize="lg"
          markPosition="start"
          numbered
          max={limit}
          limitReason={\`\${picks.length} of \${limit}. Remove one to pick another.\`}
          values={picks}
          onValuesChange={change}
        >
          {posts.map((post) => (
            <SelectableCard
              key={post.id}
              value={post.id}
              media={<img src={post.image} alt={post.alt} />}
              meta={<PostKind kind={post.kind} />}
              title={\`\${post.reach} reach\`}
              description={\`\${post.likes} likes · \${post.saves} saves\`}
            />
          ))}
        </SelectableCard.Group>
      </section>
      <section aria-labelledby="featured" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="featured" className="type-heading-3">Featured, {featured.length} of {limit}</h2>
          <p className="type-supporting text-muted">Brands see these on your kit in this order.</p>
        </div>
        <ol className="flex flex-col gap-2">
          {featured.map((post, index) => {
            const first = index === 0;
            const last = index === featured.length - 1;
            const name = post.kind;
            return (
              <li key={post.id} className="@container">
                <Card variant="outlined" padding="md" className="flex-row flex-wrap items-center gap-x-3 gap-y-1 py-2">
                  <span className="type-supporting w-4 text-muted tabular-nums">{index + 1}</span>
                  <img src={post.image} alt="" className="size-10 shrink-0 rounded-[var(--radius-surface-sm)] object-cover" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="type-label">
                      <PostKind kind={post.kind} />
                    </span>
                    <span className="type-supporting text-muted">{post.reach} reach</span>
                  </span>
                  {/* Up on the first row and Down on the last stay, disabled with the reason, so the columns line up. */}
                  {/* Under 20rem the buttons take their own line, so the title keeps room for "Carousel ·". */}
                  <span className="flex shrink-0 items-center gap-3 @max-xs:w-full @max-xs:justify-end">
                    <Tooltip>
                      <Tooltip.Trigger
                        render={
                          <IconButton
                            role="ghost"
                            size="sm"
                            aria-label={\`Move \${name} up\`}
                            aria-describedby={first ? \`\${post.id}-first\` : undefined}
                            title=""
                            icon={<ArrowUp />}
                            disabled={first}
                            onClick={() => move(index, -1)}
                          />
                        }
                      />
                      <Tooltip.Content>{first ? "Already first" : "Move up"}</Tooltip.Content>
                    </Tooltip>
                    <Tooltip>
                      <Tooltip.Trigger
                        render={
                          <IconButton
                            role="ghost"
                            size="sm"
                            aria-label={\`Move \${name} down\`}
                            aria-describedby={last ? \`\${post.id}-last\` : undefined}
                            title=""
                            icon={<ArrowDown />}
                            disabled={last}
                            onClick={() => move(index, 1)}
                          />
                        }
                      />
                      <Tooltip.Content>{last ? "Already last" : "Move down"}</Tooltip.Content>
                    </Tooltip>
                    <IconButton
                      role="ghost"
                      size="sm"
                      aria-label={\`Remove \${name}\`}
                      icon={<X />}
                      onClick={() => change(picks.filter((id) => id !== post.id))}
                    />
                  </span>
                  {first ? (
                    <span id={\`\${post.id}-first\`} hidden>
                      Already first
                    </span>
                  ) : null}
                  {last ? (
                    <span id={\`\${post.id}-last\`} hidden>
                      Already last
                    </span>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ol>
        {featured.length < limit ? (
          <Card variant="dashed" padding="md" className="min-h-15 items-center justify-center">
            <p className="type-supporting">Pick up to {limit - featured.length} more</p>
          </Card>
        ) : null}
      </section>
    </div>
  );
}
`,
  ),
  render: function FeaturedPostPickerFullRender() {
    return <FeaturedPosts posts={featuredPostsData} initialPicks={["f1", "f2", "f3", "f4"]} onPicksChange={() => undefined} />;
  },
  play: async ({ canvas }) => {
    // Up on the first row and Down on the last stay, disabled with the reason: still focusable, the columns line up.
    const firstUp = canvas.getByRole("button", { name: "Move Reel · Aug 24 up" });
    const lastDown = canvas.getByRole("button", { name: "Move Photo · Aug 22 down" });
    for (const button of [firstUp, lastDown]) {
      await expect(button).toHaveAttribute("aria-disabled", "true");
      await expect(button).not.toHaveAttribute("disabled");
    }
    await expect(firstUp).toHaveAccessibleDescription("Already first");
    await expect(lastDown).toHaveAccessibleDescription("Already last");
    const ups = canvas.getAllByRole("button", { name: /^Move .* up$/ });
    await expect(ups).toHaveLength(4);
    const columns = new Set(ups.map((button) => Math.round(button.getBoundingClientRect().left)));
    await expect(columns.size).toBe(1);
    firstUp.focus();
    await waitFor(() => expect(within(document.body).getByText("Already first", { selector: ":not([hidden])" })).toBeVisible());
    // Pressing a disabled one changes nothing.
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getAllByRole("button", { name: /^Move .* up$/ })[0]).toBe(firstUp);
  },
};

const markPhotos = [
  { value: "light", image: "/sample/media-light.svg", alt: "A pale linen tablecloth" },
  { value: "dark", image: "/sample/media-room.svg", alt: "The dining room at night" },
  { value: "warm", image: "/sample/media-patio.svg", alt: "Patio in the evening" },
];

function FlushMarksOverPhotos() {
  const [values, setValues] = useState<string[]>(["warm"]);
  return (
    <SelectableCard.Group
      label="Posts"
      layout="grid"
      appearance="flush"
      columns={3}
      markPosition="start"
      numbered
      values={values}
      onValuesChange={setValues}
    >
      {markPhotos.map((photo) => (
        <SelectableCard
          key={photo.value}
          value={photo.value}
          media={<img src={photo.image} alt={photo.alt} />}
          title={photo.alt}
        />
      ))}
    </SelectableCard.Group>
  );
}

export const FlushMarksOverPhotosReference: Story = {
  name: "Reference — flush marks over light and dark photos",
  args: { value: "light", title: "Light" },
  parameters: {
    docs: {
      description: {
        story:
          "An unpicked flush mark is one light 2px ring with a soft dark shadow: the ring holds 3:1 on a dark photo and the shadow's edge on a light one. A picked mark is the dark number with a light halo. Light page above, dark below.",
      },
    },
  },
  render: function FlushMarksOverPhotosRender() {
    return (
      <div className="flex flex-col gap-8">
        <FlushMarksOverPhotos />
        <div data-theme="dark" className="bg-body p-4 text-fg">
          <FlushMarksOverPhotos />
        </div>
      </div>
    );
  },
};

function MarkSizeGroup({
  markSize,
  appearance,
  numbered,
}: {
  markSize: "md" | "lg";
  appearance: "cards" | "flush";
  numbered: boolean;
}) {
  const [values, setValues] = useState<string[]>(["warm"]);
  return (
    <div data-testid={`marks-${markSize}-${appearance}-${numbered ? "numbered" : "tick"}`}>
      <SelectableCard.Group
        label={`${markSize === "lg" ? "28px" : "22px"} marks, ${appearance}, ${numbered ? "numbered" : "tick"}`}
        layout="grid"
        appearance={appearance}
        columns={3}
        markPosition="start"
        markSize={markSize}
        numbered={numbered}
        values={values}
        onValuesChange={setValues}
      >
        {markPhotos.map((photo) => (
          <SelectableCard
            key={photo.value}
            value={photo.value}
            media={<img src={photo.image} alt={photo.alt} />}
            title={photo.alt}
          />
        ))}
      </SelectableCard.Group>
    </div>
  );
}

export const MarkSizesReference: Story = {
  name: "Reference — mark sizes",
  args: { value: "light", title: "Light" },
  parameters: {
    docs: {
      description: {
        story:
          "Group `markSize`: `md` (default) is the 22px circle, tick and number; `lg` is 28px, with a 16px tick and a 14px numeral — a picker drawn with larger marks. Cards and flush tiles, numbered and ticked.",
      },
    },
  },
  render: function MarkSizesRender() {
    return (
      <div className="flex flex-col gap-8">
        {(["md", "lg"] as const).map((markSize) =>
          (["cards", "flush"] as const).map((appearance) =>
            [true, false].map((numbered) => (
              <MarkSizeGroup
                key={`${markSize}-${appearance}-${numbered}`}
                markSize={markSize}
                appearance={appearance}
                numbered={numbered}
              />
            )),
          ),
        )}
      </div>
    );
  },
};
