import { createContext, useContext } from "react";

/**
 * The element an open overlay (Dialog, AlertDialog, Sheet, Panel, IntakeModal) portals its content into. A
 * floating layer opened inside it — a **Tooltip**, **Popover** or **HoverCard** — portals here instead of
 * `document.body`, so it stacks above the overlay (which sits at `z-[100]`) and stays inside its focus trap.
 * `null` outside an overlay: the layer goes to `document.body` as before.
 */
export const FloatingLayerContext = createContext<HTMLElement | null>(null);

export const FloatingLayerProvider = FloatingLayerContext.Provider;

/** The portal target for a floating layer: the nearest open overlay, or `undefined` (the body). */
export function useFloatingLayer(): HTMLElement | undefined {
  return useContext(FloatingLayerContext) ?? undefined;
}
