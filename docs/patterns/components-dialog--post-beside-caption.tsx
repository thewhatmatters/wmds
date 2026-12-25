// @thewhatmatters/wmds@0.11.10 · Pattern — post beside its caption
// Storybook: Components/Dialog → Pattern — post beside its caption (?path=/story/components-dialog--post-beside-caption)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, SquareArrowOutUpRight } from "lucide-react";
import { Button, Dialog, IconButton, Media } from "@thewhatmatters/wmds";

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
