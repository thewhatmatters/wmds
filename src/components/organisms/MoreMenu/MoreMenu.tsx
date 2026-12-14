import { cloneElement, useId, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { EllipsisVertical } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { IconButton, type IconButtonSize } from "../../atoms/IconButton/IconButton";
import { iconButtonExpandedStyle } from "../../atoms/IconButton/iconButtonStyles";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import {
  measureDropdownMenuContentWidth,
  measureDropdownMenuStyle,
  type DropdownMenuMeasureRow,
} from "../../molecules/Dropdown/dropdownMenuPosition";
import { useDropdownMenu } from "../../molecules/Dropdown/useDropdownMenu";
import { cn } from "../../../lib/cn";
import {
  moreMenuAvatarTriggerClasses,
  moreMenuHeaderClasses,
  moreMenuHeaderDescriptionClasses,
  moreMenuHeaderTitleClasses,
  moreMenuMaxWidthPx,
  moreMenuRootClasses,
} from "./moreMenuStyles";

export type MoreMenuItem = {
  /** Stable action id — passed to `onAction`. */
  id: string;
  label: string;
  start?: ReactNode;
  end?: ReactNode;
  disabled?: boolean;
  /** Makes the row a link (`a`) — Account, Open kit. Choosing it closes the menu; `onAction` still runs. */
  href?: string;
  /** With `href` (or `render`): opens a new tab, safe `rel`, and "(opens in a new tab)" is spoken. */
  newTab?: boolean;
  /** Composes the row onto the app's router link — `render={<Link href="/account" />}`. */
  render?: ReactElement;
};

/** `avatar` — the trigger is the person's **Avatar** (photo or initials) in a 40px circle. */
export interface MoreMenuAvatar {
  name: string;
  src?: string;
}

/** `header` — who the menu is for, above the rows: not a row, not focusable; both lines truncate. */
export interface MoreMenuHeader {
  /** The person's name. */
  title: string;
  /** A second line — the handle. */
  description?: string;
}

/** Layout-only — margin in Card header clusters. */
export type MoreMenuLayoutClassName = string;

export interface MoreMenuProps {
  /** Accessible name for the trigger (and the menu) — "More market actions", or "Account menu" with `avatar`. */
  "aria-label": string;
  items: MoreMenuItem[];
  onAction?: (id: string) => void;
  /** Toolbar size — default **`sm`** (cluster md); use **`xs`** beside **SegmentedControl** / **Chip** `sm`. */
  size?: IconButtonSize;
  disabled?: boolean;
  /**
   * The trigger is this person's **Avatar** in a 40px circle (a 44px tap area on touch screens) in place
   * of the kebab — an account menu in a top bar. `size` is ignored.
   */
  avatar?: MoreMenuAvatar;
  /** Name and handle above the rows — read as the menu's description, never focused. */
  header?: MoreMenuHeader;
  className?: MoreMenuLayoutClassName;
}

function assertMoreMenuA11y(props: Pick<MoreMenuProps, "aria-label" | "items">) {
  if (props.items.length === 0) {
    console.warn("[WMDS MoreMenu] `items` must not be empty.");
  }
}

function toMeasureRows(items: MoreMenuItem[]): DropdownMenuMeasureRow[] {
  return items.map((item) => ({
    label: item.label,
    start: item.start,
    end: item.end,
  }));
}

/** The header's lines are measured as rows, plus room for the title's medium weight. */
const headerWeightSlackPx = 12;

/**
 * The menu fits its rows and its header, up to {@link moreMenuMaxWidthPx} (a longer name truncates). Its
 * end edge stays on the trigger's while the window allows, and it never leaves the window.
 */
function fitMenuWidth(style: CSSProperties, header: MoreMenuHeader | undefined): CSSProperties {
  if (typeof style.width !== "number" || typeof style.left !== "number") return style;
  const headerRows = header == null ? [] : [header.title, header.description ?? ""].map((label) => ({ label }));
  const headerWidth = header == null ? 0 : measureDropdownMenuContentWidth(headerRows) + headerWeightSlackPx;
  const width = Math.min(Math.max(style.width, headerWidth), moreMenuMaxWidthPx);
  const right = style.left + style.width;
  const margin = 8;
  const left = Math.min(Math.max(right - width, margin), Math.max(window.innerWidth - margin - width, margin));
  return { ...style, left, width, minWidth: width };
}

/** A link row: `href` (with `newTab`), or the app's router link in `render`. */
function linkRender(item: MoreMenuItem): ReactElement | undefined {
  const tab = item.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};
  if (item.render != null) return cloneElement(item.render, tab);
  if (item.href != null) return <a href={item.href} {...tab} />;
  return undefined;
}

/**
 * Kebab **IconButton** + floating action menu — composes **Dropdown.Menu** / **Dropdown.Item**.
 * Card header `end` slot pattern; menu right-aligns to the trigger (`align="end"`).
 */
export function MoreMenu({
  "aria-label": ariaLabel,
  items,
  onAction,
  size = "sm",
  disabled = false,
  avatar,
  header,
  className,
}: MoreMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headerId = useId();

  assertMoreMenuA11y({ "aria-label": ariaLabel, items });

  const menu = useDropdownMenu({
    rows: items,
    triggerRef,
    focus: "items",
    measure: () =>
      triggerRef.current == null
        ? null
        : fitMenuWidth(
            measureDropdownMenuStyle(triggerRef.current, toMeasureRows(items), {
              align: "end",
              widthMode: "content",
            }),
            header,
          ),
  });

  function runAction(item: MoreMenuItem) {
    if (item.disabled) return;
    // A link navigates (or opens a tab): focus stays with the page, not back on the trigger.
    const link = item.href != null || item.render != null;
    menu.close({ returnFocus: !link });
    onAction?.(item.id);
  }

  const triggerAria = {
    "aria-label": ariaLabel,
    "aria-haspopup": "menu" as const,
    "aria-expanded": menu.triggerProps["aria-expanded"],
    "aria-controls": menu.triggerProps["aria-controls"],
  };

  return (
    <div {...menu.rootProps} className={cn(moreMenuRootClasses, className)}>
      {avatar != null ? (
        <button
          ref={triggerRef}
          type="button"
          {...triggerAria}
          aria-disabled={disabled || undefined}
          className={moreMenuAvatarTriggerClasses}
          style={menu.open ? iconButtonExpandedStyle : undefined}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        >
          {/* The button's name is `aria-label`; the picture would only repeat the person's name. */}
          <span aria-hidden className="contents">
            <Avatar name={avatar.name} src={avatar.src} size="md" />
          </span>
        </button>
      ) : (
        <IconButton
          ref={triggerRef}
          size={size}
          role="ghost"
          icon={<EllipsisVertical strokeWidth={2} />}
          {...triggerAria}
          disabled={disabled}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        />
      )}
      {menu.open && menu.menuStyle != null ? (
        <Dropdown.Menu
          {...menu.menuProps}
          role="menu"
          aria-label={ariaLabel}
          aria-describedby={header != null ? headerId : undefined}
        >
          {header != null ? (
            <li role="none" id={headerId} className={moreMenuHeaderClasses}>
              <span className={moreMenuHeaderTitleClasses} title={header.title}>
                {header.title}
              </span>
              {header.description != null ? (
                <span className={moreMenuHeaderDescriptionClasses} title={header.description}>
                  {header.description}
                </span>
              ) : null}
            </li>
          ) : null}
          {items.map((item, index) => (
            <li key={item.id} role="presentation">
              <Dropdown.Item
                {...menu.rowProps(index)}
                role="menuitem"
                truncate={false}
                disabled={item.disabled}
                start={item.start}
                end={item.end}
                render={linkRender(item)}
                onClick={() => runAction(item)}
              >
                {item.label}
                {item.newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
              </Dropdown.Item>
            </li>
          ))}
        </Dropdown.Menu>
      ) : null}
    </div>
  );
}
