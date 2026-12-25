// @thewhatmatters/wmds@0.11.12 · Pattern — band cards in a row
// Storybook: Components/Card/Card → Pattern — band cards in a row (?path=/story/components-card-card--band-row)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Card, Stat } from "@thewhatmatters/wmds";

export interface InsightCard {
  title: string;
  info: string;
  range: string;
  label: string;
  value: string;
  detail: string;
}

export function InsightCardRow({ cards }: { cards: InsightCard[] }) {
  return (
    <Card.Group>
      {cards.map((card) => (
        <Card key={card.title} variant="band">
          <Card.Header title={card.title} info={`${card.range}. ${card.info}`} />
          <Card.Inset>
            <Stat variant="plain" size="md" label={card.label} value={card.value} detail={card.detail} />
          </Card.Inset>
        </Card>
      ))}
    </Card.Group>
  );
}
