// @thewhatmatters/wmds@0.11.11 · Pattern — tag picker
// Storybook: Components/Combobox → Pattern — tag picker (?path=/story/components-combobox--tag-picker-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Chip, Combobox, filterComboboxOptions, type ComboboxOption } from "@thewhatmatters/wmds";

export type TagChoice = { value: string; label: string; group: string };

export interface TagPickerProps {
  /** Every tag there is, with its group ("Food & drink"). */
  tags: TagChoice[];
  /** The tags picked, in order. */
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Someone asked for a tag that isn't there. */
  onSuggest: (word: string) => void;
  /** The most tags a kit takes. */
  max?: number;
}

/** Tags picked one after another: the list stays open, added tags stay in it, and a word with no tag can be suggested. */
export function TagPicker({ tags, value, onValueChange, onSuggest, max = 5 }: TagPickerProps) {
  const [typed, setTyped] = useState("");
  const query = typed.trim();
  const matches = filterComboboxOptions(tags, query);
  const options: ComboboxOption[] = matches.map((tag) => {
    const added = value.includes(tag.value);
    return { value: tag.value, label: tag.label, end: added ? "Added" : tag.group, unavailable: added };
  });
  if (query !== "" && matches.length === 0) {
    options.push({ value: `suggest:${query}`, label: `Suggest “${query}”`, action: true, start: <Plus aria-hidden /> });
  }
  const full = value.length >= max;
  return (
    <div className="flex w-full flex-col gap-3">
      <Combobox
        label="Tags"
        labelEnd={`${value.length} of ${max}`}
        description={`Pick up to ${max} that say what you make.`}
        placeholder="Search tags"
        options={options}
        filter={false}
        inputValue={typed}
        onInputChange={setTyped}
        value=""
        onValueChange={(next) => {
          if (next.startsWith("suggest:")) onSuggest(next.slice("suggest:".length));
          else if (next !== "") onValueChange([...value, next]);
          setTyped("");
        }}
        emptyText={`No tag matches “${query}”`}
        emptyDescription="Try a broader word, or suggest it as a new tag."
        closeOnSelect={false}
        listHeight="lg"
        listAppearance="floating"
        unavailableReason={full ? "Remove a tag to add another" : undefined}
      />
      {value.length > 0 ? (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Your tags">
          {value.map((tag) => (
            <li key={tag}>
              <Chip size="sm" onRemove={() => onValueChange(value.filter((item) => item !== tag))}>
                {tags.find((item) => item.value === tag)?.label ?? tag}
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
