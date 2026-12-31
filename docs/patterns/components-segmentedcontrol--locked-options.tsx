// @thewhatmatters/wmds@0.12.3 · Pattern — locked options with a note
// Storybook: Components/SegmentedControl → Pattern — locked options with a note (?path=/story/components-segmentedcontrol--locked-options)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Button, Popover, SegmentedControl } from "@thewhatmatters/wmds";

export interface HistoryRangeProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Starts the purchase. Leave it out where Pro can't be bought: the note then says so. */
  onGetPro?: () => void;
}

export function HistoryRange({ value, onValueChange, onGetPro }: HistoryRangeProps) {
  // The note hangs from this row, not from the option that opened it.
  const [row, setRow] = useState<HTMLDivElement | null>(null);

  return (
    <Popover>
      <div ref={setRow} className="md:w-fit">
        <SegmentedControl aria-label="Range" size="xs" value={value} onValueChange={onValueChange}>
          <SegmentedControl.Item value="7">7 days</SegmentedControl.Item>
          <SegmentedControl.Item value="30">30 days</SegmentedControl.Item>
          {["90 days", "Year"].map((label) => (
            <Popover.Trigger
              key={label}
              render={
                <SegmentedControl.Action start={<Lock strokeWidth={2} />} startLabel="Locked">
                  {label}
                </SegmentedControl.Action>
              }
            />
          ))}
        </SegmentedControl>
      </div>
      <Popover.Content title="Full history comes with Pro" anchor={row} align="end" size="sm">
        <p className="m-0 text-muted">
          Free shows your last month. We keep saving your numbers, so 90 days and Year are ready when you get Pro.
        </p>
        {onGetPro ? (
          <Button size="sm" phone="md" className="mt-3" onClick={onGetPro}>
            Get Pro
          </Button>
        ) : (
          <p className="m-0 mt-3">Pro isn’t sold in your country yet.</p>
        )}
      </Popover.Content>
    </Popover>
  );
}
