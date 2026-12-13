# FazzlKit for Vivaldi

A mod that makes the Vivaldi browser feel more modern and alive: glass, soft animations, macOS-style window
buttons and a tidy start page.

by FAZZL · version 1.2.0 · Windows · **English** | [Deutsch](README.de.md)

![Start page](docs/start-page.png)

## Features

- **Window buttons:** macOS colours, gray, your own colour or glass; size, spacing and side are adjustable
- **Glass context menu:** in the browser, on web pages and in text fields, in theme colours or as neutral clear glass
- **Animations:** opening and closing tabs (with a live preview), loading indicator, new pages, menus, suggestions
- **Start page:** logo, clock, date and greeting, all centred, calm mode, new shortcut via right click
- **Downloads:** button next to the address field with a card, progress ring and check mark
- **Languages:** English (default) and German
- **Fazzl theme:** a dark blue theme with its own background, installed with the mod
- **Details:** glass side panels, clean rounded page corners, slim focus ring

| Clear glass | Settings |
|---|---|
| ![Clear glass](docs/clear-glass.png) | ![Settings](docs/settings.png) |

## Install

1. Download `FazzlKit-<version>.zip` from **Releases** and unpack it.
2. Double-click `install.cmd`.
3. Answer the question **Activate the Fazzl theme?** (Enter = yes, `n` = only add it to your themes).
4. Restart Vivaldi.

A scheduled task (`VivaldiKit Repatch`) puts the mod back in after Vivaldi updates itself.
To upgrade, unpack the new version and run `install.cmd` again.

## Use

- Settings: Vivaldi settings → **FazzlKit**
- Language: first entry on that page (**Language / Sprache**)
- Everything off and on again: `Ctrl+Alt+Shift+K`
- Settings as an overlay: `Ctrl+Alt+Shift+V`
- Remove: `uninstall.cmd`

Activating the theme also turns off Vivaldi's light/dark theme schedule; change it under Settings → Themes at any
time. Removing the mod leaves the theme in your list.

## Good to know

- Tested with Vivaldi 8.3.4191.57 on Windows 11. A larger Vivaldi update can break single features.
- The mod changes two files in Vivaldi's program folder (`window.html`, `main.html`); the originals are kept
  next to them as `*.vk-orig`.
- Internally, folders, files and the task are still called `vivaldikit`.
- FazzlKit is an unofficial personal project. It is not affiliated with or endorsed by Vivaldi Technologies.
  "Vivaldi" and its logo are trademarks of their owner.

How it works, dependencies and development: [DEVELOPMENT.md](DEVELOPMENT.md) · Changes: [CHANGELOG.md](CHANGELOG.md)
