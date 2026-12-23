import {
  createContext,
  useContext,
  useId,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";
import { Badge } from "../../atoms/Badge/Badge";
import { cn } from "../../../lib/cn";
import { useFit } from "../../../lib/useFit";
import { typographyClass } from "../../../lib/typography";
import {
  selectableCardAvailableClasses,
  selectableCardBodyClasses,
  selectableCardContainerClassesFor,
  selectableCardGroupClasses,
  selectableCardItemClasses,
  selectableCardLimitClasses,
  selectableCardMarkClasses,
  selectableCardMarkSizeClasses,
  selectableCardMarkSlotClassesFor,
  selectableCardMediaClasses,
  selectableCardMediaTextInsetClasses,
  selectableCardMetaOrderClasses,
  selectableCardFlushMarkClasses,
  selectableCardFlushPickedMarkClasses,
  selectableCardFlushPictureRingClasses,
  selectableCardStateBorderClasses,
  selectableCardStackedRowClasses,
  selectableCardStackedTextClasses,
  selectableCardTextClasses,
  selectableCardTextMinRem,
  selectableCardToggleClasses,
  selectableCardUnavailableClasses,
  selectableCardDefaultColumns,
  selectableCardResponsiveDefaultColumns,
  type SelectableCardColumns,
  type SelectableCardLayout,
  type SelectableCardAppearance,
  type SelectableCardMarkPosition,
  type SelectableCardMarkSize,
  type SelectableCardMediaSize,
} from "./selectableCardStyles";

export {
  selectableCardLayouts,
  selectableCardAppearances,
  selectableCardMarkPositions,
  selectableCardMarkSizes,
  selectableCardMediaSizes,
  type SelectableCardAppearance,
  type SelectableCardMarkPosition,
  type SelectableCardMarkSize,
  type SelectableCardColumns,
  type SelectableCardLayout,
  type SelectableCardMediaSize,
} from "./selectableCardStyles";

/**
 * Columns at `base`, `md` and `lg`; each one left out takes the one below it (at least 1, whole).
 * Unset, the layout's default: a grid is 2 / 2 / 3, a `responsive` group 3 from `md`.
 */
export function selectableCardResolveColumns(
  columns: SelectableCardColumns | undefined,
  layout: SelectableCardLayout,
): { base: number; md: number; lg: number } {
  const fallback = layout === "responsive" ? selectableCardResponsiveDefaultColumns : selectableCardDefaultColumns;
  if (columns == null) return { ...fallback };
  const given = typeof columns === "number" ? { base: columns } : columns;
  const whole = (value: number | undefined) =>
    value != null && Number.isFinite(value) ? Math.max(1, Math.round(value)) : undefined;
  const base = whole(given.base) ?? fallback.base;
  const md = whole(given.md) ?? whole(given.base) ?? fallback.md;
  const lg = whole(given.lg) ?? whole(given.md) ?? whole(given.base) ?? fallback.lg;
  return { base, md, lg };
}

/** Layout-only — width or margin. */
export type SelectableCardLayoutClassName = string;

/** Words the group adds for screen readers. */
export interface SelectableCardLabels {
  /** A picked card's place in the pick order, read after its name. Default `(n) => \`Pick ${n}\``. */
  order?: (position: number) => string;
}

interface SelectableCardContextValue {
  values: readonly string[];
  onToggle: (value: string) => void;
  layout: SelectableCardLayout;
  numbered: boolean;
  mediaSize: SelectableCardMediaSize;
  markPosition: SelectableCardMarkPosition;
  markSize: SelectableCardMarkSize;
  appearance: SelectableCardAppearance;
  limitReached: boolean;
  limitId: string | undefined;
  orderLabel: (position: number) => string;
}

const SelectableCardContext = createContext<SelectableCardContextValue | null>(null);

function useSelectableCardContext(component: string): SelectableCardContextValue {
  const value = useContext(SelectableCardContext);
  if (value == null) {
    throw new Error(`${component} must be used inside SelectableCard.Group.`);
  }
  return value;
}

const defaultOrderLabel = (position: number) => `Pick ${position}`;

export interface SelectableCardGroupProps {
  /** Accessible name for the checkbox group. */
  label: string;
  /** Picked values, in the order they were picked (a new pick goes to the end). */
  values: readonly string[];
  onValuesChange: (values: string[]) => void;
  /**
   * Slot above the grid. Compose a hugged **SegmentedControl**
   * for a fresh / refresh choice.
   */
  toggle?: ReactNode;
  /**
   * `grid` (default) — cards in columns; `list` — one row per option with the mark at the row's
   * end (a phone picker); `responsive` — list below `md`, grid from `md`.
   */
  layout?: SelectableCardLayout;
  /**
   * Picked cards show their place in `values` (1, 2, 3…) in the mark instead of a tick: in the
   * corner of a grid card, at the end of a list row. Screen readers hear "Pick 2" after the name
   * (`labels.order`).
   */
  numbered?: boolean;
  /**
   * Grid columns — one number or `{ base, md, lg }`; each left out takes the one below it.
   * Default `{ base: 2, lg: 3 }`; a `responsive` group is a list below `md` and 3 columns from it.
   */
  columns?: SelectableCardColumns;
  /** A list row's thumbnail: `md` 40px (default) or `lg` 60px. Grid cards keep the square picture. */
  mediaSize?: SelectableCardMediaSize;
  /**
   * Where a grid card's mark sits: `end` (default, the top-end corner) or `start` (the top-start corner,
   * over the picture — a post picker). List rows keep the mark at the row's end.
   */
  markPosition?: SelectableCardMarkPosition;
  /** The pick mark — the unpicked circle, the tick and the number: `md` 22px (default) or `lg` 28px. */
  markSize?: SelectableCardMarkSize;
  /**
   * How options look: `cards` (default — raised cards, a brand border when picked) or `flush` (no card: list
   * rows on the page with a hairline between each and under the last; grid tiles of picture and words with a
   * ring on the picture when picked; a dark pick mark that holds 3:1 over light and dark photos). A
   * `responsive` group is flush rows below `md` and flush tiles from `md`.
   */
  appearance?: SelectableCardAppearance;
  /** Most picks allowed. At the limit, unpicked cards turn unavailable: dimmed, still focusable, not pickable. */
  max?: number;
  /**
   * Why the unpicked cards are unavailable at `max`, shown over the cards while the limit is
   * reached, announced politely, and read as each unavailable card's description:
   * "6 of 6. Remove one to pick another."
   */
  limitReason?: ReactNode;
  labels?: SelectableCardLabels;
  children: ReactNode;
  className?: SelectableCardLayoutClassName;
}

export interface SelectableCardProps {
  value: string;
  title: ReactNode;
  /**
   * A short line about the option ("Reel · Aug 24"): above the title in a grid card or tile, after the
   * description in a list row. Read with the description.
   */
  meta?: ReactNode;
  description?: ReactNode;
  /**
   * A picture for the option — an `<img>` (with its `alt`, or `alt=""` when the title says it all)
   * or **Media**. Square at the top of a grid card; a 40px thumbnail at the start of a list row.
   */
  media?: ReactNode;
  /** This option can't be picked. Still focusable; say why in `disabledReason`. */
  disabled?: boolean;
  /** Why it can't be picked — shown under the description and read as part of it. */
  disabledReason?: ReactNode;
  className?: SelectableCardLayoutClassName;
}

/**
 * `stacked` when the text of a list's picture rows has less than {@link selectableCardTextMinRem}. Every row is as wide
 * as the list, so the first one answers for all of them and the list keeps one shape.
 */
function chooseRowFit(list: HTMLElement): "stacked" | null {
  if (getComputedStyle(list).display !== "flex") return null;
  const text = list.querySelector("[data-slot='selectable-card-media'] + [data-slot='selectable-card-text']");
  if (text == null) return null;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return text.getBoundingClientRect().width < selectableCardTextMinRem * rem ? "stacked" : null;
}

function SelectableCardGroup({
  label,
  values,
  onValuesChange,
  toggle,
  layout = "grid",
  numbered = false,
  columns,
  mediaSize = "md",
  markPosition = "end",
  markSize = "md",
  appearance = "cards",
  max,
  limitReason,
  labels,
  children,
  className,
}: SelectableCardGroupProps) {
  const limitId = useId();
  const cardsRef = useRef<HTMLDivElement>(null);
  useFit(cardsRef, chooseRowFit);
  const limitReached = max != null && values.length >= max;

  function onToggle(value: string) {
    if (values.includes(value)) {
      onValuesChange(values.filter((item) => item !== value));
      return;
    }
    if (limitReached) return;
    onValuesChange([...values, value]);
  }

  const showLimit = limitReached && limitReason != null;
  const resolved = selectableCardResolveColumns(columns, layout);
  const columnStyle = {
    "--selectable-card-cols": resolved.base,
    "--selectable-card-cols-md": resolved.md,
    "--selectable-card-cols-lg": resolved.lg,
  } as CSSProperties;

  return (
    <SelectableCardContext.Provider
      value={{
        values,
        onToggle,
        layout,
        numbered,
        mediaSize,
        markPosition,
        markSize,
        appearance,
        limitReached,
        limitId: showLimit ? limitId : undefined,
        orderLabel: labels?.order ?? defaultOrderLabel,
      }}
    >
      <div
        role="group"
        aria-label={label}
        className={cn(selectableCardGroupClasses, className)}
        data-layout={layout}
      >
        {toggle != null ? <div className={selectableCardToggleClasses}>{toggle}</div> : null}
        <div className={selectableCardBodyClasses}>
          {/* Always mounted, so the polite region exists before its text arrives. */}
          <p
            id={limitId}
            aria-live="polite"
            className={cn(typographyClass("caption"), selectableCardLimitClasses, !showLimit && "sr-only")}
          >
            {showLimit ? limitReason : null}
          </p>
          <div
            ref={cardsRef}
            className={cn("group/selectable", selectableCardContainerClassesFor(layout, appearance))}
            style={columnStyle}
            data-columns={`${resolved.base} ${resolved.md} ${resolved.lg}`}
          >
            {children}
          </div>
        </div>
      </div>
    </SelectableCardContext.Provider>
  );
}

/**
 * Multi-select card. The whole card is the checkbox.
 * Checked state is **Badge** `iconOnly` with a Lucide check, or **Badge** `count` with the pick
 * order in a `numbered` group.
 */
function SelectableCardItem({
  value,
  title,
  meta,
  description,
  media,
  disabled = false,
  disabledReason,
  className,
}: SelectableCardProps) {
  const { values, onToggle, layout, numbered, mediaSize, markPosition, markSize, appearance, limitReached, limitId, orderLabel } =
    useSelectableCardContext("SelectableCard");
  const titleId = useId();
  const descriptionId = useId();
  const metaId = useId();
  const orderId = useId();
  const reasonId = useId();
  const position = values.indexOf(value) + 1;
  const checked = position > 0;
  const atLimit = !checked && limitReached;
  const unavailable = disabled || atLimit;
  const hasMedia = media != null;

  const describedBy = [
    meta != null ? metaId : null,
    description != null ? descriptionId : null,
    checked && numbered ? orderId : null,
    disabled && disabledReason != null ? reasonId : null,
    atLimit && limitId != null ? limitId : null,
  ].filter(Boolean).join(" ") || undefined;

  const flush = appearance === "flush";
  const tick = flush ? (
    <span className={selectableCardFlushPickedMarkClasses}>
      <Check strokeWidth={2.5} />
    </span>
  ) : (
    <Badge variant="neutral" iconOnly icon={<Check strokeWidth={2} />} />
  );
  // Flush marks sit over photos: the primary fill with a light halo (3:1 on light and dark pictures).
  const number = flush ? (
    <span className={selectableCardFlushPickedMarkClasses}>{position}</span>
  ) : (
    <Badge variant="neutral" count={position} />
  );

  let mark: ReactNode;
  if (!checked) {
    mark = <span className={flush ? selectableCardFlushMarkClasses[layout] : selectableCardMarkClasses} />;
  } else if (numbered) {
    mark = number;
  } else {
    mark = tick;
  }

  return (
    <label
      className={cn(
        selectableCardItemClasses({ layout, hasMedia, markPosition, appearance }),
        hasMedia && selectableCardStackedRowClasses[layout],
        selectableCardStateBorderClasses(checked, appearance),
        unavailable ? selectableCardUnavailableClasses : selectableCardAvailableClasses,
        className,
      )}
      data-value={value}
      data-checked={checked ? "true" : "false"}
      data-unavailable={unavailable ? "true" : undefined}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        aria-disabled={unavailable || undefined}
        onChange={() => {
          if (!unavailable) onToggle(value);
        }}
      />
      {hasMedia ? (
        <span
          className={cn(selectableCardMediaClasses[layout][mediaSize], flush && checked && selectableCardFlushPictureRingClasses(layout))}
          data-slot="selectable-card-media"
        >
          {media}
        </span>
      ) : null}
      <span
        className={cn(
          selectableCardTextClasses[layout],
          hasMedia && selectableCardStackedTextClasses[layout],
          hasMedia && !flush && selectableCardMediaTextInsetClasses[layout],
        )}
        data-slot="selectable-card-text"
      >
        <span id={titleId} className={typographyClass("subheading")}>
          {title}
        </span>
        {meta != null ? (
          <span id={metaId} className={cn(typographyClass("caption"), selectableCardMetaOrderClasses[layout])} data-slot="selectable-card-meta">
            {meta}
          </span>
        ) : null}
        {description != null ? (
          <span id={descriptionId} className={typographyClass("caption")}>
            {description}
          </span>
        ) : null}
        {disabled && disabledReason != null ? (
          <span id={reasonId} className={typographyClass("caption")}>
            {disabledReason}
          </span>
        ) : null}
      </span>
      <span
        className={cn(selectableCardMarkSlotClassesFor(layout, markPosition, appearance), selectableCardMarkSizeClasses[markSize])}
        data-mark-size={markSize}
        aria-hidden
      >
        {mark}
      </span>
      {checked && numbered ? (
        <span id={orderId} className="sr-only">
          {orderLabel(position)}
        </span>
      ) : null}
    </label>
  );
}

export const SelectableCard = Object.assign(SelectableCardItem, {
  Group: SelectableCardGroup,
});
