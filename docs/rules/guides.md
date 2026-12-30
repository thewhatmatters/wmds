# Guides pages

In this file: Example grid inspector · Guides.

- **Example grid inspector:** Every page-level Storybook **Guides** page composes the Storybook-only **`ExampleGridControls`** helper to toggle guides/theme and edit `--grid-max` / `--grid-column-gap` live. It composes exported WMDS controls and **must not** ship in consuming product UI.

## Guides

- **`src/guides/{Name}/`** — cross-component guidance, Storybook title **`Guides/{Name}`**. Storybook-only; never in `src/index.ts`.
- A page that teaches a choice across components (charts, overlays, form controls) goes under **Guides**. Product pages and flows belong to the product's own app, not to WMDS Storybook — do not recreate a site here.
- Storybook-only helpers (**`ExampleGridControls`**, **Start here**, **Contributing**, **Components → Overview**) live in **`src/storybook/`**.
- Page-level Guides pages start with `grid-page`, place content through `band` + responsive column spans, and mount **`ExampleGridControls`**.
- Design with live grid values first. Once approved, freeze the selected `--grid-max` and `--grid-column-gap` values into the **Pattern** story’s `storyCopySource()`.
- **Show code is the product contract.** Pattern `storyCopySource` must stay a literal mirror of the live canvas (layout, chrome, spacing, typography). Consuming apps copy Show code — not Storybook-only `*Example.tsx` / `*Styles.ts`.
- Copy source and engineer handoff prompts include only exported package components, exact page-layout classes, state wiring, and approved grid values. Omit **`ExampleGridControls`** and all other Storybook-only development chrome.
