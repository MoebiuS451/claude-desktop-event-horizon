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

// The light half of each palette: paper over the light scene (by default its negative, a pale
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
    label: `Desktop Event Horizon · ${p.label}`,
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
const DOPPLER: Record<string, number> = { off: 0, soft: 1, physical: 2 }
const GLOW: Record<string, number> = { soft: 0.6, normal: 1, strong: 1.4 }
const BRIGHTNESS: Record<string, number> = { dim: 0.6, normal: 0.85, bright: 1.15 }
const VEIL: Record<string, number> = { transparent: 0.3, clear: 0.45, normal: 0.62, frosted: 0.78 }
const SCALE: Record<string, number> = { large: 1, medium: 0.7, small: 0.5, smaller: 0.35, tiny: 0.25 }
const ANSWER: Record<string, number> = { fallback: 0, wave: 1 }
// How much of the scene shows, as if partly see-through over black (dark) or a white
// page (light); auto is 100% in dark and the photographic negative in light; -100 the
// negative in both modes (shader value flags, +128 x level)
const PRESENCE: Record<string, number> = { auto: 0, '100': 1, '70': 2, '50': 3, '30': 4, '-100': 5 }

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

  // The settings, overridden by /desktop-event-horizon (kept in the store across sessions):
  // a mod loaded for a session has no settings page, and the command lets anyone
  // try every look without reinstalling.
  const CHOICES: Record<string, readonly string[]> = {
    mode: ['auto', 'dark', 'light'],
    palette: Object.keys(PALETTES),
    disk: Object.keys(DISK),
    intensity: Object.keys(INTENSITY),
    doppler: Object.keys(DOPPLER),
    sequence: Object.keys(SEQUENCE),
    pace: Object.keys(PACE),
    glow: Object.keys(GLOW),
    brightness: Object.keys(BRIGHTNESS),
    scale: Object.keys(SCALE),
    veil: Object.keys(VEIL),
    gauge: ['on', 'off'],
    pointer: ['on', 'off'],
    stars: ['on', 'off'],
    thinking: ['on', 'off'],
    answer: Object.keys(ANSWER),
    presence: Object.keys(PRESENCE),
  }
  let tune: Record<string, string> = {}
  // Preview only, never stored: force the cold cache, or a context fill (0 to 1.2)
  let coldForce: number | undefined
  let fillForce: number | undefined
  const opt = (k: string): unknown => tune[k] ?? options[k]
  const isOn = (k: string) => opt(k) !== false && opt(k) !== 'off'

  // Context against the relaunch threshold: 0 to 1, then up to 1.2 past it. No
  // figure before the first reply or right after a compaction: 0. The gauge is a
  // color only; the command reports the real context, in thousands of tokens.
  let fill = 0
  let tokens: number | undefined
  let at = 250_000
  const measure = async (model: () => Promise<string>, ctx: { tokens?: number; window: number }): Promise<boolean> => {
    at = relaunchAt(await model(), ctx.window)
    tokens = ctx.tokens
    const next = ctx.tokens === undefined ? 0 : Math.min(ctx.tokens / at, 1.2)
    const moved = Math.abs(next - fill) > 0.004
    fill = next
    return moved
  }
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context') && (await measure(() => $.session.model(), e.context)) && isOn('gauge')) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  let problems: string[] = []
  let base: ThemeSetArgs = {}
  let look: ThemeSetArgs = {}
  let tuning = { play: 6, disk: 16, glow: 1, exposure: 0.85, scale: 0.5, flags: 7 }
  const rebuild = () => {
    const pk = opt('palette')
    const paletteKey = typeof pk === 'string' && PALETTES[pk] ? pk : 'accretion'
    const palette = PALETTES[paletteKey] ?? ACCRETION
    const half = (LIGHT[paletteKey] ?? LIGHT.accretion) as LightHalf
    const mode: Mode = opt('mode') === 'dark' || opt('mode') === 'light' ? (opt('mode') as Mode) : 'auto'
    const t = themeOf(palette, half, pick(VEIL, opt('veil'), 0.45), mode)
    base = t.base
    look = t.look
    problems = t.problems
    tuning = {
      // Sequence and pace share one value (a shader takes 8 at most)
      play: pick(SEQUENCE, opt('sequence'), 0) + 6 * pick(PACE, opt('pace'), 1),
      // Disk palette, intensity and Doppler share one value: palette + 4 x muted
      // + 8 x Doppler (0 off, 1 soft, 2 physical); fixed settings only
      disk: pick(DISK, opt('disk'), 0) + 4 * pick(INTENSITY, opt('intensity'), 0) + 8 * pick(DOPPLER, opt('doppler'), 2),
      glow: pick(GLOW, opt('glow'), 1),
      exposure: pick(BRIGHTNESS, opt('brightness'), 0.85),
      scale: pick(SCALE, opt('scale'), 0.5),
      // Switches in one value: +1 stars, +2 pointer, +4 context gauge; +16 light and
      // +32 dark when the mode is forced (auto reads the app's mode off the still
      // picture); +64 the answer's wave instead of the fall back; +128 x presence;
      // +8 cold cache is added when drawing.
      flags:
        (isOn('stars') ? 1 : 0) +
        (isOn('pointer') ? 2 : 0) +
        (isOn('gauge') ? 4 : 0) +
        (mode === 'light' ? 16 : 0) +
        (mode === 'dark' ? 32 : 0) +
        64 * pick(ANSWER, opt('answer'), 0) +
        128 * pick(PRESENCE, opt('presence'), 0),
    }
  }
  rebuild()

  // Cold cache: no main-thread request for the cache's lifetime (1 h), as in
  // matrix-rain and blue-marble. The scene then turns to a redshift. The last
  // request's time is kept per session in $.store, so a thread reopened after a
  // long pause shows cold at once.
  const CACHE_TTL = 3_600_000
  const KEEP = 3 * 86_400_000
  let lastAt: number | undefined
  let cold = 0
  const flip = (next: number): boolean => {
    const moved = next !== cold
    cold = next
    return moved
  }

  // Claude at work: the phase of the main loop's turn (0 idle, 1 thinking or
  // calling tools, 2 writing text) and a flag raised for 300 ms at each tool call,
  // at most one every 350 ms (no flashing). Only a state is sent; the shader
  // times the streams, the flash and the answer from it.
  let phase = 0
  let knocking = false
  let toolAt = 0
  let phaseForce: number | undefined
  let demo = 0
  const toPhase = (p: number): boolean => {
    const moved = p !== phase
    phase = p
    return moved
  }
  const knockAt = (now: number): boolean => {
    if (now - toolAt < 350) {
      return false
    }
    toolAt = now
    knocking = true
    return true
  }
  const mind = () => (isOn('thinking') || phaseForce !== undefined ? (knocking ? 2 : ([0, 1, 0.55][phaseForce ?? phase] ?? 0)) : 0)

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined && isOn('thinking') && toPhase(1)) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && toPhase(0)) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const main = e.agentId === undefined
    if (main) {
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
    const stream = next(e)
    for (;;) {
      const s = await stream.next()
      if (s.done) {
        return s.value
      }
      if (main && isOn('thinking')) {
        const kind = s.value.kind
        if (kind === 'thinking') {
          if (toPhase(1)) {
            $.ui.invalidate('ui.render')
          }
        } else if (kind === 'text') {
          if (toPhase(2)) {
            $.ui.invalidate('ui.render')
          }
        } else if (kind === 'tool') {
          const knocked = knockAt(await $.clock.now())
          if (toPhase(1) || knocked) {
            $.ui.invalidate('ui.render')
          }
          if (knocked) {
            $.clock.after(300, () => {
              knocking = false
              $.ui.invalidate('ui.render')
            })
          }
        }
      }
      yield s.value
    }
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
    try {
      const saved = await $.store.get('tune')
      if (saved && typeof saved === 'object') {
        tune = saved as Record<string, string>
        rebuild()
      }
      await $.command.register({ name: 'desktop-event-horizon', description: 'Desktop Event Horizon: change the black hole and palettes now. /desktop-event-horizon <setting> <value>, /desktop-event-horizon reset; with nothing, lists them.' })
    } catch (error) {
      $.ui.log(String(error))
    }
    try {
      await measure(() => $.session.model(), (await $.session.usage()).context)
    } catch (error) {
      $.ui.log(String(error))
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

  // /desktop-event-horizon: lists the settings, sets one (kept), resets them; `cold` and
  // `fill` preview the cold cache and the context gauge (this session only).
  on('command.run', { command: 'desktop-event-horizon' }, async ($, e) => {
    const [key = '', value = ''] = e.args.trim().toLowerCase().split(/\s+/)
    const kilo = (t: number) => `${Math.round(t / 1000)}K`
    const show = () =>
      Object.entries(CHOICES)
        .map(([k, vs]) => `${k}: ${opt(k) === true ? 'on' : opt(k) === false ? 'off' : String(opt(k) ?? '(default)')}  [${vs.join(', ')}]`)
        .concat([
          `cold: ${coldForce === undefined ? 'auto' : coldForce ? 'on' : 'off'}  [auto, on, off]`,
          `fill: ${fillForce ?? 'auto'}  [auto, 0 to 1.2; 1 = the relaunch threshold]`,
          `think: ${phaseForce === undefined ? 'auto' : ['off', 'on', 'answer'][phaseForce]}  [auto, demo, on, tool, answer, off]`,
          `context: ${tokens === undefined ? 'no figure yet' : `${kilo(tokens)} tokens`} of a ${kilo(at)} relaunch threshold`,
        ])
        .join('\n')
    let text: string
    if (key === '') {
      text = `Desktop Event Horizon settings (/desktop-event-horizon <setting> <value>, /desktop-event-horizon reset):\n${show()}`
    } else if (key === 'reset') {
      tune = {}
      coldForce = undefined
      fillForce = undefined
      phaseForce = undefined
      demo++
      text = 'Back to the plugin settings.'
    } else if (key === 'cold') {
      coldForce = value === 'on' ? 1 : value === 'off' ? 0 : undefined
      text = `Cold cache: ${value === 'on' || value === 'off' ? value : 'auto'}.`
    } else if (key === 'fill') {
      const n = Number(value)
      fillForce = value === 'auto' || value === '' || !Number.isFinite(n) ? undefined : Math.min(Math.max(n, 0), 1.2)
      text = fillForce === undefined ? 'Context gauge: live.' : `Context gauge previewed at ${Math.round(fillForce * 100)}% of the ${kilo(at)} relaunch threshold (as if the context were ${kilo(fillForce * at)}).`
    } else if (key === 'think') {
      // Preview of Claude at work, this session only: hold a phase, or one tool call.
      // Only the shader's values change: the theme is not set again (that would
      // restart the scene and empty its buffers).
      if (value === 'demo') {
        // 36 s: thinking from 0 s (streams more and more often), tool calls at 6,
        // 10, 10.6 and 16 s, writing from 21 s, the answer at 27 s, live at 36 s.
        // A new demo cancels the last one.
        const run = ++demo
        const at = (sec: number, fn: () => void) =>
          $.clock.after(sec * 1000, () => {
            if (run === demo) {
              fn()
              $.ui.invalidate('ui.render')
            }
          })
        phaseForce = 1
        for (const sec of [6, 10, 10.6, 16]) {
          at(sec, () => {
            toolAt = 0
            knockAt(350)
          })
          at(sec + 0.3, () => (knocking = false))
        }
        at(21, () => (phaseForce = 2))
        at(27, () => (phaseForce = 0))
        at(36, () => (phaseForce = undefined))
      } else if (value === 'tool') {
        phaseForce = 1
        if (knockAt(await $.clock.now())) {
          $.clock.after(300, () => {
            knocking = false
            $.ui.invalidate('ui.render')
          })
        }
      } else {
        demo++
        phaseForce = value === 'on' ? 1 : value === 'answer' ? 0 : value === 'off' ? 0 : undefined
      }
      text = value === 'demo'
        ? 'Claude at work, 36 s demo: thinking from 0 s, tool calls at 6, 10, 10.6 and 16 s, writing from 21 s, the answer at 27 s, live again at 36 s.'
        : value === 'answer'
          ? 'Claude at work: the answer (after a thinking phase, it plays the fall back or the wave).'
          : `Claude at work: ${phaseForce === undefined ? 'live' : ['off', 'thinking'][phaseForce]}${value === 'tool' ? ', a tool call' : ''}.`
      $.ui.invalidate('ui.render')
      return { text }
    } else if (CHOICES[key]?.includes(value)) {
      tune = { ...tune, [key]: value }
      text = `${key}: ${value}.`
    } else {
      return { text: `Unknown: ${key} ${value}. ${key in CHOICES ? `Values: ${CHOICES[key]?.join(', ')}.` : `Settings: ${Object.keys(CHOICES).join(', ')}, cold, fill, think, reset.`}` }
    }
    rebuild()
    try {
      await $.store.set('tune', tune)
      await $.theme.set(look)
    } catch (error) {
      $.ui.log(String(error))
    }
    $.ui.invalidate('ui.render')
    return { text }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    // The shader draws the whole scene; the still picture shows alone under Reduce
    // Motion, on an app without shaders, or when the shader is refused.
    return (
      <Shader module="./hole-shader.ts" values={{ ...tuning, fill: fillForce ?? fill, flags: tuning.flags + (coldForce ?? cold) * 8, mind: mind() }}>
        <Svg source={HOLE_STILL} alt="A black hole: a black disk ringed by a thin bright line, a glowing amber disk of matter seen edge-on, its far side bent over and under the shadow" />
      </Shader>
    )
  })
}
