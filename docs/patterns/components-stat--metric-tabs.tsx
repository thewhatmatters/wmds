// @thewhatmatters/wmds@0.6.3 · Pattern — metric tabs
// Storybook: Components/Stat → Pattern — metric tabs (?path=/story/components-stat--metric-tabs)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { IconButton, Stat } from "@thewhatmatters/wmds";

export type InsightsMetric = "reach" | "followers";

export interface InsightsMetricTabsProps {
  reachChart: ReactNode;
  followersChart: ReactNode;
  onInfo: (metric: string) => void;
}

export function InsightsMetricTabs({ reachChart, followersChart, onInfo }: InsightsMetricTabsProps) {
  const [metric, setMetric] = useState<InsightsMetric>("reach");

  return (
    <div className="flex flex-col gap-4">
      <Stat.Group
        aria-label="Insights metrics"
        columns={4}
        value={metric}
        onValueChange={(next) => setMetric(next as InsightsMetric)}
      >
        <Stat.Tab
          tabValue="reach"
          id="metric-tab-reach"
          panelId="metric-panel"
          label="Daily reach"
          value="61.4K"
          context="+38% vs Oct 19 to Nov 16"
          detail="Nov 17 to Dec 16"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About daily reach" onClick={() => onInfo("daily-reach")} />
          }
        />
        <Stat.Tab
          tabValue="followers"
          id="metric-tab-followers"
          panelId="metric-panel"
          label="Followers"
          value="18,412"
          context="+612 new"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About followers" onClick={() => onInfo("followers")} />
          }
        />
        <Stat
          label="Typical reach"
          value="11.2K"
          context="+9%"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About typical reach" onClick={() => onInfo("typical-reach")} />
          }
        />
        <Stat
          label="Engagement rate"
          value="6.1%"
          context="−0.4 pts"
          action={
            <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About engagement rate" onClick={() => onInfo("engagement-rate")} />
          }
        />
      </Stat.Group>
      <section id="metric-panel" role="tabpanel" aria-labelledby={metric === "reach" ? "metric-tab-reach" : "metric-tab-followers"}>
        {metric === "reach" ? reachChart : followersChart}
      </section>
    </div>
  );
}
