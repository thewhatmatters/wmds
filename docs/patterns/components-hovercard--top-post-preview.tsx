// @thewhatmatters/wmds@0.11.14 · Pattern — top post preview
// Storybook: Components/HoverCard → Pattern — top post preview (?path=/story/components-hovercard--top-post-preview)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
