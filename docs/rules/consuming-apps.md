# WMDS in an app

In this file: Consuming apps.

- **Consuming apps:** one Tailwind build — an app with its own Tailwind imports `theme.css` after `@import "tailwindcss"`, never `styles.css` too (two utilities layers: WMDS `md:` classes lose; `wmds-check` `styles-with-tailwind`). Use exported components and typed props; `className` for layout only — not re-theming. Page layout utilities (`gap`, `grid`, `max-w`) are fine between components.
