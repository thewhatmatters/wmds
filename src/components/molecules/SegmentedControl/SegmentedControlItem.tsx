import { forwardRef, useEffect, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { LayoutGroup, motion } from "motion/react";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import { segmentedDisabledClasses } from "../../../lib/segmentedControl";
import { useSegmentedControl, type SegmentedControlContextValue } from "./SegmentedControlContext";
import {
  segmentedControlItemBodyClasses,
  segmentedControlItemBodyStretchClasses,
  segmentedControlItemClasses,
  segmentedControlItemEndClasses,
  segmentedControlItemGapClasses,
  segmentedControlItemLabelClasses,
  segmentedControlItemLabelStackedClasses,
  segmentedControlItemSizeClasses,
  segmentedControlItemSelectedClasses,
  segmentedControlItemStackedClasses,
  segmentedControlItemStartClasses,
  segmentedControlItemStretchClasses,
  segmentedControlItemTightClasses,
  segmentedControlItemUnselectedClasses,
  segmentedControlThumbClasses,
} from "./segmentedControlStyles";

/** Layout-only — width in stretch layouts comes from the parent track. */
export type SegmentedControlItemLayoutClassName = string;

export interface SegmentedControlItemProps {
  /** Stable selection value — required. */
  value: string;
  /** Primary segment label. */
  children: ReactNode;
  /** Leading affordance — icon or swatch (**ButtonIcon** / **BadgeIcon** from stories). */
  start?: ReactNode;
  /** Trailing meta — count or shortcut. */
  end?: ReactNode;
  disabled?: boolean;
  className?: SegmentedControlItemLayoutClassName;
}

export interface SegmentedControlActionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "disabled" | "role" | "tabIndex" | "type" | "value"> {
  /** The label, as on an Item. */
  children: ReactNode;
  /** Leading icon that says why it is not a choice, such as a lock. Hidden from screen readers: name it in `startLabel`. */
  start?: ReactNode;
  /** What `start` means, in words ("Locked"). Screen readers hear it after the label; it is not shown. */
  startLabel?: string;
  className?: SegmentedControlItemLayoutClassName;
}

function segmentClasses(group: SegmentedControlContextValue, isSelected: boolean, className?: string) {
  return cn(
    segmentedControlItemClasses,
    segmentedControlItemSizeClasses[group.size],
    group.layout === "stretch" && segmentedControlItemStretchClasses,
    segmentedControlItemTightClasses,
    segmentedControlItemStackedClasses,
    segmentedDisabledClasses,
    isSelected ? segmentedControlItemSelectedClasses : segmentedControlItemUnselectedClasses,
    className,
  );
}

/** start | label | end, the same for a choice and an action. */
function SegmentBody({ start, end, children }: { start?: ReactNode; end?: ReactNode; children: ReactNode }) {
  const group = useSegmentedControl();
  return (
    <span
      className={cn(
        segmentedControlItemBodyClasses,
        segmentedControlItemGapClasses[group.size],
        group.layout === "stretch" && segmentedControlItemBodyStretchClasses,
      )}
    >
      {start != null ? (
        <span className={segmentedControlItemStartClasses[group.size]} aria-hidden>
          {start}
        </span>
      ) : null}
      <span className={cn(segmentedControlItemLabelClasses, segmentedControlItemLabelStackedClasses)} data-slot="segment-label">{children}</span>
      {end}
    </span>
  );
}

/**
 * One segment inside {@link SegmentedControl} — start | label | end. Not a standalone export pattern.
 */
export function SegmentedControlItem({
  value,
  children,
  start,
  end,
  disabled: itemDisabled,
  className,
}: SegmentedControlItemProps) {
  const group = useSegmentedControl();
  const isSelected = group.value === value;
  const disabled = group.disabled || itemDisabled;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      // One tab stop for the group: the selected segment (every segment while none is selected); arrows move between them.
      tabIndex={(isSelected && group.focusedAction == null) || !group.hasSelection ? 0 : -1}
      disabled={disabled}
      onClick={() => {
        if (disabled || isSelected) {
          return;
        }
        group.onValueChange(value);
      }}
      className={segmentClasses(group, isSelected, className)}
      data-value={value}
      data-selected={isSelected || undefined}
    >
      {isSelected ? (
        <motion.span
          layoutId={group.layoutId}
          className={segmentedControlThumbClasses}
          transition={motionTransitionProp("fast")}
          aria-hidden
        />
      ) : null}
      <SegmentBody start={start} end={end != null ? <span className={segmentedControlItemEndClasses}>{end}</span> : null}>
        {children}
      </SegmentBody>
    </button>
  );
}

/**
 * A segment that opens something (a note, a dialog) and is never selected: a button among the radios, so a screen
 * reader hears "90 days, Locked, button" and not a choice that can't be picked. It forwards its ref and DOM props,
 * so it goes in **Popover.Trigger** `render`.
 */
export const SegmentedControlAction = forwardRef<HTMLButtonElement, SegmentedControlActionProps>(function SegmentedControlAction(
  { children, start, startLabel, className, onFocus, onBlur, ...rest },
  ref,
) {
  const group = useSegmentedControl();
  const { setFocusedAction } = group;
  const actionId = useId();
  // Taken away while it has the focus (the option was unlocked), it gets no blur: give the tab stop back.
  useEffect(() => () => setFocusedAction(null), [setFocusedAction]);

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      tabIndex={group.focusedAction === actionId || !group.hasSelection ? 0 : -1}
      disabled={group.disabled}
      onFocus={(event) => {
        setFocusedAction(actionId);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocusedAction(null);
        onBlur?.(event);
      }}
      className={segmentClasses(group, false, className)}
      data-segment-action=""
    >
      <SegmentBody start={start} end={startLabel != null ? <span className="sr-only">{startLabel}</span> : null}>
        {children}
        {/* Inline and in the label, at zero size: outside it, the comma is read with a space before it. */}
        {startLabel != null ? <span className="text-[0px] leading-[0] tracking-normal">,</span> : null}
      </SegmentBody>
    </button>
  );
});

/** Wraps segment buttons so the sliding thumb shares one layoutId scope. */
export function SegmentedControlItemGroup({
  layoutId,
  children,
}: {
  layoutId: string;
  children: ReactNode;
}) {
  return <LayoutGroup id={layoutId}>{children}</LayoutGroup>;
}
