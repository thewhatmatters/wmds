import type { CSSProperties } from "react";

/** `width`: the player is as wide as its place and as high as its shape needs. */
export const embedPlayerFits = ["width", "box"] as const;

export type EmbedPlayerFit = (typeof embedPlayerFits)[number];

/** The smallest side of a running player, in px. YouTube asks for 200 × 200, and other players' controls need it too. */
export const embedPlayerMinSide = 200;

/** `box` measures itself (container units), so the picture can be as large as both sides allow. */
export const embedPlayerRootClasses: Record<EmbedPlayerFit, string> = {
  width: "block w-full min-w-0",
  box: "grid size-full min-h-0 min-w-0 place-items-center [container-type:size]",
};

/** The picture's own box. Its corner is 4px inside the surface corner: 16px in a 20px theme, square in a square one.
 * The shape is a `::before` in the button's own cell, so a still too low for its button at large text
 * grows around it instead of cutting it (WebKit doesn't grow a box with an `aspect-ratio` of its own). */
export const embedPlayerFrameClasses =
  "relative isolate grid grid-cols-[minmax(0,1fr)] items-end overflow-hidden outline-none before:[grid-area:1/1] before:[aspect-ratio:var(--embed-player-ratio)] before:content-[''] rounded-[max(0px,calc(var(--radius-surface)-4px))]";

/** The frame's grey. See-through, so on a box with the same grey it would add up to a darker one: `ground={false}` there. */
export const embedPlayerGroundClasses = "bg-neutral";

/** `side`, but not under the smallest while there is `room` for it. */
const notUnderMinSide = (side: string, room: string) => `max(${side}, min(${embedPlayerMinSide}px, ${room}))`;

/**
 * The still has the shape it was given. A running player has it too, except that a side under {@link embedPlayerMinSide}
 * grows to it, or to the room there is. It stays in the middle, and the player fills its own edges.
 */
export function embedPlayerFrameStyle(fit: EmbedPlayerFit, ratio: number, playing: boolean): CSSProperties {
  const shape = { "--embed-player-ratio": String(ratio) } as CSSProperties;
  if (fit === "width") {
    return { ...shape, width: "100%", minHeight: playing ? embedPlayerMinSide : undefined };
  }
  const width = `min(100cqw, ${100 * ratio}cqh)`;
  if (!playing) return { ...shape, width };
  return { width: notUnderMinSide(width, "100cqw"), height: notUnderMinSide(`min(100cqh, ${100 / ratio}cqw)`, "100cqh") };
}

/** Whole, never cropped: where its shape is not `ratio`, the frame shows beside it. */
export const embedPlayerPosterClasses = "absolute inset-0 block size-full object-contain";

export const embedPlayerIframeClasses = "absolute inset-0 block size-full border-0";

/** The place of the play button: 10px over the still's edge, in the middle. */
export const embedPlayerButtonPlaceClasses = "pointer-events-none relative [grid-area:1/1] m-[10px] flex min-w-0 justify-center";

/**
 * The surface pill around the button. At rest a line breaks between words only, so a word that is too long makes it
 * wider than its place. Then `data-fit="words"`: the sign goes and the sides are 10px.
 *
 * Keyboard focus is 2px wide and lies 2px inside the pill's edge: outside it would lie on the picture, where nothing
 * promises contrast. An outline, not a shadow, so forced colours keep it.
 */
export const embedPlayerButtonPillClasses =
  "pointer-events-auto max-w-full rounded-[var(--radius-control)] bg-surface text-fg shadow-raised data-[fit=words]:rounded-[min(22px,var(--radius-control))] data-[fit=words]:text-center data-[fit=words]:[overflow-wrap:break-word] data-[fit=words]:*:max-w-full data-[fit=words]:*:rounded-[inherit]! data-[fit=words]:*:px-[10px]! data-[fit=words]:*:*:min-w-0 data-[fit=words]:[&_:has(>svg)]:hidden forced-colors:border forced-colors:border-[CanvasText] " +
  "[&_:focus-visible]:ring-0! [&_:focus-visible]:ring-offset-0! [&_:focus-visible]:[outline:2px_solid_var(--color-focus-ring)]! [&_:focus-visible]:[outline-offset:-4px]! forced-colors:[&_:focus-visible]:[outline-color:CanvasText]!";

/** For `useFit`: does the button, with no word broken, fit in its place? */
export function chooseEmbedPlayerButtonFit(pill: HTMLElement): "words" | null {
  const button = pill.firstElementChild;
  const place = pill.parentElement;
  if (button == null || place == null) return null;
  return button.getBoundingClientRect().width > place.getBoundingClientRect().width + 0.5 ? "words" : null;
}
