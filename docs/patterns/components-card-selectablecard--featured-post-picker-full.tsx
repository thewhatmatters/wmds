// @thewhatmatters/wmds@0.11.15 · Pattern — featured post picker
// Storybook: Components/Card/SelectableCard → Pattern — featured post picker (?path=/story/components-card-selectablecard--featured-post-picker-full)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
      <span className="max-w-full truncate">{date ? `${type} ·` : type}</span>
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
