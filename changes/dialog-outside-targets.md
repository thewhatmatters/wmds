---
bump: patch
---
**Dialog.Outside: 44px link and button targets.**

- **Dialog.Outside:** each direct child — a **TextLink** or a button — is now a 44px-tall hit area at every width (`inline-flex`, `min-h-11`, centred), with the type size unchanged (12px caption). They were 20px tall. The pill takes its height from those targets, so it lost its own vertical padding; it is 44px tall instead of 36px.

### Consumer actions

- None.
