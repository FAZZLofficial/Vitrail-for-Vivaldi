# Glazzl

Ein Mod, der die Oberfläche des Vivaldi-Browsers moderner und lebendiger macht: Glas, weiche Animationen,
Fensterknöpfe im macOS-Stil und eine aufgeräumte Startseite.

von FAZZL · Version 1.0.1 · Windows

![Startseite](docs/startseite.png)

## Funktionen

- **Fensterknöpfe:** macOS-Farben, Grau, eigene Farbe oder Glas, Größe, Abstand und Seite wählbar
- **Glas-Kontextmenü:** im Browser, auf Webseiten und in Textfeldern, in Theme-Farben oder als neutrales Klarglas
- **Animationen:** Tabs öffnen und schließen, Ladeanzeige, neue Seiten, Menüs, Suchvorschläge
- **Startseite:** Logo, Uhr, Datum und Begrüßung, alles mittig, ruhiger Modus, neue Verknüpfung per Rechtsklick
- **Downloads:** Knopf neben der Adressleiste mit Karte, Fortschrittsring und Haken
- **Details:** Glas-Seitenpaneele, saubere runde Seitenecken, schlanker Fokusrand

| Klarglas | Einstellungen |
|---|---|
| ![Klarglas](docs/klarglas.png) | ![Einstellungen](docs/einstellungen.png) |

## Installieren

1. Unter **Releases** die Datei `Glazzl-<Version>.zip` herunterladen und entpacken.
2. `install.cmd` doppelklicken.
3. Vivaldi neu starten.

Eine geplante Aufgabe (`VivaldiKit Repatch`) hängt den Mod nach Vivaldi-Updates automatisch wieder ein.
Zum Aktualisieren einfach die neue Version entpacken und `install.cmd` erneut ausführen.

## Bedienen

- Einstellungen: Vivaldi-Einstellungen → **Glazzl**
- Alles aus und wieder an: `Strg+Alt+Umschalt+K`
- Einstellungen als Overlay: `Strg+Alt+Umschalt+V`
- Entfernen: `uninstall.cmd`

## Gut zu wissen

- Getestet mit Vivaldi 8.3.4191.57 unter Windows 11. Ein größeres Vivaldi-Update kann einzelne Funktionen
  brechen.
- Der Mod ändert zwei Dateien im Vivaldi-Programmordner (`window.html`, `main.html`); die Originale werden
  als `*.vk-orig` daneben gesichert.
- Intern heißen Ordner, Dateien und Aufgabe noch `vivaldikit`.
- Glazzl ist ein privates Projekt und gehört nicht zu Vivaldi Technologies.

Aufbau, Abhängigkeiten und Entwicklung: [PROTOKOLL.md](PROTOKOLL.md) · Änderungen: [CHANGELOG.md](CHANGELOG.md)
