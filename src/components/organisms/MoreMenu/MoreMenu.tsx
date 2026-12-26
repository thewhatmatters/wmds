import { cloneElement, Fragment, useId, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, EllipsisVertical } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { Button } from "../../atoms/Button/Button";
import { IconButton, type IconButtonSize } from "../../atoms/IconButton/IconButton";
import { iconButtonExpandedStyle } from "../../atoms/IconButton/iconButtonStyles";
import { DisabledReason } from "../../atoms/Tooltip/DisabledReason";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import { dropdownMenuOffsetPx } from "../../molecules/Dropdown/dropdownStyles";
import {
  dropdownMenuPlacement,
  dropdownMenuViewportMarginPx,
  measureDropdownMenuContentWidth,
  measureDropdownMenuStyle,
  readDropdownViewport,
  type DropdownMenuMeasureRow,
  type DropdownViewport,
} from "../../molecules/Dropdown/dropdownMenuPosition";
import { useDropdownMenu } from "../../molecules/Dropdown/useDropdownMenu";
import { cn } from "../../../lib/cn";
import { useFloatingLayer } from "../../../lib/floatingLayer";
import { breaksAmongWords, longWordBreaks } from "../../../lib/longWordBreaks";
import { useFit } from "../../../lib/useFit";
import {
  moreMenuAvatarFillClasses,
  moreMenuAvatarTriggerClasses,
  moreMenuGroupClasses,
  moreMenuGroupLabelClasses,
  moreMenuGroupLineClasses,
  moreMenuGroupsMinWidthRem,
  moreMenuGroupStartClasses,
  moreMenuHeaderClasses,
  moreMenuHeaderDescriptionClasses,
  moreMenuHeaderTitleClasses,
  moreMenuMaxWidthPx,
  moreMenuNamedLabelClasses,
  moreMenuNamedLabelMinRem,
  moreMenuNamedPictureClasses,
  moreMenuNamedRootClasses,
  moreMenuNamedTriggerClasses,
  moreMenuNamedWordsClasses,
  moreMenuPlainWrapClasses,
  moreMenuPlainWrapRowClasses,
  moreMenuReasonRowClasses,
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
  /** A second line under the label — "Stopped updating. Reconnect it in Account." It wraps, and is read with the label. */
  description?: string;
  start?: ReactNode;
  end?: ReactNode;
  disabled?: boolean;
  /**
   * Why the row is `disabled`: a **Tooltip** on it (hover, keyboard focus, a tap), and read with it. The arrows then
   * stop on the row (`aria-disabled`), and Enter, a click or a tap leaves the menu open. Without it a disabled row is
   * skipped. Pass it all the time: it shows only while `disabled`.
   */
  disabledReason?: ReactNode;
  /** Makes the row a link (`a`) — Account, Open kit. Choosing it closes the menu; `onAction` still runs. */
  href?: string;
  /** With `href` (or `render`): opens a new tab, safe `rel`, and "(opens in a new tab)" is spoken. */
  newTab?: boolean;
  /** Composes the row onto the app's router link — `render={<Link href="/account" />}`. */
  render?: ReactElement;
  /**
   * The current choice of a single-choice menu (a sort): a check at the row's end. When any row sets it,
   * every row is a `menuitemradio` with `aria-checked`, so the current choice is spoken.
   * In `groups` it is per row: a row with `selected` (`true` or `false`) is a choice, one without it is an action.
   */
  selected?: boolean;
};

/** `groups` — rows that belong together, with a line between one group and the next. */
export interface MoreMenuGroup {
  /** A small line over the rows that names the group — "Instagram accounts". Not a row. */
  label?: string;
  items: MoreMenuItem[];
}

/** `avatar` — the trigger is the person's **Avatar** (photo or initials) filling a 44px circle. */
export interface MoreMenuAvatar {
  name: string;
  src?: string;
  /**
   * Words beside the picture, with an arrow — "@demo", the account that is open. Cut with "…" when there is little
   * room, and gone when there is less, so `aria-label` must hold them whole ("Account menu, @demo").
   */
  label?: string;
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
  /** The rows. Pass this or `groups`. */
  items?: MoreMenuItem[];
  /**
   * The rows in groups, a line between them, in place of `items`. Choices and actions may stand in one menu, and in
   * one group: accounts to pick from, then "Add account". Every `id` is unique in the menu.
   */
  groups?: MoreMenuGroup[];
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

function assertMoreMenuA11y(
  props: Pick<MoreMenuProps, "aria-label" | "items" | "groups" | "trigger" | "label" | "avatar">,
) {
  if (props.items != null && props.groups != null) {
    console.warn("[WMDS MoreMenu] `items` and `groups` are mutually exclusive; `groups` is used.");
  }
  if ((props.groups?.flatMap((group) => group.items) ?? props.items ?? []).length === 0) {
    console.warn("[WMDS MoreMenu] `items` must not be empty.");
  }
  if (props.avatar?.label != null && !props["aria-label"].includes(props.avatar.label)) {
    console.warn("[WMDS MoreMenu] `aria-label` must include `avatar.label`: the words are cut when there is no room.");
  }
  if (props.trigger === "text" && !props.label) {
    console.warn('[WMDS MoreMenu] `trigger="text"` needs a `label`.');
  }
  if (props.trigger === "text" && props.avatar != null) {
    console.warn('[WMDS MoreMenu] `trigger="text"` and `avatar` are mutually exclusive.');
  }
}

/** `list` is the menu once it is drawn: its slots are then measured (an **Avatar** is wider than an icon). */
function toMeasureRows(
  items: MoreMenuItem[],
  isChoice: (item: MoreMenuItem) => boolean,
  list: HTMLElement | null,
): DropdownMenuMeasureRow[] {
  const drawn = list?.querySelectorAll<HTMLElement>("[role^=menuitem]");
  return items.map((item, index) => ({
    label: item.label,
    start: item.start,
    end: item.end,
    // A choice reserves the check's end slot, picked or not, so the menu does not change width.
    selectionCheck: isChoice(item),
    startWidth: drawn?.[index]?.firstElementChild?.getBoundingClientRect().width,
    // The chosen row draws its tick in place of `end`.
    endWidth: item.selected ? undefined : drawn?.[index]?.lastElementChild?.getBoundingClientRect().width,
  }));
}

/** The header's lines are measured as rows, plus room for the title's medium weight. */
const headerWeightSlackPx = 12;

/**
 * The menu fits its rows, up to the window's edges, and its header up to {@link moreMenuMaxWidthPx} (a longer
 * name truncates); `least` is the width it has at any rate. Its end edge stays on the trigger's while the window allows, and it never leaves the window.
 */
function fitMenuWidth(style: CSSProperties, header: MoreMenuHeader | undefined, least: number): CSSProperties {
  if (typeof style.width !== "number" || typeof style.left !== "number") return style;
  const headerRows = header == null ? [] : [header.title, header.description ?? ""].map((label) => ({ label }));
  const headerWidth = header == null ? 0 : measureDropdownMenuContentWidth(headerRows) + headerWeightSlackPx;
  const margin = dropdownMenuViewportMarginPx;
  const room = document.documentElement.clientWidth - 2 * margin;
  const width = Math.max(style.width, Math.min(headerWidth, moreMenuMaxWidthPx, room), Math.min(least, room));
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

/** The menu's rows, as `top` and `height` (px) in the list's own content, wherever it is scrolled to. */
function rowBoxes(list: HTMLElement) {
  const origin = list.getBoundingClientRect().top - list.scrollTop;
  return [...list.querySelectorAll('[role^="menuitem"]')].map((row) => {
    const box = row.getBoundingClientRect();
    return { top: box.top - origin, height: box.height };
  });
}

/**
 * A menu that is taller than its room ends in the middle of a row, so the cut shows that there is more. Where the room
 * is too low for one whole row it covers its trigger instead, inside the window.
 */
function cutThroughRow(
  placement: CSSProperties,
  anchor: DOMRect,
  viewport: DropdownViewport,
  list: HTMLElement | null,
): CSSProperties {
  if (list == null || list.scrollHeight + 2 <= Number(placement.maxHeight)) return placement;
  const above = placement.bottom != null;
  // The real room: `maxHeight` never goes under about two rows, also where there is less.
  const room = Math.floor(
    (above ? anchor.top - viewport.top : viewport.bottom - anchor.bottom) -
      dropdownMenuOffsetPx -
      dropdownMenuViewportMarginPx,
  );
  const rows = rowBoxes(list);
  if (rows.length === 0) return placement;
  // The panel's border is 1px a side; the list's own padding keeps a row off the edge.
  const pad = Number.parseFloat(getComputedStyle(list).paddingTop) || 0;
  const tallest = Math.max(...rows.map((row) => row.height));
  const oneRow = Math.ceil(Math.max(rows[0].top + rows[0].height, tallest + pad) + pad + 2);
  const middles = rows
    .slice(1)
    .map((row) => 1 + row.top + row.height / 2)
    .filter((middle) => middle >= oneRow);
  if (room < oneRow) {
    const whole = Math.floor(viewport.bottom - viewport.top - 2 * dropdownMenuViewportMarginPx);
    const height = middles.length > 0 && middles[0] <= whole ? middles[0] : Math.min(oneRow, whole);
    const top = above
      ? viewport.top + dropdownMenuViewportMarginPx
      : viewport.bottom - dropdownMenuViewportMarginPx - height;
    return { ...placement, top, bottom: "auto", maxHeight: height };
  }
  const cut = middles.filter((middle) => middle <= room).pop();
  return cut == null ? placement : { ...placement, maxHeight: cut };
}

/** Where the list scrolls to on opening: the row whole, the edge through the middle of the one after it. */
function scrollToRow(list: HTMLElement, index: number): number {
  const rows = rowBoxes(list);
  const row = rows[index];
  if (row == null || row.top + row.height <= list.clientHeight) return 0;
  const next = rows[index + 1];
  const end = next != null ? next.top + next.height / 2 - list.clientHeight : list.scrollHeight;
  return Math.min(end, row.top);
}

/** The page's text size (px): 16 unless the reader has made it larger. */
const rootFontSize = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

interface NamedAvatarTriggerProps extends ComponentPropsWithoutRef<"button"> {
  avatar: MoreMenuAvatar & { label: string };
  buttonRef: RefObject<HTMLButtonElement | null>;
}

/** `avatar.label` — the picture, the name and an arrow in one button. */
function NamedAvatarTrigger({ avatar, buttonRef, ...props }: NamedAvatarTriggerProps) {
  const labelRef = useRef<HTMLSpanElement>(null);
  useFit(buttonRef, () => {
    const name = labelRef.current;
    if (name == null || name.scrollWidth <= name.clientWidth) return null;
    return name.clientWidth < moreMenuNamedLabelMinRem * rootFontSize() ? "picture" : null;
  });
  return (
    <button ref={buttonRef} type="button" {...props} className={moreMenuNamedTriggerClasses}>
      <span aria-hidden className={moreMenuNamedPictureClasses}>
        <span className={moreMenuAvatarFillClasses}>
          <Avatar name={avatar.name} src={avatar.src} size="md" />
        </span>
      </span>
      <span className={moreMenuNamedWordsClasses}>
        <span ref={labelRef} className={moreMenuNamedLabelClasses}>
          {avatar.label}
        </span>
        <ChevronDown className={moreMenuTextTriggerChevronClasses} strokeWidth={2} aria-hidden />
      </span>
    </button>
  );
}

/**
 * Kebab **IconButton** + floating action menu — composes **Dropdown.Menu** / **Dropdown.Item**.
 * Card header `end` slot pattern; menu right-aligns to the trigger (`align="end"`).
 */
export function MoreMenu({
  "aria-label": ariaLabel,
  items: flatItems,
  groups,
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
  const reasonId = useId();
  const groupId = useId();

  assertMoreMenuA11y({ "aria-label": ariaLabel, items: flatItems, groups, trigger, label, avatar });

  /** Every row in order, whatever its group: the arrows and type-ahead go through them all. */
  const items = groups?.flatMap((group) => group.items) ?? flatItems ?? [];
  /** Without groups, one row that says whether it is the current choice makes every row a choice. */
  const allChoices = groups == null && items.some((item) => item.selected !== undefined);
  const isChoice = (item: MoreMenuItem) => allChoices || item.selected !== undefined;

  /** The current choice, where the menu opens: Enter twice on the button changes nothing. */
  const checkedIndex = items.findIndex(
    (item) => item.selected === true && (item.disabled !== true || item.disabledReason != null),
  );

  const listNode = useRef<HTMLElement | null>(null);
  const layer = useFloatingLayer();
  const menu = useDropdownMenu({
    // A row that says why it is disabled is a stop like any other.
    rows: items.map((item) => ({
      label: item.label,
      disabled: item.disabled === true && item.disabledReason == null,
    })),
    triggerRef,
    focus: "items",
    initialIndex: checkedIndex >= 0 ? checkedIndex : undefined,
    measure: () => {
      if (triggerRef.current == null) return null;
      // The border (1px a side) is outside the list's scrollHeight.
      const content = listNode.current != null ? listNode.current.scrollHeight + 2 : null;
      const viewport = readDropdownViewport();
      const anchor = triggerRef.current.getBoundingClientRect();
      return {
        ...fitMenuWidth(
          measureDropdownMenuStyle(triggerRef.current, toMeasureRows(items, isChoice, listNode.current), {
            align: "end",
            widthMode: "content",
          }),
          header,
          groups != null ? moreMenuGroupsMinWidthRem * rootFontSize() : 0,
        ),
        // Below the trigger, or above it when it doesn't fit below and there is more room above. As tall as its rows
        // while the window has the room: an action out of sight is an action nobody knows of.
        ...cutThroughRow(
          dropdownMenuPlacement(
            anchor,
            viewport,
            content,
            "bottom",
            undefined,
            Number.POSITIVE_INFINITY,
          ),
          anchor,
          viewport,
          listNode.current,
        ),
      };
    },
  });

  // Place the menu again once its rows are drawn (their height decides above or below, and where the edge cuts), and
  // when a new width or height may have wrapped them anew. The same measure twice ends it.
  const { open: menuOpen, reposition, activeIndex } = menu;
  const width = menu.menuStyle?.width;
  const maxHeight = menu.menuStyle?.maxHeight;
  useLayoutEffect(() => {
    if (menuOpen && width != null) reposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `reposition` is new on every render
  }, [menuOpen, width, maxHeight]);

  // The checked row in view, with half of the next one, on opening and after a resize, until the person moves on.
  const openedAt = useRef<number | null>(null);
  useLayoutEffect(() => {
    const list = listNode.current;
    if (!menuOpen || list == null) {
      openedAt.current = null;
      return;
    }
    if (checkedIndex < 0 || activeIndex !== checkedIndex) return;
    const untouched = Math.min(openedAt.current ?? list.scrollTop, list.scrollHeight - list.clientHeight);
    if (Math.abs(list.scrollTop - untouched) > 1) return;
    list.scrollTop = scrollToRow(list, checkedIndex);
    openedAt.current = list.scrollTop;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on opening and when the size changes, not on a new choice
  }, [menuOpen, width, maxHeight]);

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

  function renderRow(item: MoreMenuItem, index: number) {
    const choice = isChoice(item);
    const reasoned = item.disabled === true && item.disabledReason != null;
    const row = (
      <Dropdown.Item
        {...menu.rowProps(index)}
        role={choice ? "menuitemradio" : "menuitem"}
        aria-checked={choice ? item.selected === true : undefined}
        selected={item.selected === true}
        truncate={false}
        disabled={item.disabled && !reasoned}
        aria-disabled={reasoned || undefined}
        aria-describedby={reasoned ? `${reasonId}-${index}` : undefined}
        className={cn(
          item.disabledReason != null && moreMenuReasonRowClasses,
          breaksAmongWords(item.label) && moreMenuPlainWrapRowClasses,
        )}
        start={
          groups != null && item.start != null ? (
            <span className={moreMenuGroupStartClasses}>{item.start}</span>
          ) : (
            item.start
          )
        }
        end={item.end}
        description={
          breaksAmongWords(item.description) ? (
            <span className={moreMenuPlainWrapClasses}>{longWordBreaks(item.description)}</span>
          ) : (
            longWordBreaks(item.description)
          )
        }
        // A link that can't be followed has nowhere to go.
        render={reasoned ? undefined : linkRender(item)}
        // A press on a row that only says why it is off leaves the menu open, with the active row there.
        onClick={() => (reasoned ? menu.setActiveIndex(index) : runAction(item))}
      >
        {longWordBreaks(item.label)}
        {item.newTab && !reasoned ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </Dropdown.Item>
    );
    return (
      <li
        key={item.id}
        role="presentation"
        className={item.disabledReason != null ? "relative" : undefined}
        // An open tooltip keeps Escape to itself: the menu hears it first, so one press closes both.
        onKeyDownCapture={
          reasoned
            ? (event) => {
                if (event.key === "Escape") menu.rootProps.onKeyDown(event);
              }
            : undefined
        }
      >
        {item.disabledReason != null ? (
          <DisabledReason id={`${reasonId}-${index}`} reason={reasoned ? item.disabledReason : null}>
            {row}
          </DisabledReason>
        ) : (
          row
        )}
      </li>
    );
  }

  /** The groups with rows in them, each with the place of its first row among them all. */
  const drawnGroups = (groups ?? [])
    .map((group, index, all) => ({
      ...group,
      key: index,
      from: all.slice(0, index).reduce((count, before) => count + before.items.length, 0),
    }))
    .filter((group) => group.items.length > 0);

  const named = avatar?.label != null && avatar.label !== "" ? { ...avatar, label: avatar.label } : null;

  return (
    <div {...menu.rootProps} className={cn(named != null ? moreMenuNamedRootClasses : moreMenuRootClasses, className)}>
      {named != null ? (
        <NamedAvatarTrigger
          buttonRef={triggerRef}
          avatar={named}
          {...triggerAria}
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (!disabled) menu.toggle();
          }}
        />
      ) : avatar != null ? (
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
          {groups == null
            ? items.map(renderRow)
            : drawnGroups.map((group, place) => (
                <Fragment key={group.key}>
                  {place > 0 ? <li role="separator" className={moreMenuGroupLineClasses} /> : null}
                  <li role="none">
                    <ul
                      role="group"
                      aria-labelledby={group.label != null ? `${groupId}-${group.key}` : undefined}
                      className={moreMenuGroupClasses}
                    >
                      {group.label != null ? (
                        <li role="presentation" id={`${groupId}-${group.key}`} className={moreMenuGroupLabelClasses}>
                          {group.label}
                        </li>
                      ) : null}
                      {group.items.map((item, index) => renderRow(item, group.from + index))}
                    </ul>
                  </li>
                </Fragment>
              ))}
        </Dropdown.Menu>,
          layer ?? document.body,
        )
        : null}
    </div>
  );
}
