<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (prononcé « vi-traï ») : un vitrail, comme dans les églises. Anciennement FazzlKit.</i></sub></p>

<p align="center">
  <b>Du verre, du mouvement et des boutons de fenêtre façon macOS pour le navigateur Vivaldi.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.1-8b5cf6" alt="Version 1.5.1">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Six langues">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Téléchargements">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <b>Français</b> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Documentation</b></a>
</p>

![Page de démarrage avec le thème Vitrail](docs/start-page.png)

![Vitrail en mouvement : onglets, menu contextuel en verre, suggestions, barre latérale et extensions masquées](docs/preview.webp)

## Points forts

### Boutons de fenêtre
Couleurs macOS, gris, couleur personnalisée ou verre. Taille, espacement et côté réglables.

<p align="center"><img src="docs/window-buttons.png" alt="Les styles de boutons de fenêtre" width="600"></p>

### Du verre partout

| Menu contextuel | Panneau latéral | Téléchargements |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Menu contextuel en verre" width="300"> | <img src="docs/side-panel.png" alt="Panneau latéral en verre" width="300"> | <img src="docs/downloads.png" alt="Carte de téléchargement" width="300"> |

### Une seule page de réglages
Une nouvelle entrée **Vitrail** dans les réglages de Vivaldi, avec un onglet par domaine et un aperçu en direct des animations d’onglets.

| Boutons de fenêtre | Onglets |
|:---:|:---:|
| <img src="docs/settings.png" alt="Réglages : boutons de fenêtre" width="440"> | <img src="docs/settings-tabs.png" alt="Réglages : onglets" width="440"> |

| Réglages Vivaldi | Extensions masquées |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="Les réglages de Vivaldi avec le style Vitrail" width="440"> | <img src="docs/extensions.png" alt="Extensions masquées dépliées à côté du bouton puzzle" width="440"> |

## Fonctions

| | |
|---|---|
| **Boutons de fenêtre** | macOS, gris, couleur personnalisée ou verre ; taille, espacement, côté ; gris quand la fenêtre est inactive |
| **Menu contextuel** | En verre, dans le navigateur, sur les pages web et dans les champs de texte ; couleurs du thème ou verre neutre |
| **Animations** | Ouverture et fermeture des onglets, chargement, nouvelles pages, menus, suggestions, panneau latéral |
| **Page de démarrage** | Logo, heure (24 ou 12 heures), date et message de bienvenue avec votre nom, tout centré, mode épuré, nouveau raccourci par clic droit |
| **Téléchargements** | Le bouton de téléchargement de Vivaldi avec une carte, un anneau de progression et une coche |
| **Barre latérale** | Barre et fenêtres contextuelles en verre, repère glissant, barres de défilement fines, effets au survol |
| **Réglages Vivaldi** | Les pages de réglages de Vivaldi avec des cartes, des interrupteurs et une barre latérale en verre |
| **Thème Vitrail** | Thème bleu foncé avec son propre arrière-plan, installé avec le mod |
| **Sauvegarde** | Exportez et importez vos réglages sous forme de fichier, dans le dossier de votre choix |
| **Langues** | Anglais (par défaut), allemand, français, espagnol, italien et portugais (Brésil) |

## Installation

1. Téléchargez `Vitrail-<version>.zip` depuis **Releases** et décompressez-le.
2. Double-cliquez sur `install.cmd`.
3. Répondez à **Activate the Vitrail theme?** (activer le thème ? Entrée = oui, `n` = l’ajouter seulement à vos thèmes).
4. Redémarrez Vivaldi.

Une tâche planifiée (`VivaldiKit Repatch`) remet le mod en place après les mises à jour de Vivaldi.

L’installateur trouve Vivaldi tout seul. S’il est ailleurs (autre lecteur, version portable), glissez son dossier sur `install.cmd` ou lancez `install.cmd "D:\Vivaldi"`. Si Vivaldi est installé pour tous les utilisateurs, Windows demande une fois les droits d’administrateur.

Au démarrage de Vivaldi, Vitrail consulte les versions publiées sur GitHub et signale les nouveautés. Sous **Vitrail → À propos**, vous pouvez vérifier manuellement et régler l’installation automatique. La tâche planifiée installe les versions vérifiées à l’ouverture de session ou lors de son contrôle horaire. Redémarrez Vivaldi pour charger la mise à jour.

## Utilisation

| | |
|---|---|
| Réglages | Réglages de Vivaldi → **Vitrail** |
| Langue | en haut à droite de cette page |
| Tout désactiver et réactiver | `Ctrl+Alt+Maj+K` |
| Réglages en superposition | `Ctrl+Alt+Maj+V` |
| Désinstaller | `uninstall.cmd` |

Activer le thème désactive aussi la planification des thèmes clair et foncé de Vivaldi ; vous pouvez la modifier à tout moment sous Réglages → Thèmes. Après la désinstallation, le thème reste dans votre liste.

## Bon à savoir

- Testé avec Vivaldi 8.3.4191.57 sous Windows 11. Une mise à jour importante de Vivaldi peut casser certaines fonctions.
- Windows uniquement pour l’instant. Linux est prévu ; macOS n’est pas pris en charge.
- Le mod modifie deux fichiers dans le dossier de Vivaldi (`window.html`, `main.html`) ; les originaux sont conservés à côté en `*.vk-orig`.
- En interne, les dossiers, les fichiers et la tâche s’appellent toujours `vivaldikit`.
- Les images montrent un profil de démonstration avec des raccourcis et des fichiers inventés.

## Projet et licence

Vitrail est un projet indépendant et non officiel de FAZZL. FAZZL ne travaille pas avec Vivaldi Technologies sur Vitrail, et Vivaldi Technologies ne parraine, n’approuve ni ne soutient le projet.

Vitrail nécessite une installation séparée du navigateur Vivaldi. Le paquet ne contient que le mod et ses fichiers. Le nom Vivaldi désigne le navigateur compatible. Le nom et le logo Vivaldi appartiennent à leurs titulaires respectifs.

La [licence d’usage personnel](LICENSE) de FAZZL (en anglais, seul le texte original fait foi) couvre les éléments de Vitrail que FAZZL a le droit de concéder. Les marques Vivaldi et les autres contenus tiers restent soumis à leurs propres conditions. Le logiciel Vivaldi est régi par le [contrat de licence utilisateur final de Vivaldi](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[Fonctionnement et développement (en anglais)](DEVELOPMENT.md) · [Journal des modifications](CHANGELOG.md) · [Site web](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Mentions légales](https://www.fazzl.dev/imprint) · [Confidentialité](https://www.fazzl.dev/privacy)
