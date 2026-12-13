# FazzlKit for Vivaldi: development notes (1.2.0)

The displayed name is "FazzlKit". Folders, the storage key, the task "VivaldiKit Repatch" and file names are
still `vivaldikit`. Name and version are at the top of `mod/core.js`.

State: 2026-12-13, tested with Vivaldi 8.3.4191.57 (Windows 11) in a separate test instance.

## 1. Layout

| Path | Content |
|---|---|
| `mod/core.js` | settings (`chrome.storage.local`), sets `data-vk-*` on `<html>`, one DOM observer, emergency switch |
| `mod/lang.js` | `VK.t()`: texts in the code are English, this file holds the German ones |
| `mod/theme.js`, `mod/fazzl-theme.zip` | adds the Fazzl theme once per installer run, activates it if asked |
| `mod/tabs.js` | tab open and close animations |
| `mod/page.js` | loading state on tabs, fade-in of new pages, position of the right click (`VK.pointer`) |
| `mod/start.js` | start page: logo with wordmark, clock, date, greeting |
| `mod/dropdown.js` | closing the suggestion list: a copy folds away below the field, the field rounds off |
| `mod/downloads.js` | download button next to the address field with a glass card |
| `mod/menu.js` | glass context menu (in the window) |
| `mod/main.js` | runs in `main.html`, hands Vivaldi's menus to `menu.js` |
| `mod/settings.js` | the "FazzlKit" page in Vivaldi's settings, overlay (Ctrl+Alt+Shift+V) |
| `mod/vivaldikit.css` | everything visible: window buttons, tabs, address field, popups, panels |
| `mod/icon.png` | the FazzlKit icon on the settings page |
| `docs/` | banner and screenshots of the READMEs (demo profile, no third-party logos) |
| `scripts/install.ps1` / `uninstall.ps1` | hook into `window.html` or remove the hook |
| `scripts/test-instance.ps1` | separate Vivaldi with a test profile and debug port 9333 |
| `scripts/cdp.mjs` | test helper: `list`, `eval file.js`, `shot image.png`, `click x,y`, `move x,y`, `log` |

## 2. How it works

Vivaldi's interface is an HTML page: `<version>\resources\vivaldi\window.html`.
Vivaldi's own code runs in the invisible `main.html` and renders into the window from there.
`install.ps1` copies `mod\` to `resources\vivaldi\vivaldikit\`, extends `window.html` (CSS and scripts) and
`main.html` (only `main.js`, before Vivaldi's bundle). Originals: `*.vk-orig`. An update creates a new version
folder with a clean `window.html`; the task **VivaldiKit Repatch** (at logon and hourly, using a copy in
`%USERPROFILE%\VivaldiKit`) then hooks the mod in again. Restart Vivaldi afterwards.

## 3. Changing it

1. Edit in `mod\`, run `scripts\install.ps1` (also updates the installed copy).
2. `scripts\test-instance.ps1` (restart the test instance), then check with `cdp.mjs`.

### Texts and theme

A new visible text is written in English and passed through `VK.t()`, with its German version added to
`mod/lang.js` (in `settings.js` the helpers already translate labels).

The installer's answer is stored in `%USERPROFILE%\VivaldiKit\theme.json` (`run` id and `activate`) and copied
next to the mod. `theme.js` acts once per `run` id. A new theme: export it in Vivaldi, save it as
`mod/fazzl-theme.zip`, and adjust `NAME` in `theme.js` if it is renamed. Do not test theme activation by
installing with `-ActivateTheme` while the normal Vivaldi is in use: both share the program folder.

### Publishing a new version

1. Raise the version in `mod/core.js` and in the header of `mod/vivaldikit.css`, extend `CHANGELOG.md` and `README.md`.
2. Commit, set the tag `vX.Y.Z`, push `main` and the tag.
3. Build the package and attach it to the GitHub release:
   `git archive --format=zip --prefix=FazzlKit-X.Y.Z/ -o FazzlKit-X.Y.Z.zip vX.Y.Z mod scripts/install.ps1 scripts/uninstall.ps1 install.cmd uninstall.cmd README.md README.de.md CHANGELOG.md DEVELOPMENT.md docs`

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
| `.pageload.progressing`, `.pageload-indicator`, `.page-progress-indicator`, `.webpageview[data-id]`, `chrome.webNavigation` | loading indicator or page fade-in is missing |
| `.UrlBar-AddressField`, `.button-popup`, `.OmniDropdown`, `.quick-command-container`, `.modal-wrapper`, `#panels-container .panel-group` | that look or animation does not apply |

## 5. Pitfalls found so far

- `localStorage` is `null` in the UI document. Storage is `chrome.storage.local`.
- Tab animations use the Web Animations API: a CSS class would be removed by Vivaldi's React on the next render.
- A ghost tab only if `chrome.tabs.get` fails (otherwise it was moved, hibernated or hidden with a workspace) and
  only 3 s after startup (session restore swaps tab elements).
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
- Never load the mod twice into the same window (the settings instances remove each other).

## 6. Not tested

- Download card: opening a file by click, "show in folder", very long file names.
- History, notes, translate and bookmark panels in glass style (tested: downloads); panel on the right.
- "New shortcut": the dialog opened, nothing was saved.
- A real Vivaldi profile (test profile only).
- The theme question typed in a real console window (only piped answers and the mod side were tested).
- Behaviour after a real Vivaldi update (the task exists, no update seen yet).
- Buttons on the left together with a horizontal menu bar, pop-up windows, full screen.
- Vertical tabs, tab stacks, switching workspaces with many tabs, dragging with the mouse.
- Quick commands window.
- Bookmark and panel menus, menus in pop-up windows, with two open windows, on pages with their own zoom or frames.
- From the web page menu: copy/save image, save link, print, search (only the "command" variant was tested).
- Start page with very many tiles (scrolling) and with its own background image.
