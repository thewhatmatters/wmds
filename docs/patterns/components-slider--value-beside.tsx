// @thewhatmatters/wmds@0.11.13 · Pattern — value beside the track
// Storybook: Components/Slider → Pattern — value beside the track (?path=/story/components-slider--value-beside)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { Slider } from "@thewhatmatters/wmds";

export function TextSize({ initial, onSave }: { initial: number; onSave: (size: number) => void }) {
  const [size, setSize] = useState(initial);

  return (
    <div className="flex w-full items-center gap-4">
      <Slider
        aria-label="Text size"
        min={12}
        max={32}
        value={size}
        onValueChange={setSize}
        onValueCommit={onSave}
        valueText={(value) => `${value} pixels`}
      />
      <span className="type-label w-12 shrink-0 text-end tabular-nums">{size}px</span>
    </div>
  );
}
