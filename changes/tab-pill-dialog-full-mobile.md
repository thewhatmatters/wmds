---
bump: patch
---
**Tab: a pill look. Dialog: full screen on phones and a toolbar header.**

- **Tab.Group** `variant` (`"underline"` default, or `"pill"`): the tabs sit in a rounded track (the **SegmentedControl** well) and the selected tab is a raised pill that slides to the next one; under reduced motion it moves without sliding. Still a `tablist` with arrow keys; `count`, `end`, the fit and More all work (More sits inside the track). The track is the `size` height (`lg` 44px); on a touch screen `sm` and `md` tabs get a 44px tap area. `tabVariants` and `TabVariant` are exported.
- **Tab.Group** `layout` (`"hug"` default, `"stretch"`, or `"stretch-mobile"`): `stretch` fills the container and shares it equally between the tabs (a long label keeps its width); `stretch-mobile` does that below `md` and hugs from `md`. `tabLayouts` and `TabLayout` are exported. Copy **Components/Tab → Pattern — page tabs as a pill**.
- **Tab**: under reduced motion the underline also moves without sliding.
- **Dialog.Content** `fullOnMobile`: below `md` the panel fills the window — square corners, header and footer (or the last body row) clear the notch and home indicator, only the body scrolls. From `md` it is the centred panel of its `size`. Default off.
- **Dialog.Content** `headerLayout` (`"stack"` default, or `"bar"`): `bar` is a toolbar header — 56px below `md`, 64px from `md`, a hairline under it, `headerStart` · title · `headerEnd` on one centred line; `description` moves to the top of the body. `dialogHeaderLayouts` and `DialogHeaderLayout` are exported. Copy **Components/Dialog → Pattern — full screen on phones**.

### Consumer actions

- None.
