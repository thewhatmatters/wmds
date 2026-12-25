import { createContext, useContext } from "react";

/**
 * The element an open overlay (Dialog, AlertDialog, Sheet, Panel, IntakeModal) portals its content into. A
 * floating layer opened inside it — a **Tooltip**, **Popover**, **HoverCard** or a chart's tooltip — portals here instead of
 * `document.body`, so it stacks above the overlay (which sits at `z-[100]`) and stays inside its focus trap.
 * `null` outside an overlay: the layer goes to `document.body` as before.
 */
export const FloatingLayerContext = createContext<HTMLElement | null>(null);

export const FloatingLayerProvider = FloatingLayerContext.Provider;

/** The portal target for a floating layer: the nearest open overlay, or `undefined` (the body). */
export function useFloatingLayer(): HTMLElement | undefined {
  return useContext(FloatingLayerContext) ?? undefined;
}

/**
 * Where the overlays inside an overlay go when it has a `container` of its own (**Dialog** `container`): the same
 * element, so an **AlertDialog**, **Sheet** or **Panel** opened from it has its theme too. `null` anywhere else.
 */
export const OverlayContainerContext = createContext<HTMLElement | null>(null);

export const OverlayContainerProvider = OverlayContainerContext.Provider;

/** The portal target of an overlay: the container of the overlay it is opened from, or `undefined` (the body). */
export function useOverlayContainer(): HTMLElement | undefined {
  return useContext(OverlayContainerContext) ?? undefined;
}
