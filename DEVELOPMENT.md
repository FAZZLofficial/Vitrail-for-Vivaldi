# Vitrail for Vivaldi: development notes (1.5.0)

The displayed name is "Vitrail". Folders, the storage key, the task "VivaldiKit Repatch" and file names are
still `vivaldikit`. Name and version are at the top of `mod/core.js`.

Built for Vivaldi 8.3.4191.57 on Windows 11.

## 1. Layout

| Path | Content |
|---|---|
| `mod/core.js` | settings (`chrome.storage.local`), sets `data-vk-*` on `<html>`, one DOM observer, emergency switch |
| `mod/lang.js` | `VK.t()`: texts in the code are English, this file holds the other languages |
| `mod/theme.js`, `mod/vitrail-theme.zip` | adds the Vitrail theme once per installer run, activates it if asked, replaces an outdated copy once |
| `mod/tabs.js` | tab open and close animations |
| `mod/page.js` | loading state on tabs, fade-in of new pages, position of the right click (`VK.pointer`) |
| `mod/start.js` | start page: logo with wordmark, clock, date, greeting |
| `mod/dropdown.js` | closing the suggestion list: a copy folds away below the field, the field rounds off |
| `mod/downloads.js` | progress ring, check mark and glass card on Vivaldi's download button |
| `mod/glide.js` | gliding marker, side panel open and close |
| `mod/menu.js` | glass context menu (in the window) |
| `mod/main.js` | runs in `main.html`, hands Vivaldi's menus to `menu.js` |
| `mod/settings.js` | the "Vitrail" page in Vivaldi's settings, overlay (Ctrl+Alt+Shift+V) |
| `mod/updates.js` | start-up and manual release checks, update notice and settings |
| `mod/vivaldikit.css` | everything visible: window buttons, tabs, address field, popups, panels |
| `mod/icon.png` | the Vitrail icon on the settings page |
| `docs/` | banner and screenshots of the READMEs (demo profile, no third-party logos) |
| `scripts/install.ps1` / `uninstall.ps1` | hook into `window.html` or remove the hook |
| `scripts/vitrail-roots.ps1` | finds Vivaldi folders, hooks and unhooks them, administrator helpers (used by the three scripts) |
| `scripts/update.ps1` | download, verify and install a newer Vitrail release on Windows |
| `scripts/test-instance.ps1` | separate Vivaldi with a test profile and debug port 9333 |
| `scripts/cdp.mjs` | test helper: `list`, `eval file.js`, `shot image.png`, `click x,y`, `move x,y`, `log` |

### Former name

Up to 1.3.0 the project was called FazzlKit. The internal names (`vivaldikit` folders, storage key, scheduled
task, hook marker, `VK`, `vk-`) are unchanged on purpose, so settings and uninstall keep working. Installed
copies up to 1.3.0 cannot update themselves to a Vitrail release (new repository path and asset name);
running `install.cmd` once moves them over.

## 2. How it works

Vivaldi's interface is an HTML page: `<version>\resources\vivaldi\window.html`.
Vivaldi's own code runs in the invisible `main.html` and renders into the window from there.
`install.ps1` copies `mod\` to `resources\vivaldi\vivaldikit\`, extends `window.html` (CSS and scripts) and
`main.html` (only `main.js`, before Vivaldi's bundle). Originals: `*.vk-orig`. An update creates a new version
folder with a clean `window.html`; the task **VivaldiKit Repatch** (at logon and hourly, using a copy in
`%USERPROFILE%\VivaldiKit`) then hooks the mod in again. Restart Vivaldi afterwards.

### Vitrail releases

The browser requests the latest public stable release from GitHub without credentials. A newer release with a matching ZIP and SHA-256 digest surfaces in the notice and under Vitrail → Updates. This is separate from the task that reapplies Vitrail after a browser update.

The installer registers the Windows `vitrail-update:` link for the current user. The link calls the installed PowerShell updater with fixed arguments and asks before installing. The scheduled task also checks for and installs new releases at logon and hourly. Create `%USERPROFILE%\VivaldiKit\no-update` to stop automatic installation. The updater validates the ZIP size, SHA-256 and embedded version, backs up the files it is about to replace, and restores them on a failed installation. Restart Vivaldi after updating. Install and uninstall with `-NoTask` when testing in isolated folders so the test leaves the handler and the scheduled task alone.

## 3. Changing it

1. Edit in `mod\`, run `scripts\install.ps1` (also updates the installed copy).
2. `scripts\test-instance.ps1` (restart the test instance), then check with `cdp.mjs`.

### Texts and theme

A new visible text is written in English and passed through `VK.t()`, with its German version added to
`mod/lang.js`: German in `german`, the others in `more` as [fr, es, it, pt-BR] (in `settings.js` the helpers already translate
labels).

The installer's answer is stored in `%USERPROFILE%\VivaldiKit\theme.json` (`run` id and `activate`) and copied
next to the mod. `theme.js` acts once per `run` id. A new theme: export it in Vivaldi, save it as
`mod/vitrail-theme.zip`, raise `REVISION` in `theme.js` (installed copies named "Vitrail" (or "Fazzl", its name up to 1.3.0) are then replaced once, edits to them are lost),
and adjust `NAME` if it is renamed. Do not test theme activation by
installing with `-ActivateTheme` while the normal Vivaldi is in use: both share the program folder.

### Publishing a new version

1. Raise the version in `mod/core.js` and in the header of `mod/vivaldikit.css`, extend `CHANGELOG.md` and `README.md`.
2. Commit, set the tag `vX.Y.Z`, push `main` and the tag.
3. Build the package and attach it to the GitHub release:
   `git archive --format=zip --prefix=Vitrail-X.Y.Z/ -o Vitrail-X.Y.Z.zip vX.Y.Z mod scripts/install.ps1 scripts/uninstall.ps1 scripts/update.ps1 scripts/vitrail-roots.ps1 install.cmd uninstall.cmd README.md README.de.md README.es.md README.fr.md README.it.md README.pt-BR.md CHANGELOG.md DEVELOPMENT.md LICENSE docs`
4. Verify that the uploaded asset is named exactly `Vitrail-X.Y.Z.zip` and GitHub reports its SHA-256 digest. The updater uses that asset on the latest stable release.

## 4. Dependencies on Vivaldi (what an update can break)

| Dependency | Effect if it changes |
|---|---|
| `resources\vivaldi\window.html` with `</body>` | the mod does not load at all |
| `.window-buttongroup` > `.window-minimize/.window-maximize/.window-close`, `#tabs-container`, `.toolbar.…on-mainbar`, `#titlebar` | stock buttons or wrong spacing |
| `#browser`, `.isblurred`, `.maximized` | no gray buttons on an unfocused window |
| `.tab-strip` > `.tab-position` > `.tab-wrapper[data-id="tab-<id>"]` > `.tab` | no tab animations |
| `.vivaldi-settings`, `.settings-navigation .VivaldiList-Offset .tree-item`, `.settings-content`, `.settings-search` | the menu entry is missing; use the overlay (Ctrl+Alt+Shift+V) |
| `vivaldi.contextMenu.show/update`, `vivaldi.menubarMenu.show/onAction/onClose`, `chrome.extension.getViews`, `vivaldiWindowId` | menus stay the Windows ones |
| `button.vivaldi`, menu containers of type `bookmarks`, `chrome.bookmarks` | bookmarks missing in the logo menu |
| `.startpage .SpeedDialView` (grid), `.SpeedDials-Wrapper`, `.SpeedDial`, `.SpeedDial-Add-Buttons` | start page stays as Vivaldi has it |
| `#webpage-stack::after` (corner mask), `--radius`, `--edgeLeft/Right` | corners as in Vivaldi (with a light seam at 150 %) |
| `webview.executeScript/getZoom`, `vivaldi.contextMenu.onDocumentMenu`, `vivaldi.editcommand.execute`, `vivaldi.searchEngines.getTemplateUrls` | web page menu stays the Windows one, or single commands do nothing |
| `.OmniDropdown`, `.toolbar-mainbar .UrlBar-AddressField`, `#switch button[data-name*=Download]`, `.SpeedDial`, `#panels-container .panel`, `chrome.downloads` | closing animation, download button, "New shortcut" or glass panels are missing |
| `button[data-name="DownloadButton"]`, `.download-popout` (closes on Escape), `vivaldi.toolbars.*` | no card on the button, or Vivaldi's popup opens too |
| `#switch`, `.button-toolbar.active`, `.panel-collapse-guard > .panel`, `.startpage-navigation-group` | no side bar glass, marker or panel animations |
| `.pageload.progressing`, `.pageload-indicator`, `.page-progress-indicator`, `.webpageview[data-id]`, `chrome.webNavigation` | loading indicator or page fade-in is missing |
| `.UrlBar-AddressField`, `.button-popup`, `.OmniDropdown`, `.quick-command-container`, `.modal-wrapper`, `#panels-container .panel-group` | that look or animation does not apply |
| `.vivaldi-settings`, `.setting-section`, `.setting-group`, `.setting-single`, `.settings-sidebar`, `.settings-search` | settings pages look like Vivaldi's original again, or single blocks sit outside the cards |

## 5. Pitfalls found so far

- `localStorage` is `null` in the UI document. Storage is `chrome.storage.local`.
- Tab animations use the Web Animations API: a CSS class would be removed by Vivaldi's React on the next render.
- A ghost tab only if `chrome.tabs.get` fails (otherwise it was moved, hibernated or hidden with a workspace) and
  only 3 s after startup (session restore swaps tab elements).
- On closing with the mouse, Vivaldi moves the neighbours into the gap without any transition (by keyboard it
  animates them). The strip (`.resize`) changes its length in one step on opening and closing, so the "+"
  button jumps. `tabs.js` slides the jumped tabs and, via a ResizeObserver on `.resize`, the "+"; it cuts the
  closing copy off at the edges of what moves in, on every frame. Holding the neighbours back felt slow.
- `location.reload()` does nothing in the Vivaldi window; restart the test instance to reload.
- Covered windows throttle animations, so the test instance starts without throttling. A screenshot right after
  a mouse move can catch a transition halfway.
- Context menu on web pages: Chromium runs commands with `action: DOCUMENT_…` only in the native menu.
  `main.js` has its own implementation for every command shown (`command()`); the rest is under "Weitere
  Optionen …". Vivaldi gives no position for these menus, so every page remembers its last right click. If it is
  unknown (internal pages, `data:`, frames), the Windows menu appears.
- Do not move, scale or blur anything around Vivaldi's background: it uses `background-attachment: fixed` and
  would jump at the end of the animation.
- `chrome.tabs.create({})` does not open the start page; click the "+" button when testing.
- The settings window is a popup. `chrome.tabs.create` without a `windowId` puts the tab inside it, out of sight:
  open links with `VK.openUrl`.
- "container" entries (extensions, spelling, devices) are filled in natively by Vivaldi, hence "Weitere Optionen …".
- Button colours are generated in `core.js` as exactly one rule per button. A base rule in the CSS once overrode
  the hover colours. Do not add colour rules to the CSS.
- When measuring with `cdp.mjs`, park the pointer in the address field: over a web page `:hover` sticks.
- The menu needs keyboard focus, otherwise keys go to the web page.
- A cloned surface replays its CSS opening animation (`.vk-closing` turns it off), and appended at the end it
  lies on top of the input: insert it at the same place among the siblings.
- Take the suggestion list's size from `offsetWidth/Height`: it is scaled while opening. The copy needs that size
  pinned because other rules apply without the field's "open" class. Nothing may move across the field, or it
  runs over the icons in it.
- Vivaldi animates tab width and position itself (in JS, frame by frame). A CSS transition on `.tab-position`
  restarts on every frame and keeps a new tab at 0 px for about 250 ms. Animate only the content (`.tab-wrapper`).
- `vivaldi.themePrivate.import` only puts a theme into `vivaldi.themes.preview`; installing means moving it to
  `vivaldi.themes.user`. Set `vivaldi.themes.current` before switching `vivaldi.theme.schedule.enabled` to "off",
  or the window keeps the old colours.
- Clicks in web pages do not reach Vivaldi's document; the download card asks `VK.pageClickedSince` instead.
- `VK.onDom` runs on every change (tabs, the suggestion list and the closing panel need the records);
  everything else uses `VK.onFrame`, once per frame.
- A click listener on `window` in the capture phase runs before Vivaldi's own handler on toolbar buttons; a
  plain `element.click()` does not open every toolbar popup, test with real clicks.
- Vivaldi opens the download popup by a command; it is closed with a synthetic Escape.
- Never load the mod twice into the same window (the settings instances remove each other).
- Tab dragging is native (`vivaldi.tabsPrivate.startDrag`), so the test instance cannot drive it. While a tab is
  held and moved, `tabs.js` sets `data-vk-drag` and the hover lift and tab transitions are off.
- Settings pages: Vivaldi lays out `.setting-group` as 220px inline boxes, sometimes wrapped once more in a
  `span` or `div`. The grid replaces that. No `transform`, `filter` or `overflow` on the cards: popups inside
  them are positioned against the window.
- "Copy image": `clipboard.write` is called at once with a promise, because the window must have the focus at
  that moment. The file is fetched and drawn to a PNG; if the site refuses, it is cut out of a screenshot of the
  page (display size). Test it by replacing `navigator.clipboard.write`, not with the real clipboard.

## Installer: finding Vivaldi

Order: folders given on the command line (`install.cmd "D:\Vivaldi"`; folder, `Application`, version folder or
`vivaldi.exe` all work) → `roots.json` in the install folder (remembered from earlier runs) → registry (uninstall
entries, `App Paths`, default-browser entries) → usual folders (user profile, Program Files) → a running Vivaldi
(portable copies). `-List` only prints what was found, `-Only` uses just the given and remembered folders.

Vivaldi in Program Files is not writable for a normal user. The installer asks once (Windows prompt), then
`-MachineSetup` runs elevated: it copies the mod and scripts to `%ProgramData%\Vitrail` (read-only for normal users),
hooks the folders listed there and registers the task `Vitrail Repatch (all users)` (system account, at start-up and
hourly, `install.ps1 -Machine`). The all-users setup only accepts folders where nobody but SYSTEM, administrators and the Windows installer can write (allow-list, checked for the folder, the files that get written and the parents' delete/rename rights), with no links and no second names for the files, again on every task run. That task only reads files from the protected folder, and there is no unattended
update for it. Hourly runs without administrator rights skip such folders with no output. Not testable without a real
prompt: the elevation itself and a real Program Files install; the rest was run with fake folders and a write-protected one.

## Interface traps

- The toolbar spacer receives an inline flex basis. Keep its easing aligned with the panel width. The native panel group clips the contents during opening. Animating opacity on this group also changes the glass.
- Filtered settings use mark elements. Individual matches can use search-current. Keep focus in the search field and adjust only the settings scroll container.
- Start page glass follows start.glass. Preserve transparent and solid widget choices. Use the existing icon backing for shortcuts to keep the grid and drag targets intact.

## Planned

- **Linux**: Vivaldi sits in `/opt/vivaldi` (root only), so the hook needs `sudo` and has to be redone after each
  package update (package manager hook or a systemd path unit). Flatpak and Snap installs are read-only and probably
  out. The settings export/import uses Windows dialogs, the updater is PowerShell, and the window buttons assume the
  Windows/macOS layout; all three need Linux counterparts. Can be tried under WSL first.
- **macOS**: not planned. The Vivaldi app is code-signed, changing it breaks the signature and the updater.

## Known limitations

- Images inside frames use the native menu. Pasting such an image into another program has not been verified.
- The web-panel exit uses the most recent image captured while it was open. If capture is unavailable, or the panel is closed before the first capture finishes, its content disappears immediately.

## Side bar and extensions: what they lean on
- Vivaldi measures the hidden or shown bar before any mod code runs, so the slower width has to come from CSS that is
  already there: `.switcher` (hidden) and `data-vk-bar`, which glide.js sets while the bar is hidden.
- Vivaldi pins `.panel-collapse-guard` with an inline min-width / max-width; glide.js passes a narrower value to CSS.
- Only remember the panel's size while the container is `.expanded`, or the next opening gets the width from mid-close.
- Extensions: `.ExtensionToggleIcon--Expanded` and `.ExtensionIcon--Hidden`. The capsule uses flex `order`, so while
  it is open the hidden ones are shown apart from their place in the list.
