<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (say: VEE-trail) is French for stained glass window. Formerly FazzlKit.</i></sub></p>

<p align="center">
  <b>Glass, motion and macOS-style window buttons for the Vivaldi browser.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.1-8b5cf6" alt="Version 1.5.1">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Six languages">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Release downloads">
</p>

<p align="center">
  <b>English</b> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Documentation</b></a>
</p>

![Start page with the Vitrail theme](docs/start-page.png)

![Vitrail in motion: opening and closing tabs, the glass context menu, address and search suggestions, the sidebar and hidden extensions](docs/preview.webp)

## Highlights

### Window buttons
macOS colours, gray, your own colour or glass. Size, spacing and side are adjustable.

<p align="center"><img src="docs/window-buttons.png" alt="The window button styles" width="600"></p>

### Glass everywhere

| Context menu | Side panel | Downloads |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Glass context menu" width="300"> | <img src="docs/side-panel.png" alt="Glass side panel" width="300"> | <img src="docs/downloads.png" alt="Download card" width="300"> |

### One settings page for everything
A new **Vitrail** entry in Vivaldi's settings, with a tab per area and a live preview of the tab animations.

| Window buttons | Tabs |
|:---:|:---:|
| <img src="docs/settings.png" alt="Settings: window buttons" width="440"> | <img src="docs/settings-tabs.png" alt="Settings: tabs" width="440"> |

| Vivaldi settings | Hidden extensions |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="Vivaldi's settings with the Vitrail card design" width="440"> | <img src="docs/extensions.png" alt="Hidden extensions unfolded beside the puzzle button" width="440"> |

## Features

| | |
|---|---|
| **Window buttons** | macOS, gray, own colour or glass; size, spacing, side; gray while the window is inactive |
| **Context menu** | Glass, in the browser, on web pages and in text fields; theme colours or neutral clear glass |
| **Animations** | Opening and closing tabs, loading indicator, new pages, menus, suggestions, side panel |
| **Start page** | Logo, clock (24 or 12 hour), date and greeting with your name, all centred, calm mode, new shortcut via right click |
| **Downloads** | Vivaldi's own download button with a card, progress ring and check mark |
| **Side bar** | Glass bar and popups, gliding marker, slim scrollbars, hover effects |
| **Vivaldi settings** | Vivaldi's own settings pages with cards, switches and a glass sidebar |
| **Vitrail theme** | Dark blue theme with its own background, installed with the mod |
| **Backup** | Export and import your settings as a file, in any folder |
| **Languages** | English (default), German, French, Spanish, Italian and Portuguese (Brazil) |

## Install

1. Download `Vitrail-<version>.zip` from **Releases** and unpack it.
2. Double-click `install.cmd`.
3. Answer **Activate the Vitrail theme?** (Enter = yes, `n` = only add it to your themes).
4. Restart Vivaldi.

A scheduled task (`VivaldiKit Repatch`) puts the mod back in after Vivaldi updates itself.

The installer finds Vivaldi on its own. If yours is somewhere else (another drive, portable), drop its folder onto `install.cmd` or run `install.cmd "D:\Vivaldi"`. If Vivaldi is installed for all users, Windows asks once for administrator rights.

Vitrail checks public GitHub releases when Vivaldi starts and shows a notice when a newer version is available. Under **Vitrail → About**, you can check manually and control automatic installation. The scheduled task installs verified releases at logon or during its hourly check. Restart Vivaldi to load the update.

## Use

| | |
|---|---|
| Settings | Vivaldi settings → **Vitrail** |
| Language | top right of that page |
| Everything off and on again | `Ctrl+Alt+Shift+K` |
| Settings as an overlay | `Ctrl+Alt+Shift+V` |
| Remove | `uninstall.cmd` |

Activating the theme also turns off Vivaldi's light/dark theme schedule; change it under Settings → Themes at any
time. Removing the mod leaves the theme in your list.

## Good to know

- Tested with Vivaldi 8.3.4191.57 on Windows 11. A larger Vivaldi update can break single features.
- Windows only for now. Linux is planned; macOS is not supported.
- The mod changes two files in Vivaldi's program folder (`window.html`, `main.html`); the originals are kept
  next to them as `*.vk-orig`.
- Internally, folders, files and the task are still called `vivaldikit`.
- The pictures show a demo profile with made-up shortcuts and files.

## Project and license

Vitrail is an independent, unofficial project by FAZZL. FAZZL does not work with Vivaldi Technologies on Vitrail, and Vivaldi Technologies does not sponsor, endorse or support the project.

Vitrail requires a separate installation of the Vivaldi browser. The package contains only the mod and its accompanying files. The Vivaldi name identifies the compatible browser. Vivaldi's name and logo belong to their respective rights holders.

FAZZL's [Personal Use License](LICENSE) covers Vitrail material that FAZZL has the right to license. Vivaldi trademarks and other third-party material remain subject to their own terms. Vivaldi software is covered by the [Vivaldi End User License Agreement](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[How it works and development](DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [Website](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Imprint](https://www.fazzl.dev/imprint) · [Privacy](https://www.fazzl.dev/privacy)
