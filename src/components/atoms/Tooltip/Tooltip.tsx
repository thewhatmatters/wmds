import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type {
  TooltipPortalProps as BaseTooltipPortalProps,
  TooltipPositionerProps as BaseTooltipPositionerProps,
  TooltipRootChangeEventDetails,
  TooltipTriggerProps as BaseTooltipTriggerProps,
} from "@base-ui/react/tooltip";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import { cn } from "../../../lib/cn";
import {
  tooltipArrowClasses,
  tooltipPopupClasses,
  tooltipPositionerClasses,
} from "./tooltipStyles";

export const tooltipSides = [
  "top",
  "right",
  "bottom",
  "left",
  "inline-start",
  "inline-end",
] as const;
export const tooltipAlignments = ["start", "center", "end"] as const;

export type TooltipSide = (typeof tooltipSides)[number];
export type TooltipAlignment = (typeof tooltipAlignments)[number];
export type TooltipOpenChangeDetails = TooltipRootChangeEventDetails;

export interface TooltipProviderProps {
  children?: ReactNode;
  /** Shared hover-open delay in milliseconds. Default: `500`. */
  delay?: number;
  /** Shared close delay in milliseconds. Default: `0`. */
  closeDelay?: number;
  /** Grace period in which an adjacent tooltip opens immediately. Default: `400`. */
  timeout?: number;
}

export interface TooltipProps {
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean, details: TooltipOpenChangeDetails) => void;
  disabled?: boolean;
  /**
   * A tap (touch or pen) on the trigger opens it too, and a tap anywhere else closes it — for the reason
   * a disabled control can't be used, which touch screens would otherwise never show. Hover and focus
   * open it as usual. Uncontrolled only (leave `open` out).
   */
  openOnTap?: boolean;
  /**
   * The tip repeats the trigger's own accessible name — an icon with an `aria-label` ("Reel"), shown as a word
   * for a mouse. The trigger gets no `aria-describedby` and the popup is hidden from screen readers, so the
   * name is read once, not again as a description. Leave it off when the tip adds anything to the name.
   */
  repeatsTriggerName?: boolean;
}

export interface TooltipTriggerProps
  extends Omit<BaseTooltipTriggerProps, "children" | "className" | "render"> {
  /**
   * Trigger element composed through Base UI's `render` prop.
   * Custom components must forward their ref and DOM event/ARIA props.
   */
  render: ReactElement;
  /** Layout-only class applied to the trigger element. */
  className?: string;
}

export interface TooltipContentProps {
  children: ReactNode;
  side?: TooltipSide;
  align?: TooltipAlignment;
  sideOffset?: BaseTooltipPositionerProps["sideOffset"];
  alignOffset?: BaseTooltipPositionerProps["alignOffset"];
  collisionBoundary?: BaseTooltipPositionerProps["collisionBoundary"];
  collisionPadding?: BaseTooltipPositionerProps["collisionPadding"];
  collisionAvoidance?: BaseTooltipPositionerProps["collisionAvoidance"];
  /** Portal target. Defaults to the open overlay it sits in (Dialog, Sheet, Panel), else `document.body`. */
  container?: BaseTooltipPortalProps["container"];
  /** Show the directional arrow. Default: `true`. */
  arrow?: boolean;
  /** Layout-only class for width or placement constraints; not for re-theming. */
  className?: string;
}

/** The popup's id, or `null` when the tip repeats the trigger's name and describes nothing. */
const TooltipDescriptionContext = createContext<string | null>(null);
/** The tip repeats the trigger's name: hide the popup from screen readers. */
const TooltipRepeatsNameContext = createContext(false);

interface TooltipTapState {
  openFromTap: (trigger: Element) => void;
}

const TooltipTapContext = createContext<TooltipTapState | null>(null);

/** Shares hover timing across a group of tooltips. */
export function TooltipProvider({
  children,
  delay = 500,
  closeDelay = 0,
  timeout = 400,
}: TooltipProviderProps) {
  return (
    <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
      {children}
    </BaseTooltip.Provider>
  );
}

/** Controls one tooltip's open state. */
export function TooltipRoot({
  children,
  defaultOpen,
  open,
  onOpenChange,
  disabled,
  openOnTap = false,
  repeatsTriggerName = false,
}: TooltipProps) {
  const descriptionId = useId();
  const tapControlled = openOnTap && open === undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);
  const tappedTrigger = useRef<Element | null>(null);
  const [tapOpen, setTapOpen] = useState(false);

  // Disabled: closed, and it does not open by itself when it is on again.
  if (disabled && (innerOpen || tapOpen)) {
    setInnerOpen(false);
    setTapOpen(false);
  }

  // Opened by a tap: the next tap outside the trigger closes it.
  useEffect(() => {
    if (!tapOpen) return;
    function onPointerDown(event: globalThis.PointerEvent) {
      if (tappedTrigger.current?.contains(event.target as Node)) return;
      setTapOpen(false);
      setInnerOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [tapOpen]);

  const tap: TooltipTapState | null = tapControlled
    ? {
        openFromTap: (trigger) => {
          if (disabled) return;
          tappedTrigger.current = trigger;
          setTapOpen(true);
          setInnerOpen(true);
        },
      }
    : null;

  return (
    <TooltipDescriptionContext.Provider value={descriptionId}>
      <TooltipRepeatsNameContext.Provider value={repeatsTriggerName}>
        <TooltipTapContext.Provider value={tap}>
          <BaseTooltip.Root
            defaultOpen={tapControlled ? undefined : defaultOpen}
            open={tapControlled ? innerOpen : open}
            onOpenChange={(next, details) => {
              if (tapControlled) {
                // A tap-opened tooltip stays until the next tap elsewhere.
                if (!next && tapOpen && details.reason !== "escape-key") return;
                setTapOpen(false);
                setInnerOpen(next);
              }
              onOpenChange?.(next, details);
            }}
            disabled={disabled}
          >
            {children}
          </BaseTooltip.Root>
        </TooltipTapContext.Provider>
      </TooltipRepeatsNameContext.Provider>
    </TooltipDescriptionContext.Provider>
  );
}

/** Attaches tooltip behavior and accessibility attributes to one trigger. */
export function TooltipTrigger({
  render,
  className,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TooltipTriggerProps) {
  const descriptionId = useContext(TooltipDescriptionContext);
  const tap = useContext(TooltipTapContext);
  const repeatsName = useContext(TooltipRepeatsNameContext);
  const descriptionIds = [ariaDescribedBy, repeatsName ? null : descriptionId].filter(Boolean).join(" ");

  return (
    <BaseTooltip.Trigger
      {...props}
      {...(tap != null
        ? {
            closeOnClick: false,
            onPointerUp: (event: PointerEvent<Element>) => {
              props.onPointerUp?.(event as never);
              if (event.pointerType !== "mouse") tap.openFromTap(event.currentTarget);
            },
          }
        : null)}
      render={render}
      className={className}
      aria-describedby={descriptionIds || undefined}
    />
  );
}

/** Portaled, collision-aware tooltip surface. */
export function TooltipContent({
  children,
  side = "top",
  align = "center",
  sideOffset = 6,
  alignOffset,
  collisionBoundary,
  collisionPadding = 8,
  collisionAvoidance = {
    side: "flip",
    align: "shift",
    fallbackAxisSide: "none",
  },
  container,
  arrow = true,
  className,
}: TooltipContentProps) {
  const descriptionId = useContext(TooltipDescriptionContext);
  const repeatsName = useContext(TooltipRepeatsNameContext);
  const layer = useFloatingLayer();

  return (
    <BaseTooltip.Portal container={container ?? layer}>
      <BaseTooltip.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionBoundary={collisionBoundary}
        collisionPadding={collisionPadding}
        collisionAvoidance={collisionAvoidance}
        className={tooltipPositionerClasses}
      >
        <BaseTooltip.Popup
          id={descriptionId ?? undefined}
          role="tooltip"
          aria-hidden={repeatsName || undefined}
          className={cn(tooltipPopupClasses, className)}
        >
          {arrow ? <BaseTooltip.Arrow className={tooltipArrowClasses} /> : null}
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

/** Short, supplemental labels for hover and keyboard focus. */
export const Tooltip = Object.assign(TooltipRoot, {
  Provider: TooltipProvider,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
});
