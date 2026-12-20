// @thewhatmatters/wmds@0.6.5 · Pattern — metric tabs in a card
// Storybook: Components/Stat → Pattern — metric tabs in a card (?path=/story/components-stat--metric-tabs-in-card)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState, type ReactNode } from "react";
import { Card, Stat } from "@thewhatmatters/wmds";

export type InsightsCardMetric = "reach" | "followers";

export interface InsightsMetricCardProps {
  reachChart: ReactNode;
  followersChart: ReactNode;
}

export function InsightsMetricCard({ reachChart, followersChart }: InsightsMetricCardProps) {
  const [metric, setMetric] = useState<InsightsCardMetric>("reach");

  return (
    <Card variant="outlined">
      <Card.Media>
        <Stat.Group
          aria-label="Insights metrics"
          columns={4}
          variant="divided"
          value={metric}
          onValueChange={(next) => setMetric(next as InsightsCardMetric)}
        >
          <Stat.Tab
            size="lg"
            tabValue="reach"
            id="card-metric-tab-reach"
            panelId="card-metric-panel"
            label="Reach"
            value="61.4K"
            context="+38% vs previous" contextTone="success"
          />
          <Stat size="lg" label="Typical reach" value="11.2K" context="+9%" contextTone="success" />
          <Stat.Tab
            size="lg"
            tabValue="followers"
            id="card-metric-tab-followers"
            panelId="card-metric-panel"
            label="Followers"
            value="18,412"
            context="+612" contextTone="success"
          />
          <Stat size="lg" label="Engagement" value="6.1%" context="−0.4 pts" />
        </Stat.Group>
      </Card.Media>
      <Card.Header
        start={
          <div className="flex flex-col">
            <h2 className="type-label text-fg">{metric === "reach" ? "Reach per day" : "New followers per day"}</h2>
            <p className="type-supporting text-muted">Aug 5 to Sep 3</p>
          </div>
        }
      />
      <Card.Body
        id="card-metric-panel"
        role="tabpanel"
        aria-labelledby={metric === "reach" ? "card-metric-tab-reach" : "card-metric-tab-followers"}
      >
        {metric === "reach" ? reachChart : followersChart}
      </Card.Body>
    </Card>
  );
}
