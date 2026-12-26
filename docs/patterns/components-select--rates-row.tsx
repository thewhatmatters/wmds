// @thewhatmatters/wmds@0.11.13 · Pattern — menu above a footer, lined up with fields
// Storybook: Components/Select → Pattern — menu above a footer, lined up with fields (?path=/story/components-select--rates-row)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Button, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

const holdOptions: SelectOption[] = [
  { value: "30", label: "30 days" },
  { value: "60", label: "60 days" },
  { value: "90", label: "90 days" },
  { value: "180", label: "6 months" },
];

/** One affix: 100px at 320, 112px at 390, 136px from 530 (the whole field). */
const rateWidth = "clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)";
/** A prefix and a suffix, or a select: 136px at every width, so the value always shows whole. */
const wideRateWidth = "8.5rem";

export interface RatesRowProps {
  hold: string;
  onHoldChange: (hold: string) => void;
  onSave: () => void;
}

export function RatesRow({ hold, onHoldChange, onSave }: RatesRowProps) {
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <Input label="Reel" prefix="$" prefixLabel="dollars" fieldWidth={rateWidth} defaultValue="450" inputMode="decimal" />
        <Input label="Retainer" prefix="$" suffix="/mo" suffixLabel="per month" fieldWidth={wideRateWidth} defaultValue="900" inputMode="decimal" />
        <Select
          label="Prices hold for"
          side="top"
          fieldWidth={wideRateWidth}
          options={holdOptions}
          value={hold}
          onValueChange={onHoldChange}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
