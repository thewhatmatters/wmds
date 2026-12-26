// @thewhatmatters/wmds@0.11.15 · Pattern — rate with a unit
// Storybook: Components/Input → Pattern — rate with a unit (?path=/story/components-input--rate-with-unit)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { Input } from "@thewhatmatters/wmds";

export interface RateFieldProps {
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export function RateField({ defaultValue = "", onChange }: RateFieldProps) {
  const [value, setValue] = useState(defaultValue);
  return (
    <Input
      label="Day rate"
      description="What brands pay for one day of content."
      inputMode="decimal"
      prefix="$"
      prefixLabel="dollars"
      suffix="/day"
      suffixLabel="per day"
      width="10ch"
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        onChange?.(event.target.value);
      }}
    />
  );
}
