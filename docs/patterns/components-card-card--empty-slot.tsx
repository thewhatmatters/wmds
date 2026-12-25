// @thewhatmatters/wmds@0.11.12 · Pattern — empty slot
// Storybook: Components/Card/Card → Pattern — empty slot (?path=/story/components-card-card--empty-slot)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Card } from "@thewhatmatters/wmds";

export interface PicksLeftProps {
  /** How many more can be picked. */
  left: number;
}

export function PicksLeft({ left }: PicksLeftProps) {
  if (left <= 0) return null;
  return (
    <Card variant="dashed" padding="md" className="min-h-15 max-w-sm items-center justify-center">
      <p className="type-supporting">Pick up to {left} more</p>
    </Card>
  );
}
