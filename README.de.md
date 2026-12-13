# FazzlKit for Vivaldi

Ein Mod, der die Oberfläche des Vivaldi-Browsers moderner und lebendiger macht: Glas, weiche Animationen,
Fensterknöpfe im macOS-Stil und eine aufgeräumte Startseite.

von FAZZL · Version 1.2.0 · Windows · [English](README.md) | **Deutsch**

![Startseite](docs/start-page.png)

## Funktionen

- **Fensterknöpfe:** macOS-Farben, Grau, eigene Farbe oder Glas; Größe, Abstand und Seite wählbar
- **Glas-Kontextmenü:** im Browser, auf Webseiten und in Textfeldern, in Theme-Farben oder als neutrales Klarglas
- **Animationen:** Tabs öffnen und schließen (mit Vorschau), Ladeanzeige, neue Seiten, Menüs, Suchvorschläge
- **Startseite:** Logo, Uhr, Datum und Begrüßung, alles mittig, ruhiger Modus, neue Verknüpfung per Rechtsklick
- **Downloads:** Knopf neben der Adressleiste mit Karte, Fortschrittsring und Haken
- **Sprachen:** Englisch (Standard) und Deutsch
- **Fazzl-Theme:** dunkelblaues Theme mit eigenem Hintergrund, wird mit dem Mod installiert
- **Details:** Glas-Seitenpaneele, saubere runde Seitenecken, schlanker Fokusrand

## Installieren

1. Unter **Releases** die Datei `FazzlKit-<Version>.zip` herunterladen und entpacken.
2. `install.cmd` doppelklicken.
3. Die Frage **Fazzl-Theme aktivieren?** beantworten (Enter = ja, `n` = nur zu den Themes hinzufügen).
4. Vivaldi neu starten.

Eine geplante Aufgabe (`VivaldiKit Repatch`) hängt den Mod nach Vivaldi-Updates wieder ein.
Zum Aktualisieren die neue Version entpacken und `install.cmd` erneut ausführen.

## Bedienen

- Einstellungen: Vivaldi-Einstellungen → **FazzlKit**
- Sprache auf Deutsch: erster Eintrag auf der Seite (**Language / Sprache**)
- Alles aus und wieder an: `Strg+Alt+Umschalt+K`
- Einstellungen als Overlay: `Strg+Alt+Umschalt+V`
- Entfernen: `uninstall.cmd`

Beim Aktivieren des Themes wird Vivaldis Hell/Dunkel-Zeitplan für Themes ausgeschaltet; ändern kannst du das
jederzeit unter Einstellungen → Themes. Beim Entfernen des Mods bleibt das Theme in deiner Liste.

## Gut zu wissen

- Getestet mit Vivaldi 8.3.4191.57 unter Windows 11. Ein größeres Vivaldi-Update kann einzelne Funktionen brechen.
- Der Mod ändert zwei Dateien im Programmordner (`window.html`, `main.html`); die Originale liegen als
  `*.vk-orig` daneben.
- Inoffizielles privates Projekt, nicht mit Vivaldi Technologies verbunden. „Vivaldi“ und das Logo sind Marken
  des Inhabers.

Aufbau und Entwicklung: [DEVELOPMENT.md](DEVELOPMENT.md) · Änderungen: [CHANGELOG.md](CHANGELOG.md)
