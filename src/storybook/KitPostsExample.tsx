/** The live twin of **Pattern — post beside its caption**, also drawn by the checks (`DialogColumnsInteractions`). */
import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, SquareArrowOutUpRight } from "lucide-react";
import { Button } from "../components/atoms/Button/Button";
import { IconButton } from "../components/atoms/IconButton/IconButton";
import { Media } from "../components/atoms/Media/Media";
import { Dialog } from "../components/organisms/Dialog/Dialog";

export interface KitPost {
  id: string;
  /** "Reel", "Carousel" or "Feed post": the dialog's title. */
  type: string;
  image: string;
  alt: string;
  date: string;
  caption: string;
  href: string;
}

export interface KitPostsProps {
  /** The kit's theme; a wrapper with your own variables works the same. */
  theme: string;
  posts: KitPost[];
}

export function KitPosts({ theme, posts }: KitPostsProps) {
  const [kit, setKit] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const post = posts[index];

  return (
    <div ref={setKit} data-theme={theme} className="bg-body p-6 text-fg">
      <ul className="grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-3">
        {posts.map((item, place) => (
          <li key={item.id} className="relative">
            <Media src={item.image} alt={item.alt} ratio="4/5" />
            <IconButton
              emphasis="surface"
              size="2xs"
              className="absolute bottom-2.5 left-2.5"
              icon={<Maximize2 strokeWidth={2} />}
              aria-label={`Open post ${place + 1}: ${item.caption.slice(0, 40)}`}
              aria-haspopup="dialog"
              title=""
              onClick={() => {
                setIndex(place);
                setOpen(true);
              }}
            />
          </li>
        ))}
      </ul>
      <Dialog open={open} onOpenChange={setOpen} container={kit}>
        <Dialog.Content size="xl" title={post.type} initialFocus="dialog">
          <Dialog.Body
            label="Caption"
            media={
              <div className="h-[62dvh] overflow-hidden rounded-[var(--radius-card-body)] bg-neutral">
                <img src={post.image} alt={post.alt} className="size-full object-contain" />
              </div>
            }
          >
            <div className="flex flex-col gap-2">
              <p className="type-supporting text-muted">{post.date}</p>
              <p className="whitespace-pre-line break-words">{post.caption}</p>
            </div>
          </Dialog.Body>
          <Dialog.Footer
            start={
              <div className="-ms-3 flex items-center gap-1">
                <IconButton
                  icon={<ChevronLeft strokeWidth={2} />}
                  aria-label="Previous post"
                  disabled={index === 0}
                  onClick={() => setIndex(index - 1)}
                />
                <IconButton
                  icon={<ChevronRight strokeWidth={2} />}
                  aria-label="Next post"
                  disabled={index === posts.length - 1}
                  onClick={() => setIndex(index + 1)}
                />
                <p aria-live="polite" className="type-supporting ms-1 text-muted">
                  <span className="max-sm:sr-only">Post </span>
                  {index + 1} of {posts.length}
                </p>
              </div>
            }
          >
            <Button
              role="ghost"
              external
              externalIcon={false}
              icon={<SquareArrowOutUpRight strokeWidth={2} />}
              render={<a href={post.href} />}
              className="max-sm:!w-auto max-sm:justify-self-end -me-4 !pe-4 max-sm:-ms-2 max-sm:justify-end"
            >
              View on Instagram
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}

const longCaption = [
  "They say carrots help you see in the dark. They don't, and the story behind it is better.",
  "In 1940 the Royal Air Force began shooting down German bombers at night. One pilot, John Cunningham, was so good at it that the papers called him \"Cat's Eyes\". The Ministry of Information had an answer ready: he ate a lot of carrots.",
  "The real reason was a small radar set carried inside the plane, and nobody wanted Germany asking about it.",
  "At home the story did a second job. Sugar was rationed, carrots were not, and people were told they would help them get around in the blackout. A cartoon called Doctor Carrot told children the same.",
  "The war ended and the line stayed. People still say it at dinner, usually to a child who is looking at a carrot and not eating it.",
  "Is any of it true? A little. Carrots give you vitamin A, and going without it can cause night blindness. But if you already eat enough, one more salad won't sharpen anything.",
  "So have the salad because it's good.",
  "Sources:\nSmithsonian Magazine, \"A WWII Propaganda Campaign Popularized the Myth That Carrots Help You See in the Dark\", K. Annabelle Smith, 2013\nWorld Carrot Museum, \"Carrots in World War Two\", carrotmuseum.co.uk/history4.html",
  "More kitchen stories every Sunday.",
].join("\n\n");

/** Stand-ins: no real account. */
export const kitPosts: KitPost[] = [
  { id: "salad", type: "Reel", image: "/sample/media-dish.svg", alt: "A plated salad", date: "Aug 24, 2026", caption: longCaption, href: "https://example.com/1" },
  { id: "patio", type: "Feed post", image: "/sample/media-patio.svg", alt: "A patio set for dinner", date: "Aug 28, 2026", caption: "How I set a small patio for dinner on a budget", href: "https://example.com/2" },
  { id: "room", type: "Feed post", image: "/sample/media-room.svg", alt: "A dining room at night", date: "Aug 26, 2026", caption: "Sunday table: lemon pasta for six, start to finish", href: "https://example.com/3" },
];
