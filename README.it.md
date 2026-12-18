<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (si pronuncia «vi-trai») in francese significa vetrata colorata. Prima si chiamava FazzlKit.</i></sub></p>

<p align="center">
  <b>Vetro, movimento e pulsanti finestra in stile macOS per il browser Vivaldi.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.0-8b5cf6" alt="Version 1.5.0">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Sei lingue">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Download">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <b>Italiano</b> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Documentazione</b></a>
</p>

![Pagina iniziale con il tema Vitrail](docs/start-page.png)

![Vitrail in movimento: schede, menu contestuale in vetro, suggerimenti, barra laterale ed estensioni nascoste](docs/preview.webp)

## In evidenza

### Pulsanti finestra
Colori macOS, grigio, colore personalizzato o vetro. Dimensione, spaziatura e lato sono regolabili.

<p align="center"><img src="docs/window-buttons.png" alt="Gli stili dei pulsanti finestra" width="600"></p>

### Vetro ovunque

| Menu contestuale | Pannello laterale | Download |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Menu contestuale in vetro" width="300"> | <img src="docs/side-panel.png" alt="Pannello laterale in vetro" width="300"> | <img src="docs/downloads.png" alt="Scheda dei download" width="300"> |

### Un’unica pagina di impostazioni
Una nuova voce **Vitrail** nelle impostazioni di Vivaldi, con una scheda per ogni area e un’anteprima dal vivo delle animazioni delle schede.

| Pulsanti finestra | Schede |
|:---:|:---:|
| <img src="docs/settings.png" alt="Impostazioni: pulsanti finestra" width="440"> | <img src="docs/settings-tabs.png" alt="Impostazioni: schede" width="440"> |

| Impostazioni di Vivaldi | Estensioni nascoste |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="Le impostazioni di Vivaldi con lo stile Vitrail" width="440"> | <img src="docs/extensions.png" alt="Estensioni nascoste aperte accanto al pulsante a puzzle" width="440"> |

## Funzioni

| | |
|---|---|
| **Pulsanti finestra** | macOS, grigio, colore personalizzato o vetro; dimensione, spaziatura, lato; grigi quando la finestra è inattiva |
| **Menu contestuale** | In vetro, nel browser, nelle pagine web e nei campi di testo; colori del tema o vetro neutro |
| **Animazioni** | Apertura e chiusura delle schede, indicatore di caricamento, nuove pagine, menu, suggerimenti, pannello laterale |
| **Pagina iniziale** | Logo, orologio (24 o 12 ore), data e saluto con il tuo nome, tutto centrato, modalità essenziale, nuova scorciatoia con il clic destro |
| **Download** | Il pulsante download di Vivaldi con una scheda, anello di avanzamento e segno di spunta |
| **Barra laterale** | Barra e popup in vetro, indicatore scorrevole, barre di scorrimento sottili, effetti al passaggio del mouse |
| **Impostazioni di Vivaldi** | Le pagine delle impostazioni di Vivaldi con schede, interruttori e una barra laterale in vetro |
| **Tema Vitrail** | Tema blu scuro con sfondo proprio, installato insieme al mod |
| **Backup** | Esporta e importa le impostazioni come file, in qualsiasi cartella |
| **Lingue** | Inglese (predefinita), tedesco, francese, spagnolo, italiano e portoghese (Brasile) |

## Installazione

1. Scarica `Vitrail-<version>.zip` da **Releases** ed estrailo.
2. Fai doppio clic su `install.cmd`.
3. Rispondi a **Activate the Vitrail theme?** (attivare il tema? Invio = sì, `n` = aggiungilo solo ai tuoi temi).
4. Riavvia Vivaldi.

Un’attività pianificata (`VivaldiKit Repatch`) reinserisce il mod dopo gli aggiornamenti di Vivaldi.

Il programma di installazione trova Vivaldi da solo. Se è altrove (un altro disco, versione portatile), trascina la sua cartella su `install.cmd` oppure esegui `install.cmd "D:\Vivaldi"`. Se Vivaldi è installato per tutti gli utenti, Windows chiede una volta i diritti di amministratore.

All’avvio di Vivaldi, Vitrail controlla le versioni pubblicate su GitHub e avvisa se ce n’è una nuova. In **Vitrail → Informazioni** puoi controllare manualmente e gestire l’installazione automatica. L’attività pianificata installa le versioni verificate all’accesso o durante il controllo orario. Riavvia Vivaldi per caricare l’aggiornamento.

## Uso

| | |
|---|---|
| Impostazioni | Impostazioni di Vivaldi → **Vitrail** |
| Lingua | in alto a destra in quella pagina |
| Disattiva e riattiva tutto | `Ctrl+Alt+Maiusc+K` |
| Impostazioni in sovrimpressione | `Ctrl+Alt+Maiusc+V` |
| Disinstalla | `uninstall.cmd` |

L’attivazione del tema disattiva anche la pianificazione dei temi chiaro e scuro di Vivaldi; puoi cambiarla in qualsiasi momento in Impostazioni → Temi. Disinstallando il mod, il tema resta nel tuo elenco.

## Da sapere

- Testato con Vivaldi 8.3.4191.57 su Windows 11. Un aggiornamento importante di Vivaldi può compromettere singole funzioni.
- Per ora solo Windows. Linux è in programma; macOS non è supportato.
- Il mod modifica due file nella cartella di Vivaldi (`window.html`, `main.html`); gli originali restano accanto come `*.vk-orig`.
- Internamente cartelle, file e attività si chiamano ancora `vivaldikit`.
- Le immagini mostrano un profilo dimostrativo con scorciatoie e file inventati.

## Progetto e licenza

Vitrail è un progetto indipendente e non ufficiale di FAZZL. FAZZL non collabora con Vivaldi Technologies a Vitrail, e Vivaldi Technologies non sponsorizza, approva né sostiene il progetto.

Vitrail richiede l’installazione separata del browser Vivaldi. Il pacchetto contiene solo il mod e i suoi file. Il nome Vivaldi identifica il browser compatibile. Il nome e il logo Vivaldi appartengono ai rispettivi titolari.

La [licenza per uso personale](LICENSE) di FAZZL (in inglese; fa fede solo il testo originale) copre il materiale di Vitrail che FAZZL ha il diritto di concedere in licenza. I marchi Vivaldi e il resto del materiale di terzi restano soggetti alle proprie condizioni. Il software Vivaldi è regolato dal [contratto di licenza con l’utente finale di Vivaldi](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[Funzionamento e sviluppo (in inglese)](DEVELOPMENT.md) · [Registro delle modifiche](CHANGELOG.md) · [Sito web](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Note legali](https://www.fazzl.dev/imprint) · [Privacy](https://www.fazzl.dev/privacy)
