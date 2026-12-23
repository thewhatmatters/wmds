import { cloneElement, useId, useLayoutEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, EllipsisVertical } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { Button } from "../../atoms/Button/Button";
import { IconButton, type IconButtonSize } from "../../atoms/IconButton/IconButton";
import { iconButtonExpandedStyle } from "../../atoms/IconButton/iconButtonStyles";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import {
  dropdownMenuPlacement,
  dropdownMenuViewportMarginPx,
  measureDropdownMenuContentWidth,
  measureDropdownMenuStyle,
  readDropdownViewport,
  type DropdownMenuMeasureRow,
} from "../../molecules/Dropdown/dropdownMenuPosition";
import { useDropdownMenu } from "../../molecules/Dropdown/useDropdownMenu";
import { cn } from "../../../lib/cn";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import {
  moreMenuAvatarFillClasses,
  moreMenuAvatarTriggerClasses,
  moreMenuHeaderClasses,
  moreMenuHeaderDescriptionClasses,
  moreMenuHeaderTitleClasses,
  moreMenuMaxWidthPx,
  moreMenuRootClasses,
  moreMenuLinkTriggerClasses,
  moreMenuTextTriggerChevronClasses,
  moreMenuTextTriggerLabelClasses,
} from "./moreMenuStyles";

export const moreMenuTriggers = ["kebab", "text"] as const;

/** `kebab` (default) — the three-dot **IconButton**; `text` — a ghost **Button** with the `label` and a chevron. */
export type MoreMenuTrigger = (typeof moreMenuTriggers)[number];

export const moreMenuTriggerAppearances = ["pill", "link"] as const;

/** `trigger="text"`: `pill` (default) — the ghost pill with a chevron; `link` — plain underlined words. */
export type MoreMenuTriggerAppearance = (typeof moreMenuTriggerAppearances)[number];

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
  /**
   * The current choice of a single-choice menu (a sort): a check at the row's end. When any row sets it,
   * every row is a `menuitemradio` with `aria-checked`, so the current choice is spoken.
   */
  selected?: boolean;
};

/** `avatar` — the trigger is the person's **Avatar** (photo or initials) filling a 44px circle. */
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
  /**
   * Accessible name for the trigger (and the menu) — "More market actions", or "Account menu" with `avatar`.
   * With `trigger="text"` it names the menu only ("Sort posts"); the button is named by its visible `label`.
   */
  "aria-label": string;
  items: MoreMenuItem[];
  onAction?: (id: string) => void;
  /** Toolbar size — default **`sm`** (cluster md); use **`xs`** beside **SegmentedControl** / **Chip** `sm`. */
  size?: IconButtonSize;
  disabled?: boolean;
  /**
   * The trigger is this person's **Avatar**, filling a 44px circle, in place
   * of the kebab — an account menu in a top bar. `size` is ignored.
   */
  avatar?: MoreMenuAvatar;
  /** Name and handle above the rows — read as the menu's description, never focused. */
  header?: MoreMenuHeader;
  /**
   * `kebab` (default) or `text` — a ghost **Button** (44px tall, `size="md"`) showing `label` and a chevron,
   * for a choice shown in words: "Sorted by Reach". The menu, keys and focus are the same. `size` is ignored.
   */
  trigger?: MoreMenuTrigger;
  /** The visible words of a `trigger="text"` button — "Sorted by Reach". It is the button's name. */
  label?: string;
  /**
   * `trigger="text"` only: `pill` (default) — the ghost pill with a chevron; `link` — plain underlined words with
   * no fill and no chevron, 44px tall, with the link focus ring (a sort line over a list). Same menu either way.
   */
  triggerAppearance?: MoreMenuTriggerAppearance;
  className?: MoreMenuLayoutClassName;
}

function assertMoreMenuA11y(props: Pick<MoreMenuProps, "aria-label" | "items" | "trigger" | "label" | "avatar">) {
  if (props.items.length === 0) {
    console.warn("[WMDS MoreMenu] `items` must not be empty.");
  }
  if (props.trigger === "text" && !props.label) {
    console.warn('[WMDS MoreMenu] `trigger="text"` needs a `label`.');
  }
  if (props.trigger === "text" && props.avatar != null) {
    console.warn('[WMDS MoreMenu] `trigger="text"` and `avatar` are mutually exclusive.');
  }
}

/** `list` is the menu once it is drawn: its slots are then measured (an **Avatar** is wider than an icon). */
function toMeasureRows(items: MoreMenuItem[], list: HTMLElement | null): DropdownMenuMeasureRow[] {
  // A single-choice menu reserves the check's end slot on every row, so the menu does not change width.
  const choice = items.some((item) => item.selected !== undefined);
  const drawn = list?.querySelectorAll<HTMLElement>(":scope > [role=presentation] > *");
  return items.map((item, index) => ({
    label: item.label,
    start: item.start,
    end: item.end,
    selectionCheck: choice,
    startWidth: drawn?.[index]?.firstElementChild?.getBoundingClientRect().width,
    // The chosen row draws its tick in place of `end`.
    endWidth: item.selected ? undefined : drawn?.[index]?.lastElementChild?.getBoundingClientRect().width,
  }));
}

/** The header's lines are measured as rows, plus room for the title's medium weight. */
const headerWeightSlackPx = 12;

/**
 * The menu fits its rows, up to the window's edges, and its header up to {@link moreMenuMaxWidthPx} (a longer
 * name truncates). Its end edge stays on the trigger's while the window allows, and it never leaves the window.
 */
function fitMenuWidth(style: CSSProperties, header: MoreMenuHeader | undefined): CSSProperties {
  if (typeof style.width !== "number" || typeof style.left !== "number") return style;
  const headerRows = header == null ? [] : [header.title, header.description ?? ""].map((label) => ({ label }));
  const headerWidth = header == null ? 0 : measureDropdownMenuContentWidth(headerRows) + headerWeightSlackPx;
  const margin = dropdownMenuViewportMarginPx;
  const room = document.documentElement.clientWidth - 2 * margin;
  const width = Math.max(style.width, Math.min(headerWidth, moreMenuMaxWidthPx, room));
  const right = style.left + style.width;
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
  trigger = "kebab",
  label,
  triggerAppearance = "pill",
  className,
}: MoreMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headerId = useId();

  assertMoreMenuA11y({ "aria-label": ariaLabel, items, trigger, label, avatar });

  const listNode = useRef<HTMLElement | null>(null);
  const layer = useFloatingLayer();
  const menu = useDropdownMenu({
    rows: items,
    triggerRef,
    focus: "items",
    measure: () => {
      if (triggerRef.current == null) return null;
      // The border (1px a side) is outside the list's scrollHeight.
      const content = listNode.current != null ? listNode.current.scrollHeight + 2 : null;
      return {
        ...fitMenuWidth(
          measureDropdownMenuStyle(triggerRef.current, toMeasureRows(items, listNode.current), {
            align: "end",
            widthMode: "content",
          }),
          header,
        ),
        // Below the trigger, or above it when it doesn't fit below and there is more room above.
        ...dropdownMenuPlacement(triggerRef.current.getBoundingClientRect(), readDropdownViewport(), content),
      };
    },
  });

  // Place the menu again once its rows are drawn: their height decides above or below.
  const menuOpen = menu.open;
  const reposition = menu.reposition;
  const measured = menu.menuStyle != null;
  useLayoutEffect(() => {
    if (menuOpen && measured) reposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per open, after the first draw
  }, [menuOpen, measured]);

  /** A single-choice menu: some row says whether it is the current choice. */
  const choice = items.some((item) => item.selected !== undefined);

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
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        >
          {/* The button's name is `aria-label`; the picture would only repeat the person's name. */}
          <span aria-hidden className={moreMenuAvatarFillClasses}>
            <Avatar name={avatar.name} src={avatar.src} size="md" />
          </span>
        </button>
      ) : trigger === "text" && triggerAppearance === "link" ? (
        <button
          ref={triggerRef}
          type="button"
          {...triggerAria}
          // The visible words name the button (the menu keeps `aria-label`).
          aria-label={undefined}
          aria-disabled={disabled || undefined}
          className={moreMenuLinkTriggerClasses}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        >
          {label}
        </button>
      ) : trigger === "text" ? (
        <Button
          ref={triggerRef}
          role="ghost"
          size="md"
          {...triggerAria}
          // The visible words name the button (the menu keeps `aria-label`).
          aria-label={undefined}
          disabled={disabled}
          style={menu.open ? iconButtonExpandedStyle : undefined}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        >
          <span className={moreMenuTextTriggerLabelClasses}>
            {label}
            <ChevronDown className={moreMenuTextTriggerChevronClasses} strokeWidth={2} aria-hidden />
          </span>
        </Button>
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
      {menu.open && menu.menuStyle != null
        ? // In a portal (the open overlay, else the body): inside a Popover's moved panel a fixed menu would be
          // placed from the panel, not the screen.
          createPortal(
        <Dropdown.Menu
          {...menu.menuProps}
          {...{
            ref: (node: HTMLElement | null) => {
              menu.menuProps.ref(node);
              listNode.current = node;
            },
          }}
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
                role={choice ? "menuitemradio" : "menuitem"}
                aria-checked={choice ? item.selected === true : undefined}
                selected={item.selected === true}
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
        </Dropdown.Menu>,
          layer ?? document.body,
        )
        : null}
    </div>
  );
}
