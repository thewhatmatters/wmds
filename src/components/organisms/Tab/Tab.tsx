import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Dropdown } from "../../molecules/Dropdown/Dropdown";
import { type DropdownMenuMeasureRow } from "../../molecules/Dropdown/dropdownMenuPosition";
import { textOf, useOverflowMenu } from "../../molecules/Dropdown/useOverflowMenu";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import {
  tabCountClasses,
  tabEndClasses,
  tabEndSeparatorClasses,
  tabIndicatorClasses,
  tabItemClasses,
  tabItemContentClasses,
  tabItemLayoutClasses,
  tabItemSelectedClasses,
  tabItemSizeClasses,
  tabListClasses,
  tabListLayoutClasses,
  tabMeasureClipClasses,
  tabMeasureRailClasses,
  tabMoreIconClasses,
  tabPillItemClasses,
  tabPillItemSelectedClasses,
  tabPillItemStretchSizeClasses,
  tabPillThumbClasses,
  tabPillTrackClasses,
  tabPillTrackInsetPx,
  tabPillTrackSizeClasses,
  tabPillTrackStretchMobileLgClasses,
  tabRootClasses,
  tabTrackLayoutClasses,
  type TabLayout,
  type TabSize,
  type TabVariant,
} from "./tabStyles";

export type { TabLayout, TabSize, TabVariant } from "./tabStyles";
export { tabLayouts, tabSizes, tabVariants } from "./tabStyles";

export interface TabItemProps {
  value: string;
  children: string;
  count?: number;
  /**
   * Trailing content after the label (and `count`) — a **Badge** `size="sm"` ("Pro"), a Lucide
   * icon. Shown in the tab, in the More menu, and measured for overflow. The tab's content names it, so
   * the visible words stay in the name (label in name); a visually hidden comma before it reads
   * "Pitches, Pro". An icon-only `end` needs its own `aria-label`, or `aria-hidden` when it only
   * decorates (then no comma is added).
   */
  end?: ReactNode;
  disabled?: boolean;
  /** ID of the controlled panel. */
  panelId?: string;
}

export interface TabGroupProps {
  "aria-label": string;
  value: string;
  onValueChange: (value: string) => void;
  size?: TabSize;
  /**
   * `underline` (default): muted labels, a rule under the selected one. `pill`: the tabs sit in a
   * rounded track (the **SegmentedControl** well) and the selected tab is a raised pill that slides
   * to the next one (no slide under reduced motion). The track is the `size` height: `lg` is 44px.
   */
  variant?: TabVariant;
  /**
   * `hug` (default): the tabs take their labels' width. `stretch`: the row fills its container and the
   * tabs share it equally. `stretch-mobile`: `stretch` below `md`, `hug` from `md` — a top bar's tabs.
   */
  layout?: TabLayout;
  children: ReactNode;
  className?: string;
}

interface TabContextValue {
  value: string;
  /** With nothing selected, the tab the Tab key reaches: the first shown one that is not disabled. */
  restValue: string | undefined;
  size: TabSize;
  variant: TabVariant;
  layout: TabLayout;
  reduceMotion: boolean;
  layoutId: string;
  onValueChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, value: string) => void;
  registerVisibleTab: (value: string, node: HTMLButtonElement | null) => void;
}

const TabContext = createContext<TabContextValue | null>(null);

/**
 * Whether `end` adds words to the name: its text, or an `aria-label` / `aria-labelledby` inside it that
 * isn't under `aria-hidden`. A decorative icon adds nothing, so no comma is spoken for it.
 */
function endIsSpoken(node: ReactNode): boolean {
  if (typeof node === "string" || typeof node === "number") return String(node).trim() !== "";
  if (Array.isArray(node)) return node.some(endIsSpoken);
  if (!isValidElement<Record<string, unknown>>(node)) return false;
  const props = node.props;
  if (props["aria-hidden"] === true || props["aria-hidden"] === "true") return false;
  if (typeof props["aria-label"] === "string" && props["aria-label"].trim() !== "") return true;
  if (typeof props["aria-labelledby"] === "string") return true;
  return endIsSpoken(props.children as ReactNode);
}

/**
 * The comma before spoken `end` content. It sits inline at the end of the text before it, at zero
 * size, so the name reads "Pitches, Pro" — an out-of-flow (`sr-only`) span would make browsers space it
 * ("Pitches , Pro"). The tab's content names it, so the visible words stay in the name (WCAG 2.5.3).
 */
function TabEndSeparator({ end }: { end: ReactNode }) {
  return end != null && endIsSpoken(end) ? <span className={tabEndSeparatorClasses}>,</span> : null;
}

function TabEnd({ end }: { end: ReactNode }) {
  return <span className={cn(tabItemContentClasses, tabEndClasses)}>{end}</span>;
}

function TabItem({ value, children, count, end, disabled, panelId }: TabItemProps) {
  const group = useContext(TabContext);
  if (group == null) {
    throw new Error("[WMDS Tab] Tab items must be rendered inside Tab.Group.");
  }

  const selected = value === group.value;
  const pill = group.variant === "pill";

  return (
    <button
      ref={(node) => group.registerVisibleTab(value, node)}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelId}
      tabIndex={selected || value === group.restValue ? 0 : -1}
      disabled={disabled}
      className={cn(
        tabItemClassesFor(group.variant, group.size, group.layout),
        tabItemLayoutClasses[group.layout],
        selected && tabItemSelectedClasses,
        selected && pill && tabPillItemSelectedClasses,
      )}
      data-value={value}
      onClick={() => group.onValueChange(value)}
      onKeyDown={(event) => group.onKeyDown(event, value)}
    >
      {selected ? (
        <motion.span
          layoutId={group.layoutId}
          className={pill ? tabPillThumbClasses : tabIndicatorClasses}
          transition={group.reduceMotion ? { duration: 0 } : motionTransitionProp("fast")}
          aria-hidden
        />
      ) : null}
      <span className={tabItemContentClasses}>
        {children}
        {count == null ? <TabEndSeparator end={end} /> : null}
      </span>
      {count != null ? (
        <span className={cn(tabItemContentClasses, tabCountClasses)}>
          {count.toLocaleString()}
          <TabEndSeparator end={end} />
        </span>
      ) : null}
      {end != null ? <TabEnd end={end} /> : null}
    </button>
  );
}

function tabItemClassesFor(variant: TabVariant, size: TabSize, layout: TabLayout): string {
  return variant === "pill"
    ? cn(tabPillItemClasses, tabPillItemStretchSizeClasses[layout][size])
    : cn(tabItemClasses, tabItemSizeClasses[size]);
}

function toTabItems(children: ReactNode): ReactElement<TabItemProps>[] {
  return Children.toArray(children).filter(
    (child): child is ReactElement<TabItemProps> =>
      isValidElement<TabItemProps>(child) && child.type === TabItem,
  );
}

/** The More menu row's trailing text for sizing — the count, then the `end` slot's text. */
function measureEndText({ count, end }: TabItemProps): string {
  return [count?.toLocaleString(), end != null ? textOf(end) || "●" : undefined].filter(Boolean).join(" ");
}

function toMeasureRows(items: ReactElement<TabItemProps>[]): DropdownMenuMeasureRow[] {
  return items.map((item) => ({
    label: item.props.children,
    end: measureEndText(item.props) || undefined,
    selectionCheck: true,
  }));
}

function TabGroup({
  "aria-label": ariaLabel,
  value,
  onValueChange,
  size = "md",
  variant = "underline",
  layout = "hug",
  children,
  className,
}: TabGroupProps) {
  const layoutId = useId();
  const reduceMotion = useReducedMotion() ?? false;
  const pill = variant === "pill";
  const itemClasses = tabItemClassesFor(variant, size, layout);
  const visibleTabRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocusValue = useRef<string | null>(null);
  const items = useMemo(() => toTabItems(children), [children]);
  const itemsByValue = useMemo(() => new Map(items.map((item) => [item.props.value, item])), [items]);
  const pick = (ids: readonly string[]) => ids.flatMap((id) => itemsByValue.get(id) ?? []);

  const overflow = useOverflowMenu({
    ids: items.map((item) => item.props.value),
    activeId: value,
    toMenuRows: (ids) =>
      pick(ids).map((item) => ({ label: textOf(item.props.children), disabled: item.props.disabled })),
    toMeasureRows: (ids) => toMeasureRows(pick(ids)),
    trackInset: pill ? tabPillTrackInsetPx : 0,
    intrinsicWidth: true,
  });
  const { menu } = overflow;

  useLayoutEffect(() => {
    const pending = pendingFocusValue.current;
    if (pending == null) return;
    const node = visibleTabRefs.current.get(pending);
    if (node != null) {
      node.focus();
      pendingFocusValue.current = null;
    }
  }, [overflow.visibleIds, value]);

  const visibleItems = pick(overflow.visibleIds);
  const overflowItems = pick(overflow.overflowIds);

  const selectValue = useCallback(
    (nextValue: string, focus = false) => {
      if (focus) pendingFocusValue.current = nextValue;
      onValueChange(nextValue);
    },
    [onValueChange],
  );

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentValue: string) {
    const enabled = items.filter((item) => !item.props.disabled);
    const currentIndex = enabled.findIndex((item) => item.props.value === currentValue);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % enabled.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = enabled.length - 1;
    else return;

    event.preventDefault();
    const nextValue = enabled[nextIndex]?.props.value;
    if (nextValue != null) selectValue(nextValue, true);
  }

  function selectOverflowValue(item: ReactElement<TabItemProps>) {
    if (item.props.disabled) return;
    menu.close({ returnFocus: true });
    selectValue(item.props.value, true);
  }

  const restValue = itemsByValue.has(value)
    ? undefined
    : visibleItems.find((item) => !item.props.disabled)?.props.value;

  const context: TabContextValue = {
    value,
    restValue,
    size,
    variant,
    layout,
    reduceMotion,
    layoutId,
    onValueChange: selectValue,
    onKeyDown: handleTabKeyDown,
    registerVisibleTab: (tabValue, node) => {
      if (node == null) visibleTabRefs.current.delete(tabValue);
      else visibleTabRefs.current.set(tabValue, node);
    },
  };

  /** The tablist, then More (not a tab, so outside the tablist) — inside the track for a pill. */
  const row = (
    <>
      <LayoutGroup id={layoutId}>
        <div
          role="tablist"
          aria-label={ariaLabel}
          aria-orientation="horizontal"
          className={cn(tabListClasses, tabListLayoutClasses[layout])}
        >
          <TabContext.Provider value={context}>{visibleItems}</TabContext.Provider>
        </div>
      </LayoutGroup>
      {overflowItems.length > 0 ? (
        <button
          ref={overflow.moreRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={menu.triggerProps["aria-expanded"]}
          aria-controls={menu.triggerProps["aria-controls"]}
          className={itemClasses}
          onClick={menu.toggle}
        >
          <span>More</span>
          <ChevronDown className={tabMoreIconClasses} strokeWidth={2} aria-hidden />
        </button>
      ) : null}
    </>
  );

  return (
    <div {...overflow.rowProps} className={cn(tabRootClasses, className)}>
      {pill ? (
        <div
          className={cn(
            tabPillTrackClasses,
            tabPillTrackSizeClasses[size],
            size === "lg" && layout === "stretch-mobile" && tabPillTrackStretchMobileLgClasses,
            tabTrackLayoutClasses[layout],
          )}
        >
          {row}
        </div>
      ) : (
        row
      )}

      <div className={tabMeasureClipClasses} aria-hidden>
        <div className={tabMeasureRailClasses}>
          {items.map((item) => (
            <span
              key={item.props.value}
              ref={overflow.measureRef(item.props.value)}
              className={itemClasses}
            >
              <span>{item.props.children}</span>
              {item.props.count != null ? (
                <span className={tabCountClasses}>{item.props.count.toLocaleString()}</span>
              ) : null}
              {item.props.end != null ? <span className={tabEndClasses}>{item.props.end}</span> : null}
            </span>
          ))}
          <span
            ref={overflow.moreMeasureRef}
            className={itemClasses}
          >
            <span>More</span>
            <ChevronDown className={tabMoreIconClasses} strokeWidth={2} />
          </span>
        </div>
      </div>

      {menu.open && menu.menuStyle != null ? (
        <Dropdown.Menu {...menu.menuProps} role="menu" aria-label={`${ariaLabel} overflow`}>
          {overflowItems.map((item, index) => (
            <li key={item.props.value} role="presentation">
              <Dropdown.Item
                {...menu.rowProps(index)}
                role="menuitem"
                truncate={false}
                selected={item.props.value === value}
                disabled={item.props.disabled}
                end={
                  item.props.count != null || item.props.end != null ? (
                    <span className="inline-flex items-center gap-1.5">
                      {item.props.count != null ? (
                        <span>
                          {item.props.count.toLocaleString()}
                          <TabEndSeparator end={item.props.end} />
                        </span>
                      ) : null}
                      {item.props.end != null ? <TabEnd end={item.props.end} /> : null}
                    </span>
                  ) : undefined
                }
                onClick={() => selectOverflowValue(item)}
              >
                {item.props.children}
                {item.props.count == null ? <TabEndSeparator end={item.props.end} /> : null}
              </Dropdown.Item>
            </li>
          ))}
        </Dropdown.Menu>
      ) : null}
    </div>
  );
}

/** Responsive view navigation — selected hidden tabs promote before the More trigger. */
export const Tab = Object.assign(TabItem, {
  Group: TabGroup,
});
