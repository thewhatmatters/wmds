// @thewhatmatters/wmds@0.9.3 · Pattern — menu above a footer, lined up with fields
// Storybook: Components/Select → Pattern — menu above a footer, lined up with fields (?path=/story/components-select--rates-row)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Button, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

const billingOptions: SelectOption[] = [
  { value: "post", label: "Per post" },
  { value: "week", label: "Per week" },
  { value: "month", label: "Per month" },
  { value: "campaign", label: "Per campaign" },
  { value: "year", label: "Per year" },
];

/** 100px at 320, 112px at 390, 136px from 530: the whole field, the same for every control in the row. */
const rateWidth = "clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)";

export interface RatesRowProps {
  billing: string;
  onBillingChange: (billing: string) => void;
  onSave: () => void;
}

export function RatesRow({ billing, onBillingChange, onSave }: RatesRowProps) {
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
        <Input label="Retainer" prefix="$" suffix="/mo" suffixLabel="per month" fieldWidth={rateWidth} defaultValue="900" inputMode="decimal" />
        <Select
          label="Billing"
          side="top"
          fieldWidth={rateWidth}
          options={billingOptions}
          value={billing}
          onValueChange={onBillingChange}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
