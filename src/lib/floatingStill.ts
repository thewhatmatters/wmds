/**
 * For an element whose place script sets (a floating panel's positioner, its arrow): it moves at once. Without a
 * transition of its own it would still get one under reduced motion, where the page's CSS gives each element a 0.01ms
 * transition of every property, and it is then drawn one frame at its old place. The panel inside keeps its own fade.
 */
export const floatingStillClasses = "transition-none";
