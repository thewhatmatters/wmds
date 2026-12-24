import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type Ref } from "react";
import { cn } from "../../../lib/cn";
import {
  sliderControlClasses,
  sliderFillClasses,
  sliderRailClasses,
  sliderRootClasses,
  sliderThumbClasses,
  sliderTravelClasses,
} from "./sliderStyles";

/** Layout-only — width, margin, grid placement. */
export type SliderLayoutClassName = string;

export interface SliderProps {
  /** The value, when the app holds it. */
  value?: number;
  /** The first value, when the slider holds it. Default `min`. */
  defaultValue?: number;
  /** Default `0`. */
  min?: number;
  /** Default `100`. */
  max?: number;
  /** The grain of a drag or a press. Default `1`. */
  step?: number;
  /** What an arrow key moves, when that should be more than the grain of a drag. Default `step`. */
  keyStep?: number;
  /** What Page Up, Page Down and Shift with an arrow move. Default ten times `keyStep`. */
  largeStep?: number;
  /** Every change, also while dragging. */
  onValueChange?: (value: number) => void;
  /** Once, when a drag, a press or a tap that changed the value ends (also when the system cancels it), and after each key. */
  onValueCommit?: (value: number) => void;
  /** What screen readers say for the value: "0:12 of 0:48". Default: the number. */
  valueText?: string | ((value: number) => string);
  /** Takes no input and leaves the tab order. */
  disabled?: boolean;
  /** Its name in a form. */
  name?: string;
  /** Name for screen readers. Pass this or `aria-labelledby`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  /** The range input inside, which takes the focus. */
  inputRef?: Ref<HTMLInputElement>;
  id?: string;
  className?: SliderLayoutClassName;
}

/**
 * With no range (`min` equal to `max`) Base UI has no place for the thumb and hides it as it would hide text. This puts
 * it at the start.
 */
const thumbAtStart: CSSProperties = {
  position: "absolute",
  insetInlineStart: 0,
  top: "50%",
  left: undefined,
  width: undefined,
  height: undefined,
  margin: undefined,
  overflow: undefined,
  clipPath: undefined,
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * One value on a thin track: mouse, finger and keyboard. Tells every change while dragging and the last one once at
 * the end. The thumb is 12px; the whole 44px height takes a press.
 */
export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value: valueProp,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    keyStep = step,
    largeStep = keyStep * 10,
    onValueChange,
    onValueCommit,
    valueText,
    disabled = false,
    name,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    inputRef,
    id,
    className,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
  const [ownValue, setOwnValue] = useState(defaultValue ?? min);
  const value = clamp(valueProp ?? ownValue, min, max);
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const lastValue = useRef(value);

  // Base UI takes the direction from a provider, which apps don't set: read it from the page. The marks are placed
  // with logical properties and need no script.
  const [rtl, setRtl] = useState(false);
  const readDirection = () => {
    if (rootRef.current != null) setRtl(getComputedStyle(rootRef.current).direction === "rtl");
  };
  useLayoutEffect(readDirection, []);

  // A finger sends `pointerdown` and then `touchstart` at the same place. Base UI starts over at the second, sees no new
  // value, and forgets that the first one changed it: a tap without a move never gets its end. So the end is told here,
  // once, whoever notices it first: Base UI, or the pointer going up or being cancelled.
  const untold = useRef(false);
  const tellEnd = () => {
    if (!untold.current) return;
    untold.current = false;
    onValueCommit?.(lastValue.current);
  };

  // Base UI ends a drag on `pointerup` only. A cancelled pointer (a system gesture, a call) never sends one, and the
  // app would wait for the end of a drag that is over.
  const endCancelledDrag = (event: PointerEvent<HTMLDivElement>) => {
    tellEnd();
    const { pointerId, clientX, clientY } = event;
    event.currentTarget.ownerDocument.dispatchEvent(new window.PointerEvent("pointerup", { pointerId, clientX, clientY }));
  };

  return (
    <DirectionProvider direction={rtl ? "rtl" : "ltr"}>
      <BaseSlider.Root
        ref={rootRef}
        id={id}
        value={value}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        disabled={disabled}
        name={name}
        onValueChange={(next, { reason, event }) => {
          let changed = next;
          // One `step` serves both the drag and the arrows in Base UI; the arrows get their own here.
          if (reason === "keyboard" && "key" in event && String(event.key).startsWith("Arrow") && !(event as KeyboardEvent).shiftKey) {
            changed = clamp(Number((value + Math.sign(next - value) * keyStep).toFixed(6)), min, max);
          }
          lastValue.current = changed;
          untold.current = true;
          setOwnValue(changed);
          onValueChange?.(changed);
        }}
        onValueCommitted={tellEnd}
        // Again before each use, in case the page has turned since.
        onPointerEnter={readDirection}
        onFocus={readDirection}
        className={cn(sliderRootClasses, className)}
      >
        <BaseSlider.Control
          className={sliderControlClasses}
          onPointerUp={tellEnd}
          onPointerCancel={endCancelledDrag}
        >
          <span className={sliderTravelClasses}>
            <span className={sliderRailClasses} data-slot="track" aria-hidden />
            <span className={sliderFillClasses} style={{ width: `calc(${percent}% + 6px)` }} data-slot="fill" aria-hidden />
            <BaseSlider.Thumb
              className={sliderThumbClasses}
              style={{ ...(max > min ? null : thumbAtStart), translate: "0 -50%" }}
              inputRef={inputRef}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={ariaDescribedBy}
              getAriaValueText={
                valueText == null ? undefined : (_formatted, current) => (typeof valueText === "string" ? valueText : valueText(current))
              }
              data-slot="thumb"
            />
          </span>
        </BaseSlider.Control>
      </BaseSlider.Root>
    </DirectionProvider>
  );
});
