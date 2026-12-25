// @thewhatmatters/wmds@0.11.12 · Pattern — rank over a photo
// Storybook: Components/Badge → Pattern — rank over a photo (?path=/story/components-badge--over-a-photo)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Badge } from "@thewhatmatters/wmds";

export interface RankedPost {
  id: string;
  title: string;
  image: string;
}

export function FeaturedRanks({ posts }: { posts: RankedPost[] }) {
  return (
    <ol className="grid grid-cols-3 gap-3">
      {posts.map((post, index) => (
        <li key={post.id} className="relative">
          <img src={post.image} alt={post.title} className="aspect-square w-full rounded-[var(--radius-card-body)] object-cover" />
          <Badge size="xs" emphasis="surface" mono className="absolute start-2 top-2">
            {`#${index + 1}`}
          </Badge>
        </li>
      ))}
    </ol>
  );
}
