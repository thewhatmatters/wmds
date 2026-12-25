// @thewhatmatters/wmds@0.11.12 · Pattern — unavailable
// Storybook: Components/Switch → Pattern — unavailable (?path=/story/components-switch--unavailable)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { Switch } from "@thewhatmatters/wmds";

export function PitchSwitches({ canCompare }: { canCompare: boolean }) {
  const [notes, setNotes] = useState(true);
  const [compare, setCompare] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Switch
        layout="settings"
        label="Show notes"
        checked={notes}
        onChange={(event) => setNotes(event.target.checked)}
      />
      <Switch layout="settings" label="Offline copy" description="Not available on this plan." disabled />
      <Switch
        layout="settings"
        label="Compare"
        description={canCompare ? undefined : "Add a second pitch to compare."}
        aria-disabled={!canCompare}
        checked={compare}
        onChange={(event) => setCompare(event.target.checked)}
      />
    </div>
  );
}
