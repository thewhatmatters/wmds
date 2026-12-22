import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Dropdown } from "../Dropdown/Dropdown";
import { useDropdownMenu } from "../Dropdown/useDropdownMenu";
import { cn } from "../../../lib/cn";
import {
  dropdownMenuPlacement,
  readDropdownViewport,
  type DropdownMenuSide,
} from "../Dropdown/dropdownMenuPosition";
import { measureSelectMenuStyle } from "./selectMenuPosition";
import {
  selectDescriptionClasses,
  selectDisabledLabelClasses,
  selectFieldStackClasses,
  selectLabelClasses,
  selectNativeCaretClasses,
  selectNativeClasses,
  selectRootClasses,
  selectShellClasses,
  selectShellIconClasses,
  selectShellSoftClasses,
  selectTriggerIconClasses,
  selectNativeSoftClasses,
  type SelectAppearance,
  selectShellDisabledClasses,
  selectTriggerCaretOpenClasses,
  selectTriggerCaretRotateClasses,
  selectTriggerCaretSlotClasses,
  selectTriggerInnerClasses,
  selectTriggerLabelClasses,
  selectTriggerFitLabelClasses,
  selectTriggerSizerClasses,
  selectTriggerPlaceholderClasses,
  selectTriggerStartClasses,
  type SelectSize,
} from "./selectStyles";
import { fieldWidthStyle, type FieldWidth } from "../../atoms/Input/fieldWidth";

export type { SelectSize } from "./selectStyles";
export { selectAppearances, selectSizes } from "./selectStyles";
export type { SelectAppearance } from "./selectStyles";

/** Layout-only — width, margin in toolbars and Card headers. */
export type SelectLayoutClassName = string;

export type SelectOption = {
  value: string;
  label: string;
  /** Leading slot — icon, checkbox, swatch (**Dropdown.Item** `start`). */
  start?: ReactNode;
  /** Trailing slot — shortcut, count, checkmark (**Dropdown.Item** `end`). */
  end?: ReactNode;
};

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: SelectSize;
  className?: SelectLayoutClassName;
  id?: string;
  "aria-label"?: string;
  /**
   * Trigger width in characters for short fixed answers (a US state `2ch`); default `full` (Form layout L7).
   */
  width?: FieldWidth;
  /**
   * The trigger's whole width as a CSS length ("8.5rem"), the padding and caret inside it, so a select
   * lines up with **Input** `fieldWidth` fields in a row. A least width, not a cap: when the longest option
   * is wider, the select grows to fit it, so the chosen value is never cut. Wins over `width`; never wider
   * than the container.
   */
  fieldWidth?: string;
  /**
   * Which side of the trigger the list opens on: `bottom` (default) or `top` — above a field near a
   * dialog's footer, so the list doesn't cover its buttons. Either flips to the other side when the list
   * doesn't fit and the other side has more room. The custom listbox only; a `native` select opens the
   * browser's own picker.
   */
  side?: DropdownMenuSide;
  /**
   * The browser's own `<select>` in the WMDS shell (Dropdowns C8): the phone's picker, type-to-jump,
   * autofill, and plain form submit. Default: on when `name` or `autoComplete` is set (a form field),
   * off otherwise (toolbars, filters, menus with icons or counts keep the custom listbox). Native options
   * show text only, so `start` / `end` are dropped.
   */
  native?: boolean;
  /** Form name (turns native mode on by default). */
  name?: string;
  /** e.g. `address-level1` for a State select (turns native mode on by default). */
  autoComplete?: string;
  /** Required in a form: sets `required` on the native select, `aria-required` on the listbox trigger. */
  required?: boolean;
  /**
   * `outline` (default) — the Input pill. `soft` — a filled pill on the muted surface with no border and no
   * chevron (a theme picker in a phone's bottom bar). It is still a listbox trigger (`aria-haspopup`,
   * `aria-expanded`), 44px tall at `md`, with the inset focus ring.
   */
  appearance?: SelectAppearance;
  /**
   * `appearance="icon"` only: the glyph drawn at the centre of the 44px round button (a Lucide icon). The button is
   * named by `aria-label` — say what it picks and, if it helps, the current choice ("Theme: Dark").
   */
  icon?: ReactNode;
  /** Extra ids that describe the trigger (Field passes its description here); joined with `description`. */
  "aria-describedby"?: string;
}

function assertSelectA11y(
  props: Pick<SelectProps, "label" | "aria-label" | "options">,
) {
  if (props.label == null && props["aria-label"] == null) {
    console.warn("[WMDS Select] Provide `label` or `aria-label`.");
  }
  if (props.options.length === 0) {
    console.warn("[WMDS Select] `options` must not be empty.");
  }
}

/** Shell around the characters, per size: side padding, the caret and its gap, and the border. */
const selectWidthChrome: Record<SelectSize, string> = {
  sm: "2.75rem + 2px",
  md: "3rem + 2px",
  lg: "3.5rem + 2px",
};

/** `soft`: side padding only — no chevron, no border. */
const selectSoftWidthChrome: Record<SelectSize, string> = {
  sm: "1.25rem",
  md: "1.5rem",
  lg: "1.875rem",
};

function findOption(options: SelectOption[], value: string | undefined): SelectOption | undefined {
  if (value == null) {
    return undefined;
  }

  return options.find((option) => option.value === value);
}

/**
 * Pill select — Input-matched trigger + floating listbox panel.
 * Compose in forms and Card headers (period filters).
 */
export function Select({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  label,
  description,
  disabled = false,
  size = "md",
  className,
  width = "full",
  fieldWidth,
  side = "bottom",
  native: nativeProp,
  name,
  autoComplete,
  required,
  id: idProp,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  appearance = "outline",
  icon,
}: SelectProps) {
  const generatedId = useId();
  const controlId = idProp ?? generatedId;
  const descriptionId = description != null ? `${controlId}-description` : undefined;
  const describedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(" ") || undefined;
  const shellRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);

  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolledValue;

  assertSelectA11y({ label, "aria-label": ariaLabel, options });

  const selectedOption = findOption(options, value);
  const selectedLabel = selectedOption?.label;
  const menuNode = useRef<HTMLUListElement | null>(null);

  function commitValue(nextValue: string) {
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue);
  }

  function selectValue(nextValue: string) {
    commitValue(nextValue);
    menu.close({ returnFocus: true });
  }

  const menu = useDropdownMenu({
    rows: options,
    triggerRef,
    focus: "trigger",
    initialIndex: options.findIndex((option) => option.value === value),
    measure: () => {
      const shell = shellRef.current;
      if (shell == null) return null;
      // The border (1px a side) is outside scrollHeight.
      const content = menuNode.current != null ? menuNode.current.scrollHeight + 2 : null;
      // Below the trigger, or above it when the list doesn't fit below (a bar fixed to the bottom of a phone).
      return {
        ...measureSelectMenuStyle(shell, options),
        ...dropdownMenuPlacement(shell.getBoundingClientRect(), readDropdownViewport(), content, side),
      };
    },
    onChoose: (index) => {
      const option = options[index];
      if (option != null) selectValue(option.value);
    },
  });

  // Place the list again once its rows are drawn: its height decides above or below.
  const menuOpen = menu.open;
  const reposition = menu.reposition;
  const menuMeasured = menu.menuStyle != null;
  useLayoutEffect(() => {
    if (menuOpen) reposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure when the list is drawn or its rows change, not on every render
  }, [menuOpen, menuMeasured, options.length]);

  const iconOnly = appearance === "icon";
  if (iconOnly && (icon == null || ariaLabel == null || label != null || nativeProp === true)) {
    console.warn('[WMDS Select] `appearance="icon"` takes an `icon` and an `aria-label`, no `label`, and is never `native`.');
  }
  const native = !iconOnly && (nativeProp ?? (name != null || autoComplete != null));
  const soft = appearance === "soft" || iconOnly;
  const shellClasses = iconOnly
    ? selectShellIconClasses
    : soft
      ? selectShellSoftClasses[size]
      : selectShellClasses[size];
  const widthChrome = soft ? selectSoftWidthChrome[size] : selectWidthChrome[size];
  // `fieldWidth` is the least width: the select grows to its longest option so a choice is never cut.
  const widthStyle = iconOnly
    ? undefined
    : fieldWidth != null
      ? { width: "fit-content", minWidth: `min(${fieldWidth}, 100%)`, maxWidth: "100%" }
      : fieldWidthStyle(width, widthChrome);
  if (native && options.some((option) => option.start != null || option.end != null)) {
    console.warn("[WMDS Select] Native options show text only: `start` / `end` are dropped. Pass `native={false}` to keep them.");
  }

  const nativeControl = (
    <div style={widthStyle} className={cn(selectRootClasses, className)}>
      <div className={cn(shellClasses, disabled && selectShellDisabledClasses)}>
        <select
          id={controlId}
          name={name}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-label={label == null ? ariaLabel : undefined}
          aria-describedby={describedBy}
          value={value ?? ""}
          onChange={(event) => commitValue(event.target.value)}
          className={cn(soft ? selectNativeSoftClasses[size] : selectNativeClasses[size], (value == null || value === "") && selectTriggerPlaceholderClasses)}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {soft ? null : (
          <span className={cn(selectTriggerCaretSlotClasses[size], selectNativeCaretClasses[size])} aria-hidden>
            <ChevronDown strokeWidth={2} />
          </span>
        )}
      </div>
    </div>
  );

  const control = native ? nativeControl : (
    <div
      {...menu.rootProps}
      style={widthStyle}
      className={cn(iconOnly ? "relative w-fit" : selectRootClasses, className)}
    >
      <div
        ref={shellRef}
        className={cn(shellClasses, disabled && selectShellDisabledClasses)}
        data-open={menu.open ? "true" : "false"}
      >
        <button
          ref={triggerRef}
          type="button"
          id={controlId}
          role="combobox"
          disabled={disabled}
          aria-label={label == null ? ariaLabel : undefined}
          aria-labelledby={label != null ? `${controlId}-label` : undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          aria-haspopup="listbox"
          {...menu.triggerProps}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
          className={iconOnly ? selectTriggerIconClasses : selectTriggerInnerClasses[size]}
        >
          {iconOnly ? (
            <ButtonIcon size="md">{icon}</ButtonIcon>
          ) : (
          <>
          {/* The selected option's icon before its label, as in its row; the label names it. */}
          {selectedOption?.start != null ? (
            <span className={selectTriggerStartClasses[size]} aria-hidden data-slot="select-trigger-start">
              {selectedOption.start}
            </span>
          ) : null}
          {fieldWidth != null ? (
            <span className={selectTriggerFitLabelClasses}>
              <span className={cn(selectTriggerLabelClasses, selectedLabel == null && selectTriggerPlaceholderClasses)}>
                {selectedLabel ?? placeholder}
              </span>
              {[placeholder, ...options.map((option) => option.label)].map((text, index) =>
                typeof text === "string" ? (
                  <span key={index} aria-hidden data-label={text} className={selectTriggerSizerClasses} />
                ) : null,
              )}
            </span>
          ) : (
            <span
              className={cn(
                selectTriggerLabelClasses,
                selectedLabel == null && selectTriggerPlaceholderClasses,
              )}
            >
              {selectedLabel ?? placeholder}
            </span>
          )}
          {soft ? null : (
            <span className={selectTriggerCaretSlotClasses[size]} aria-hidden>
              <span
                className={cn(
                  selectTriggerCaretRotateClasses,
                  menu.open && selectTriggerCaretOpenClasses,
                )}
              >
                <ChevronDown strokeWidth={2} />
              </span>
            </span>
          )}
          </>
          )}
        </button>
      </div>
      {menu.open && menu.menuStyle != null ? (
        <Dropdown.Menu
          {...menu.menuProps}
          {...{
            ref: (node: HTMLUListElement | null) => {
              menu.menuProps.ref(node);
              menuNode.current = node;
            },
          }}
          data-side={menu.menuStyle.bottom != null ? "top" : "bottom"}
          role="listbox"
          aria-labelledby={controlId}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;

            return (
              <li key={option.value} role="presentation">
                <Dropdown.Item
                  {...menu.rowProps(index)}
                  role="option"
                  aria-selected={isSelected}
                  selected={isSelected}
                  truncate={false}
                  start={option.start}
                  end={option.end}
                  // Keep focus on the trigger: it owns the keyboard and names the active option.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    selectValue(option.value);
                  }}
                >
                  {option.label}
                </Dropdown.Item>
              </li>
            );
          })}
        </Dropdown.Menu>
      ) : null}
    </div>
  );

  if (label == null && description == null) {
    return control;
  }

  return (
    <div className={selectFieldStackClasses}>
      {label != null ? (
        <label
          id={`${controlId}-label`}
          htmlFor={controlId}
          className={cn(selectLabelClasses, disabled && selectDisabledLabelClasses)}
        >
          {label}
        </label>
      ) : null}
      {/* Labels and placeholders F8: the hint sits between the label and the trigger. */}
      {description != null ? (
        <p id={descriptionId} className={selectDescriptionClasses}>
          {description}
        </p>
      ) : null}
      {control}
    </div>
  );
}
