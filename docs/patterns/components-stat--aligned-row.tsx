// @thewhatmatters/wmds@0.11.14 · Pattern — aligned row without tabs
// Storybook: Components/Stat → Pattern — aligned row without tabs (?path=/story/components-stat--aligned-row)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Info } from "lucide-react";
import { IconButton, Stat } from "@thewhatmatters/wmds";

export type MetricInfoTopic = "daily-reach" | "followers" | "typical-reach";

export function MetricRow({ onInfo }: { onInfo: (topic: MetricInfoTopic) => void }) {
  return (
    <Stat.Group aria-label="Insights metrics" columns={4} aligned>
      <Stat
        label="Daily reach, 30 days"
        value="1,204"
        detail="Nov 17 to Dec 16"
        action={
          <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About daily reach" onClick={() => onInfo("daily-reach")} />
        }
      />
      <Stat
        label="Followers"
        value="86"
        action={<IconButton role="ghost" size="sm" icon={<Info />} aria-label="About followers" onClick={() => onInfo("followers")} />}
      />
      <Stat
        label="Typical reach"
        value="140"
        action={
          <IconButton role="ghost" size="sm" icon={<Info />} aria-label="About typical reach" onClick={() => onInfo("typical-reach")} />
        }
      />
      <Stat label="Engagement rate" value="6.1%" />
    </Stat.Group>
  );
}
