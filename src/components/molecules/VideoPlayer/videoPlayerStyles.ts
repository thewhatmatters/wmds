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
  "relative isolate block overflow-hidden rounded-[max(0px,calc(var(--radius-surface)-4px))] bg-skeleton";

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

export const videoPlayerButtonClasses = "size-[44px]!";

export const videoPlayerPositionClasses = "mx-[4px] block min-w-0 flex-1";

/**
 * The place of the one action when there is no video: where the bar would be, as wide as the action. It measures in
 * rem, so on a narrow picture with large text (176px at 200%) the words get the icon's room and most of the padding.
 */
export const videoPlayerActionPlaceClasses =
  "@container pointer-events-none absolute inset-x-[10px] bottom-[10px] flex justify-center";

export const videoPlayerActionClasses =
  "pointer-events-auto max-w-full rounded-[var(--radius-control)] bg-surface text-fg shadow-raised [overflow-wrap:break-word] *:max-w-full *:*:min-w-0 @max-[7rem]:rounded-[min(22px,var(--radius-control))] @max-[7rem]:*:rounded-[inherit]! @max-[7rem]:*:px-[10px]! @max-[7rem]:[&_:has(>svg)]:hidden forced-colors:border forced-colors:border-[CanvasText]";
