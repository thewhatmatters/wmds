// @thewhatmatters/wmds@0.11.12 · Pattern — pinned option
// Storybook: Components/Combobox → Pattern — pinned option (?path=/story/components-combobox--pinned-option)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Avatar, Combobox, filterComboboxOptions, type ComboboxOption } from "@thewhatmatters/wmds";

export type LogoChoice = { value: string; name: string; src?: string };

export interface LogoFieldProps {
  /** The brand's name: the pinned "First letter" row shows its initials. */
  brandName: string;
  /** The logos to choose from. */
  logos: LogoChoice[];
  /** `"first-letter"` or a logo's `value`. */
  value: string;
  onValueChange: (value: string) => void;
}

/** Pick a logo, or keep the brand's first letter — the pinned row that never filters out. */
export function LogoField({ brandName, logos, value, onValueChange }: LogoFieldProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const noMatch = query !== "" && filterComboboxOptions(logos.map((logo) => ({ label: logo.name })), query).length === 0;
  const options: ComboboxOption[] = [
    {
      value: "first-letter",
      label: "First letter",
      pinned: true,
      description: noMatch ? `No logo matches “${query}”` : undefined,
      start: <Avatar name={brandName || "Brand"} size="sm" />,
    },
    ...logos.map((logo) => ({
      value: logo.value,
      label: logo.name,
      start: <Avatar name={logo.name} src={logo.src} size="sm" />,
    })),
  ];
  return (
    <Combobox
      label="Logo"
      options={options}
      value={value}
      onValueChange={onValueChange}
      onInputChange={setTyped}
      emptyText="No logo matches"
    />
  );
}
