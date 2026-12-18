<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (sprich: WIE-trail) ist französisch für Buntglasfenster. Früher FazzlKit.</i></sub></p>

<p align="center">
  <b>Glas, Bewegung und Fensterknöpfe im macOS-Stil für den Vivaldi-Browser.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.1-8b5cf6" alt="Version 1.5.1">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Sechs Sprachen">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Release-Downloads">
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Deutsch</b> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Dokumentation</b></a>
</p>

![Startseite mit dem Vitrail-Theme](docs/start-page.png)

![Vitrail in Bewegung: Tab-Animationen, Glas-Kontextmenü, Vorschläge in Adress- und Suchleiste, Seitenleiste und versteckte Erweiterungen](docs/preview.webp)

## Einblicke

### Fensterknöpfe
macOS-Farben, Grau, eigene Farbe oder Glas. Größe, Abstand und Seite sind einstellbar.

<p align="center"><img src="docs/window-buttons.png" alt="Die Stile der Fensterknöpfe" width="600"></p>

### Überall Glas

| Kontextmenü | Seitenpaneel | Downloads |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Glas-Kontextmenü" width="300"> | <img src="docs/side-panel.png" alt="Glas-Seitenpaneel" width="300"> | <img src="docs/downloads.png" alt="Download-Karte" width="300"> |

### Eine Einstellungsseite für alles
Ein neuer Eintrag **Vitrail** in Vivaldis Einstellungen, mit einem Reiter je Bereich und Live-Vorschau der Tab-Animationen.

| Fensterknöpfe | Tabs |
|:---:|:---:|
| <img src="docs/settings.png" alt="Einstellungen: Fensterknöpfe" width="440"> | <img src="docs/settings-tabs.png" alt="Einstellungen: Tabs" width="440"> |

| Vivaldi-Einstellungen | Versteckte Erweiterungen |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="Vivaldis Einstellungen im Vitrail-Kartendesign" width="440"> | <img src="docs/extensions.png" alt="Aufgeklappte Erweiterungen neben dem Puzzle-Knopf" width="440"> |

## Funktionen

| | |
|---|---|
| **Fensterknöpfe** | macOS, Grau, eigene Farbe oder Glas; Größe, Abstand, Seite; grau, wenn das Fenster inaktiv ist |
| **Kontextmenü** | Glas, im Browser, auf Webseiten und in Textfeldern; Theme-Farben oder neutrales Klarglas |
| **Animationen** | Tabs öffnen und schließen, Ladeanzeige, neue Seiten, Menüs, Suchvorschläge, Seitenpaneel |
| **Startseite** | Logo, Uhr (24 oder 12 Stunden), Datum und Begrüßung mit deinem Namen, alles mittig, ruhiger Modus, neue Verknüpfung per Rechtsklick |
| **Downloads** | Vivaldis eigener Download-Knopf mit Karte, Fortschrittsring und Haken |
| **Seitenleiste** | Glas-Leiste und Glas-Popups, gleitende Markierung, schmale Scrollbalken, Hover-Effekte |
| **Vivaldi-Einstellungen** | Vivaldis eigene Einstellungsseiten mit Karten, Schaltern und Glas-Seitenleiste |
| **Vitrail-Theme** | dunkelblaues Theme mit eigenem Hintergrund, wird mit dem Mod installiert |
| **Sicherung** | Einstellungen als Datei exportieren und importieren, in jedem Ordner |
| **Sprachen** | Englisch (Standard), Deutsch, Französisch, Spanisch, Italienisch und Portugiesisch (Brasilien) |

## Installieren

1. Unter **Releases** die Datei `Vitrail-<Version>.zip` herunterladen und entpacken.
2. `install.cmd` doppelklicken.
3. **Vitrail-Theme aktivieren?** beantworten (Enter = ja, `n` = nur zu den Themes hinzufügen).
4. Vivaldi neu starten.

Eine geplante Aufgabe (`VivaldiKit Repatch`) hängt den Mod nach Vivaldi-Updates wieder ein.

Der Installer findet Vivaldi selbst. Liegt es woanders (anderes Laufwerk, portabel), ziehe den Ordner auf `install.cmd` oder starte `install.cmd "D:\Vivaldi"`. Ist Vivaldi für alle Benutzer installiert, fragt Windows einmal nach Administratorrechten.

Vitrail prüft beim Vivaldi-Start die öffentlichen GitHub-Releases und meldet eine neue Version. Unter **Vitrail → Über** kannst du manuell suchen und die automatische Installation steuern. Die geplante Aufgabe installiert geprüfte Releases bei der Anmeldung oder bei ihrer stündlichen Prüfung. Starte Vivaldi danach neu.

## Bedienen

| | |
|---|---|
| Einstellungen | Vivaldi-Einstellungen → **Vitrail** |
| Sprache | oben rechts auf der Seite |
| Alles aus und wieder an | `Strg+Alt+Umschalt+K` |
| Einstellungen als Overlay | `Strg+Alt+Umschalt+V` |
| Entfernen | `uninstall.cmd` |

Beim Aktivieren des Themes wird Vivaldis Hell/Dunkel-Zeitplan für Themes ausgeschaltet; ändern kannst du das
jederzeit unter Einstellungen → Themes. Beim Entfernen des Mods bleibt das Theme in deiner Liste.

## Gut zu wissen

- Getestet mit Vivaldi 8.3.4191.57 unter Windows 11. Ein größeres Vivaldi-Update kann einzelne Funktionen brechen.
- Vorerst nur Windows. Linux ist geplant, macOS wird nicht unterstützt.
- Der Mod ändert zwei Dateien im Programmordner (`window.html`, `main.html`); die Originale liegen als
  `*.vk-orig` daneben.
- Intern heißen Ordner, Dateien und die Aufgabe noch `vivaldikit`.
- Die Bilder zeigen ein Demo-Profil mit erfundenen Verknüpfungen und Dateien.

## Projekt und Lizenz

Vitrail ist ein unabhängiges, inoffizielles Projekt von FAZZL. FAZZL arbeitet für Vitrail nicht mit Vivaldi Technologies zusammen. Vivaldi Technologies sponsert, empfiehlt und unterstützt das Projekt nicht.

Vitrail benötigt eine separate Installation des Vivaldi-Browsers. Das Paket enthält den Mod und seine Begleitdateien. Der Name „Vivaldi“ bezeichnet den kompatiblen Browser. Der Name und das Logo von Vivaldi gehören den jeweiligen Rechteinhabern.

Die [Lizenz zur persönlichen Nutzung](LICENSE) gilt für die Vitrail-Inhalte, für die FAZZL Nutzungsrechte vergeben darf. Für Vivaldi-Marken und andere Inhalte Dritter gelten die jeweiligen Bedingungen. Für die Nutzung des Browsers gilt die [Lizenzvereinbarung von Vivaldi](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[Aufbau und Entwicklung](DEVELOPMENT.md) · [Änderungen](CHANGELOG.md) · [Website](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Impressum](https://www.fazzl.dev/imprint) · [Datenschutz](https://www.fazzl.dev/privacy)
