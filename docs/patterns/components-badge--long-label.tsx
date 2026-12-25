// @thewhatmatters/wmds@0.11.10 · Pattern — long label that wraps
// Storybook: Components/Badge → Pattern — long label that wraps (?path=/story/components-badge--long-label)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Badge } from "@thewhatmatters/wmds";
import { MapPin } from "lucide-react";

export function LocationTile({ image, location }: { image: string; location: string }) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-card-body)]">
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-x-3 bottom-3 flex">
        <Badge emphasis="surface" size="md" icon={<MapPin />} wrap>
          {location}
        </Badge>
      </div>
    </div>
  );
}
