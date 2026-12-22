// @thewhatmatters/wmds@0.8.5 · Pattern — wide picker
// Storybook: Components/Dialog → Pattern — wide picker (?path=/story/components-dialog--wide-picker)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Button, Dialog, SelectableCard } from "@thewhatmatters/wmds";

export interface PickerPost {
  id: string;
  image: string;
  caption: string;
  reach: string;
}

export interface PostPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posts: PickerPost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onDone: (ids: string[]) => void;
}

const limit = 6;

export function PostPickerDialog({ open, onOpenChange, posts, initialPicks, onDone }: PostPickerDialogProps) {
  const [picks, setPicks] = useState(initialPicks);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        size="xl"
        title="Pick featured posts"
        description="Up to six, in the order they show on your kit."
        footer={
          <>
            <Button role="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              role="primary"
              onClick={() => {
                onDone(picks);
                onOpenChange(false);
              }}
            >
              Done
            </Button>
          </>
        }
      >
        <SelectableCard.Group
          label="Your posts"
          layout="grid"
          columns={{ base: 2, md: 3, lg: 4 }}
          numbered
          max={limit}
          limitReason={`${picks.length} of ${limit}. Remove one to pick another.`}
          values={picks}
          onValuesChange={setPicks}
        >
          {posts.map((post) => (
            <SelectableCard
              key={post.id}
              value={post.id}
              media={<img src={post.image} alt={post.caption} />}
              title={`${post.reach} reach`}
            />
          ))}
        </SelectableCard.Group>
      </Dialog.Content>
    </Dialog>
  );
}
