---
bump: patch
---
**QrCode: a QR code drawn from a module matrix, dark on white in every theme.**

- **QrCode** (new atom): pass the matrix your QR encoder returns (`modules`, `boolean[][]`, `true` for dark) and a `label` naming what it opens. It draws one SVG: black modules on a white field with a quiet zone (`quietZone`, default 4 modules), so it scans on a dark page and inside any kit theme. `size` is the drawn box in CSS pixels (default 160) or `"fill"` for the container's width. WMDS does not encode QR codes; the app does.
- **`qrCodeSvgMarkup(modules, { size, quietZone, title })`** returns the same drawing as standalone SVG text, to draw on a canvas for a PNG "Save" or "Share image". `qrCodePath` and `qrCodeModuleCount` are exported too.
- New **Components/QrCode → Pattern — share QR with save** and **Pattern — full-screen code**.

### Consumer actions

- None. To show a QR code, encode the link in the app and pass the matrix to **QrCode**; copy **Pattern — share QR with save**.
