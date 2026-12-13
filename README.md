# FazzlKit for Vivaldi

A mod that makes the Vivaldi browser feel more modern and alive: glass, soft animations, macOS-style window
buttons and a tidy start page.

by FAZZL · version 1.1.0 · Windows

![Start page](docs/start-page.png)

## Features

- **Window buttons:** macOS colours, gray, your own colour or glass; size, spacing and side are adjustable
- **Glass context menu:** in the browser, on web pages and in text fields, in theme colours or as neutral clear glass
- **Animations:** opening and closing tabs (with a live preview), loading indicator, new pages, menus, suggestions
- **Start page:** logo, clock, date and greeting, all centred, calm mode, new shortcut via right click
- **Downloads:** button next to the address field with a card, progress ring and check mark
- **Details:** glass side panels, clean rounded page corners, slim focus ring

| Clear glass | Settings |
|---|---|
| ![Clear glass](docs/clear-glass.png) | ![Settings](docs/settings.png) |

## Install

1. Download `FazzlKit-<version>.zip` from **Releases** and unpack it.
2. Double-click `install.cmd`.
3. Restart Vivaldi.

A scheduled task (`VivaldiKit Repatch`) puts the mod back in after Vivaldi updates itself.
To upgrade, unpack the new version and run `install.cmd` again.

## Use

- Settings: Vivaldi settings → **FazzlKit**
- Everything off and on again: `Ctrl+Alt+Shift+K`
- Settings as an overlay: `Ctrl+Alt+Shift+V`
- Remove: `uninstall.cmd`

The settings inside the browser are currently in German.

## Good to know

- Tested with Vivaldi 8.3.4191.57 on Windows 11. A larger Vivaldi update can break single features.
- The mod changes two files in Vivaldi's program folder (`window.html`, `main.html`); the originals are kept
  next to them as `*.vk-orig`.
- Internally, folders, files and the task are still called `vivaldikit`.
- FazzlKit is an unofficial personal project. It is not affiliated with or endorsed by Vivaldi Technologies.
  "Vivaldi" and its logo are trademarks of their owner.

How it works, dependencies and development: [DEVELOPMENT.md](DEVELOPMENT.md) · Changes: [CHANGELOG.md](CHANGELOG.md)
