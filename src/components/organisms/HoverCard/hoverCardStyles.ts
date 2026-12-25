import { cn } from "../../../lib/cn";
import { popoverPopupClasses, popoverPositionerClasses, popoverSizeClasses } from "../Popover/popoverStyles";

export const hoverCardSizes = ["sm", "md", "lg"] as const;
export type HoverCardSize = (typeof hoverCardSizes)[number];

/** Open delay on a cold hover or focus, ms. */
export const hoverCardOpenDelayMs = 300;

/** Open delay while another hover card is open or just closed (moving down a column of triggers), ms. */
export const hoverCardWarmDelayMs = 150;

/** Close delay after the pointer leaves the trigger and the card, ms. */
export const hoverCardCloseDelayMs = 200;

/** How long a closed hover card keeps the next one warm, ms. */
export const hoverCardWarmWindowMs = 400;

export const hoverCardPositionerClasses = popoverPositionerClasses;

/** Popover's surface, radius, shadow and motion, with the Popover widths. */
export const hoverCardPopupClasses = popoverPopupClasses;

export const hoverCardSizeClasses: Record<HoverCardSize, string> = popoverSizeClasses;

/** The body: Popover's 16px inset on every side. */
export const hoverCardBodyClasses = cn("min-h-0 overflow-y-auto p-4");
