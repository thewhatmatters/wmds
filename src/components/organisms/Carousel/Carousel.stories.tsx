import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Image as ImageIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { storybookViewports } from "../../../lib/viewports";
import { Badge } from "../../atoms/Badge/Badge";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Card } from "../../molecules/Card/Card";
import { cardLayoutBodyOccupantRadiusClasses } from "../../molecules/Card/cardStyles";
import { Carousel, carouselProgressPlacements, type CarouselProps } from "./Carousel";

interface SampleImage {
  id: string;
  src: string;
  alt: string;
  title: string;
}

const sampleImages: SampleImage[] = [
  { id: "plan", src: "/hero-tiles/plan.svg", alt: "Weekly plan on a lime tile", title: "Weekly plan" },
  { id: "focus", src: "/hero-tiles/focus.svg", alt: "Blue focus card", title: "Focus card" },
  { id: "week", src: "/hero-tiles/week.svg", alt: "Abstract shapes for the week", title: "The week" },
  { id: "note", src: "/hero-tiles/note.svg", alt: "A pale note about what matters", title: "A note" },
];

const manyImages: SampleImage[] = [1, 2, 3].flatMap((round) =>
  sampleImages.map((image) => ({
    ...image,
    id: `${image.id}-${round}`,
    alt: `${image.alt} (set ${round})`,
  })),
);

const reviewViewports = {
  ...storybookViewports,
  review1280: {
    name: "Review 1280",
    styles: { width: "1280px", height: "800px" },
    type: "desktop" as const,
  },
  review820: {
    name: "Review 820",
    styles: { width: "820px", height: "1180px" },
    type: "tablet" as const,
  },
  review390: {
    name: "Review 390",
    styles: { width: "390px", height: "844px" },
    type: "mobile" as const,
  },
};

function ImageTile({ image }: { image: SampleImage }) {
  return (
    <Card variant="outlined" shape="rounded">
      <Card.Body>
        <img
          className={`aspect-[4/3] w-full object-cover ${cardLayoutBodyOccupantRadiusClasses}`}
          src={image.src}
          alt={image.alt}
        />
      </Card.Body>
    </Card>
  );
}

function ImageRow({ images, ...props }: CarouselProps & { images: SampleImage[] }) {
  return (
    <Carousel {...props}>
      {images.map((image) => (
        <Carousel.Item key={image.id}>
          <ImageTile image={image} />
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

type PageSpecimenProps = Pick<CarouselProps, "itemWidth" | "snap" | "bleed" | "fade" | "progress" | "counter"> & {
  images?: SampleImage[];
};

/** The carousel on the page grid, under the heading that names it — what the review stories show at each width. */
function PageSpecimen({ images = sampleImages, itemWidth, snap, bleed, fade, progress, counter }: PageSpecimenProps) {
  return (
    <main className="grid-page">
      <div className="band">
        <h2 id="carousel-specimen-heading" className="type-heading-2 col-span-full">
          Selected work
        </h2>
        <ImageRow
          aria-labelledby="carousel-specimen-heading"
          images={images}
          itemWidth={itemWidth}
          snap={snap}
          bleed={bleed}
          fade={fade}
          progress={progress}
          counter={counter}
          className="col-span-full"
        />
      </div>
    </main>
  );
}

const meta = {
  title: "Components/Carousel",
  component: Carousel,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    progress: { control: "inline-radio", options: [...carouselProgressPlacements] },
    snap: { control: "boolean" },
    bleed: { control: "boolean" },
    fade: { control: "boolean" },
    counter: { control: "boolean" },
    controls: { control: "inline-radio", options: [false, true, "overlay"] },
    onIndexChange: { control: false },
    activeIndex: { control: "number" },
    itemWidth: { control: "object" },
    labels: { control: false },
    children: { control: false },
  },
  args: {
    "aria-label": "Selected work",
    progress: "center",
    snap: true,
    bleed: false,
    fade: true,
    counter: false,
    controls: false,
  },
  parameters: {
    wmdsLayout: "padded",
    viewport: { options: reviewViewports },
    docs: {
      description: {
        component: `
## Usage

A horizontal row of items with a progress scrubber under it — a strip of work images, a set of cards, quotes. The visitor drags the row, scrolls it with a trackpad or shift-wheel, swipes it on touch, steps through it with the keyboard, or drags the scrubber. The row does not loop. Each **Carousel.Item** holds anything; the first use is image tiles.

| Pattern | Props |
|---------|--------|
| **Name the row** | \`aria-label\`, or \`aria-labelledby\` pointing at the heading over it — one is required |
| **Item width** | \`itemWidth\` — a percentage of the row, as one number or per breakpoint: \`{ base: 80, sm: 55, lg: 40 }\` (default). Under 100, so the next item shows |
| **Rest on item edges** | \`snap\` (default on) — the row settles on an item's leading edge |
| **Run to the page edges** | \`bleed\` — the row reaches the page edges; items still start on the grid |
| **Edge fade** | \`fade\` (default on) — items fade where the row clips them |
| **Scrubber** | \`progress\` — \`center\` (default) or \`start\`: a shorter track, full width on phones; \`full\`: the row's width; \`none\`: no scrubber |
| **Counter** | \`counter\` (default off) — a visible "1 of 6" under the row, announced politely; hidden while every item fits. \`labels.counter\` words it |
| **Previous / Next** | \`controls\` (default off) — two **IconButton**s (44px) at the end of the row under the items, beside the counter and scrubber. One item a press; Previous is \`aria-disabled\` at the start and Next at the end. \`labels.previous\` / \`labels.next\` word them |
| **Controls on the picture** | \`controls="overlay"\` — one slide at a time at full width, with the arrows and "2 of 5" on it. See **Slides on a picture** below |
| **Follow the row** | \`onIndexChange(index, count)\` — 0-based, fires when the item the row rests on changes |
| **Move the row** | \`activeIndex\` — 0-based; the row moves to that item when it changes |
| **Item names** | \`labels={{ item: (position, count) => … }}\` — default "2 of 4" |

## Anatomy

\`\`\`
Carousel
├── row — a labelled region and the tab stop; scrolls sideways
│   └── Carousel.Item — a group named by its place ("2 of 4"), on the grid gutter
├── scrubber — a slim track in a 44px hit area
│   └── filled part — its place is the row's progress, its width the share of the row in view
├── counter — "1 of 6" (\`counter\`)
└── Previous · Next — IconButton outline md (\`controls\`), at the row's end
\`\`\`

**Keyboard.** The row takes focus. Left and Right move one item, Home and End go to the ends; in a right-to-left page the arrows swap. Tab reaches links inside the items, and a focused item scrolls into view.

**The scrubber is for pointers.** Drag the filled part, or press the track to move the row there. It is hidden from assistive tech and is not a tab stop: the row takes the same keys, and its items say their place. It hides itself while every item fits, keeping its space so the page under it does not move.

**Reduced motion.** No glide and no animated settle — a drag, a key, or a press on the track moves the row at once.

The row measures itself again when it resizes and when an image finishes loading. On the server and on the first paint it is at its start with the scrubber at zero.

## Slides on a picture

\`controls="overlay"\` turns the row into one slide at a time inside a box the page sizes and crops (a post's picture frame).

- **Fixed layout.** One slide fills the box: no gap, edge fade, scrubber or room for shadows. \`itemWidth\`, \`snap\`, \`bleed\`, \`fade\`, \`progress\`, \`counter\` and \`cursor\` can't be passed with it, and \`loop\` and \`autoplay\` can only be \`false\` (a type error otherwise).
- **Arrows.** 36px circles on the surface colour, 10px in; on touch they take taps in 44 × 44px. At an end the glyph dims, the circle stays and focus stays (\`aria-disabled\`). On a touch screen under 640px they step aside for the swipe and show while focused.
- **Count.** \`labels.counter\`, bottom right, in the surface **Badge** a rank over a photo uses. It changes as the next slide passes halfway, and a swipe goes through it.
- **Keyboard.** The two arrows are the only tab stops; Left and Right work from either. The row is not a tab stop.
- **Spoken text.** The root is a group with the name you give it. Once the row rests on a slide, \`labels.announcement(position, count)\` is said once, politely: "Slide 2 of 5". Return other words for a slide that needs them; if they change while it is showing, the new words are said.
- **One slide.** No arrows and no count.
- **Loading ahead.** \`onIndexChange\` reports the slide the row rests on. For the reader's first move, put \`onPointerEnter\` and \`onFocus\` on your own box around the carousel: a mouse, a finger and the keyboard all reach it (**Pattern — slides on a picture**).
- **axe.** Its \`scrollable-region-focusable\` rule reports the row, because the arrows that scroll it sit beside it and not inside. Everything it holds can be reached from them. Exclude \`[data-carousel-overlay] [data-carousel-viewport]\` from that one rule; leave the rule on for the rest of the page.

## Best practices

- **Do** give every item the same shape — a rounded outlined **Card** for image tiles (**Pattern — image carousel**).
- **Do** keep \`itemWidth\` under 100 at every breakpoint so the next item shows there is more.
- **Do** place **Carousel** on **grid-page** through a \`band\` column span; \`className\` is layout only.
- **Do** make **Carousel.Item** a direct child of **Carousel**, one per item.
- **Don't** put the only way to reach something behind a drag — an item that navigates is a link, and a drag never clicks it.
- **Don't** use it for a gallery driven by page scroll — that is **ScrollHorizontal**.
- **Don't** hand-roll previous and next buttons beside it — turn on \`controls\` when a few large slides need them (**Pattern — slides with controls**); for a strip of tiles the row, the keys and the scrubber cover it.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ImageCarousel: Story = {
  name: "Pattern — image carousel",
  render: (args) => <ImageRow {...args} images={sampleImages} />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A strip of work images: rounded outlined cards with an image in the body, the row, and the scrubber under it. Pass the images in and name the row.",
        },
      },
    },
    `
import { Card, Carousel, cardLayoutBodyOccupantRadiusClasses } from "@thewhatmatters/wmds";

export interface CarouselImage {
  src: string;
  alt: string;
}

export function ImageCarousel({ label, images }: { label: string; images: CarouselImage[] }) {
  return (
    <Carousel aria-label={label}>
      {images.map((image) => (
        <Carousel.Item key={image.src}>
          <Card variant="outlined" shape="rounded">
            <Card.Body>
              <img
                className={\`aspect-[4/3] w-full object-cover \${cardLayoutBodyOccupantRadiusClasses}\`}
                src={image.src}
                alt={image.alt}
              />
            </Card.Body>
          </Card>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}
`,
  ),
};

const slideSource = `
import { Card, Carousel } from "@thewhatmatters/wmds";

export interface CarouselSlide {
  id: string;
  title: string;
  body: string;
}

export function SlidesWithControls({ label, slides }: { label: string; slides: CarouselSlide[] }) {
  return (
    <Carousel
      aria-label={label}
      itemWidth={{ base: 88, sm: 84 }}
      progress="start"
      counter
      controls
      fade={false}
    >
      {slides.map((slide) => (
        <Carousel.Item key={slide.id}>
          <Card variant="muted" padding="md" className="h-full min-h-48">
            <Card.Body>
              <div className="flex max-w-44 flex-col gap-2">
                <h3 className="type-heading-3 text-fg">{slide.title}</h3>
                <p className="type-body text-muted">{slide.body}</p>
              </div>
            </Card.Body>
          </Card>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}
`;

const sampleSlides = [
  { id: "live", title: "Your numbers, live", body: "Followers, reach and engagement refresh on their own." },
  { id: "rates", title: "Rates beside your numbers", body: "Set your prices once. Brands see them right next to your stats." },
  { id: "links", title: "One link per pitch", body: "Send each brand a link to your kit with the offer you made them." },
];

export const SlidesWithControls: Story = {
  name: "Pattern — slides with controls",
  args: { "aria-label": "What you get" },
  render: (args) => (
    <div className="mx-auto w-full max-w-[34rem]">
      <Carousel
        aria-label={args["aria-label"] ?? "What you get"}
        itemWidth={{ base: 88, sm: 84 }}
        progress="start"
        counter
        controls
        fade={false}
      >
        {sampleSlides.map((slide) => (
          <Carousel.Item key={slide.id}>
            <Card variant="muted" padding="md" className="h-full min-h-48">
              <Card.Body>
                <div className="flex max-w-44 flex-col gap-2">
                  <h3 className="type-heading-3 text-fg">{slide.title}</h3>
                  <p className="type-body text-muted">{slide.body}</p>
                </div>
              </Card.Body>
            </Card>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A few large slides in a dialog or a narrow column: the next one peeks at the end, and under the row sit the scrubber and \"1 of 3\" with Previous and Next at the end. Previous is `aria-disabled` on the first slide and Next on the last; focus stays on the button. Swipe, drag and the arrow keys move the row too.",
        },
      },
    },
    slideSource,
  ),
};

interface PostSlide {
  id: string;
  /** `null` when the post came without a picture for this slide. */
  src: string | null;
}

/** The live twin of **Pattern — slides on a picture**; `children` is the page's own marks over the picture. */
function PostSlides({
  caption,
  slides,
  startAt,
  children,
}: {
  caption: string;
  slides: PostSlide[];
  startAt?: number;
  children?: ReactNode;
}) {
  const [loadedTo, setLoadedTo] = useState(startAt ?? 0);
  const [failed, setFailed] = useState<readonly string[]>([]);
  const loadThrough = (index: number) => setLoadedTo((current) => Math.max(current, index));
  const markFailed = (id: string) => setFailed((current) => (current.includes(id) ? current : [...current, id]));
  const isMissing = (slide: PostSlide) => slide.src == null || failed.includes(slide.id);

  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card-body)] bg-neutral md:aspect-[7/5]"
      onPointerEnter={() => loadThrough(1)}
      onFocus={() => loadThrough(1)}
    >
      <Carousel
        controls="overlay"
        aria-label={`${caption}, carousel`}
        activeIndex={startAt}
        onIndexChange={(index) => loadThrough(index + 1)}
        labels={{
          announcement: (position, count) =>
            isMissing(slides[position - 1])
              ? `Slide ${position} of ${count}, picture not available`
              : `Slide ${position} of ${count}`,
        }}
      >
        {slides.map((slide, index) => (
          <Carousel.Item key={slide.id}>
            {isMissing(slide) ? (
              <div
                role="img"
                aria-label={`Slide ${index + 1} of ${slides.length}, picture not available`}
                className="flex size-full items-center justify-center text-muted"
              >
                <ImageIcon className="size-6" aria-hidden="true" />
              </div>
            ) : index <= loadedTo ? (
              <img
                className="size-full object-cover"
                src={slide.src ?? undefined}
                alt={`${caption}, slide ${index + 1} of ${slides.length}`}
                ref={(image) => {
                  // It can fail before the page hydrates, when no error event reaches React.
                  if (image?.complete && image.naturalWidth === 0) markFailed(slide.id);
                }}
                onError={() => markFailed(slide.id)}
              />
            ) : null}
          </Carousel.Item>
        ))}
      </Carousel>
      {children}
    </div>
  );
}

const postPictures = [
  "/sample/media-dish.svg",
  "/sample/media-light.svg",
  "/sample/media-patio.svg",
  "/sample/media-room.svg",
  "/hero-tiles/week.svg",
];

const postSlides = (count: number, missing?: number): PostSlide[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `slide-${index + 1}`,
    src: index === missing ? null : postPictures[index % postPictures.length],
  }));

/** The one axe rule the overlay can't satisfy, off for its own row only (Usage → Slides on a picture). */
const overlayA11y = {
  a11y: {
    config: {
      rules: [
        {
          id: "scrollable-region-focusable",
          selector: "*:not(select, textarea, [data-carousel-overlay] [data-carousel-viewport])",
        },
      ],
    },
  },
};

export const SlidesOnAPicture: Story = {
  name: "Pattern — slides on a picture",
  render: () => (
    <div className="mx-auto w-full max-w-sm">
      <PostSlides caption="Five salads that count as dinner" slides={postSlides(5)} />
    </div>
  ),
  parameters: withStoryCopySource(
    {
      ...overlayA11y,
      docs: {
        description: {
          story:
            "A post's slides in its picture frame: the arrows and \"2 of 5\" sit on the picture, the box sets the shape and the corner. The first picture loads with the page, the next when the reader points at, touches or focuses the box, then one ahead. A slide without a picture keeps its place, shows a quiet glyph and says so.",
        },
      },
    },
    `
import { useState } from "react";
import { Carousel } from "@thewhatmatters/wmds";
import { Image as ImageIcon } from "lucide-react";

export interface PostSlide {
  id: string;
  /** \`null\` when the post came without a picture for this slide. */
  src: string | null;
}

export function PostSlides({ caption, slides }: { caption: string; slides: PostSlide[] }) {
  const [loadedTo, setLoadedTo] = useState(0);
  const [failed, setFailed] = useState<readonly string[]>([]);
  const loadThrough = (index: number) => setLoadedTo((current) => Math.max(current, index));
  const markFailed = (id: string) => setFailed((current) => (current.includes(id) ? current : [...current, id]));
  const isMissing = (slide: PostSlide) => slide.src == null || failed.includes(slide.id);

  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card-body)] bg-neutral md:aspect-[7/5]"
      onPointerEnter={() => loadThrough(1)}
      onFocus={() => loadThrough(1)}
    >
      <Carousel
        controls="overlay"
        aria-label={\`\${caption}, carousel\`}
        onIndexChange={(index) => loadThrough(index + 1)}
        labels={{
          announcement: (position, count) =>
            isMissing(slides[position - 1])
              ? \`Slide \${position} of \${count}, picture not available\`
              : \`Slide \${position} of \${count}\`,
        }}
      >
        {slides.map((slide, index) => (
          <Carousel.Item key={slide.id}>
            {isMissing(slide) ? (
              <div
                role="img"
                aria-label={\`Slide \${index + 1} of \${slides.length}, picture not available\`}
                className="flex size-full items-center justify-center text-muted"
              >
                <ImageIcon className="size-6" aria-hidden="true" />
              </div>
            ) : index <= loadedTo ? (
              <img
                className="size-full object-cover"
                src={slide.src ?? undefined}
                alt={\`\${caption}, slide \${index + 1} of \${slides.length}\`}
                ref={(image) => {
                  // It can fail before the page hydrates, when no error event reaches React.
                  if (image?.complete && image.naturalWidth === 0) markFailed(slide.id);
                }}
                onError={() => markFailed(slide.id)}
              />
            ) : null}
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}
`,
  ),
};

/** A page's posts, two across from `md`: the first is a carousel, with the page's own rank and type marks over it. */
function PostBoard({ slides = postSlides(5), startAt }: { slides?: PostSlide[]; startAt?: number }) {
  return (
    <main className="grid-page py-6">
      <div className="band">
        <Card padding="md" className="col-span-full lg:col-span-8 lg:col-start-3">
          <h2 className="type-heading-4">Featured posts</h2>
          <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <li>
              <PostSlides caption="Five salads that count as dinner" slides={slides} startAt={startAt}>
                <Badge size="md" emphasis="surface" textSize="sm" className="pointer-events-none absolute start-2.5 top-2.5 z-10">
                  #1
                </Badge>
                <Badge
                  iconOnly
                  size="md"
                  emphasis="surface"
                  icon={<Copy />}
                  label="Carousel"
                  className="pointer-events-none absolute end-2.5 top-2.5 z-10"
                />
              </PostSlides>
              <p className="type-label mt-2">Five salads that count as dinner</p>
              <p className="type-supporting text-muted">Aug 26</p>
            </li>
            <li>
              <img
                className="aspect-[4/5] w-full rounded-[var(--radius-card-body)] object-cover md:aspect-[7/5]"
                src="/sample/media-patio.svg"
                alt="One pan of rice, three lemons, no leftovers"
              />
              <p className="type-label mt-2">One pan of rice, three lemons, no leftovers</p>
              <p className="type-supporting text-muted">Aug 28</p>
            </li>
          </ol>
        </Card>
      </div>
    </main>
  );
}

const overlayViewports = {
  options: {
    ...reviewViewports,
    review1440: { name: "Review 1440", styles: { width: "1440px", height: "900px" }, type: "desktop" as const },
    review320: { name: "Review 320", styles: { width: "320px", height: "700px" }, type: "mobile" as const },
  },
};
const overlayReview = { wmdsLayout: "fullscreen", viewport: overlayViewports, ...overlayA11y } as const;

export const OverlayPosts1440: Story = {
  name: "Reference — slides on a picture, 1440",
  render: () => <PostBoard />,
  parameters: overlayReview,
  globals: { viewport: { value: "review1440", isRotated: false } },
};

export const OverlayPosts390: Story = {
  name: "Reference — slides on a picture, 390",
  render: () => <PostBoard />,
  parameters: overlayReview,
  globals: { viewport: { value: "review390", isRotated: false } },
};

export const OverlayPostsDark: Story = {
  name: "Reference — slides on a picture, dark",
  render: () => <PostBoard startAt={1} />,
  parameters: overlayReview,
  globals: { viewport: { value: "review1440", isRotated: false }, theme: "dark" },
};

export const OverlayFailedSlide: Story = {
  name: "Reference — a slide with no picture",
  render: () => <PostBoard slides={postSlides(5, 3)} startAt={3} />,
  parameters: {
    ...overlayReview,
    docs: {
      description: {
        story:
          "Slide 4 came without a picture: it keeps its place in the count, the arrows still work, and it is said as \"Slide 4 of 5, picture not available\".",
      },
    },
  },
  globals: { viewport: { value: "review1440", isRotated: false } },
};

export const OverlayTwentySlides: Story = {
  name: "Reference — twenty slides at 320",
  render: () => <PostBoard slides={postSlides(20)} startAt={9} />,
  parameters: overlayReview,
  globals: { viewport: { value: "review320", isRotated: false } },
};

export const OverlayLargeText: Story = {
  name: "Reference — slides on a picture, 200% text",
  render: function OverlayLargeTextRender() {
    useEffect(() => {
      const root = document.documentElement;
      root.style.fontSize = "200%";
      return () => {
        root.style.fontSize = "";
      };
    }, []);
    return <PostBoard slides={postSlides(20)} startAt={9} />;
  },
  parameters: overlayReview,
  globals: { viewport: { value: "review390", isRotated: false } },
};

export const OverlayRightToLeft: Story = {
  name: "Reference — slides on a picture, right to left",
  render: () => (
    <div dir="rtl" className="mx-auto w-full max-w-sm">
      <PostSlides caption="Five salads that count as dinner" slides={postSlides(5)} />
    </div>
  ),
  parameters: overlayA11y,
};

export const OverlayOneSlide: Story = {
  name: "Reference — one slide, no controls",
  render: () => (
    <div className="mx-auto w-full max-w-sm">
      <PostSlides caption="One salad" slides={postSlides(1)} />
    </div>
  ),
};

export const FewItems: Story = {
  name: "Reference — few items",
  args: { itemWidth: 30 },
  render: (args) => <ImageRow {...args} images={sampleImages.slice(0, 2)} />,
  parameters: {
    docs: {
      description: {
        story: "Every item fits, so the scrubber hides itself and the row is not a tab stop. Its space stays.",
      },
    },
  },
};

export const ManyItems: Story = {
  name: "Reference — many items",
  render: (args) => <ImageRow {...args} images={manyImages} />,
  parameters: {
    docs: {
      description: {
        story: "Twelve items: the filled part narrows to the share of the row in view and stays wide enough to grab.",
      },
    },
  },
};

export const ProgressStart: Story = {
  name: "Reference — scrubber at the start",
  args: { progress: "start" },
  render: (args) => <ImageRow {...args} images={sampleImages} />,
};

export const ProgressFull: Story = {
  name: "Reference — full-width scrubber",
  args: { progress: "full" },
  render: (args) => <ImageRow {...args} images={sampleImages} />,
};

export const NoProgress: Story = {
  name: "Reference — no scrubber",
  args: { progress: "none" },
  render: (args) => <ImageRow {...args} images={sampleImages} />,
};

export const FreeScroll: Story = {
  name: "Reference — snap off",
  args: { snap: false },
  render: (args) => <ImageRow {...args} images={manyImages} />,
  parameters: {
    docs: {
      description: {
        story: "With `snap` off the row rests wherever a drag or a scrub leaves it. The keys still move one item.",
      },
    },
  },
};

export const LinkedItems: Story = {
  name: "Reference — linked items",
  render: (args) => (
    <Carousel {...args}>
      {sampleImages.map((image) => (
        <Carousel.Item key={image.id}>
          <a
            href={`#${image.id}`}
            className="block rounded-[var(--radius-card-shell)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body"
          >
            <ImageTile image={image} />
          </a>
        </Carousel.Item>
      ))}
    </Carousel>
  ),
  parameters: {
    docs: {
      description: {
        story: "Each tile is a link. A click follows it; a drag moves the row and does not. Tab reaches each link and scrolls it into view.",
      },
    },
  },
};

export const MixedContent: Story = {
  name: "Reference — any content",
  args: { "aria-label": "Notes", itemWidth: { base: 85, sm: 45, lg: 30 } },
  render: (args) => (
    <Carousel {...args}>
      {manyImages.slice(0, 6).map((image, index) => (
        <Carousel.Item key={image.id}>
          <Card padding="md" className="h-full">
            <p className="type-heading-4">{image.title}</p>
            <p className="type-body text-muted mt-2">
              Note {index + 1}. An item holds any content; the row sets its width and the gutter.
            </p>
            <p className="type-body mt-4">
              <TextLink href={`#${image.id}`}>Read the note</TextLink>
            </p>
          </Card>
        </Carousel.Item>
      ))}
    </Carousel>
  ),
};

export const Bleed: Story = {
  name: "Reference — bleed to the page edges",
  args: { bleed: true },
  render: (args) => <PageSpecimen {...args} images={manyImages} />,
  parameters: {
    wmdsLayout: "fullscreen",
    docs: {
      description: {
        story: "On **grid-page** with `bleed`: the first item starts on the grid, and the row runs out to both page edges as it scrolls. The scrubber stays on the grid.",
      },
    },
  },
};

export const RightToLeft: Story = {
  name: "Reference — right to left",
  render: (args) => (
    <div dir="rtl">
      <ImageRow {...args} images={sampleImages} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "The row starts at the right, the scrubber fills from the right, and Left moves toward the end.",
      },
    },
  },
};

const reviewParameters = { wmdsLayout: "fullscreen" } as const;

export const Review1280: Story = {
  name: "Review — 1280",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review1280", isRotated: false } },
};

export const Review1280Dark: Story = {
  name: "Review — 1280 dark",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review1280", isRotated: false }, theme: "dark" },
};

export const Review820: Story = {
  name: "Review — 820",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review820", isRotated: false } },
};

export const Review820Dark: Story = {
  name: "Review — 820 dark",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review820", isRotated: false }, theme: "dark" },
};

export const Review390: Story = {
  name: "Review — 390",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review390", isRotated: false } },
};

export const Review390Dark: Story = {
  name: "Review — 390 dark",
  render: (args) => <PageSpecimen {...args} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review390", isRotated: false }, theme: "dark" },
};

export const CounterReview390: Story = {
  name: "Review — 390 counter",
  args: { itemWidth: 82, snap: true, bleed: true, progress: "none", counter: true },
  render: (args) => <PageSpecimen {...args} images={manyImages.slice(0, 6)} />,
  parameters: reviewParameters,
  globals: { viewport: { value: "review390", isRotated: false } },
};

export const ExternalCounter: Story = {
  name: "Reference — count outside the row",
  render: function ExternalCounterRender(args) {
    const [shown, setShown] = useState({ index: 0, count: 6 });
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 id="carousel-external-heading" className="type-heading-3">
            Selected work
          </h2>
          <p className="type-supporting text-muted tabular-nums" data-testid="external-count">
            {shown.index + 1} of {shown.count}
          </p>
        </div>
        <ImageRow
          {...args}
          aria-label={undefined}
          aria-labelledby="carousel-external-heading"
          images={manyImages.slice(0, 6)}
          onIndexChange={(index, count) => setShown({ index, count })}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The count lives in a section header: `onIndexChange` reports the item the row rests on (0-based) and the count, and the page shows them. Leave `counter` off when the page owns the number.",
      },
    },
  },
};

export const AutoplayCursor: Story = {
  name: "Reference — autoplay with a follow cursor",
  args: { autoplay: true, cursor: <span className="type-label">Drag</span> },
  render: (args) => <ImageRow {...args} images={manyImages} />,
  parameters: {
    docs: {
      description: {
        story:
          "`autoplay` drifts the row slowly back and forth. It holds while a pointer is over the row or anything in it has focus, while it's off screen, and never runs under reduced motion; the Pause button beside the scrubber stops it (WCAG 2.2.2). `cursor` is a decorative badge that follows a mouse over the row.",
      },
    },
  },
};
