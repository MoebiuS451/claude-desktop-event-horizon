# Desktop Event Horizon
[![Licence : MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-yes-brightgreen.svg)](https://github.com/MoebiuS451/claude-desktop-event-horizon)
[![Mod Claude Code](https://img.shields.io/badge/Claude%20Code-mod-d97757.svg)](https://code.claude.com/docs/en/plugins)
[![Version](https://img.shields.io/badge/version-0.1.7-blue.svg)](.claude-plugin/plugin.json)
[![Claude desktop](https://img.shields.io/badge/app-Claude%20desktop-555.svg)](#installation)
[![Clair + sombre](https://img.shields.io/badge/theme-light%20%2B%20dark-8a6d3b.svg)](#clair-et-sombre)

*Un trou noir supermassif derrière l'app Claude pour ordinateur, sa lumière courbée par l'espace-temps.* Un mod Claude Code.

[English](README.md) (fait foi) | Français

![Quatre vues du mod en grille 2 x 2 : une conversation sombre devant le trou noir, une conversation claire devant la scène en négatif, un gros plan du disque lentillé et de l'anneau de photons, et une éclipse où l'étoile compagnon est déformée en arcs](docs/preview.png?v=2026-12-01)

![Le trou noir en mouvement : la vue équatoriale, le disque qui tourne](docs/preview-animated.gif?v=2026-12-01)

Meilleure qualité, même vue (4,1 Mo) : [docs/preview-animated-hq.gif](docs/preview-animated-hq.gif)

**L'essayer dans un navigateur** : [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-event-horizon/main/web-version/index.html) fait tourner le même shader en direct dans une page, avec le pointeur, en mode sombre par défaut (`?mode=light` pour le mode clair, `?mode=auto` pour suivre le système).

## Ce que fait le mod

- **La lumière tracée dans l'espace-temps courbe.** À chaque image, le GPU intègre l'orbite de la lumière dans l'espace-temps de Schwarzschild : un fin disque d'accrétion courbé en double arche au-dessus et au-dessous de l'ombre, un anneau de photons très fin, et des étoiles déviées par la gravité du trou.
- **Cinq vues**, enchaînées lentement en fondu au noir : **equatorial, inclined, polar, grazing, eclipse** (une étoile compagnon passe derrière le trou, déformée en arcs puis en anneau complet). Ou une seule, tenue.
- **Le mode clair ou sombre de l'app, suivi** (voir [Clair et sombre](#clair-et-sombre)) : en mode clair, la scène devient son négatif photographique, ou s'affiche voilée sur une page blanche (`presence`).
- **Quatre chartes** pour la conversation devant la scène, chacune avec une moitié sombre et une claire, sur un verre à transparence réglable.
- **La jauge de contexte.** Un halo collé à l'ombre prend la couleur du contexte du fil rapporté à son seuil de relance (Opus ~250K, Sonnet ~200K, Haiku 70 % de la fenêtre) : vert, ambre dès 60 %, rouge au-delà avec une pulsation lente. Elle n'affiche aucun chiffre ; `/desktop-event-horizon` sans argument donne le contexte réel, en milliers de tokens.
- **Cache froid.** Après une heure sans requête (la durée de vie du cache de prompt), toute la scène passe au décalage vers le rouge : un rouge de braise sourd avec un léger halo rouge autour de l'ombre (encre rouge sur papier pâle en mode clair). La requête suivante rend les couleurs.
- **Le pointeur.** Le temps ralentit autour de lui : le disque y tourne moins vite et rougit. Un clic lance un flux de matière qui spirale vers le trou et disparaît à l'horizon, jusqu'à quatre à la fois.
- **Claude au travail.** Pendant que Claude réfléchit ou appelle des outils, le trou aspire ses propres flux de matière, de plus en plus souvent à mesure que le tour dure (plus lentement pendant l'écriture). Chaque appel d'outil fait briller l'anneau de photons. À la réponse, le disque s'embrase et une dernière vague de flux retombe, l'anneau s'éclairant à l'arrivée de chacun ; ou, avec `answer wave`, une onde douce quitte l'ombre.

## La conversation devant le trou noir

Maquettes du fil dans chaque charte, sombre et claire, sur un vrai rendu de la scène (la mise en page de l'app diffère dans le détail) :

![Les quatre chartes (accretion, horizon, blueshift, ember), sombres en haut et claires en bas](docs/mockup-palettes.png?v=2026-12-01)

Les quatre réglages du verre, de `transparent` à `frosted`, en sombre et en clair (charte accretion) :

![Le verre derrière la conversation : transparent, clear, normal, frosted, en sombre et en clair](docs/mockup-glass.png?v=2026-12-01)

## Installation

Prérequis : Claude Code 2.1.275 ou ultérieur, par l'app Claude pour ordinateur ou par le CLI, et un GPU qui joue les shaders de thème. Le dépôt est public : aucun compte GitHub n'est nécessaire. Le plugin s'appelle `desktop-event-horizon` ; il figure, avec les autres thèmes Desktop, dans la marketplace `moebius451`, `MoebiuS451/claude-plugins`.

Déjà installé depuis la marketplace propre à ce dépôt (`desktop-event-horizon@desktop-event-horizon`) ? Il continue de marcher et de se mettre à jour ; pour passer à `moebius451`, le désinstaller, puis l'installer comme ci-dessous (les réglages suivent le nom du plugin).

### Dans l'app Claude pour ordinateur (onglet Code)

`/plugin` ne fonctionne pas dans la zone de saisie de l'app : installer par les menus.

1. Cliquer sur **+** à côté de la zone de saisie, puis **Plugins**.
2. Choisir **Add marketplace** et saisir `MoebiuS451/claude-plugins`.
3. Choisir **Add plugin**, puis **desktop-event-horizon**, et accepter la portée utilisateur.
4. Quitter complètement l'app (y compris son icône de la zone de notification) et la rouvrir : chaque fil garde la version du plugin avec laquelle il a démarré.

### Dans un terminal (PowerShell, ou un shell sous macOS ou Linux)

1. Ajouter la marketplace :

```
claude plugin marketplace add MoebiuS451/claude-plugins
```

2. Installer le plugin (portée utilisateur) :

```
claude plugin install desktop-event-horizon@moebius451
```

3. Vérifier :

```
claude plugin list
```

Attendu : `desktop-event-horizon@moebius451`, `Scope: user`, `Status: enabled`.

4. Quitter complètement l'app Claude et la rouvrir, ou ouvrir une nouvelle session de terminal.

Installé en portée utilisateur depuis un terminal, le mod se charge aussi dans les fils de l'app.

**Dans une session Claude Code en terminal**, la même chose en une ligne : `/plugin install desktop-event-horizon --marketplace MoebiuS451/claude-plugins`. Avec les deux commandes `/plugin` (`/plugin marketplace add …`, puis `/plugin install …`), les envoyer **une par une** : attendre la fin de la première (répondre `y` à *Add marketplace?*) ; collées ensemble, la seconde ligne n'est pas exécutée.

Un seul mod de fond à la fois : désactiver tout autre thème de fond.

### Mise à jour

```
claude plugin marketplace update moebius451
```

```
claude plugin update desktop-event-horizon@moebius451
```

Puis redémarrer l'app. Le bouton **Update** de la page du plugin dans l'app compare avec la copie locale de la marketplace, pas avec GitHub : il reste grisé tant que la première commande ci-dessus n'a pas tourné.

### Mises à jour automatiques

Pour une marketplace tierce, les mises à jour automatiques sont désactivées par défaut. Pour les activer, fusionner dans `~/.claude/settings.json` (`%USERPROFILE%\.claude\settings.json` sous Windows) :

```json
{
  "env": { "FORCE_AUTOUPDATE_PLUGINS": "1" },
  "extraKnownMarketplaces": {
    "moebius451": {
      "source": { "source": "github", "repo": "MoebiuS451/claude-plugins" },
      "autoUpdate": true
    }
  }
}
```

`FORCE_AUTOUPDATE_PLUGINS` est nécessaire avec l'app pour ordinateur, qui lance Claude Code avec les mises à jour automatiques désactivées.

### Désinstallation

```
claude plugin uninstall desktop-event-horizon@moebius451
```

## Réglages

Deux voies pour les modifier :

1. **La boîte de dialogue des réglages.** App pour ordinateur : cliquer sur **+** à côté de la zone de saisie, **Plugins**, puis **desktop-event-horizon** et ses réglages ; enregistrer, puis ouvrir un nouveau fil. Session en terminal : `/plugin`, **Installed**, **desktop-event-horizon**, **Configure**. Depuis un shell : `claude plugin configure desktop-event-horizon@moebius451`. Claude Code les conserve et les applique à chaque nouveau fil.
2. **La commande, en direct.** Dans n'importe quel fil, `/desktop-event-horizon` liste les réglages, leurs valeurs courantes et le contexte du fil ; `/desktop-event-horizon <réglage> <valeur>` en change un immédiatement, par exemple `/desktop-event-horizon sequence eclipse`, `/desktop-event-horizon palette blueshift`, `/desktop-event-horizon veil frosted`. Le mod garde ce choix d'un fil à l'autre, et il prime sur la boîte de dialogue jusqu'à `/desktop-event-horizon reset`. Deux aperçus ne valent que pour le fil : `/desktop-event-horizon cold on` (le cache froid) et `/desktop-event-horizon fill 1.05` (la jauge au-delà du seuil). `/desktop-event-horizon think demo` joue un tour de 36 s (réflexion, appels d'outils, écriture, réponse) ; `think on`, `tool`, `answer`, `off` tiennent une phase, `think auto` revient au direct. La commande fonctionne aussi là où l'app n'affiche pas de page de réglages, comme pour un mod chargé le temps d'une session.

| Réglage (nom dans la commande) | Valeurs (défaut en gras) | Effet |
| :-- | :-- | :-- |
| Clair ou sombre (`mode`) | **auto**, dark, light | auto suit l'app. dark montre toujours le trou sur l'espace noir, light toujours son négatif ; tous deux teintent le verre à la charte. |
| Charte (`palette`) | **accretion**, horizon, blueshift, ember | La conversation, chaque charte avec une moitié sombre et une claire. accretion : brun-noir chaud, texte ivoire, accent ambre-or, titres serif. horizon : graphite neutre, accent or pâle ; le trou noir est la seule couleur. blueshift : noir bleuté, accent bleu électrique. ember : noir de cendre, accent rouge infrarouge et cuivre, titres serif. |
| Couleurs du disque (`disk`) | **accretion**, quasar, hawking, singularity | accretion : de l'ambre à l'or blanc. quasar : bleu électrique, blanc et violet. hawking : rouge infrarouge sourd et cendre. singularity : argent et blanc sur noir pur. |
| Intensité (`intensity`) | **normal**, muted | muted : couleurs plus douces, moins saturées, scène plus sombre. |
| Effet Doppler (`doppler`) | off, soft, **physical** | physical : le côté qui vient vers vous bien plus lumineux et plus bleu, comme le prévoit la relativité. soft : une légère dissymétrie. off : les deux côtés également lumineux, l'aspect cinéma. |
| Séquence (`sequence`) | **cycle**, equatorial, inclined, polar, grazing, eclipse | Les cinq vues à tour de rôle, ou une seule tenue. |
| Rythme (`pace`) | slow, **normal**, fast | Environ 80, 48 ou 30 secondes par vue. |
| Halo (`glow`) | soft, **normal**, strong | La lumière diffusée autour du disque et de l'anneau de photons. |
| Luminosité (`brightness`) | dim, **normal**, bright | Luminosité générale de la scène derrière le texte. |
| Taille (`scale`) | large, medium, **small**, smaller, tiny | Taille du trou à l'écran : 1, ~0,7, 0,5, ~0,35, 0,25 du cadrage d'origine (la caméra recule, la lentille ne s'élargit jamais). |
| Verre (`veil`) | transparent, **clear**, normal, frosted | À quel point le verre assombrit la scène derrière la conversation : environ 70 %, 55 %, 38 %, 22 % de l'image transparaît (voir les maquettes ci-dessus). |
| Jauge de contexte (`gauge`) | **on**, off | Le halo coloré autour de l'ombre. |
| Effets du pointeur (`pointer`) | **on**, off | Dilatation du temps sous le pointeur, flux de matière au clic. |
| Étoiles (`stars`) | **on**, off | De faibles étoiles, déviées par la gravité du trou. |
| Claude au travail (`thinking`) | **on**, off | Flux aspirés pendant que Claude travaille, éclair de l'anneau de photons à chaque appel d'outil. |
| Réponse (`answer`) | **fallback**, wave | fallback : le disque s'embrase, une dernière vague de flux retombe. wave : le disque s'embrase, une onde douce quitte l'ombre. |
| Présence (`presence`) | **auto**, 100, 70, 50, 30, -100 | Part de la scène visible, comme si elle était en partie transparente sur le noir en sombre ou sur une page blanche en clair ; plus le chiffre est bas, plus elle est pâle et grise (en clair, l'ombre devient grise, l'espace vide est la page). auto : 100 en sombre, le négatif photographique en clair. Un chiffre s'applique aux deux modes. -100 : le négatif photographique dans les deux modes. |

Dans la boîte de dialogue, les trois interrupteurs sont des cases à cocher ; dans la commande, ils prennent `on` ou `off`.

### Clair et sombre

Avec `mode` à **auto** (le défaut), le mod suit le mode clair ou sombre choisi dans l'app et n'en impose jamais un : en sombre, le trou noir sur l'espace noir ; en clair, son négatif photographique, une plaque pâle où le disque est d'encre profonde. `presence` le change : 100, 70, 50 ou 30 montre la scène voilée sur une page blanche en clair (sur le noir en sombre), -100 le négatif dans les deux modes. Changer le mode de l'app change la scène aussitôt, sans redémarrage. Chaque charte a sa moitié sombre et sa moitié claire ; en auto, le verre est celui de l'app (une teinte est une seule couleur pour les deux modes). `dark` ou `light` force un mode quel que soit celui de l'app, avec un verre teinté à la charte.

## Fonctionnement

`hooks/hole-shader.ts` est écrit dans le langage de shader de l'app et contrôlé par `claude plugin validate`. À chaque image, deux petits buffers intègrent l'équation d'orbite de la lumière dans l'espace-temps de Schwarzschild (RK4 en angle) par paramètre d'impact, une table de croisements de 512 × 128 et une table de directions de sortie de 512 × 1 ; l'image y lit ensuite le rayon de chaque pixel. On obtient ainsi l'ombre, l'anneau de photons (la lumière qui a fait le tour du trou), le disque vu des deux côtés du trou à la fois et la déformation du champ d'étoiles, sans boucle d'intégration par pixel. Un buffer en quart de résolution avec mipmaps donne le halo, un petit buffer les flux de matière. Le pire cas du validateur est d'environ 9 ms par image sur un GPU rapide ; mesuré sur une RTX 2080 : 1,4-1,6 ms en 720p, 3,4-4,2 ms en 1440p. Les GPU faibles affichent à la place une image vectorielle fixe (`hooks/scene.ts`), de même qu'avec Reduce Motion. Le shader apprend le mode clair ou sombre de l'app en lisant un coin de cette image, dont le fond suit le mode. Les apps mobiles Claude n'installent pas de plugins.

`hooks/register.tsx` construit le thème avec `makeColors`, mesure le contexte par rapport au seuil de relance, répond à `/desktop-event-horizon`, et garde l'heure de la dernière requête par session, ainsi que les réglages de la commande, dans le stockage propre du mod (`$.store`). Il lit la date de modification du transcript de la session (jamais son contenu), et ne fait aucun appel réseau, ne lance aucun processus, n'écrit aucun fichier.

`tools/eh-preview.html` est une copie WebGL2 du shader pour des rendus hors de l'app (`flags=` comme dans le shader : +16 clair, +128 × niveau de présence) : `eh-shoot.ps1` photographie une image dans Edge sans tête, `mockups.ps1` produit les maquettes ci-dessus avec `mockup.html` et `tile.py`, et `make-web.ps1` en tire `web-version/index.html`.

## Crédits et licence

- Auteur : **Olivier BERTHIER Msc** ([MoebiuS451](https://github.com/MoebiuS451)).
- Code : MIT, © Olivier BERTHIER Msc 2026. Voir [LICENSE](LICENSE).
- Physique : propagation de la lumière dans la métrique de Schwarzschild (Karl Schwarzschild, 1916) ; le disque, l'anneau de photons et la lentille sont rendus à partir de cette géométrie. Aucune donnée, image ni code tiers n'est embarqué ; aucune image ni aucun nom de film n'est utilisé.
- `hooks/make-colors.js` : utilitaire de couleurs de la skill plugin-authoring de Claude Code.

## Liens

- Dépôt : [MoebiuS451/claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon)
- Version web en direct : [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-event-horizon/main/web-version/index.html)
- Autres thèmes Claude desktop du même auteur : [claude-desktop-fourfiveone](https://github.com/MoebiuS451/claude-desktop-fourfiveone), [claude-desktop-blue-marble](https://github.com/MoebiuS451/claude-desktop-blue-marble), [claude-desktop-matrix-rain](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
- Claude Code : [plugins](https://code.claude.com/docs/en/plugins), [marketplaces de plugins](https://code.claude.com/docs/en/plugin-marketplaces), [découvrir des plugins](https://code.claude.com/docs/en/discover-plugins)
