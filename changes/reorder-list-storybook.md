---
bump: patch
---
**ReorderList: its stories show in the published Storybook.** Four of them stopped with React error 130. The cause was the bundler of our Storybook build (Rolldown 1.2.5), not the component, so nothing in the package changes. Apps built with Vite 8 or Next.js show the list correctly.

### Consumer actions

- **Only if your app has its own Storybook 10 on Vite 8 (or sets `strictExecutionOrder`) and it shows React error 130 for a ReorderList:** run `npm update rolldown`. 1.2.19 is fixed.
