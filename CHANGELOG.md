# Changelog

## 1.2.3 (2026-12-13)

- Closing a tab is fast again: the other tabs move up at once and push the closing tab out of its place, instead of waiting for it
- Closing with the mouse: the other tabs slide into the gap instead of jumping
- The "+" button slides over when a tab is opened or closed

## 1.2.2 (2026-12-13)

- Fixed: closing a tab played inside the neighbouring tab, which had already moved into its place. The tabs to the right and the "+" button now wait until the closing tab is gone, then move up

## 1.2.1 (2026-12-13)

- Dragging a tab: the hover lift and soft transitions pause, so tabs only follow Vivaldi

## 1.2.0 (2026-12-13)

- English and German; English is the default, the language is the first entry on the settings page
- The Fazzl theme comes with the mod, and the installer asks whether to activate it
- German README
- New logo and icon, new screenshots
- Fixed: the closing tab animation was hidden behind the neighbouring tabs
- Redesigned settings page: header, one tab per area, cards and switches; nothing overlaps in the settings window any more
- New defaults: macOS buttons without symbols that turn gray in inactive windows, unfolding tabs, tab lift on hover, dark clear glass
- Export and import use the Windows file dialogs, so settings can be saved to and loaded from any folder

## 1.1.0 (2026-12-13)

- New name: FazzlKit for Vivaldi (previously Glazzl)
- Tab animations rebuilt: no more stutter or late start, and every style now looks different
- Live preview of the tab animations in the settings
- Removed the "tabs slide into place" option (Vivaldi already does that, the option only slowed it down)
- The menus and popups switch now also covers the glass context menu, the animations switch also the loading indicator
- All documentation is in English

## 1.0.1 (2026-12-13)

- New: clear glass (dark or light) for context menus, independent of the theme
- Right click on a tile: "Open in new tab" is on top again, "New shortcut" sits next to Edit and Delete
- Search field and address bar: closing the suggestions no longer runs over the icons in the field

## 1.0.0 (2026-12-13)

First version.

- Window buttons in macOS style, gray, a custom colour or glass
- Animations for tabs, loading, menus and suggestions
- Glass context menu, also on web pages and in text fields
- Start page with logo, clock and date centred, calm mode
- Download button with card, progress ring and check mark
- Glass side panels, clean page corners
