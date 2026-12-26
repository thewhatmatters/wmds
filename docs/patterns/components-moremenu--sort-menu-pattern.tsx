// @thewhatmatters/wmds@0.11.14 · Pattern — sort menu with a text trigger
// Storybook: Components/MoreMenu → Pattern — sort menu with a text trigger (?path=/story/components-moremenu--sort-menu-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { MoreMenu } from "@thewhatmatters/wmds";

export interface SortOption {
  id: string;
  label: string;
}

export interface SortMenuProps {
  options: SortOption[];
  /** The id of the current sort. */
  value: string;
  onChange: (id: string) => void;
}

export function SortMenu({ options, value, onChange }: SortMenuProps) {
  const current = options.find((option) => option.id === value) ?? options[0];
  return (
    <MoreMenu
      aria-label="Sort posts"
      trigger="text"
      triggerAppearance="link"
      label={`Sorted by ${current?.label ?? ""}`}
      items={options.map((option) => ({
        id: option.id,
        label: option.label,
        selected: option.id === value,
      }))}
      onAction={onChange}
    />
  );
}
