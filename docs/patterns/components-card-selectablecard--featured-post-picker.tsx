// @thewhatmatters/wmds@0.11.10 · Pattern — post picker with a limit
// Storybook: Components/Card/SelectableCard → Pattern — post picker with a limit (?path=/story/components-card-selectablecard--featured-post-picker)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
      limitReason={`${picks.length} of ${limit}. Remove one to pick another.`}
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
          title={`${post.reach} reach`}
          description={`${post.likes} likes · ${post.saves} saves`}
        />
      ))}
    </SelectableCard.Group>
  );
}
