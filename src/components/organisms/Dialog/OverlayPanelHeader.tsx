import type { ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { iconButtonCoarseTapAreaClasses } from "../../atoms/IconButton/iconButtonStyles";
import {
  Card,
  cardSubtitleClasses,
  cardTitleClasses,
} from "../../molecules/Card/Card";
import { cn } from "../../../lib/cn";
import {
  overlayPanelHeaderClasses,
  overlayPanelHeaderDelineatedInnerClasses,
  overlayPanelHeaderHairlineClasses,
  overlayPanelHeaderScrollInnerClasses,
  overlayPanelHeaderScrollInnerWithControlsClasses,
  overlayPanelHeaderScrollRuledClasses,
  overlayPanelHeaderScrollShellClasses,
  overlayPanelHeaderScrollUnruledClasses,
  overlayPanelHeaderStartClusterClasses,
  overlayPanelHeaderStartSlotClasses,
} from "./dialogStyles";

export interface OverlayPanelHeaderProps {
  titleId: string;
  descriptionId: string;
  title?: ReactNode;
  description?: ReactNode;
  /** Title typography — default **Card** subheading (**AlertDialog** uses the same scale). */
  titleClassName?: string;
  /** Description typography — default caption under title. */
  descriptionClassName?: string;
  /** Leading slot — Lucide glyph, **Badge**, **Status**; same role as **Card.Header** `start`. */
  headerStart?: ReactNode;
  /** Actions before the close — **IconButton** `size="sm"`, for example previous and next. */
  headerEnd?: ReactNode;
  /**
   * With `delineated`, over a scrolling body: whether content is scrolled under the header. The hairline shows only
   * then, and the header sits closer to the body. Leave out for a hairline that is always there.
   */
  scrolledUnder?: boolean;
  showClose?: boolean;
  closeLabel?: string;
  onClose?: () => void;
  /** Bottom hairline — under content chrome when a footer or scroll body follows. */
  delineated?: boolean;
  className?: string;
}

/** The built-in dismiss — a ghost **IconButton** `sm` with a 44px tap area on touch screens. */
export function OverlayPanelCloseButton({
  label,
  onClose,
  size = "sm",
  disabled,
  className,
}: {
  label: string;
  onClose?: () => void;
  /** `md` is the 44px **Dialog** close; `sm` keeps the 44px tap area on touch. */
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <IconButton
      size={size}
      role="ghost"
      disabled={disabled}
      className={cn(size === "sm" && iconButtonCoarseTapAreaClasses, className)}
      icon={<X strokeWidth={2} />}
      aria-label={label}
      onClick={() => onClose?.()}
    />
  );
}

export function OverlayPanelHeader({
  titleId,
  descriptionId,
  title,
  description,
  titleClassName = cardTitleClasses,
  descriptionClassName = cardSubtitleClasses,
  headerStart,
  headerEnd,
  scrolledUnder,
  showClose = true,
  closeLabel = "Close",
  onClose,
  delineated = false,
  className,
}: OverlayPanelHeaderProps) {
  const hasTitle = title != null;
  const hasDescription = description != null;

  if (!hasTitle && !showClose && headerStart == null && headerEnd == null) {
    return null;
  }

  const scrollRule = delineated && scrolledUnder != null;

  const header = (
    <Card.Header
      // A header in a portaled dialog is not the page banner; drop the role so a page header stays the only one.
      role="presentation"
      className={cn(
        overlayPanelHeaderClasses,
        delineated && !scrollRule ? overlayPanelHeaderDelineatedInnerClasses : undefined,
        scrollRule && overlayPanelHeaderScrollInnerClasses,
        scrollRule && (showClose || headerEnd != null) && overlayPanelHeaderScrollInnerWithControlsClasses,
        className,
      )}
      start={
        headerStart != null || hasTitle ? (
          <div className={overlayPanelHeaderStartClusterClasses}>
            {headerStart != null ? (
              <div className={overlayPanelHeaderStartSlotClasses}>{headerStart}</div>
            ) : null}
            {hasTitle ? (
              <div className="flex min-w-0 flex-col gap-0">
                <h2 id={titleId} className={titleClassName}>
                  {title}
                </h2>
                {hasDescription ? (
                  <p id={descriptionId} className={descriptionClassName}>
                    {description}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null
      }
      end={
        showClose || headerEnd != null ? (
          <div className="flex items-center gap-1">
            {headerEnd}
            {showClose ? <OverlayPanelCloseButton label={closeLabel} onClose={onClose} /> : null}
          </div>
        ) : null
      }
    />
  );

  if (delineated) {
    return (
      <div className={cn(overlayPanelHeaderClasses, "w-full", scrollRule && overlayPanelHeaderScrollShellClasses)}>
        {header}
        <hr
          className={
            !scrollRule
              ? overlayPanelHeaderHairlineClasses
              : scrolledUnder
                ? overlayPanelHeaderScrollRuledClasses
                : overlayPanelHeaderScrollUnruledClasses
          }
          aria-hidden="true"
        />
      </div>
    );
  }

  return header;
}
