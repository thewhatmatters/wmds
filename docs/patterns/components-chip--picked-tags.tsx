// @thewhatmatters/wmds@0.11.13 · Pattern — picked tags
// Storybook: Components/Chip → Pattern — picked tags (?path=/story/components-chip--picked-tags)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Clock } from "lucide-react";
import { Chip } from "@thewhatmatters/wmds";

export interface PickedTagsProps {
  tags: { value: string; label: string; waiting?: boolean }[];
  onRemove: (value: string) => void;
}

export function PickedTags({ tags, onRemove }: PickedTagsProps) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Your tags">
      {tags.map((tag) => (
        <li key={tag.value} className="max-w-full">
          <Chip
            size="sm"
            appearance="filled"
            icon={tag.waiting ? <Clock strokeWidth={2} /> : undefined}
            removeLabel={tag.waiting ? `Remove ${tag.label}, waiting` : undefined}
            onRemove={() => onRemove(tag.value)}
          >
            {tag.waiting ? (
              <>
                {tag.label} <span className="text-muted">· Waiting</span>
              </>
            ) : (
              tag.label
            )}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
