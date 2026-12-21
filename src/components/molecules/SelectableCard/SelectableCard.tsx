import {
  createContext,
  useContext,
  useId,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";
import { Badge } from "../../atoms/Badge/Badge";
import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import {
  selectableCardAvailableClasses,
  selectableCardBodyClasses,
  selectableCardContainerClasses,
  selectableCardGroupClasses,
  selectableCardLayoutClasses,
  selectableCardLimitClasses,
  selectableCardMarkClasses,
  selectableCardMarkSlotClasses,
  selectableCardMediaClasses,
  selectableCardMediaTextInsetClasses,
  selectableCardNumberOnlyFromMdClasses,
  selectableCardSelectedClasses,
  selectableCardTextClasses,
  selectableCardTickOnlyBelowMdClasses,
  selectableCardUnselectedClasses,
  selectableCardToggleClasses,
  selectableCardUnavailableClasses,
  type SelectableCardLayout,
} from "./selectableCardStyles";

export { selectableCardLayouts, type SelectableCardLayout } from "./selectableCardStyles";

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
   * Picked grid cards show their place in `values` (1, 2, 3…) in the corner instead of a tick.
   * List rows keep the tick. Screen readers hear "Pick 2" after the name (`labels.order`).
   */
  numbered?: boolean;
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

function SelectableCardGroup({
  label,
  values,
  onValuesChange,
  toggle,
  layout = "grid",
  numbered = false,
  max,
  limitReason,
  labels,
  children,
  className,
}: SelectableCardGroupProps) {
  const limitId = useId();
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

  return (
    <SelectableCardContext.Provider
      value={{
        values,
        onToggle,
        layout,
        numbered,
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
          <div className={selectableCardContainerClasses[layout]}>{children}</div>
        </div>
      </div>
    </SelectableCardContext.Provider>
  );
}

/**
 * Multi-select card. The whole card is the checkbox.
 * Checked state is **Badge** `iconOnly` with a Lucide check, or **Badge** `count` with the pick
 * order in a `numbered` grid.
 */
function SelectableCardItem({
  value,
  title,
  description,
  media,
  disabled = false,
  disabledReason,
  className,
}: SelectableCardProps) {
  const { values, onToggle, layout, numbered, limitReached, limitId, orderLabel } =
    useSelectableCardContext("SelectableCard");
  const titleId = useId();
  const descriptionId = useId();
  const orderId = useId();
  const reasonId = useId();
  const position = values.indexOf(value) + 1;
  const checked = position > 0;
  const atLimit = !checked && limitReached;
  const unavailable = disabled || atLimit;
  const hasMedia = media != null;

  const describedBy = [
    description != null ? descriptionId : null,
    checked && numbered ? orderId : null,
    disabled && disabledReason != null ? reasonId : null,
    atLimit && limitId != null ? limitId : null,
  ].filter(Boolean).join(" ") || undefined;

  const tick = <Badge variant="neutral" iconOnly icon={<Check strokeWidth={2} />} />;
  const number = <Badge variant="neutral" count={position} />;

  let mark: ReactNode;
  if (!checked) {
    mark = <span className={selectableCardMarkClasses} />;
  } else if (!numbered || layout === "list") {
    mark = tick;
  } else if (layout === "grid") {
    mark = number;
  } else {
    mark = (
      <>
        <span className={selectableCardTickOnlyBelowMdClasses}>{tick}</span>
        <span className={selectableCardNumberOnlyFromMdClasses}>{number}</span>
      </>
    );
  }

  return (
    <label
      className={cn(
        selectableCardLayoutClasses[layout][hasMedia ? "media" : "text"],
        checked ? selectableCardSelectedClasses : selectableCardUnselectedClasses,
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
      {hasMedia ? <span className={selectableCardMediaClasses[layout]}>{media}</span> : null}
      <span className={cn(selectableCardTextClasses[layout], hasMedia && selectableCardMediaTextInsetClasses[layout])}>
        <span id={titleId} className={typographyClass("subheading")}>
          {title}
        </span>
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
      <span className={selectableCardMarkSlotClasses[layout][hasMedia ? "media" : "text"]} aria-hidden>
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
