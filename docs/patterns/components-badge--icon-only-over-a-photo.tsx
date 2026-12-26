// @thewhatmatters/wmds@0.11.14 · Pattern — icon only over a photo with tooltip
// Storybook: Components/Badge → Pattern — icon only over a photo with tooltip (?path=/story/components-badge--icon-only-over-a-photo)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Badge, Tooltip } from "@thewhatmatters/wmds";
import { Clapperboard, Copy, Image as ImageIcon, Video } from "lucide-react";
import type { ReactElement } from "react";

export type PostType = "reel" | "carousel" | "feed" | "video";

const postTypeIcon: Record<PostType, ReactElement> = {
  reel: <Clapperboard />,
  carousel: <Copy />,
  feed: <ImageIcon />,
  video: <Video />,
};

const postTypeLabel: Record<PostType, string> = {
  reel: "Reel",
  carousel: "Carousel",
  feed: "Feed post",
  video: "Video",
};

export interface TypedPost {
  id: string;
  caption: string;
  image: string;
  type: PostType;
}

export function PostTypeTiles({ posts }: { posts: TypedPost[] }) {
  return (
    <Tooltip.Provider>
      <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {posts.map((post, index) => (
          <li key={post.id} className="relative">
            <img src={post.image} alt={post.caption} className="aspect-[4/5] w-full rounded-[var(--radius-card-body)] object-cover" />
            <Badge size="md" emphasis="surface" textSize="sm" className="absolute start-2 top-2">
              {`#${index + 1}`}
            </Badge>
            <Badge
              iconOnly
              size="md"
              emphasis="surface"
              icon={postTypeIcon[post.type]}
              label={postTypeLabel[post.type]}
              tooltip
              className="absolute end-2 top-2"
            />
          </li>
        ))}
      </ol>
    </Tooltip.Provider>
  );
}
