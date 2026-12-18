# Changelog

## 1.5.1 (2026-12-18)

- Fixed: "Install update" and the switch "Install updates automatically" did nothing. Vivaldi now asks and then hands them to Windows.
- Fixed: the update notice was black text without a background. It is now a glass card, shown in browser windows only.
- The update questions from Windows stay in front of the browser.
- Vivaldi's questions and messages (site permissions, page messages, dialogs) use the same glass as the other popups.
- Coming from 1.5.0 or older, click-to-update does not work yet: the hourly check installs 1.5.1, or run `install.cmd` once.

## 1.5.0 (2026-12-18)

### Start page
- Optional glass look for the search field, shortcuts and widgets, with its own switch under Vitrail → Start page
- Clock and greeting scale with the window
- Shortcut icons lift in place on hover and press

### Motion
- Search suggestions unfold from the address field with a soft pop and a frosted background, and reverse smoothly when you keep typing
- The download ring and the download bars fill continuously
- Calmer tab, button, marker and hover animations; frosted tab previews
- The toolbar moves together with the side panel

### Fixes
- A closing side panel no longer turns dark while sliding out
- Settings search scrolls off-screen matches into view

## 1.4.1 (2026-12-14)

- New languages: French, Spanish, Italian and Portuguese (Brazil), also for the README.
- Start page: your name below the greeting, and a 12 or 24 hour clock.
- README links to fazzl.dev, the docs, the imprint and the privacy notice.
- Installer: finds Vivaldi by itself (registry, usual folders, a running Vivaldi, folders from earlier installs). Another place can be given: `install.cmd "D:\Vivaldi"`, or drop the folder onto `install.cmd`. Several Vivaldi installations are patched in one run.
- Vivaldi installed for all users (Program Files): one administrator prompt, then a protected copy and a system task keep it in place. `uninstall.cmd` removes it again.
- New helper `scripts/vitrail-roots.ps1`, shared by installer, uninstaller and updater.
- Fixed: in the settings window, "GitHub repository", "License" and "Release notes" seemed to do nothing on the first click; the tab opened inside the settings window.

## 1.4.0 (2026-12-14)

- FazzlKit is now called **Vitrail** (say: VEE-trail). Same mod, new name and banner.
- The theme is now called **Vitrail**; an installed "Fazzl" theme is replaced once.
- Your settings and toolbar button carry over. Run `install.cmd` of this release once: versions up to 1.3.0 cannot update themselves across the rename.
- The update links are now `vitrail-update:` and `vitrail-auto-*:`; the installer removes the old ones.

## 1.3.0 (2026-12-14)

- Web panels now slide out on close using a temporary image of the visible panel.
- Fixed: closing a web panel could break its exit animation the next time it was opened.
- The About page shows the version, license and GitHub links. The scheduled task checks for and installs newer verified releases automatically.
- Updates: checks public GitHub releases at startup and on demand. New versions can be installed from the notification after confirmation and a SHA-256 check.
- Downloads: FazzlKit now works on Vivaldi's own download button instead of adding a second one. If no toolbar has it, it is added once next to the address field; move or remove it with a right click → Customize
- Vivaldi's own download popup no longer opens on top of FazzlKit's card, and the card opens next to the button in every toolbar
- The finished-download button draws a clean green checkmark in place of its download icon.
- New: glass side bar and glass popups, slim scrollbars in Vivaldi's surfaces
- New: a marker that glides to the chosen panel and start page group
- New: the side panel slides out when it closes, its rows follow each other in when it opens
- More hover and press feedback in the side bar, the status bar, panel lists and start page groups
- Less work in the background: the page is checked once per frame instead of on every change, and closing a tab measures only its neighbours
- New background for the Fazzl theme. An installed Fazzl theme is replaced once.
- Side bar: a little wider, so the icons sit inside the glass and are no longer cut off or off centre.
- New: Vivaldi's own settings pages with cards, switches and a glass sidebar; switch it off under FazzlKit → Menus & glass
- Fixed: "Copy image" in the glass menu often put nothing on the clipboard; SVG images and sites that hand the picture only to their own page work now too
- Side bar: equal gaps to the window edge, the panel and the page; buttons, marker and the toolbar icons above and below share one column; calmer glass
- The side panel springs out from behind the bar and slides straight back, the page moving along with it
- Showing and hiding the side bar slides instead of popping
- Hidden extensions unfold softly and sit together in one glass capsule beside the puzzle button, without the dark squares
- Fixed: after moving the side bar to the other side, the marker stayed next to its button
- Fixed: with panels shown over the page, the page shifted a little whenever one opened or closed
- Fixed: hiding the side bar made the page jump instead of moving along
- Fixed: in a maximized window the buttons above and below the side bar sat left of its column
- Fixed: clicking the download button again shortly after opening its card reopened it instead of closing it
- Fixed: dragging a tab across its neighbour made the tabs jump and flicker
- Fixed: the download button showed two progress bars, the ring and Vivaldi's own small bar
- Fixed: the progress ring and the checkmark sat slightly off the middle of the download button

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
