# Event Horizon

*[Version française](README.fr.md)*

![Four views of the mod, in a 2x2 grid: a dark conversation over the black hole, a light conversation over the negative scene, a close-up of the lensed disk and photon ring, and an eclipse with the companion star bent into arcs](docs/preview.png?v=2026-11-30b)

A Claude Code mod that puts a supermassive black hole behind the Claude desktop app. Light rays are traced
through curved spacetime on the GPU, pixel by pixel: a thin accretion disk bent into its double arch over and
under the shadow, a razor-thin photon ring, and stars lensed by the hole's gravity. The conversation sits on
dark glass over it.

Five views cycle slowly, each fading through black: **equatorial, inclined, polar, grazing, eclipse** (a
companion star passing behind the hole is lensed into arcs, then a full ring).

Move the pointer over the scene and time slows around it: the disk turns slower and reddens locally. Click
and a tidal stream of matter spirals in and vanishes at the horizon; up to four at once.

## Install

In a terminal, with Claude Code 2.1.275 or later:

```sh
claude plugin marketplace add MoebiuS451/claude-desktop-event-horizon
claude plugin install event-horizon@event-horizon
```

Or, at the Claude Code prompt: `/plugin marketplace add MoebiuS451/claude-desktop-event-horizon`, then
`/plugin install event-horizon@event-horizon`.

Then start a new session in the Claude desktop app. Another mod that draws the backdrop competes with this
one: disable it first.

Updates: a third-party marketplace does not update itself by default. Turn it on with `"autoUpdate": true`
on the marketplace, or run `claude plugin marketplace update event-horizon` by hand.

## Settings

`claude plugin configure event-horizon@event-horizon`, or the app's plugin settings.

| Setting | Values | Default | Effect |
| --- | --- | --- | --- |
| `palette` | `accretion`, `horizon`, `blueshift`, `ember` | `accretion` | Conversation colors, each with a dark and a light half: warm brown-black with ivory text and amber-gold accent, serif headings; neutral graphite with pale gold accent; blue-black with electric-blue accent; ash-black with infrared-red and copper accent, serif headings |
| `mode` | `auto`, `dark`, `light` | `auto` | `auto` follows the app's light or dark mode; `dark` always shows the hole on black space; `light` always shows its negative, a pale plate with the disk in deep ink |
| `disk` | `accretion`, `quasar`, `hawking`, `singularity` | `accretion` | Disk colors: amber to white-gold; electric blue, white and violet; dim infrared red and ash; silver and white on pure black |
| `intensity` | `normal`, `muted` | `normal` | `muted` gives softer, less saturated colors and a dimmer scene |
| `doppler` | `off`, `soft`, `physical` | `physical` | Doppler beaming: both sides of the disk equally bright; a gentle lean; the approaching side much brighter and bluer, as relativity predicts |
| `sequence` | `cycle`, `equatorial`, `inclined`, `polar`, `grazing`, `eclipse` | `cycle` | Play the five views in turn, or hold one |
| `pace` | `slow`, `normal`, `fast` | `normal` | About 80, 48 or 30 seconds a view |
| `glow` | `soft`, `normal`, `strong` | `normal` | Light scattered round the disk and the photon ring |
| `brightness` | `dim`, `normal`, `bright` | `normal` | Overall brightness of the scene behind the text |
| `scale` | `large`, `medium`, `small`, `smaller`, `tiny` | `small` | Size of the hole on screen: 1, ~0.7, 0.5, ~0.35, 0.25 of the framing as designed (the camera moves back, the lens never widens) |
| `veil` | `transparent`, `clear`, `normal`, `frosted` | `clear` | How much the dark glass behind the conversation dims the scene: about 70%, 55%, 38%, 22% of the picture shows through |
| `gauge` | `true`, `false` | `true` | Context gauge (see below) |
| `pointer` | `true`, `false` | `true` | Time dilation under the pointer, matter stream on click |
| `stars` | `true`, `false` | `true` | Faint stars, bent by the hole's gravity |

## How it works

The shader integrates the orbit equation of light in Schwarzschild spacetime each frame into small tables
indexed by impact parameter, then looks each pixel's ray up in them. That gives the shadow, the photon ring
(light that has circled the hole), the disk seen on both sides of the hole at once, and the distortion of the
starfield, without a per-pixel integration loop.

- **Context gauge**: a glow hugging the shadow takes the color of the context against the thread's relaunch
  threshold (Opus ~250K, Sonnet ~200K, Haiku 70%): green, amber from 60%, red past it with a slow pulse.
- **Cold cache**: after an hour without a request in the thread (the prompt cache's lifetime), the whole scene
  is redshifted: it sinks to a dim ember red with a faint red glow round the shadow (red ink on pale paper in
  light mode). It returns to color at the next request.
- **Light mode**: the scene becomes a photographic negative, following the app's mode automatically. The mod
  detects it through the still SVG's ground, which turns white in light mode and is read by the shader. Set
  `mode` to force dark or light.

## Requirements and performance

The Claude desktop app with a GPU that plays theme shaders. The validator's worst case is about 9 ms a frame
on a fast GPU; measured on an RTX 2080: 1.4-1.6 ms at 720p and 3.4-4.2 ms at 1440p. On a weak GPU, under Reduce
Motion, or where shaders are off, the app shows the still picture (a vector SVG) instead. Not available on
mobile: the Claude mobile apps do not install plugins.

## What the mod changes

| Hook | Effect |
| --- | --- |
| `session.start` | Sets the theme: colors, message styles, the glass over the backdrop |
| `session.measure` | Reads the context size, for the gauge |
| `turn.step` | Notes the time of each main-thread request (cold cache) in the mod's own store |
| `ui.render` on `Backdrop` | Draws the black hole shader over the still picture |

No network access, no `eval`, no process. The only file access: the last-modified time (never the content) of
the thread's own transcript, through `$.fs.stat`, to tell a cold cache. The only state kept is in the mod's own
store (`$.store`).

## How it is made

- `hooks/hole-shader.ts`: the shader (TypeScript against `claude-code/shader`).
- `hooks/register.tsx`: the theme and the backdrop.
- `hooks/scene.ts`: the still SVG picture.
- `tools/eh-preview.html`, `tools/eh-shoot.ps1`: a WebGL copy of the shader to render frames outside the app
  with headless Edge.

## Credits and licence

- Physics: light propagation in the Schwarzschild metric (Karl Schwarzschild, 1916); the disk, photon ring and
  lensing are rendered from that geometry. No third-party data, image or code is embedded.
- `hooks/make-colors.js`: color helper from the Claude Code plugin-authoring skill.

Code: MIT, Copyright (c) 2026 Olivier BERTHIER Msc (MoebiuS451).

Made with Claude Code.
