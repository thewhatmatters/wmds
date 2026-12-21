import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { storyCopySource, storyMetaDocsDefaults } from "../../../lib/storyCopySource";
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

Multi-select card grid. Each card is a checkbox. Two columns on mobile, three from \`lg\`.

| Pattern | Props |
|---------|--------|
| **Cards with a line of detail** | \`title\`, \`description\` |
| **Pick from pictures** | \`media\` — an \`<img>\` or **Media**; square on top in a grid, a 40px thumbnail in a list row |
| **Pick order** | Group \`numbered\` — a picked grid card shows its place in \`values\` (1, 2, 3…); screen readers hear "Pick 2" (\`labels.order\`) |
| **A limit** | Group \`max\` + \`limitReason\` — at the limit, unpicked cards are unavailable (dimmed, still focusable) and the reason shows over the cards and is read on each |
| **One option off** | \`disabled\` + \`disabledReason\` |
| **Phone list** | Group \`layout="list"\` (rows with a tick at the end), or \`"responsive"\` — list below \`md\`, grid from \`md\` |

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
          "The same three posts in each `layout`. `list` is the phone picker: a 40px thumbnail, the words, and a tick at the end. `responsive` is the list below `md` and the grid from `md`. The third post is `disabled` with its reason.",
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
