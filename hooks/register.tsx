import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { HOLE_STILL } from './scene'

// Four dark palettes over the black of space. The black hole carries the color;
// the conversation stays quiet around it and spends its hue on actions only.
type Hex = `#${string}`

type Palette = {
  label: string
  accent: Hex
  danger: Hex
  success: Hex
  warning: Hex
  pro: Hex
  surfaces: [Hex, Hex, Hex, Hex]
  text: [Hex, Hex, Hex]
  glass: Hex
  user: { bg: Hex; border: Hex }
  assistant: Hex
  tool: Hex
  heading: ThemeSetArgs['style'] extends infer S ? (S extends { Heading?: infer H } ? H : never) : never
}

// The light half of each palette: paper over the negative of the scene (a pale
// plate, the disk in deep ink). In light mode surface-2 and surface-3 must match.
type LightHalf = {
  surfaces: [Hex, Hex, Hex]
  text: [Hex, Hex, Hex]
  glass: Hex
  user: { bg: Hex; border: Hex }
  assistant: Hex
  tool: Hex
}

const LIGHT: Record<string, LightHalf> = {
  accretion: {
    surfaces: ['#f1ebe0', '#f8f3ea', '#fdfaf4'],
    text: ['#241c12', '#54473a', '#6e6152'],
    glass: '#fbf6ee',
    user: { bg: '#f3e6d0', border: '#c99a5a' },
    assistant: '#fdfaf5',
    tool: '#f6efe4',
  },
  horizon: {
    surfaces: ['#ececeb', '#f5f5f4', '#fcfcfb'],
    text: ['#161616', '#4a4a4d', '#67676b'],
    glass: '#f7f7f6',
    user: { bg: '#e9e8e4', border: '#b4ae9e' },
    assistant: '#fcfcfb',
    tool: '#f2f2f1',
  },
  blueshift: {
    surfaces: ['#eaeff7', '#f3f6fb', '#fbfcfe'],
    text: ['#0f1a2e', '#3f4d68', '#5d6b86'],
    glass: '#f5f8fc',
    user: { bg: '#e1e9f7', border: '#8fa8d8' },
    assistant: '#fbfcfe',
    tool: '#eef2f9',
  },
  ember: {
    surfaces: ['#f3eae6', '#f9f3f1', '#fefbfa'],
    text: ['#2a1712', '#5d4038', '#7a5e55'],
    glass: '#fbf5f3',
    user: { bg: '#f5e2dc', border: '#d08a76' },
    assistant: '#fefbfa',
    tool: '#f6ece8',
  },
}

// Accretion: the warm light of the disk, amber turning to white-gold.
const ACCRETION: Palette = {
  label: 'Accretion',
  accent: '#f0b45a',
  danger: '#ff6b6b',
  success: '#8fd18a',
  warning: '#ffd27a',
  pro: '#d0adff',
  surfaces: ['#070504', '#0d0a07', '#14100b', '#1b1610'],
  text: ['#efe6d8', '#bfb2a0', '#93877a'],
  glass: '#080605',
  user: { bg: '#1a140c', border: '#6b4a1f' },
  assistant: '#0a0806',
  tool: '#110d09',
  heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: '#efe6d8' },
}

const PALETTES: Record<string, Palette> = {
  accretion: ACCRETION,
  // Horizon: neutral graphite; only the black hole is in color.
  horizon: {
    label: 'Horizon',
    accent: '#e8d29a',
    danger: '#ff5f5f',
    success: '#7dd69a',
    warning: '#f2c55c',
    pro: '#b9a6ff',
    surfaces: ['#050505', '#0b0b0c', '#131314', '#1a1a1c'],
    text: ['#f1f1f0', '#a8a8ab', '#88888d'],
    glass: '#050505',
    user: { bg: '#121213', border: '#3c3a36' },
    assistant: '#08080a',
    tool: '#0e0e10',
    heading: { fontFamily: ['sans'], fontWeight: 'medium', letterSpacing: 1.2, color: '#f1f1f0' },
  },
  // Blueshift: the side of the disk rushing toward you, blue and bright.
  blueshift: {
    label: 'Blueshift',
    accent: '#6fa8ff',
    danger: '#ff6b7f',
    success: '#5fd8b0',
    warning: '#ffc96b',
    pro: '#a98bff',
    surfaces: ['#03050c', '#070b16', '#0c1222', '#121a2e'],
    text: ['#e3eaf7', '#a6b3cc', '#7c8aa6'],
    glass: '#03060d',
    user: { bg: '#0b1427', border: '#28457a' },
    assistant: '#050913',
    tool: '#08101e',
    heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 0.5, color: '#e3eaf7' },
  },
  // Ember: an old, quiet hole glowing infrared, copper and ash.
  ember: {
    label: 'Ember',
    accent: '#ff8a5c',
    danger: '#ff6b7a',
    success: '#8ccf86',
    warning: '#ffc061',
    pro: '#c79bff',
    surfaces: ['#070404', '#0e0807', '#160e0c', '#1e1310'],
    text: ['#f0e2dc', '#bfa9a0', '#94817a'],
    glass: '#080504',
    user: { bg: '#1d0f0b', border: '#7a2f1e' },
    assistant: '#0a0605',
    tool: '#120b09',
    heading: { fontFamily: ['serif'], fontWeight: 'medium', color: '#f0e2dc' },
  },
}

type Mode = 'auto' | 'dark' | 'light'

// mode auto follows the app's light or dark mode: both halves, message colors by
// name (they follow the mode), and an untinted glass (a tint is one raw color).
// dark or light forces that mode, with its own tinted glass and raw colors.
function themeOf(p: Palette, l: LightHalf, veil: number, mode: Mode): { base: ThemeSetArgs; look: ThemeSetArgs; problems: string[] } {
  const { theme, problems } = makeColors({
    label: `Event Horizon · ${p.label}`,
    ...(mode === 'auto' ? {} : { only: mode }),
    roles: { accent: p.accent, danger: p.danger, success: p.success, warning: p.warning, pro: p.pro },
    dark: {
      gray: {
        anchors: {
          'surface-0': p.surfaces[0],
          'surface-1': p.surfaces[1],
          'surface-2': p.surfaces[2],
          'surface-3': p.surfaces[3],
          'text-primary': p.text[0],
          'text-secondary': p.text[1],
          'text-muted': p.text[2],
        },
      },
    },
    light: {
      gray: {
        anchors: {
          'surface-0': l.surfaces[0],
          'surface-1': l.surfaces[1],
          'surface-2': l.surfaces[2],
          'surface-3': l.surfaces[2],
          'text-primary': l.text[0],
          'text-secondary': l.text[1],
          'text-muted': l.text[2],
        },
      },
    },
  })
  // No color key at all: the app refuses undefined in a style (plain JSON only)
  const { color: _drop, ...heading } = p.heading as { color?: string } & Record<string, unknown>
  if (mode === 'auto') {
    // Message colors that differ by mode, added after makeColors (it does not take them)
    const t = theme as unknown as { inputs: { light?: Record<string, string>; dark?: Record<string, string> } }
    const colors = {
      ...theme,
      inputs: {
        ...t.inputs,
        light: { ...t.inputs.light, 'bg-user-message': l.user.bg, 'bg-assistant-message': l.assistant },
        dark: { ...t.inputs.dark, 'bg-user-message': p.user.bg, 'bg-assistant-message': p.assistant },
      },
    } as unknown as ThemeSetArgs['colors']
    const base: ThemeSetArgs = {
      colors,
      backdrop: { scene: 'event-horizon', glass: { blur: 8, opacity: veil } },
    }
    const look: ThemeSetArgs = {
      ...base,
      style: {
        Heading: heading,
        UserMessage: { backgroundColor: 'bg-user-message', radius: 8, padding: 12 },
        AssistantMessage: { backgroundColor: 'bg-assistant-message', radius: 8, padding: 12 },
        ToolUse: { backgroundColor: 'surface-1', radius: 6, paddingX: 8 },
      },
    }
    return { base, look, problems }
  }
  const dark = mode === 'dark'
  const base: ThemeSetArgs = {
    colors: theme,
    overrideColorScheme: mode,
    backdrop: { scene: 'event-horizon', glass: { blur: 8, tint: dark ? p.glass : l.glass, opacity: veil } },
  }
  const look: ThemeSetArgs = {
    ...base,
    style: {
      Heading: { ...p.heading, color: dark ? p.text[0] : l.text[0] },
      UserMessage: { backgroundColor: dark ? p.user.bg : l.user.bg, borderColor: dark ? p.user.border : l.user.border, borderWidth: 1, radius: 8, padding: 12 },
      AssistantMessage: { backgroundColor: dark ? p.assistant : l.assistant, radius: 8, padding: 12 },
      ToolUse: { color: dark ? p.text[1] : l.text[1], backgroundColor: dark ? p.tool : l.tool, radius: 6, paddingX: 8 },
    },
  }
  return { base, look, problems }
}

const SEQUENCE: Record<string, number> = { cycle: 0, equatorial: 1, inclined: 2, polar: 3, grazing: 4, eclipse: 5 }
const PACE: Record<string, number> = { slow: 0, normal: 1, fast: 2 }
const DISK: Record<string, number> = { accretion: 0, quasar: 1, hawking: 2, singularity: 3 }
const INTENSITY: Record<string, number> = { normal: 0, muted: 1 }
const DOPPLER: Record<string, number> = { off: 0, soft: 0.4, physical: 1 }
const GLOW: Record<string, number> = { soft: 0.6, normal: 1, strong: 1.4 }
const BRIGHTNESS: Record<string, number> = { dim: 0.6, normal: 0.85, bright: 1.15 }
const VEIL: Record<string, number> = { transparent: 0.3, clear: 0.45, normal: 0.62, frosted: 0.78 }
const SCALE: Record<string, number> = { large: 1, medium: 0.7, small: 0.5, smaller: 0.35, tiny: 0.25 }

// The thread's relaunch threshold (roll-thread doctrine), not the whole window:
// Opus ~250K, Sonnet ~200K, Haiku 70%; any other model 75% of the window.
function relaunchAt(model: string, window: number): number {
  const m = model.toLowerCase()
  const at = m.includes('opus') ? 250_000 : m.includes('sonnet') ? 200_000 : m.includes('haiku') ? window * 0.7 : window * 0.75
  return Math.max(Math.min(at, window), 1)
}

export const register: Register = (on, options) => {
  const pick = (table: Record<string, number>, key: unknown, fallback: number) =>
    typeof key === 'string' ? (table[key] ?? fallback) : fallback

  const gaugeOn = options.gauge !== false

  // Context against the relaunch threshold: 0 to 1, then up to 1.2 past it. No
  // figure before the first reply or right after a compaction: 0.
  let fill = 0
  const measure = async (model: () => Promise<string>, ctx: { tokens?: number; window: number }): Promise<boolean> => {
    const next = ctx.tokens === undefined ? 0 : Math.min(ctx.tokens / relaunchAt(await model(), ctx.window), 1.2)
    const moved = Math.abs(next - fill) > 0.004
    fill = next
    return moved
  }
  if (gaugeOn) {
    on('session.measure', async ($, e, next) => {
      if (e.changed.includes('context') && (await measure(() => $.session.model(), e.context))) {
        $.ui.invalidate('ui.render')
      }
      return next(e)
    })
  }

  const paletteKey = typeof options.palette === 'string' && PALETTES[options.palette] ? options.palette : 'accretion'
  const palette = PALETTES[paletteKey] ?? ACCRETION
  const half = (LIGHT[paletteKey] ?? LIGHT.accretion) as LightHalf
  const mode: Mode = options.mode === 'dark' || options.mode === 'light' ? options.mode : 'auto'
  const { base, look, problems } = themeOf(palette, half, pick(VEIL, options.veil, 0.45), mode)

  const tuning = {
    // Sequence and pace share one value (a shader takes 8 at most)
    play: pick(SEQUENCE, options.sequence, 0) + 6 * pick(PACE, options.pace, 1),
    // Disk palette and intensity share one value: palette + 4 x muted
    disk: pick(DISK, options.disk, 0) + 4 * pick(INTENSITY, options.intensity, 0),
    doppler: pick(DOPPLER, options.doppler, 1),
    glow: pick(GLOW, options.glow, 1),
    exposure: pick(BRIGHTNESS, options.brightness, 0.85),
    scale: pick(SCALE, options.scale, 0.5),
    // Switches in one value: +1 stars, +2 pointer, +4 context gauge; +8 cold cache
    // is added when drawing (+16, light mode, is reserved for the light theme).
    flags: (options.stars === false ? 0 : 1) + (options.pointer === false ? 0 : 2) + (gaugeOn ? 4 : 0),
  }

  // Cold cache: no main-thread request for the cache's lifetime (1 h), as in
  // matrix-rain and blue-marble. The scene then turns blue-grey. The last request's
  // time is kept per session in $.store, so a thread reopened after a long pause
  // shows cold at once.
  const CACHE_TTL = 3_600_000
  const KEEP = 3 * 86_400_000
  let lastAt: number | undefined
  let cold = 0
  const flip = (next: number): boolean => {
    const moved = next !== cold
    cold = next
    return moved
  }

  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined) {
      lastAt = await $.clock.now()
      if (flip(0)) {
        $.ui.invalidate('ui.render')
      }
      try {
        await $.store.set(`last:${await $.session.id()}`, lastAt)
      } catch (error) {
        $.ui.log(String(error), { to: 'debug' })
      }
    }
    return yield* next(e)
  })

  // A resumed or forked thread: the app says how long since its last reply.
  on('classic.SessionStart', async ($, e, next) => {
    const r = await next(e)
    try {
      if ((e.source === 'resume' || e.source === 'fork') && typeof e.seconds_since_last_response === 'number') {
        const now = await $.clock.now()
        lastAt = now - e.seconds_since_last_response * 1000
        if (flip(now - lastAt > CACHE_TTL ? 1 : 0)) {
          $.ui.invalidate('ui.render')
        }
      }
    } catch (error) {
      $.ui.log(String(error), { to: 'debug' })
    }
    return r
  }).catch(($, e, next) => next(e))

  on('session.start', async ($, e, next) => {
    if (gaugeOn) {
      try {
        await measure(() => $.session.model(), (await $.session.usage()).context)
      } catch (error) {
        $.ui.log(String(error))
      }
    }
    try {
      const now = await $.clock.now()
      const stored = await $.store.get(`last:${await $.session.id()}`)
      if (lastAt === undefined && typeof stored === 'number') {
        lastAt = stored
      }
      // A thread the mod never saw a request in and that the app did not announce
      // as resumed: its transcript's last write is its last activity. Only the
      // file's time is read, never its content.
      if (lastAt === undefined) {
        try {
          const { transcriptPath } = await $.session.info()
          if (typeof transcriptPath === 'string' && transcriptPath !== '') {
            lastAt = (await $.fs.stat(transcriptPath)).mtimeMs
          }
        } catch (error) {
          $.ui.log(String(error), { to: 'debug' })
        }
      }
      // Housekeeping: forget sessions with no request for three days.
      for (const key of await $.store.keys()) {
        const at = key.startsWith('last:') ? await $.store.get(key) : undefined
        if (typeof at === 'number' && now - at > KEEP) {
          await $.store.delete(key)
        }
      }
      const check = async () => {
        if (lastAt !== undefined && flip((await $.clock.now()) - lastAt > CACHE_TTL ? 1 : 0)) {
          $.ui.invalidate('ui.render')
        }
      }
      await check()
      $.clock.every(30_000, () => void check())
    } catch (error) {
      $.ui.log(String(error))
    }

    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set(look)
    } catch (error) {
      // A build without `style`, or a refused value: the theme without message styling.
      $.ui.log(String(error))
      set = await $.theme.set(base)
    }
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    // The shader draws the whole scene; the still picture shows alone under Reduce
    // Motion, on an app without shaders, or when the shader is refused.
    return (
      <Shader module="./hole-shader.ts" values={{ ...tuning, fill, flags: tuning.flags + cold * 8 }}>
        <Svg source={HOLE_STILL} alt="A black hole: a black disk ringed by a thin bright line, a glowing amber disk of matter seen edge-on, its far side bent over and under the shadow" />
      </Shader>
    )
  })
}
