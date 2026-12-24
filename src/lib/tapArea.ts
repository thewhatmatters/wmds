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
 * **IconButton** `xs` and `sm`: 44px on all sides, except the side where another control is right beside it. There the
 * area stops at the button's own edge, so it never takes a neighbour's taps. `tap-area-icon` (`theme/cluster.css`) sets
 * the sides and says which neighbours it sees; what it can't see keeps 8px of distance (IconButton's docs).
 */
export const tapAreaIconClasses = `${tapLayerClasses} tap-area-icon`;

/** **IconButton** `size="2xs"`: 44px on all sides with a mouse too, since 24px is small for one. */
export const tapAreaAlwaysClasses =
  "[:where(&)]:relative [:where(&)]:after:absolute [:where(&)]:after:content-[''] " +
  "[:where(&)]:after:inset-[min(0px,calc((100%-44px)/2))]";
