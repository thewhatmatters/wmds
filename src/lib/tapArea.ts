/** The 44px tap area of a control drawn smaller, in one place for every component (ADR-0011). */

/**
 * Touch screens (`pointer: coarse`): a control drawn under 44px keeps its size and takes taps in an unseen layer 44px
 * high, centred on it. The layer is as large as what is missing, so a button that has grown (a wrapped label,
 * `phone="md"`) has none. Zero specificity (`:where`): a component that needs another layer sets its own `after:`
 * classes, and a `className` that places the button (`absolute`) still wins.
 */
const tapLayerClasses =
  "pointer-coarse:[:where(&)]:relative pointer-coarse:[:where(&)]:after:absolute pointer-coarse:[:where(&)]:after:content-[''] " +
  "pointer-coarse:[:where(&)]:after:inset-y-[min(0px,calc((100%-44px)/2))]";

/** In height only (**Button** `xs` and `sm`), so it never covers the control beside it. */
export const tapAreaHeightClasses = `${tapLayerClasses} pointer-coarse:[:where(&)]:after:inset-x-0`;

/** The same layer as an element, where a button's pseudo-elements are taken. */
export const tapAreaSpanClasses =
  "absolute inset-x-0 not-pointer-coarse:hidden pointer-coarse:inset-y-[min(0px,calc((100%-44px)/2))]";

/**
 * **IconButton** `xs` and `sm`: 44px on all sides, and in height only with another **IconButton** right beside it (also
 * one in a wrapper of its own, as **MoreMenu**'s), where two layers would overlap.
 */
export const tapAreaIconClasses =
  `${tapLayerClasses} pointer-coarse:[:where(&)]:after:inset-x-[min(0px,calc((100%-44px)/2))] ` +
  "pointer-coarse:[:where([data-pattern=icon]+&,[data-pattern=icon]+*>&,&:has(+[data-pattern=icon]),&:has(+*>[data-pattern=icon]))]:after:inset-x-0";
