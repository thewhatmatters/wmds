// @thewhatmatters/wmds@0.5.0 · Pattern — tab with a plan badge
// Storybook: Components/Tab → Pattern — tab with a plan badge (?path=/story/components-tab--end-content)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Badge, Tab } from "@thewhatmatters/wmds";

export function KitTabs() {
  const [view, setView] = useState("today");

  return (
    <Tab.Group aria-label="Your kit" value={view} onValueChange={setView}>
      <Tab value="today">Today</Tab>
      <Tab value="insights">Insights</Tab>
      <Tab
        value="pitches"
        end={
          <Badge size="sm" emphasis="outline" mono>
            Pro
          </Badge>
        }
      >
        Pitches
      </Tab>
      <Tab value="history">History</Tab>
    </Tab.Group>
  );
}
