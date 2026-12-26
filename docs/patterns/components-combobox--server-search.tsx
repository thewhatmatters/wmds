// @thewhatmatters/wmds@0.11.15 · Pattern — city search
// Storybook: Components/Combobox → Pattern — city search (?path=/story/components-combobox--server-search)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useEffect, useRef, useState } from "react";
import { Combobox, type ComboboxOption } from "@thewhatmatters/wmds";

export type CitySearchResult = {
  /** The first page of cities, each `{ value: id, label: name, description: state }`. */
  options: ComboboxOption[];
  /** How many cities match in all. */
  total: number;
};

export interface CityFieldProps {
  /** The app's server search: cities whose name starts with the text. Reject when it fails. */
  searchCities: (query: string, signal: AbortSignal) => Promise<CitySearchResult>;
  /** The chosen city's id. */
  value: string;
  /** The saved city's name, shown before any search has run. */
  valueLabel?: string;
  onValueChange: (value: string) => void;
}

export function CityField({ searchCities, value, valueLabel, onValueChange }: CityFieldProps) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<CitySearchResult>({ options: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef<{ timer?: number; controller?: AbortController }>({});

  useEffect(() => {
    const current = pending.current;
    return () => {
      window.clearTimeout(current.timer);
      current.controller?.abort();
    };
  }, []);

  function handleInputChange(text: string) {
    const current = pending.current;
    window.clearTimeout(current.timer);
    current.controller?.abort();
    setFailed(false);
    const trimmed = text.trim();
    setQuery(trimmed);
    if (trimmed.length < 2) {
      setResult({ options: [], total: 0 });
      setLoading(false);
      return;
    }
    // Loading from the first keystroke, so the list never says "No city matches" while a search waits.
    setLoading(true);
    const controller = new AbortController();
    current.controller = controller;
    current.timer = window.setTimeout(() => {
      searchCities(trimmed, controller.signal).then(
        (next) => {
          if (controller.signal.aborted) return;
          setResult(next);
          setLoading(false);
        },
        () => {
          if (controller.signal.aborted) return;
          setResult({ options: [], total: 0 });
          setLoading(false);
          setFailed(true);
        },
      );
    }, 200);
  }

  return (
    <Combobox
      label="City"
      size="lg"
      placeholder="Search cities"
      name="city"
      options={result.options}
      totalResults={result.total}
      filter={false}
      minQueryLength={2}
      descriptionPlacement="end"
      loading={loading}
      errorText={failed ? "Couldn’t search cities. Try again." : undefined}
      emptyText={`No city matches “${query}”`}
      emptyDescription="Check the spelling, or pick the nearest larger city."
      resultsText={(shown, total) => (shown < total ? `${shown} cities, ${total} in all` : `${total} ${total === 1 ? "city" : "cities"}`)}
      moreText={(shown, total) => `Showing ${shown} of ${total}. Keep typing to narrow it down.`}
      clearable
      clearLabel="Clear city"
      pickExactMatchOnBlur={false}
      value={value}
      valueLabel={valueLabel}
      onValueChange={onValueChange}
      onInputChange={handleInputChange}
    />
  );
}
