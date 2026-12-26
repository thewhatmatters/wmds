// @thewhatmatters/wmds@0.11.13 · Pattern — lead figure on phones
// Storybook: Components/Stat → Pattern — lead figure on phones (?path=/story/components-stat--lead-figure)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Card, Stat } from "@thewhatmatters/wmds";

export interface KitFiguresProps {
  followers: string;
  engagementRate: string;
  averageReach: string;
}

export function KitFigures({ followers, engagementRate, averageReach }: KitFiguresProps) {
  return (
    <Card variant="outlined" as="section" aria-label="Audience">
      <Card.Media>
        <Stat.Group aria-label="Audience figures" columns={3} variant="divided" lead="full">
          <Stat size="xl" label="Followers" value={followers} />
          <Stat size="xl" label="Engagement rate" value={engagementRate} />
          <Stat size="xl" label="Average reach" value={averageReach} />
        </Stat.Group>
      </Card.Media>
    </Card>
  );
}
