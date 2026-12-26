/** `width`: the player is as wide as its place and as high as the video needs. */
export const videoPlayerFits = ["width", "box"] as const;

export type VideoPlayerFit = (typeof videoPlayerFits)[number];

/** `box` measures itself (container units), so the video can be as large as both sides allow. */
export const videoPlayerRootClasses: Record<VideoPlayerFit, string> = {
  width: "block w-full min-w-0",
  box: "grid size-full min-h-0 min-w-0 place-items-center [container-type:size]",
};

/** The picture's own box, never a crop. Its corner is 4px inside the surface corner: 16px in a 20px theme, square in a square one. */
export const videoPlayerFrameClasses =
  "relative isolate block overflow-hidden rounded-[max(0px,calc(var(--radius-surface)-4px))]";

/** The grey behind the picture. Left out (`ground={false}`) in a box with a ground of its own. */
export const videoPlayerGroundClasses = "bg-skeleton";

export function videoPlayerFrameStyle(fit: VideoPlayerFit, ratio: number) {
  return { aspectRatio: String(ratio), width: fit === "box" ? `min(100cqw, ${100 * ratio}cqh)` : "100%" };
}

export const videoPlayerVideoClasses = "absolute inset-0 block size-full object-contain outline-none";

/** The cover, over the video until it has a picture of its own. Presses go through it. */
export const videoPlayerPosterClasses = "pointer-events-none absolute inset-0 block size-full object-contain";

/**
 * Control bar on the picture: the surface pill of a **Badge** `emphasis="surface"`. 44px and in px, so at 200% text it
 * stays inside a narrow picture and the track keeps its room.
 */
export const videoPlayerBarClasses =
  "absolute inset-x-[10px] bottom-[10px] flex h-[44px] items-center rounded-[var(--radius-control)] bg-surface text-fg forced-colors:border forced-colors:border-[CanvasText]";

/**
 * Keyboard focus on the bar's buttons and the action: the ring is 2px wide and lies 2px inside the edge, because outside
 * it would lie on the picture, where nothing promises contrast. An outline, not a shadow, so forced colours keep it.
 */
const focusInsideClasses =
  "focus-visible:ring-0! focus-visible:ring-offset-0! focus-visible:[outline:2px_solid_var(--color-focus-ring)]! focus-visible:[outline-offset:-4px]! forced-colors:focus-visible:[outline-color:Highlight]!";

/** The same ring on whatever takes the focus inside the action's pill. */
const focusWithinActionClasses =
  "[&_:focus-visible]:ring-0! [&_:focus-visible]:ring-offset-0! [&_:focus-visible]:[outline:2px_solid_var(--color-focus-ring)]! [&_:focus-visible]:[outline-offset:-4px]! forced-colors:[&_:focus-visible]:[outline-color:Highlight]!";

export const videoPlayerButtonClasses = `size-[44px]! ${focusInsideClasses}`;

export const videoPlayerPositionClasses = "mx-[4px] block min-w-0 flex-1";

/** The place of the one action when there is no video: where the bar would be, as wide as the action. */
export const videoPlayerActionPlaceClasses = "pointer-events-none absolute inset-x-[10px] bottom-[10px] flex justify-center";

/**
 * At rest a line breaks between words only, so a word that is too long makes the action wider than its place. Then
 * `data-fit="words"`: the sign goes and the sides are 10px. A word that is too long even there does break.
 */
export const videoPlayerActionClasses =
  "pointer-events-auto max-w-full rounded-[var(--radius-control)] bg-surface text-fg shadow-raised data-[fit=words]:rounded-[min(22px,var(--radius-control))] data-[fit=words]:text-center data-[fit=words]:[overflow-wrap:break-word] data-[fit=words]:*:max-w-full data-[fit=words]:*:rounded-[inherit]! data-[fit=words]:*:px-[10px]! data-[fit=words]:*:*:min-w-0 data-[fit=words]:[&_:has(>svg)]:hidden forced-colors:border forced-colors:border-[CanvasText] " +
  focusWithinActionClasses;

/** For `useFit`: does the action, with no word broken, fit in its place? */
export function chooseVideoPlayerActionFit(pill: HTMLElement): "words" | null {
  const action = pill.firstElementChild;
  const place = pill.parentElement;
  if (action == null || place == null) return null;
  return action.getBoundingClientRect().width > place.getBoundingClientRect().width + 0.5 ? "words" : null;
}
