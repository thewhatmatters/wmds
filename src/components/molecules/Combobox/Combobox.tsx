import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import { useDelayedLoading } from "../../../lib/useDelayedLoading";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input, type FieldWidth, type InputMessagePosition, type InputSize, type InputStatus } from "../../atoms/Input/Input";
import { Dropdown } from "../Dropdown/Dropdown";
import {
  dropdownMenuMinHeightPx,
  dropdownMenuPlacement,
  dropdownMenuViewportMarginPx,
  measureDropdownMenuStyle,
  readDropdownViewport,
} from "../Dropdown/dropdownMenuPosition";
import {
  dropdownItemEndClasses,
  dropdownMenuClasses,
  dropdownMenuFloatingClasses,
  dropdownMenuListClasses,
  dropdownMenuScrollerClasses,
} from "../Dropdown/dropdownStyles";
import { useDropdownMenu } from "../Dropdown/useDropdownMenu";
import {
  comboboxFirstPickableIndex,
  comboboxPeekHeightFor,
  comboboxMoreLineSticks,
  comboboxPhoneHeightFor,
  comboboxPinnedActiveIndex,
  comboboxResultsMessage,
  filterComboboxOptions,
} from "./comboboxFilter";
import {
  comboboxClearTapAreaClasses,
  comboboxListMaxHeightPx,
  comboboxListOffsetPx,
  comboboxMoreLineAfterRows,
  comboboxMoreLineClasses,
  comboboxNarrowWrapClasses,
  comboboxRowScrollClasses,
  comboboxStartRowClasses,
  comboboxUnavailableRowClasses,
  comboboxWrapTextClasses,
} from "./comboboxStyles";

export { comboboxFirstPickableIndex, comboboxPinnedActiveIndex, filterComboboxOptions } from "./comboboxFilter";

/** Layout-only — width, margin, grid placement. */
export type ComboboxLayoutClassName = string;

export type ComboboxOption = {
  value: string;
  label: string;
  /** Second line under the label, muted — "Texas, United States" under "Austin". Read after the label. */
  description?: string;
  /** Leading slot — icon, swatch (**Dropdown.Item** `start`). */
  start?: ReactNode;
  /** Trailing slot — a category or a count (**Dropdown.Item** `end`); the selected row shows a check instead. */
  end?: ReactNode;
  /** Extra words that match the typed text but aren't shown (a category, a former name). */
  keywords?: readonly string[];
  disabled?: boolean;
  /**
   * Shown and reached but not pickable — a tag already added ("Added" in `end`). Muted text (not the 50%
   * of `disabled`), `aria-disabled`; ↓ / ↑ stop on it, Enter and a tap do nothing, and it is never the row
   * a new search highlights.
   */
  unavailable?: boolean;
  /**
   * What screen readers hear for `end` when it is not plain text (an icon and a word). A string or number
   * `end` is read as it is; either way it joins the row's name after the label and the description.
   */
  endLabel?: string;
  /**
   * An action row after the results — "Suggest “Beekeeping”". It is never filtered out and not one of the
   * results (not counted, not in "N more"). When nothing else matches, `emptyText` and `emptyDescription`
   * stay above it at full strength and the action row is the highlighted one. Picking it calls
   * `onValueChange` with its `value`, like any row.
   */
  action?: boolean;
  /**
   * Keep this row at the top of the list whatever is typed — a fallback such as "First letter" above a
   * list of logos. It is never filtered out and not counted in the results, the read-out count or the
   * "N more" line. While someone types, the first match below it is the active row (Enter picks that);
   * with no match the pinned row is. One pinned row per list.
   */
  pinned?: boolean;
};

export interface ComboboxProps {
  options: readonly ComboboxOption[];
  /** The chosen option's `value` (or the typed text with `allowCustom`). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Controlled text in the field while typing. Default: the component keeps it. */
  inputValue?: string;
  onInputChange?: (text: string) => void;
  /**
   * Replace the default filter (starts with, then a word starts with, then contains). `false`: the
   * options are already the results — the app searches (on its server) in `onInputChange` and passes
   * what came back.
   */
  filter?: ((options: readonly ComboboxOption[], query: string) => readonly ComboboxOption[]) | false;
  /** Said and shown when nothing matches — the app may build it from the text ("No city in Texas matches …"). */
  emptyText?: string;
  /** A muted second line under `emptyText`: what to try ("Check the spelling, or pick the nearest larger city."). */
  emptyDescription?: string;
  /**
   * The search failed: this line shows in the list in place of results ("Couldn't search cities. Try
   * again.") and is read out; the field keeps the text. Clear it when the next search starts.
   */
  errorText?: string;
  /**
   * How many results there are in all when `options` is the first page of them (a server search that
   * returns 5 of 41). Default: the number of options that match.
   */
  totalResults?: number;
  /** Read out when the results change. Default "41 results, first 5 shown. Keep typing to narrow." */
  resultsText?: (shown: number, total: number) => string;
  /** The line under the rows when more match than show. Default "36 more. Keep typing to narrow." */
  moreText?: (shown: number, total: number) => string;
  /**
   * Where an option's `description` sits: `below` the label (default, two lines) or at the row's `end`,
   * muted ("Springfield · Illinois"), kept on the picked row beside its check.
   */
  descriptionPlacement?: "below" | "end";
  /**
   * Shown in the open list while fewer than `minQueryLength` characters are typed and there are no
   * options — "Type a city name". Without it the list stays closed until there is something to show.
   */
  emptyQueryText?: string;
  /** Characters to type before a search runs (the app's rule, so the list can say so). Default 1. */
  minQueryLength?: number;
  /**
   * Results are on the way: a spinner in the field and, past 300ms without results, `loadingText` in
   * the list (Loading states Y7); results already shown stay until new ones arrive. Set it the moment
   * the text changes (before any debounce), so "No matches" never flashes. Enter picks nothing while
   * it is set and the typed text stays.
   */
  loading?: boolean;
  /** Shown in the list and read out while `loading`. Default "Searching…". */
  loadingText?: string;
  /**
   * The field's text for `value` when that option is not in `options` — server results that don't
   * include the saved pick (an edit form opening on "Austin"). A pick made in the list is remembered.
   */
  valueLabel?: string;
  /** A clear control at the end of the field while it has text: empties the field and the value. */
  clearable?: boolean;
  /** The clear control's name. Default "Clear". */
  clearLabel?: string;
  /**
   * Close the list after a pick. Default `true`. `false` keeps it open with the focus in the field, for
   * picking several in a row (tags): the app keeps the picks and clears the text (`inputValue`).
   */
  closeOnSelect?: boolean;
  /**
   * The list's height: `md` (default) up to 240px; `lg` up to about 310px, and when more rows match than
   * fit it ends halfway through a row, so it plainly scrolls. Below 640px both show six and a half rows when
   * there is room, or end halfway through an earlier row. Either way it stays inside the visible
   * screen and, in a **Dialog**, above the dialog's footer.
   */
  listHeight?: "md" | "lg";
  /**
   * `default` — the list 4px under the field on the control edge. `floating` — 8px under it, with the
   * softer edge **Popover** uses (a 1px `border` hairline and the floating shadow).
   */
  listAppearance?: "default" | "floating";
  /** Short muted text at the end of the label's line — a count ("3 of 5"); also read as the field's description. */
  labelEnd?: ReactNode;
  /** Rows rendered at once; type to narrow the rest. Default 50, so a list of thousands stays quick. */
  maxResults?: number;
  /** Take what was typed as the value when it matches no option (Enter or leaving the field). */
  allowCustom?: boolean;
  /**
   * Leaving the field with typed text that equals exactly one option's label (case ignored) picks that
   * option. Default `true`. `false`: leaving never picks — the last pick comes back (or the field
   * empties when there was none), and only Enter or a click picks. Use `false` with server results
   * (`filter={false}`): whether exactly one row matches depends on which rows the search returned, so a
   * pick on leaving is a guess the person never saw. With `allowCustom` this prop has no effect.
   */
  pickExactMatchOnBlur?: boolean;
  label?: string;
  "aria-label"?: string;
  description?: string;
  placeholder?: string;
  size?: InputSize;
  width?: FieldWidth;
  status?: InputStatus;
  message?: string;
  messagePosition?: InputMessagePosition;
  disabled?: boolean;
  /**
   * While `disabled`: why, and what unlocks it ("Choose a country first"). Shown as the placeholder and
   * given to screen readers as the field's description.
   */
  disabledReason?: string;
  /**
   * The field can't take a pick now, for a reason the person can act on ("Remove a tag to add another").
   * The reason is the field's text (the placeholder, on the muted fill), and its description for screen
   * readers; the field stays in the tab order (`aria-disabled`, read-only), opens no list and takes no
   * typing. Leave it out (or `undefined`) when the field is available. Not with `disabled`, which wins.
   */
  unavailableReason?: string;
  required?: boolean;
  /** Form name: a hidden input carries the chosen value on submit. */
  name?: string;
  id?: string;
  className?: ComboboxLayoutClassName;
}

/**
 * Where the list goes and how tall it may be: **Dropdown**'s shared placement (below by default, above
 * the field when the list doesn't fit below and there is more room above, never past the visible viewport).
 */
export const comboboxMenuPlacement = dropdownMenuPlacement;

/** The drawn rows' tops and heights from the top of the scrolling content. */
function readRows(scroller: HTMLElement) {
  const top = scroller.getBoundingClientRect().top - scroller.scrollTop;
  return [...scroller.querySelectorAll<HTMLElement>('[role="option"]')].map((row) => {
    const box = row.getBoundingClientRect();
    return { top: box.top - top, height: box.height };
  });
}

/** `listHeight="lg"`: measure the drawn rows and end the list halfway through the last one that shows. */
function comboboxPeekHeight(scroller: HTMLElement, maxHeight: number, contentHeight: number): number {
  // The panel's border (1px a side) and the scroller's bottom padding sit outside the rows.
  return comboboxPeekHeightFor(readRows(scroller), maxHeight, contentHeight, 1);
}

const isPhone = () => window.matchMedia?.("(max-width: 639.98px)").matches === true;

/** A row's words with its `end` beside them; in a narrow list the `end` goes under them when both don't fit. */
function ComboboxRowEnd({ end, children }: { end?: ReactNode; children: ReactNode }) {
  if (end == null) return children;
  return (
    <span className={cn("flex items-center gap-x-2", comboboxNarrowWrapClasses)}>
      <span className="min-w-0 flex-1 @max-[12rem]:flex-auto">{children}</span>
      <span className={cn(dropdownItemEndClasses, "@max-[12rem]:shrink")}>{end}</span>
    </span>
  );
}

/**
 * Searchable select — the **Input** pill with a search icon over a **Dropdown** listbox that narrows as
 * people type (Dropdowns C7: lists of 16 or more). WAI-ARIA combobox with list autocomplete: focus stays
 * in the field, ↓ / ↑ move through the results, Enter picks, Escape closes and then clears.
 */
export function Combobox({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  inputValue: inputValueProp,
  onInputChange,
  filter = filterComboboxOptions,
  emptyText = "No matches",
  emptyDescription,
  errorText,
  totalResults,
  resultsText,
  moreText,
  descriptionPlacement = "below",
  emptyQueryText,
  minQueryLength = 1,
  loading = false,
  loadingText = "Searching…",
  valueLabel,
  clearable = false,
  clearLabel = "Clear",
  maxResults = 50,
  closeOnSelect = true,
  listHeight = "md",
  listAppearance = "default",
  labelEnd,
  allowCustom = false,
  pickExactMatchOnBlur = true,
  label,
  "aria-label": ariaLabel,
  description,
  placeholder,
  size = "md",
  width = "full",
  status,
  message,
  messagePosition,
  disabled = false,
  disabledReason,
  unavailableReason,
  required,
  name,
  id: idProp,
  className,
}: ComboboxProps) {
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  const statusId = `${controlId}-results`;
  const unavailable = !disabled && unavailableReason != null;
  /** The reason read with the field: why it is disabled, or why it is unavailable. */
  const reason = disabled ? disabledReason : unavailableReason;
  const inputRef = useRef<HTMLInputElement>(null);
  const menuNode = useRef<HTMLDivElement | null>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  // The typed text while editing; `null` shows the chosen option's label.
  const [draft, setDraft] = useState<string | null>(null);
  // The last option picked from the list: server results change, the chosen label stays.
  const [picked, setPicked] = useState<ComboboxOption | null>(null);

  if (label == null && ariaLabel == null) {
    console.warn("[WMDS Combobox] Provide `label` or `aria-label`.");
  }

  const value = valueProp !== undefined ? valueProp : uncontrolledValue;
  const selected =
    options.find((option) => option.value === value) ?? (picked != null && picked.value === value ? picked : undefined);
  const selectedText = selected?.label ?? (value != null && value !== "" ? valueLabel : undefined) ?? (allowCustom ? (value ?? "") : "");
  const text = inputValueProp ?? draft ?? selectedText;
  const query = draft ?? "";

  // A pinned row stays first whatever is typed and is not one of the results.
  const pinnedOptions = useMemo(() => options.filter((option) => option.pinned === true), [options]);
  // Action rows ("Suggest …") come after the results and are not one of them.
  const actionOptions = useMemo(() => options.filter((option) => option.action === true && option.pinned !== true), [options]);
  const unpinned = useMemo(
    () =>
      pinnedOptions.length > 0 || actionOptions.length > 0
        ? options.filter((option) => option.pinned !== true && option.action !== true)
        : options,
    [options, pinnedOptions.length, actionOptions.length],
  );
  function resultsFor(text: string): readonly ComboboxOption[] {
    return filter === false ? unpinned : filter(unpinned, text);
  }
  const matches = useMemo(
    () => (filter === false ? unpinned : filter(unpinned, query)),
    [filter, unpinned, query],
  );
  const results = useMemo(() => matches.slice(0, Math.max(1, maxResults)), [matches, maxResults]);
  const shown = useMemo(
    () => (pinnedOptions.length > 0 || actionOptions.length > 0 ? [...pinnedOptions, ...results, ...actionOptions] : results),
    [pinnedOptions, results, actionOptions],
  );
  const total = Math.max(totalResults ?? matches.length, results.length);
  const loadingShown = useDelayedLoading(loading, { delay: 300 });
  // What the open list holds: results, or one line saying why there are none. A quick search shows nothing.
  const listState: "results" | "loading" | "error" | "prompt" | "empty" | "none" =
    results.length > 0
      ? "results"
      : loading
        ? loadingShown
          ? "loading"
          : "none"
        : errorText != null
          ? "error"
          : query.trim().length < minQueryLength
            ? emptyQueryText != null
              ? "prompt"
              : "none"
            : "empty";
  const listLine =
    listState === "loading"
      ? loadingText
      : listState === "error"
        ? errorText
        : listState === "prompt"
          ? emptyQueryText
          : listState === "empty"
            ? emptyText
            : undefined;
  const announcement =
    listState === "results"
      ? (resultsText ?? ((count, all) => comboboxResultsMessage(all, count, emptyText)))(results.length, total)
      : listState === "empty"
        ? [emptyText, emptyDescription].filter(Boolean).join(". ")
        : listState === "loading"
          ? "" // the field's own status says `loadingText`
          : (listLine ?? "");

  function setText(next: string | null) {
    setDraft(next);
    onInputChange?.(next ?? "");
  }

  function commit(nextValue: string) {
    if (valueProp === undefined) setUncontrolledValue(nextValue);
    if (nextValue !== value) onValueChange?.(nextValue);
  }

  function pick(option: ComboboxOption) {
    if (option.unavailable || option.disabled) return;
    setPicked(option);
    commit(option.value);
    setText(null);
    if (closeOnSelect) menu.close();
    inputRef.current?.focus();
  }

  /**
   * Leaving (`blur`) or Enter with no row to pick (`enter`) without a pick: an exact label, else custom
   * text, else back to the chosen label.
   */
  function settleDraft(via: "blur" | "enter") {
    if (draft == null) return;
    const typed = draft.trim();
    const exact = options.filter(
      (option) =>
        option.label.toLowerCase() === typed.toLowerCase() && !option.disabled && !option.unavailable && !option.action,
    );
    const exactPicks = via === "enter" || pickExactMatchOnBlur || allowCustom;
    // Only an exact label that names one option: two "Austin"s leave the choice to the list.
    if (exactPicks && exact.length === 1) {
      setPicked(exact[0]);
      commit(exact[0].value);
    }
    else if (allowCustom && typed !== "") commit(typed);
    else if (typed === "" && !required) commit("");
    setText(null);
  }

  const selectedIndex = shown.findIndex((option) => option.value === value);
  const menu = useDropdownMenu({
    rows: shown,
    triggerRef: inputRef,
    focus: "trigger",
    editable: true,
    initialIndex: selectedIndex >= 0 ? selectedIndex : comboboxFirstPickableIndex(shown),
    measure: () => {
      const anchor = inputRef.current?.parentElement;
      if (anchor == null) return null;
      const style = measureDropdownMenuStyle(anchor, []);
      const rect = anchor.getBoundingClientRect();
      const offset = comboboxListOffsetPx[listAppearance];
      // The border (1px a side) is outside scrollHeight.
      const content = menuNode.current != null ? menuNode.current.scrollHeight + 2 : null;
      // In a dialog a list above the field would cover its label and the fields over it (a phone keyboard
      // leaves little room below): it stays below while about two rows fit, and scrolls inside.
      const dialog = anchor.closest('[role="dialog"], [role="alertdialog"]');
      const viewport = readDropdownViewport();
      // Below the field in a dialog, the list ends above the dialog's footer, never over Save.
      // When that leaves less than two rows (a phone keyboard up), the footer is not the limit: the list
      // keeps to the visible viewport and stays below the field.
      const footer = dialog?.querySelector("[data-dialog-footer]")?.getBoundingClientRect();
      const aboveFooter =
        footer != null &&
        footer.top > rect.bottom &&
        footer.top - rect.bottom - offset - dropdownMenuViewportMarginPx >= dropdownMenuMinHeightPx;
      const visible = aboveFooter ? { ...viewport, bottom: Math.min(viewport.bottom, footer.top) } : viewport;
      const placement = dropdownMenuPlacement(
        rect,
        visible,
        content,
        "bottom",
        dialog != null ? dropdownMenuMinHeightPx : undefined,
        comboboxListMaxHeightPx[listHeight],
        offset,
      );
      const node = menuNode.current;
      const moreLine = node?.querySelector<HTMLElement>("[data-combobox-more]")?.offsetHeight ?? 0;
      if (node != null && content != null && isPhone()) {
        // A phone: six and a half rows, on the side chosen above, in the room there.
        const room = placement.bottom == null ? visible.bottom - rect.bottom : rect.top - visible.top;
        const rows = readRows(node);
        const space = Math.max(dropdownMenuMinHeightPx, Math.floor(room - offset - dropdownMenuViewportMarginPx));
        const underLine = comboboxPhoneHeightFor(rows, space, content, 1 + moreLine);
        const sticks = moreLine === 0 || comboboxMoreLineSticks(rows, underLine, moreLine);
        return {
          ...style,
          ...(placement.bottom == null ? { top: rect.bottom + offset } : null),
          ...placement,
          maxHeight: sticks ? underLine : comboboxPhoneHeightFor(rows, space, content, 1),
          ...(sticks ? null : comboboxMoreLineAfterRows),
        };
      }
      const maxHeight =
        listHeight === "lg" && typeof placement.maxHeight === "number" && menuNode.current != null && content != null
          ? comboboxPeekHeight(menuNode.current, placement.maxHeight, content)
          : placement.maxHeight;
      return {
        ...style,
        ...(placement.bottom == null ? { top: rect.bottom + offset } : null),
        ...placement,
        maxHeight,
        ...(node == null || moreLine === 0 || typeof maxHeight !== "number" || comboboxMoreLineSticks(readRows(node), maxHeight, moreLine)
          ? null
          : comboboxMoreLineAfterRows),
      };
    },
    onChoose: (index) => {
      const option = shown[index];
      if (option != null) pick(option);
    },
  });

  // Server search: the rows on screen belong to the text before this keystroke, so no row is active
  // (no aria-activedescendant, Enter picks nothing) until the results change or ↓ / ↑ choose one.
  // Results that came back for a new text (not loading) are a new search too, even with the same rows.
  const resultsKey = `${loading ? 1 : `0|${query}`}|${shown.map((option) => option.value).join("\u0000")}`;
  const [seenResults, setSeenResults] = useState({ key: resultsKey, rows: shown, query });
  if (seenResults.key !== resultsKey) {
    setSeenResults({ key: resultsKey, rows: shown, query });
    if (filter === false && !loading) {
      // A new search starts again at the first row; the same search keeps a row chosen with ↓ / ↑.
      const chosen =
        menu.activeIndex >= 0 && seenResults.query === query ? seenResults.rows[menu.activeIndex]?.value : undefined;
      // New results: a row chosen with ↓ / ↑ during the search stays chosen only if it is still there;
      // with no row chosen, the first row is active again, as with a local filter.
      menu.setActiveIndex(
        chosen != null
          ? shown.findIndex((option) => option.value === chosen)
          : pinnedOptions.length > 0
            ? comboboxPinnedActiveIndex(shown, query.trim() !== "", shown.findIndex((option) => option.value === value))
            : comboboxFirstPickableIndex(shown),
      );
    }
  }

  /**
   * The person moved the list since it opened, since the last arrow key and since the last search. A press or the wheel
   * alone is not it: the list must scroll with it (`handOnList`), which its own scrolling into view does not follow.
   * Safari scrolls apart from the page, so the scroll can be told before its wheel: a scroll away from where the list
   * put itself (`ownTop`) is kept (`movedAway`) for the wheel that comes after it.
   */
  const scrolledByHand = useRef(false);
  const handOnList = useRef(false);
  const ownTop = useRef(0);
  const movedAway = useRef(false);
  const followActiveRow = () => {
    scrolledByHand.current = false;
    handOnList.current = false;
    movedAway.current = false;
  };
  const takeHand = () => {
    handOnList.current = true;
  };

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    followActiveRow();
    const next = event.target.value;
    setText(next);
    if (filter === false) {
      menu.openMenu(-1);
      return;
    }
    if (pinnedOptions.length === 0) {
      // The first row a pick can take, never an unavailable one.
      menu.openMenu(comboboxFirstPickableIndex([...resultsFor(next).slice(0, Math.max(1, maxResults)), ...actionOptions]));
      return;
    }
    // With a pinned row: the first match under it, the pinned row when nothing matches, and with the
    // text emptied the picked row. The rows are the ones this text shows, not the ones on screen now.
    const nextRows = [...pinnedOptions, ...resultsFor(next).slice(0, Math.max(1, maxResults)), ...actionOptions];
    menu.openMenu(
      comboboxPinnedActiveIndex(nextRows, next.trim() !== "", nextRows.findIndex((option) => option.value === value)),
    );
  }

  // Unavailable while the list is open (the pick that reached a limit): the list goes.
  const closeMenu = menu.close;
  useEffect(() => {
    if (unavailable && menu.open) closeMenu();
  }, [unavailable, menu.open, closeMenu]);

  // Place the list again once its rows are drawn: its height decides above or below.
  const menuOpen = menu.open;
  const reposition = menu.reposition;
  useLayoutEffect(() => {
    if (menuOpen) reposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure when the content changes, not on every render
  }, [menuOpen, listState, shown.length, total, menu.menuStyle != null]);

  // The active row is whole in view, clear of the "N more" line that covers the list's end. A phone's list also opens at
  // a first height and gets another one, so a picked row far down is brought into view again at this one.
  const drawn = useRef(false);
  useLayoutEffect(() => {
    drawn.current = false;
    followActiveRow();
    const frame = window.requestAnimationFrame(() => {
      drawn.current = true;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [menuOpen]);
  const maxHeight = menu.menuStyle?.maxHeight;
  const hasMoreLine = results.length < total;
  // The line can go from after the last row to over the list's end while the height stays the same.
  const moreLineAfterRows = menu.menuStyle != null && "--combobox-more-position" in menu.menuStyle;
  useLayoutEffect(() => {
    const node = menuNode.current;
    if (!menuOpen || node == null) return;
    const line = node.querySelector<HTMLElement>("[data-combobox-more]");
    // Room for a line that covers the list's end, at every width: the arrow keys stop a row above it.
    node.style.scrollPaddingBottom = `${line != null && getComputedStyle(line).position === "sticky" ? line.offsetHeight : 0}px`;
    // The person moved the list: a new height (a phone keyboard, Safari's bar, the phone turned) leaves it there.
    if (scrolledByHand.current) return;
    // A phone, not drawn yet: from the top again, so the row lands where this height puts it.
    if (!drawn.current && isPhone()) node.scrollTop = 0;
    node.querySelector('[role="option"][data-active]')?.scrollIntoView({ block: "nearest" });
  }, [menuOpen, maxHeight, hasMoreLine, moreLineAfterRows, total, query]);
  // After the effect above and the menu's own (a new active row): where they left the list.
  useLayoutEffect(() => {
    ownTop.current = menuNode.current?.scrollTop ?? 0;
  }, [menuOpen, maxHeight, hasMoreLine, moreLineAfterRows, total, query, menu.activeIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || unavailable) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") followActiveRow();
    if (event.key === "Escape" && !menu.open && text !== "") {
      // APG: a second Escape clears the field.
      event.preventDefault();
      setText("");
    } else if (event.key === "Enter" && draft != null && draft.trim() === "") {
      // The person emptied the text: Enter does what leaving does, never brings the old pick back (with a
      // pinned row the picked row stays active while the text is empty, so the menu would choose it).
      event.preventDefault();
      settleDraft("enter");
      menu.close();
    } else if (event.key === "Enter" && loading && draft != null) {
      // Results are on the way: Enter picks nothing and the typed text stays, so typing can go on.
      event.preventDefault();
    } else if (event.key === "Enter" && (!menu.open || shown.length === 0)) {
      if (draft != null) event.preventDefault();
      settleDraft("enter");
      menu.close();
    }
  }

  const activeId =
    menu.open && menu.activeIndex >= 0 && menu.activeIndex < shown.length ? menu.triggerProps["aria-activedescendant"] : undefined;
  const expanded = menu.open && (listState !== "none" || shown.length > 0);
  // The line in place of results: under a pinned row too, except "no matches" (the pinned row is the answer).
  const showListLine =
    listLine != null && (shown.length === 0 || (listState !== "results" && !(listState === "empty" && pinnedOptions.length > 0)));

  // With action rows and no results, the line ("No tag matches …") sits above them, at full strength.
  const lineAboveRows = actionOptions.length > 0 && shown.length > 0;
  const listLineNode = (
    <div
      // The list's id when there are no rows; under a pinned row the listbox has it.
      id={shown.length === 0 ? menu.menuProps.id : undefined}
      aria-busy={loading || undefined}
      className="flex flex-col gap-0.5 px-3.5 py-2 pointer-coarse:min-h-11 pointer-coarse:justify-center"
    >
      <p
        className={cn(
          typographyClass("body"),
          "m-0",
          comboboxWrapTextClasses,
          listState === "error" || (lineAboveRows && listState === "empty") ? "text-fg" : "text-muted",
        )}
      >
        {listLine}
      </p>
      {listState === "empty" && emptyDescription != null ? (
        <p className={cn(typographyClass("caption"), "m-0 text-muted", comboboxWrapTextClasses)}>{emptyDescription}</p>
      ) : null}
    </div>
  );

  function clear() {
    setPicked(null);
    commit("");
    setText("");
    menu.close();
    inputRef.current?.focus();
  }

  return (
    <div
      {...menu.rootProps}
      onKeyDown={(event) => {
        // The field's own handler ran first: a key it took (Enter during a search) isn't the menu's.
        if (!event.defaultPrevented && !unavailable) menu.rootProps.onKeyDown(event);
      }}
      onBlur={(event) => {
        menu.rootProps.onBlur(event);
        const next = event.relatedTarget as Node | null;
        if (next == null || !event.currentTarget.contains(next)) settleDraft("blur");
      }}
      className={cn(
        "relative min-w-0",
        // The reason is the field's text: the muted ink (4.5:1 on the muted fill), not the lighter placeholder.
        unavailable && "[&_input::placeholder]:text-muted",
        className,
      )}
    >
      <Input
        ref={inputRef}
        id={controlId}
        role="combobox"
        type="text"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? menu.menuProps.id : undefined}
        aria-activedescendant={activeId}
        aria-label={label == null ? ariaLabel : undefined}
        aria-describedby={reason != null ? `${statusId} ${controlId}-disabled` : statusId}
        aria-disabled={unavailable || undefined}
        readOnly={unavailable || undefined}
        muted={unavailable}
        aria-required={required || undefined}
        label={label}
        labelEnd={labelEnd}
        description={description}
        placeholder={reason ?? placeholder}
        size={size}
        width={width}
        status={status}
        message={message}
        messagePosition={messagePosition}
        disabled={disabled}
        loading={loading}
        loadingLabel={loadingText}
        icon={<SearchIcon strokeWidth={2} />}
        endAction={
          clearable && !disabled && !unavailable && text !== "" ? (
            <IconButton
              inset
              size={size}
              role="ghost"
              icon={<X strokeWidth={2} />}
              aria-label={clearLabel}
              // Escape twice clears from the keyboard; the control is for pointers and stays out of the tab order.
              tabIndex={-1}
              // A touch screen gets a 44px tap area around the small circle, clear of the text.
              className={comboboxClearTapAreaClasses[size]}
              onMouseDown={(event) => event.preventDefault()}
              onClick={clear}
            />
          ) : undefined
        }
        value={unavailable ? "" : text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (!menu.open && !disabled && !unavailable) menu.openMenu("initial");
        }}
      />
      {name != null ? <input type="hidden" name={name} value={value ?? ""} /> : null}
      {reason != null ? (
        <span id={`${controlId}-disabled`} className="sr-only">
          {reason}
        </span>
      ) : null}
      {/* Results count for screen readers, polite so typing isn't interrupted. */}
      <span id={statusId} role="status" className="sr-only">
        {menu.open ? announcement : ""}
      </span>
      {expanded && menu.menuStyle != null ? (
        // The panel clips; the scroller inside it holds the rows, so its scrollbar keeps the rounded corners.
        <div
          data-dropdown-panel=""
          style={menu.menuProps.style}
          data-side={menu.menuStyle.bottom != null ? "top" : "bottom"}
          className={listAppearance === "floating" ? dropdownMenuFloatingClasses : dropdownMenuClasses}
        >
          <div
            ref={(node) => {
              menu.menuProps.ref(node);
              menuNode.current = node;
            }}
            className={dropdownMenuScrollerClasses}
            // A finger or the scroll bar (press), or the wheel.
            onPointerDown={takeHand}
            onWheel={() => {
              takeHand();
              if (movedAway.current) scrolledByHand.current = true;
            }}
            onScroll={(event) => {
              if (handOnList.current) scrolledByHand.current = true;
              else if (Math.abs(event.currentTarget.scrollTop - ownTop.current) > 1) movedAway.current = true;
            }}
          >
            {showListLine && lineAboveRows ? listLineNode : null}
            {shown.length > 0 ? (
              <ul
                id={menu.menuProps.id}
                role="listbox"
                aria-label={label ?? ariaLabel}
                // Results are on the way: the rows shown are from the text before.
                aria-busy={loading || undefined}
                className={cn("@container", dropdownMenuListClasses)}
              >
                {shown.map((option, index) => {
                  const isSelected = option.value === value;
                  const endName =
                    option.endLabel ??
                    (!isSelected && (typeof option.end === "string" || typeof option.end === "number") ? String(option.end) : undefined);
                  const rowName = [option.label, option.description, endName].filter((part) => part != null && part !== "");
                  return (
                    <li key={option.value} role="presentation">
                      <Dropdown.Item
                        {...menu.rowProps(index)}
                        role="option"
                        // One name with pauses: "Springfield, Illinois", "Food, Added".
                        aria-label={rowName.length > 1 ? rowName.join(", ") : undefined}
                        aria-selected={isSelected}
                        aria-disabled={option.disabled || option.unavailable || undefined}
                        selected={isSelected}
                        disabled={option.disabled}
                        truncate={false}
                        start={option.start}
                        className={cn(
                          "pointer-coarse:min-h-11",
                          comboboxRowScrollClasses,
                          option.start != null && comboboxStartRowClasses,
                          option.unavailable && comboboxUnavailableRowClasses,
                        )}
                        // Keep focus in the field: it owns the keyboard and names the active option.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => pick(option)}
                      >
                        <ComboboxRowEnd end={isSelected ? undefined : option.end}>
                          {option.description != null ? (
                            <span
                              className={cn(
                                "flex min-w-0 whitespace-normal [overflow-wrap:anywhere]",
                                descriptionPlacement === "end"
                                  ? cn("items-baseline justify-between gap-x-3", comboboxNarrowWrapClasses)
                                  : "flex-col",
                              )}
                            >
                              <span className="min-w-0">{option.label}</span>
                              <span
                                className={cn(
                                  typographyClass("caption"),
                                  "text-muted",
                                  descriptionPlacement === "end" && "min-w-0 shrink text-end @max-[12rem]:text-start",
                                )}
                              >
                                {option.description}
                              </span>
                            </span>
                          ) : (
                            <span className={comboboxWrapTextClasses}>{option.label}</span>
                          )}
                        </ComboboxRowEnd>
                      </Dropdown.Item>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {showListLine && !lineAboveRows ? listLineNode : null}
            {listState === "results" && results.length < total ? (
              // Not a row and not focusable; the live region already said it.
              <p aria-hidden data-combobox-more="" className={cn(typographyClass("caption"), comboboxMoreLineClasses)}>
                {moreText != null
                  ? moreText(results.length, total)
                  : `${(total - results.length).toLocaleString("en-US")} more. Keep typing to narrow.`}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
