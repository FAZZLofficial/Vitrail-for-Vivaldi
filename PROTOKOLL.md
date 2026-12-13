# Glazzl-Protokoll (Version 1.1.0, von FAZZL)

Angezeigt wird „Glazzl“; Ordner, Speicher-Schlüssel, Aufgabe „VivaldiKit Repatch“ und Dateinamen heißen weiter `vivaldikit`.
Name und Version stehen oben in `mod/core.js`.

Stand: 13.12.2026, getestet mit Vivaldi 8.3.4191.57 (Windows 11), in einer eigenen Testinstanz.

## 1. Aufbau

| Pfad | Inhalt |
|---|---|
| `mod/core.js` | Einstellungen (`chrome.storage.local`), setzt `data-vk-*` auf `<html>`, ein DOM-Observer, Notschalter |
| `mod/tabs.js` | Animation beim Öffnen und Schließen von Tabs |
| `mod/page.js` | Ladezustand am Tab, Einblenden neuer Seiten, Position des Rechtsklicks (`VK.pointer`) |
| `mod/start.js` | Startseite: Logo mit Schriftzug, Uhr, Datum, Begrüßung |
| `mod/dropdown.js` | Vorschlagsliste beim Schließen: Kopie klappt unter dem Feld weg, das Feld rundet sich ab |
| `mod/downloads.js` | Download-Knopf neben der Adressleiste mit Glas-Karte |
| `mod/menu.js` | Glas-Kontextmenü (im Fenster) |
| `mod/main.js` | läuft in `main.html`, reicht Vivaldis Menüs an `menu.js` weiter |
| `mod/settings.js` | Bereich „Glazzl“ in Vivaldis Einstellungen, Overlay (Strg+Alt+Umschalt+V) |
| `mod/vivaldikit.css` | alles Sichtbare: Fensterknöpfe, Tabs, Adressleiste, Popups, Paneele |
| `scripts/install.ps1` / `uninstall.ps1` | in `window.html` einhängen bzw. wieder entfernen |
| `scripts/test-instance.ps1` | getrenntes Vivaldi mit Testprofil und Debug-Port 9333 |
| `scripts/cdp.mjs` | Testhelfer: `list`, `eval datei.js`, `shot bild.png`, `click x,y`, `move x,y`, `log` |

## 2. Wie es funktioniert

Vivaldis Oberfläche ist eine HTML-Seite: `<Version>\resources\vivaldi\window.html`.
Vivaldis Programmcode selbst läuft in der unsichtbaren `main.html` und zeichnet von dort ins Fenster.
`install.ps1` kopiert `mod\` nach `resources\vivaldi\vivaldikit\`, ergänzt `window.html` (CSS und
Skripte) und `main.html` (nur `main.js`, vor Vivaldis Bundle). Originale: `*.vk-orig`. Ein Update legt einen neuen
Versionsordner mit sauberer `window.html` an; die Aufgabe **VivaldiKit Repatch** (bei Anmeldung und
stündlich, Kopie in `%USERPROFILE%\VivaldiKit`) hängt den Mod dann wieder ein. Danach Vivaldi neu starten.

## 3. Ändern

1. In `mod\` ändern, `scripts\install.ps1` ausführen (aktualisiert auch die installierte Kopie).
2. `scripts\test-instance.ps1` (Neustart der Testinstanz), dann mit `cdp.mjs` prüfen.

### Neue Version veröffentlichen

1. Version in `mod/core.js` und im Kopf von `mod/vivaldikit.css` anheben, `CHANGELOG.md` und `README.md` ergänzen.
2. Committen, Tag `vX.Y.Z` setzen, `main` und den Tag pushen.
3. Paket bauen und an das GitHub-Release hängen:
   `git archive --format=zip --prefix=Glazzl-X.Y.Z/ -o Glazzl-X.Y.Z.zip vX.Y.Z mod scripts/install.ps1 scripts/uninstall.ps1 install.cmd uninstall.cmd README.md CHANGELOG.md docs`

## 4. Abhängigkeiten von Vivaldi (was ein Update brechen kann)

| Abhängigkeit | Wirkung, wenn sie sich ändert |
|---|---|
| `resources\vivaldi\window.html` mit `</body>` | Mod lädt gar nicht |
| `.window-buttongroup` > `.window-minimize/.window-maximize/.window-close`, `#tabs-container`, `.toolbar.…on-mainbar`, `#titlebar` | Standard-Knöpfe bzw. falsche Abstände |
| `#browser`, `.isblurred`, `.maximized` | graue Knöpfe bei unfokussiertem Fenster fehlen |
| `.tab-strip` > `.tab-position` > `.tab-wrapper[data-id="tab-<id>"]` > `.tab` | keine Tab-Animationen |
| `.vivaldi-settings`, `.settings-navigation .VivaldiList-Offset .tree-item`, `.settings-content`, `.settings-search` | Menüeintrag fehlt; dann Overlay mit Strg+Alt+Umschalt+V |
| `vivaldi.contextMenu.show/update`, `vivaldi.menubarMenu.show/onAction/onClose`, `chrome.extension.getViews`, `vivaldiWindowId` | Menüs bleiben die von Windows |
| `button.vivaldi`, Menü-Container vom Typ `bookmarks`, `chrome.bookmarks` | Lesezeichen im Logo-Menü fehlen |
| `.startpage .SpeedDialView` (Grid), `.SpeedDials-Wrapper`, `.SpeedDial`, `.SpeedDial-Add-Buttons` | Startseite bleibt wie von Vivaldi |
| `#webpage-stack::after` (Eckenmaske), `--radius`, `--edgeLeft/Right` | Ecken wie von Vivaldi (bei 150 % mit heller Kante) |
| `webview.executeScript/getZoom`, `vivaldi.contextMenu.onDocumentMenu`, `vivaldi.editcommand.execute`, `vivaldi.searchEngines.getTemplateUrls` | Webseiten-Menü bleibt das von Windows bzw. einzelne Befehle tun nichts |
| `.OmniDropdown`, `.toolbar-mainbar .UrlBar-AddressField`, `#switch button[data-name*=Download]`, `.SpeedDial`, `#panels-container .panel`, `chrome.downloads` | Schließ-Animation, Download-Knopf, „Neue Verknüpfung“ bzw. Glas-Paneele fehlen |
| `.pageload.progressing`, `.pageload-indicator`, `.page-progress-indicator`, `.webpageview[data-id]`, `chrome.webNavigation` | Ladeanzeige bzw. Einblenden fehlt |
| `.UrlBar-AddressField`, `.button-popup`, `.OmniDropdown`, `.quick-command-container`, `.modal-wrapper`, `#panels-container .panel-group` | jeweilige Optik/Animation greift nicht |

## 5. Fallen, die es schon gab

- `localStorage` ist im UI-Dokument `null`. Speicher ist `chrome.storage.local`.
- Tab-Animationen per Web Animations API: eine CSS-Klasse würde Vivaldis React beim nächsten Rendern entfernen.
- Ghost-Tab nur, wenn `chrome.tabs.get` scheitert (sonst verschoben, Ruhezustand, Arbeitsbereich) und erst
  3 s nach dem Start (Sitzungswiederherstellung tauscht Tab-Elemente aus).
- `location.reload()` wirkt im Vivaldi-Fenster nicht; zum Neuladen die Testinstanz neu starten.
- Verdeckte Fenster drosseln Animationen; die Testinstanz startet deshalb ohne Drosselung. Ein Bildschirmfoto
  direkt nach einer Mausbewegung kann mitten in einem Übergang liegen.
- Kontextmenü auf Webseiten: Befehle mit `action: DOCUMENT_…` führt Chromium nur im nativen Menü aus.
  `main.js` hat für jeden angezeigten Befehl eine eigene Umsetzung (`command()`); der Rest steht unter
  „Weitere Optionen …“. Vivaldi nennt für diese Menüs keine Position: jede Seite merkt sich ihren letzten
  Rechtsklick. Ist er unbekannt (interne Seiten, `data:`, Rahmen in der Seite), kommt das Windows-Menü.
- Nichts um Vivaldis Hintergrund herum verschieben, skalieren oder weichzeichnen: der Hintergrund hängt an
  `background-attachment: fixed` und springt sonst am Ende der Animation (das „Zucken“ beim neuen Tab).
- `chrome.tabs.create({})` öffnet nicht die Startseite; zum Testen den „+“-Knopf anklicken.
- Einträge aus „container“ (Erweiterungen,
  Rechtschreibung, Geräte) füllt Vivaldi nativ: dafür gibt es „Weitere Optionen …“.
- Knopffarben entstehen in `core.js` als genau eine Regel je Knopf. Vorher überstimmte die CSS-Grundregel
  die Hoverfarben (macOS wurde beim Überfahren grau). Keine Farbregeln zusätzlich ins CSS schreiben.
- Beim Messen mit `cdp.mjs` den Zeiger in der Adressleiste parken: über der Webseite bleibt `:hover` hängen.
- Menü braucht den Tastaturfokus, sonst gehen die Tasten an die Webseite.
- Eine geklonte Oberfläche spielt ihre CSS-Aufklapp-Animation erneut ab (`.vk-closing` schaltet sie ab), und
  ans Ende gehängt liegt sie über dem Eingabefeld: an derselben Stelle zwischen den Geschwistern einfügen.
- Maße der Vorschlagsliste über `offsetWidth/Height` nehmen: beim Aufklappen ist sie skaliert. Die Kopie
  braucht diese Maße fest, weil ihr ohne die „offen“-Klasse des Felds andere Regeln gelten. Nichts darf über
  das Feld laufen, sonst fährt es über die Symbole darin.
- Vivaldi animiert Breite und Lage der Tabs selbst (per JS, Bild für Bild). Eine CSS-Transition auf
  `.tab-position` startet dabei bei jedem Bild neu und hält den neuen Tab rund 250 ms bei 0 px. Nur den Inhalt
  (`.tab-wrapper`) animieren.
- Klicks in Webseiten erreichen das Vivaldi-Dokument nicht; die Download-Karte fragt dafür `VK.pageClickedSince`.
- Den Mod nie zweimal in dasselbe Fenster laden (die Settings-Instanzen räumen sich gegenseitig ab).

## 6. Nicht geprüft

- Download-Karte: Datei per Klick öffnen, „Im Ordner zeigen“, sehr lange Dateinamen.
- Paneele Verlauf, Notizen, Übersetzen, Lesezeichen im Glas-Stil (geprüft: Downloads); Paneel rechts.
- „Neue Verknüpfung“: Dialog geöffnet, aber nichts gespeichert.

- Im echten Vivaldi-Profil (nur Testprofil).
- Verhalten nach einem echten Vivaldi-Update (Aufgabe ist angelegt, noch kein Update gesehen).
- Knöpfe links zusammen mit horizontaler Menüleiste, Pop-up-Fenster, Vollbild.
- Tab-Stapel, Arbeitsbereichswechsel mit vielen Tabs, Ziehen mit der Maus.
- Schnellbefehle-Fenster.
- Lesezeichen- und Panel-Menüs, Menüs in Pop-up-Fenstern, bei zwei offenen Fenstern, auf Seiten mit
  eigenem Zoom oder eingebetteten Rahmen.
- Aus dem Webseiten-Menü: Bild kopieren/speichern, Link speichern, Drucken, Suchen (nur „Befehl“-Variante geprüft).
- Startseite mit sehr vielen Kacheln (Scrollen) und mit eigenem Hintergrundbild.
