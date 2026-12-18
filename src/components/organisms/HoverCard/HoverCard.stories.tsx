import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../atoms/Button/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../atoms/Table/Table";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { sampleImage } from "../../../storybook/sampleImage";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { HoverCard } from "./HoverCard";

export interface TopPost {
  caption: string;
  thumbnail: string;
  picture: string;
  meta: string;
  reach: string;
  permalink: string;
}

export interface TopPostCellProps {
  post: TopPost;
  /** On a touch screen the card never opens; the cell opens a Sheet with the same preview. */
  onOpenSheet?: () => void;
  defaultOpen?: boolean;
}

/** The Top post cell used by the stories and the interaction tests. */
export function TopPostCell({ post, onOpenSheet, defaultOpen }: TopPostCellProps) {
  return (
    <HoverCard defaultOpen={defaultOpen}>
      <HoverCard.Trigger
        render={
          <Button role="ghost" layout="row" width="hug" onClick={onOpenSheet}>
            <span className="flex min-w-0 items-center gap-3">
              <img src={post.thumbnail} alt="" width={40} height={40} className="size-10 shrink-0 rounded-md object-cover" />
              <span className="min-w-0 truncate">{post.caption}</span>
              <span className="shrink-0 text-muted">{post.reach}</span>
            </span>
          </Button>
        }
      />
      <HoverCard.Content aria-label="Post preview" side="bottom" align="start">
        <div className="flex flex-col gap-3">
          <img src={post.picture} alt="" width={256} height={256} className="aspect-square w-full rounded-md object-cover" />
          <p className="type-body text-fg">{post.caption}</p>
          <p className="type-supporting text-muted">{post.meta}</p>
          <p className="type-body">
            <TextLink href={post.permalink} external>
              Open on Instagram
            </TextLink>
          </p>
        </div>
      </HoverCard.Content>
    </HoverCard>
  );
}

export const samplePosts: TopPost[] = [
  {
    caption: "Five breakfast tacos under $4",
    thumbnail: sampleImage(80, 80, "sand"),
    picture: sampleImage(512, 512, "sand"),
    meta: "Reel · Aug 24 · 6,400 reached, 3× typical",
    reach: "6,400",
    permalink: "https://www.instagram.com/",
  },
  {
    caption: "Sheet-pan shawarma",
    thumbnail: sampleImage(80, 80, "lime"),
    picture: sampleImage(512, 512, "lime"),
    meta: "Photo · Aug 13 · 3,100 reached, 1.5× typical",
    reach: "3,100",
    permalink: "https://www.instagram.com/",
  },
  {
    caption: "The $12 lunch",
    thumbnail: sampleImage(80, 80, "blue"),
    picture: sampleImage(512, 512, "blue"),
    meta: "Carousel · Aug 6 · 2,900 reached, 1.4× typical",
    reach: "2,900",
    permalink: "https://www.instagram.com/",
  },
];

const weeks = ["Aug 19 to 25", "Aug 12 to 18", "Aug 5 to 11"];

/** The week table with a Top post column — the stories and the interaction tests. */
export function WeekTable({ defaultOpenFirst }: { defaultOpenFirst?: boolean }) {
  return (
    <Table aria-label="Reach week by week">
      <TableHeader>
        <TableRow>
          <TableHead>Week</TableHead>
          <TableHead align="end">Reach</TableHead>
          <TableHead>Top post</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {samplePosts.map((post, index) => (
          <TableRow key={post.caption}>
            <TableCell>{weeks[index]}</TableCell>
            <TableCell align="end">{["18,200", "14,900", "12,300"][index]}</TableCell>
            <TableCell>
              <TopPostCell post={post} defaultOpen={defaultOpenFirst && index === 0} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const meta = {
  title: "Components/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  excludeStories: ["TopPostCell", "samplePosts", "WeekTable"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

A preview of what a link or a cell points to — a picture, a caption, a line of meta, a link — beside its trigger, for a pointer and a keyboard. Not a label (**Tooltip**), not a panel someone works in (**Popover**), not a list of actions (**MoreMenu**).

| Part | Props |
|------|-------|
| **HoverCard** | \`open\` / \`defaultOpen\` / \`onOpenChange\`; \`openOnClick\` (default \`true\`) |
| **HoverCard.Trigger** | \`render\` — a link or a **Button** that forwards its ref; \`delay\` (300ms, then 150ms while another card is open or just closed), \`closeDelay\` (200ms) |
| **HoverCard.Content** | \`aria-label\` (required — "Post preview"), \`side\` (\`bottom\`) / \`align\` (\`start\`) / \`sideOffset\` (8) as on **Popover**; \`size\` \`sm\` 18rem (default) / \`md\` / \`lg\`; \`container\` |

## Anatomy

\`\`\`
HoverCard
├── HoverCard.Trigger   — the app's link or Button (aria-expanded, aria-controls while open)
└── HoverCard.Content   — portal → non-modal dialog on Popover's surface, radius and shadow; 16px inset
\`\`\`

## Behaviour

- **Opens** after 300ms on mouse hover and on keyboard focus (focus-visible); at once on a mouse click or Enter / Space (\`openOnClick\`). Moving to the next trigger while one is open, or just after, opens after 150ms.
- **Stays open** while the pointer travels to and over the card, so its link can be pressed.
- **Closes** on Escape (focus goes back to the trigger if it was in the card), when the pointer leaves the trigger and the card, on a press outside, and when focus leaves both.
- **Keyboard:** Tab from the trigger enters the open card; Shift+Tab from its first stop returns to the trigger; Tab past its last stop moves on to the next stop after the trigger and closes it. No focus trap — it is non-modal.
- **Touch:** never opens — no hover, a tap doesn't count as a click open, and a tapped button isn't focus-visible. The trigger's own \`onClick\` still runs: open a **Sheet** with the same content there.
- **Reduced motion:** no fade or scale.

## Best practices

- **Do** keep the trigger useful on its own: it is a real link or button with its own name ("Five breakfast tacos under $4, 6,400").
- **Do** keep the card short — a picture, a caption, one meta line, one link.
- **Don't** put a form or a list of actions in it — use **Popover** or **MoreMenu**.
- **Don't** rely on it on phones — pair it with a **Sheet** on tap.
`,
      },
    },
  },
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof HoverCard>;

const topPostCopySource = `
"use client";

import { Button, HoverCard, TextLink } from "@thewhatmatters/wmds";

export interface TopPost {
  caption: string;
  thumbnail: string;
  picture: string;
  meta: string;
  reach: string;
  permalink: string;
}

export interface TopPostCellProps {
  post: TopPost;
  /** On a touch screen the card never opens; open a Sheet with the same preview here. */
  onOpenSheet: () => void;
}

export function TopPostCell({ post, onOpenSheet }: TopPostCellProps) {
  return (
    <HoverCard>
      <HoverCard.Trigger
        render={
          <Button role="ghost" layout="row" width="hug" onClick={onOpenSheet}>
            <span className="flex min-w-0 items-center gap-3">
              <img src={post.thumbnail} alt="" width={40} height={40} className="size-10 shrink-0 rounded-md object-cover" />
              <span className="min-w-0 truncate">{post.caption}</span>
              <span className="shrink-0 text-muted">{post.reach}</span>
            </span>
          </Button>
        }
      />
      <HoverCard.Content aria-label="Post preview" side="bottom" align="start">
        <div className="flex flex-col gap-3">
          <img src={post.picture} alt="" width={256} height={256} className="aspect-square w-full rounded-md object-cover" />
          <p className="type-body text-fg">{post.caption}</p>
          <p className="type-supporting text-muted">{post.meta}</p>
          <p className="type-body">
            <TextLink href={post.permalink} external>
              Open on Instagram
            </TextLink>
          </p>
        </div>
      </HoverCard.Content>
    </HoverCard>
  );
}
`;

export const TopPostPreview: Story = {
  name: "Pattern — top post preview",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The Top post cell is one **Button**; hovering, focusing, clicking or pressing Enter on it previews the post with an **Open on Instagram** link. On a touch screen the card stays shut and the cell's `onClick` opens a **Sheet** with the same content.",
        },
      },
    },
    topPostCopySource,
  ),
  render: () => (
    <div className="mx-auto w-full max-w-3xl pb-96">
      <WeekTable />
    </div>
  ),
};

export const OpenState: Story = {
  name: "State — open",
  render: () => (
    <div className="mx-auto w-full max-w-3xl pb-96">
      <WeekTable defaultOpenFirst />
    </div>
  ),
};
