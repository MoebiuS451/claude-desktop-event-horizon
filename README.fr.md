# Event Horizon

*[English version](README.md) (fait foi)*

![Quatre vues du mod en grille 2 x 2 : une conversation sombre devant le trou noir, une conversation claire devant la scène en négatif, un gros plan du disque lentillé et de l'anneau de photons, et une éclipse où l'étoile compagne est déformée en arcs](docs/preview.png?v=2026-11-30b)

Un mod Claude Code qui place un trou noir supermassif derrière l'app Claude pour ordinateur. Les rayons
lumineux sont tracés dans l'espace-temps courbe sur le GPU, pixel par pixel : un fin disque d'accrétion courbé
en double arche au-dessus et au-dessous de l'ombre, un anneau de photons très fin, et des étoiles déviées par la
gravité du trou. La conversation s'affiche sur un verre sombre par-dessus.

Cinq vues s'enchaînent lentement, chacune par un fondu au noir : **equatorial, inclined, polar, grazing,
eclipse** (une étoile compagnon passe derrière le trou, déformée en arcs puis en anneau complet).

Le pointeur ralentit le temps autour de lui : le disque tourne plus lentement et rougit localement. Un clic
lance un flux de matière qui spirale vers le trou et disparaît à l'horizon ; jusqu'à quatre à la fois.

## Installation

Dans un terminal, avec Claude Code 2.1.275 ou ultérieur :

```sh
claude plugin marketplace add MoebiuS451/claude-desktop-event-horizon
claude plugin install event-horizon@event-horizon
```

Ou, à l'invite de Claude Code : `/plugin marketplace add MoebiuS451/claude-desktop-event-horizon`, puis
`/plugin install event-horizon@event-horizon`.

Démarrez ensuite une nouvelle session dans l'app Claude. Un autre mod qui dessine l'arrière-plan entre en
concurrence avec celui-ci : le désactiver d'abord.

Mises à jour : une marketplace tierce ne se met pas à jour seule par défaut. L'activer avec
`"autoUpdate": true` sur la marketplace, ou lancer `claude plugin marketplace update event-horizon` à la main.

## Réglages

`claude plugin configure event-horizon@event-horizon`, ou les réglages de plugin de l'app.

| Réglage | Valeurs | Défaut | Effet |
| --- | --- | --- | --- |
| `palette` | `accretion`, `horizon`, `blueshift`, `ember` | `accretion` | Couleurs de la conversation, chacune avec une moitié sombre et une claire : brun-noir chaud, texte ivoire, accent or ambré, titres à empattements ; graphite neutre, accent or pâle ; bleu-noir, accent bleu électrique ; noir cendré, accent rouge infrarouge et cuivre, titres à empattements |
| `mode` | `auto`, `dark`, `light` | `auto` | `auto` suit le mode clair ou sombre de l'app ; `dark` montre toujours le trou sur l'espace noir ; `light` montre toujours son négatif, un fond pâle avec le disque en encre profonde |
| `disk` | `accretion`, `quasar`, `hawking`, `singularity` | `accretion` | Couleurs du disque : ambre à blanc doré ; bleu électrique, blanc et violet ; rouge infrarouge terne et cendres ; argent et blanc sur noir pur |
| `intensity` | `normal`, `muted` | `normal` | `muted` : couleurs plus douces et moins saturées, scène plus sombre |
| `doppler` | `off`, `soft`, `physical` | `physical` | Effet Doppler : les deux côtés du disque aussi lumineux ; une légère inclinaison ; le côté qui s'approche beaucoup plus lumineux et bleu, comme le prévoit la relativité |
| `sequence` | `cycle`, `equatorial`, `inclined`, `polar`, `grazing`, `eclipse` | `cycle` | Jouer les cinq vues à tour de rôle, ou en figer une |
| `pace` | `slow`, `normal`, `fast` | `normal` | Environ 80, 48 ou 30 secondes par vue |
| `glow` | `soft`, `normal`, `strong` | `normal` | Lumière diffusée autour du disque et de l'anneau de photons |
| `brightness` | `dim`, `normal`, `bright` | `normal` | Luminosité générale de la scène derrière le texte |
| `scale` | `large`, `medium`, `small`, `smaller`, `tiny` | `small` | Taille du trou à l'écran : 1, ~0,7, 0,5, ~0,35, 0,25 du cadrage prévu (la caméra recule, l'objectif ne s'élargit jamais) |
| `veil` | `transparent`, `clear`, `normal`, `frosted` | `clear` | Combien le verre sombre derrière la conversation atténue la scène : environ 70 %, 55 %, 38 %, 22 % de l'image passent |
| `gauge` | `true`, `false` | `true` | Jauge de contexte (voir ci-dessous) |
| `pointer` | `true`, `false` | `true` | Dilatation du temps sous le pointeur, flux de matière au clic |
| `stars` | `true`, `false` | `true` | Étoiles discrètes, déviées par la gravité du trou |

## Fonctionnement

Le shader intègre à chaque image l'équation de l'orbite de la lumière dans l'espace-temps de Schwarzschild, dans
de petites tables indexées par paramètre d'impact, puis y cherche le rayon de chaque pixel. On obtient l'ombre,
l'anneau de photons (lumière qui a fait le tour du trou), le disque vu des deux côtés du trou à la fois et la
déformation du champ d'étoiles, sans boucle d'intégration par pixel.

- **Jauge de contexte** : une lueur qui épouse l'ombre prend la couleur du contexte par rapport au seuil de
  relance du fil (Opus ~250K, Sonnet ~200K, Haiku 70 %) : verte, ambre dès 60 %, rouge au-delà avec une lente
  pulsation.
- **Cache froid** : après une heure sans requête dans le fil (durée de vie du cache de prompt), toute la scène
  subit un décalage vers le rouge : elle sombre dans un rouge de braise, avec un léger halo rouge autour de
  l’ombre (encre rouge sur papier pâle en mode clair). Elle retrouve ses couleurs à la requête suivante.
- **Mode clair** : la scène devient un négatif photographique, en suivant automatiquement le mode de l'app. Le
  mod le détecte par le fond du SVG fixe, qui devient blanc en mode clair et que lit le shader. Le réglage
  `mode` permet de forcer sombre ou clair.

## Prérequis et performances

L'app Claude pour ordinateur, avec un GPU qui joue les shaders de thème. Pire cas du validateur : environ 9 ms
par image sur un GPU rapide ; mesuré sur une RTX 2080 : 1,4-1,6 ms en 720p et 3,4-4,2 ms en 1440p. Sur un GPU
faible, sous Reduce Motion, ou quand les shaders sont désactivés, l'app affiche l'image fixe (un SVG vectoriel).
Indisponible sur mobile : les apps mobiles Claude n'installent pas de plugins.

## Ce que fait le mod

| Hook | Effet |
| --- | --- |
| `session.start` | Pose le thème : couleurs, styles de messages, verre devant l'arrière-plan |
| `session.measure` | Lit la taille du contexte, pour la jauge |
| `turn.step` | Note l'heure de chaque requête du fil principal (cache froid) dans le stockage propre du mod |
| `ui.render` sur `Backdrop` | Dessine le shader du trou noir par-dessus l'image fixe |

Aucun accès réseau, aucun `eval`, aucun processus. Seul accès fichier : la date de dernière modification (jamais
le contenu) du transcript du fil, via `$.fs.stat`, pour détecter un cache froid. Seul état conservé : le
stockage propre du mod (`$.store`).

## Fabrication

- `hooks/hole-shader.ts` : le shader (TypeScript pour `claude-code/shader`).
- `hooks/register.tsx` : le thème et l'arrière-plan.
- `hooks/scene.ts` : l'image SVG fixe.
- `tools/eh-preview.html`, `tools/eh-shoot.ps1` : une copie WebGL du shader pour rendre des images hors de
  l'app avec Edge sans tête.

## Crédits et licence

- Physique : propagation de la lumière dans la métrique de Schwarzschild (Karl Schwarzschild, 1916) ; le disque,
  l'anneau de photons et la lentille sont rendus à partir de cette géométrie. Aucune donnée, image ni code tiers
  n'est embarqué.
- `hooks/make-colors.js` : utilitaire de couleurs issu de la skill plugin-authoring de Claude Code.

Code : MIT, Copyright (c) 2026 Olivier BERTHIER Msc (MoebiuS451).

Réalisé avec Claude Code.
