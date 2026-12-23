import type { ReactElement } from "react";
import { cn } from "../../../lib/cn";
import { ButtonStatusIcon, ButtonStatusLabel } from "./ButtonStatusContent";
import {
  buttonIconSizeClasses,
  buttonWrapLabelClasses,
  buttonWrapTextClasses,
  type ButtonScale,
} from "./buttonStyles";
import {
  buttonStatusIconGapClasses,
  buttonStatusLineClasses,
  buttonStatusLineIconClasses,
  buttonStatusLineLabelClasses,
  buttonStatusLineLeadingClasses,
  buttonStatusLineWrapLeadingClasses,
  type ButtonStatus,
  type ButtonStatusLabels,
} from "./buttonStatusStyles";

const buttonStatuses = ["loading", "success", "error"] as const;

interface StatusPartProps {
  status: ButtonStatus;
  labels: ButtonStatusLabels;
  /** The label the app passes during the status, when it is another text than the resting one. */
  changed: string | null;
  size: ButtonScale;
  wrap: boolean;
}

const lineLabelClasses = (size: ButtonScale, wrap: boolean) =>
  cn(buttonStatusLineLabelClasses[size], wrap ? buttonStatusLineWrapLeadingClasses : buttonStatusLineLeadingClasses);

/** Counts for its width where there is room, and never keeps the button from narrowing. */
const statusCopyYieldsClasses = "h-0 overflow-hidden [overflow-wrap:anywhere]";

/**
 * Loading states Y8: the button keeps one size through idle, loading, success and error. Hidden copies of every status
 * size the grid cell the live one sits in. With `wrap` they wrap too, so the height is the tallest one's: a status whose
 * words don't fit beside its glyph is the glyph alone, and counts as that.
 */
function StatusCopies({
  labels,
  changed,
  hasIcon,
  size,
  wrap,
  held,
  className,
}: Omit<StatusPartProps, "status"> & { hasIcon: boolean; held: boolean; className: string }) {
  return (
    <>
      {buttonStatuses.map((each) => (
        <span
          key={each}
          aria-hidden
          data-button-status-copy={each}
          className={cn(
            "invisible inline-flex min-w-0 items-center",
            className,
            buttonStatusIconGapClasses[size],
            wrap && "max-w-full",
            held
              ? statusCopyYieldsClasses
              : wrap
                ? "h-0"
                : "whitespace-nowrap",
          )}
        >
          <span className={cn("shrink-0", buttonIconSizeClasses[size])} />
          {/* Generated text: sizes the cell without adding words to the button's text. */}
          <span
            data-label={labels[each]}
            className={cn("before:content-[attr(data-label)]", wrap && !held && buttonWrapLabelClasses)}
          />
        </span>
      ))}
      {changed != null ? (
        <span
          aria-hidden
          data-button-status-copy="changed"
          className={cn("invisible inline-flex min-w-0 items-center gap-2", className, wrap && "max-w-full", statusCopyYieldsClasses)}
        >
          {hasIcon ? <span className={cn("shrink-0", buttonIconSizeClasses[size])} /> : null}
          <span data-label={changed} className="before:content-[attr(data-label)]" />
        </span>
      ) : null}
      {/* With `wrap`, the heights: each status as it is drawn at this width. */}
      {wrap
        ? buttonStatuses.map((each) => (
            <span key={each} aria-hidden className={cn("invisible", className, buttonStatusLineClasses)}>
              <span className={cn(buttonStatusLineIconClasses, buttonIconSizeClasses[size])} />
              <span
                data-label={labels[each]}
                className={cn(
                  "inline-block before:content-[attr(data-label)]",
                  buttonWrapTextClasses,
                  lineLabelClasses(size, wrap),
                )}
              />
            </span>
          ))
        : null}
    </>
  );
}

/**
 * A status over the button's own resting label. The label is the same node at rest and in every status, only out of
 * sight, so whatever it is made of holds the button's place. It is never replaced by a copy: Safari lays out new content
 * inside a size container (**Dialog.Footer**) as if it were empty at first, and the row would close up for a moment and
 * scroll the form.
 */
export function ButtonStatusLayer({
  status,
  labels,
  changed,
  hasIcon,
  size,
  wrap,
  held,
}: StatusPartProps & { hasIcon: boolean; held: boolean }) {
  return (
    <>
      <StatusCopies
        labels={labels}
        changed={changed}
        hasIcon={hasIcon}
        size={size}
        wrap={wrap}
        held={held}
        className="col-span-full row-start-1"
      />
      {status !== "idle" ? (
        <span className={cn("col-span-full row-start-1", buttonStatusLineClasses)}>
          <ButtonStatusIcon status={status} size={size} className="align-middle" />
          <ButtonStatusLabel label={labels[status]} wrap={wrap} className={lineLabelClasses(size, wrap)} />
        </span>
      ) : null}
    </>
  );
}

/** A button that always has a `status` and a text label: the resting words and icon morph into the status too. */
export function ButtonStatusFace({
  status,
  labels,
  changed,
  text,
  size,
  icon,
  wrap,
}: StatusPartProps & { text: string; icon?: ReactElement }) {
  const idle = status === "idle";
  return (
    <span data-button-status-face="" className="inline-grid min-w-0 items-center justify-items-center">
      <span
        aria-hidden
        data-button-status-copy="idle"
        className={cn(
          "invisible col-start-1 row-start-1 inline-flex min-w-0 items-center",
          wrap ? "max-w-full" : "whitespace-nowrap",
          icon != null && buttonStatusIconGapClasses[size],
        )}
      >
        {icon != null ? <span className={cn("shrink-0", buttonIconSizeClasses[size])} /> : null}
        <span data-label={text} className={cn("before:content-[attr(data-label)]", wrap && buttonWrapLabelClasses)} />
      </span>
      <StatusCopies
        labels={labels}
        changed={changed}
        hasIcon={icon != null}
        size={size}
        wrap={wrap}
        held={false}
        className="col-start-1 row-start-1"
      />
      <span
        data-button-status-live={status}
        className={cn(
          "col-start-1 row-start-1",
          idle
            ? cn("inline-flex min-w-0 items-center", wrap && "max-w-full", icon != null && buttonStatusIconGapClasses[size])
            : buttonStatusLineClasses,
        )}
      >
        <ButtonStatusIcon status={status} size={size} icon={icon} className={idle ? undefined : "align-middle"} />
        <ButtonStatusLabel
          label={idle ? text : labels[status]}
          wrap={wrap}
          className={idle ? undefined : lineLabelClasses(size, wrap)}
        />
      </span>
    </span>
  );
}

/**
 * The announcement: a polite status beside the button, empty while idle, so mounting a button (or swapping one in) says
 * nothing; "Sending…", "Sent" and the error are read as they arrive. Not inside the button, where it would join its name.
 */
export function ButtonStatusAnnouncer({
  status,
  statusKey,
  label,
}: {
  status: ButtonStatus;
  statusKey?: string | number;
  label: string;
}) {
  return (
    <span role="status" className="sr-only" data-button-status-announcer="">
      {/* Keyed, so a new `statusKey` puts the same words in again and they are read again. */}
      {status === "idle" ? "" : <span key={statusKey ?? status}>{label}</span>}
    </span>
  );
}
