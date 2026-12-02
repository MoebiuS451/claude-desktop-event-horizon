# Desktop Event Horizon
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-yes-brightgreen.svg)](https://github.com/MoebiuS451/claude-desktop-event-horizon)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-d97757.svg)](https://code.claude.com/docs/en/plugins)
[![Version](https://img.shields.io/badge/version-0.1.7-blue.svg)](.claude-plugin/plugin.json)
[![Claude desktop](https://img.shields.io/badge/app-Claude%20desktop-555.svg)](#install)
[![Light + dark](https://img.shields.io/badge/theme-light%20%2B%20dark-8a6d3b.svg)](#light-and-dark)

*A supermassive black hole behind the Claude desktop app, its light bent by curved spacetime.* A Claude Code mod.

English | [Français](README.fr.md)

![Four views of the mod, in a 2x2 grid: a dark conversation over the black hole, a light conversation over the negative scene, a close-up of the lensed disk and photon ring, and an eclipse with the companion star bent into arcs](docs/preview.png?v=2026-12-01)

![The black hole in motion: the equatorial view, the disk turning](docs/preview-animated.gif?v=2026-12-01)

Higher quality, same view (4.1 MB): [docs/preview-animated-hq.gif](docs/preview-animated-hq.gif)

**Try it in a browser**: [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-event-horizon/main/web-version/index.html) runs the same shader live in a page, with the pointer, dark by default (`?mode=light` for the light mode, `?mode=auto` to follow the system).

## What it does

- **Light traced through curved spacetime.** Every frame the GPU integrates the orbit of light in Schwarzschild spacetime: a thin accretion disk bent into its double arch over and under the shadow, a razor-thin photon ring, and stars lensed by the hole's gravity.
- **Five views**, cycling slowly and fading through black: **equatorial, inclined, polar, grazing, eclipse** (a companion star passing behind the hole is lensed into arcs, then a full ring). Or hold one.
- **The app's light or dark mode, followed** (see [Light and dark](#light-and-dark)): in light mode the scene becomes its photographic negative, or shows veiled over a white page (`presence`).
- **Four palettes** for the conversation over the scene, each with a dark and a light half, on a glass of adjustable transparency.
- **The context gauge.** A glow hugging the shadow takes the color of the thread's context against its relaunch threshold (Opus ~250K, Sonnet ~200K, Haiku 70% of the window): green, amber from 60%, red past it with a slow pulse. It shows no figure; `/desktop-event-horizon` with no argument reports the real context, in thousands of tokens.
- **Cold cache.** After an hour without a request (the prompt cache's lifetime) the whole scene is redshifted: a dim ember red with a faint red glow round the shadow (red ink on pale paper in light mode). The next request brings the colors back.
- **The pointer.** Time slows round it: the disk turns slower and reddens there. A click feeds the hole a tidal stream of matter that spirals in and vanishes at the horizon, up to four at once.
- **Claude at work.** While Claude thinks or calls tools, the hole draws in streams of matter of its own, more and more often the longer the turn runs (slower while it writes). Each tool call flashes the photon ring. When the answer comes, the disk flares and a last wave of streams falls in, the ring flashing as each reaches the horizon; or, with `answer wave`, a soft ripple leaves the shadow.

## The conversation over the black hole

Mockups of the thread in each palette, dark and light, over a real render of the scene (the app's own layout differs in detail):

![The four palettes (accretion, horizon, blueshift, ember), dark on the top row and light on the bottom row](docs/mockup-palettes.png?v=2026-12-01)

The four glass settings, from `transparent` to `frosted`, in dark and light (accretion palette):

![The glass behind the conversation: transparent, clear, normal, frosted, in dark and light](docs/mockup-glass.png?v=2026-12-01)

## Install

Requirements: Claude Code 2.1.275 or later, through the Claude desktop app or the CLI, and a GPU that plays theme shaders. The repository is public: no GitHub account is needed. The plugin is named `desktop-event-horizon`; it is listed, with the other Desktop themes, in the `moebius451` marketplace, `MoebiuS451/claude-plugins`.

Already installed from this repository's own marketplace (`desktop-event-horizon@desktop-event-horizon`)? It keeps working and updating; to move to `moebius451`, uninstall it, then install as below (your settings are kept by the plugin's name).

### In the Claude desktop app (Code tab)

`/plugin` does not run in the desktop app's prompt box: install through the app's menus.

1. Click **+** next to the prompt box, then **Plugins**.
2. Choose **Add marketplace** and enter `MoebiuS451/claude-plugins`.
3. Choose **Add plugin**, then **desktop-event-horizon**, and accept the user scope.
4. Quit the app completely (including its notification-area icon) and reopen it: each thread keeps the plugin version it started with.

### In a terminal (PowerShell, or a shell on macOS or Linux)

1. Add the marketplace:

```
claude plugin marketplace add MoebiuS451/claude-plugins
```

2. Install the plugin (user scope):

```
claude plugin install desktop-event-horizon@moebius451
```

3. Check:

```
claude plugin list
```

Expected: `desktop-event-horizon@moebius451`, `Scope: user`, `Status: enabled`.

4. Quit the Claude app completely and reopen it, or start a new terminal session.

Installed at the user scope from a terminal, the mod also loads in the desktop app's threads.

**Inside a Claude Code terminal session**, the same in one line: `/plugin install desktop-event-horizon --marketplace MoebiuS451/claude-plugins`. If you use the two `/plugin` commands instead (`/plugin marketplace add …`, then `/plugin install …`), send them **one at a time**: wait for the first to finish (answer `y` to *Add marketplace?*); pasted together, the second line is not run.

Use one background mod at a time: turn off any other background theme.

### Update

```
claude plugin marketplace update moebius451
```

```
claude plugin update desktop-event-horizon@moebius451
```

Then restart the app. The **Update** button on the plugin's page in the desktop app compares with the local copy of the marketplace, not with GitHub: it stays greyed out until the first command above has run.

### Automatic updates

For a third-party marketplace, automatic updates are off by default. To turn them on, merge into `~/.claude/settings.json` (`%USERPROFILE%\.claude\settings.json` on Windows):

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

`FORCE_AUTOUPDATE_PLUGINS` is needed with the desktop app, which starts Claude Code with auto-updates off.

### Uninstall

```
claude plugin uninstall desktop-event-horizon@moebius451
```

## Settings

Two ways to change them:

1. **The settings dialog.** Desktop app: click **+** next to the prompt box, **Plugins**, then **desktop-event-horizon** and its settings; save, then start a new thread. Terminal session: `/plugin`, **Installed**, **desktop-event-horizon**, **Configure**. From a shell: `claude plugin configure desktop-event-horizon@moebius451`. These are kept by Claude Code and apply to every new thread.
2. **The command, live.** In any thread, `/desktop-event-horizon` lists the settings, their current values and the thread's context; `/desktop-event-horizon <setting> <value>` changes one at once, for example `/desktop-event-horizon sequence eclipse`, `/desktop-event-horizon palette blueshift`, `/desktop-event-horizon veil frosted`. The change is kept by the mod across threads and overrides the dialog until `/desktop-event-horizon reset`. Two previews last for the thread only: `/desktop-event-horizon cold on` (the cold cache) and `/desktop-event-horizon fill 1.05` (the gauge past the threshold). `/desktop-event-horizon think demo` plays a 36 s turn (thinking, tool calls, writing, the answer); `think on`, `tool`, `answer`, `off` hold one phase, `think auto` goes back to live. The command also works where the app shows no settings page, such as a mod loaded for one session.

| Setting (command name) | Values (default in bold) | What it does |
| :-- | :-- | :-- |
| Light or dark (`mode`) | **auto**, dark, light | auto follows the app. dark always shows the hole on black space, light always its negative; both tint the glass to the palette. |
| Palette (`palette`) | **accretion**, horizon, blueshift, ember | The conversation, each with a dark and a light half. accretion: warm brown-black, ivory text, amber-gold accent, serif headings. horizon: neutral graphite, pale gold accent; the black hole is the only color. blueshift: blue-black, electric-blue accent. ember: ash-black, infrared-red and copper accent, serif headings. |
| Disk colors (`disk`) | **accretion**, quasar, hawking, singularity | accretion: amber to white-gold. quasar: electric blue, white and violet. hawking: dim infrared red and ash. singularity: silver and white on pure black. |
| Intensity (`intensity`) | **normal**, muted | muted: softer, less saturated colors and a dimmer scene. |
| Doppler beaming (`doppler`) | off, soft, **physical** | physical: the side turning toward you much brighter and bluer, as relativity predicts. soft: a gentle lean. off: both sides equally bright, the cinematic look. |
| Sequence (`sequence`) | **cycle**, equatorial, inclined, polar, grazing, eclipse | Play the five views in turn, or hold one. |
| Pace (`pace`) | slow, **normal**, fast | About 80, 48 or 30 seconds a view. |
| Glow (`glow`) | soft, **normal**, strong | Light scattered round the disk and the photon ring. |
| Brightness (`brightness`) | dim, **normal**, bright | Overall brightness of the scene behind the text. |
| Size (`scale`) | large, medium, **small**, smaller, tiny | Size of the hole on screen: 1, ~0.7, 0.5, ~0.35, 0.25 of the framing as designed (the camera moves back, the lens never widens). |
| Glass (`veil`) | transparent, **clear**, normal, frosted | How much the glass dims the scene behind the conversation: about 70%, 55%, 38%, 22% of the picture shows through (see the mockups above). |
| Context gauge (`gauge`) | **on**, off | The colored glow round the shadow. |
| Pointer effects (`pointer`) | **on**, off | Time dilation under the pointer, a matter stream on click. |
| Stars (`stars`) | **on**, off | Faint stars, bent by the hole's gravity. |
| Claude at work (`thinking`) | **on**, off | Streams drawn in while Claude works, a flash of the photon ring at each tool call. |
| Answer (`answer`) | **fallback**, wave | fallback: the disk flares, a last wave of streams falls in. wave: the disk flares, a soft ripple leaves the shadow. |
| Presence (`presence`) | **auto**, 100, 70, 50, 30, -100 | How much of the scene shows, as if partly see-through over black in dark or a white page in light; the lower, the paler and greyer (in light the shadow turns grey, empty space is the page). auto: 100 in dark, the photographic negative in light. A number sets it in both modes. -100: the photographic negative in both modes. |

In the dialog the three switches are check boxes; in the command they take `on` or `off`.

### Light and dark

With `mode` at **auto** (the default) the mod follows the light or dark mode chosen in the app and never imposes one: dark mode shows the black hole on black space, light mode its photographic negative, a pale plate with the disk in deep ink. `presence` changes that: 100, 70, 50 or 30 shows the scene veiled over a white page in light (over black in dark), -100 the negative in both modes. Switching the app's mode switches the scene at once, with no restart. Each palette has its own dark and light half, and in auto the glass is the app's own (a tint is one color for both modes). `dark` or `light` forces one mode whatever the app shows, with a glass tinted to the palette.

## How it works

`hooks/hole-shader.ts` is written in the app's shader language and checked by `claude plugin validate`. Each frame two small buffers integrate the orbit equation of light in Schwarzschild spacetime (RK4 in the angle) by impact parameter, a 512 × 128 table of crossings and a 512 × 1 table of exit directions; the picture then looks each pixel's ray up in them. That gives the shadow, the photon ring (light that has circled the hole), the disk seen on both sides of the hole at once and the distortion of the starfield, without a per-pixel integration loop. A quarter-resolution mipmapped buffer gives the halo, a small one the matter streams. The validator's worst case is about 9 ms a frame on a fast GPU; measured on an RTX 2080: 1.4-1.6 ms at 720p, 3.4-4.2 ms at 1440p. Weak GPUs show a still vector picture instead (`hooks/scene.ts`), as does Reduce Motion. The shader learns the app's light or dark mode by reading a corner of that picture, whose ground follows the mode. The Claude mobile apps do not install plugins.

`hooks/register.tsx` builds the theme with `makeColors`, measures the context against the relaunch threshold, answers `/desktop-event-horizon`, and keeps the time of the last request per session, and the command's settings, in the mod's own store (`$.store`). It reads the modification time of the session transcript (never its content), and makes no network call, runs no process, writes no file.

`tools/eh-preview.html` is a WebGL2 copy of the shader for renders outside the app (`flags=` as in the shader: +16 light, +128 × presence level): `eh-shoot.ps1` shoots a frame in headless Edge, `mockups.ps1` renders the mockups above through `mockup.html` and `tile.py`, and `make-web.ps1` builds `web-version/index.html` from it.

## Credits and licence

- Author: **Olivier BERTHIER Msc** ([MoebiuS451](https://github.com/MoebiuS451)).
- Code: MIT, © Olivier BERTHIER Msc 2026. See [LICENSE](LICENSE).
- Physics: light propagation in the Schwarzschild metric (Karl Schwarzschild, 1916); the disk, photon ring and lensing are rendered from that geometry. No third-party data, image or code is embedded; no image or name from any film is used.
- `hooks/make-colors.js`: color helper from the Claude Code plugin-authoring skill.

## Links

- Repository: [MoebiuS451/claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon)
- Live web version: [web-version/index.html](https://raw.githack.com/MoebiuS451/claude-desktop-event-horizon/main/web-version/index.html)
- Other Claude desktop themes by the same author: [claude-desktop-fourfiveone](https://github.com/MoebiuS451/claude-desktop-fourfiveone), [claude-desktop-blue-marble](https://github.com/MoebiuS451/claude-desktop-blue-marble), [claude-desktop-matrix-rain](https://github.com/MoebiuS451/claude-desktop-matrix-rain)
- Claude Code: [plugins](https://code.claude.com/docs/en/plugins), [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces), [discover plugins](https://code.claude.com/docs/en/discover-plugins)
