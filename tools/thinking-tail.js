// ---- Claude at work (tools/make-thinking.py) ----
// The turn is simulated here: `mind` as the mod sends it (0 idle, 1 thinking or
// tools, 0.55 writing, 2 for 300 ms at a tool call), glided as the app does, and
// the shader's `work` buffer run in JavaScript (six stream slots, the state).
const $ = id => document.getElementById(id)
const presses0 = []
addEventListener('pointermove', e => { if (!e.target.closest('#panel')) { Q.set('px', e.clientX); Q.set('py', e.clientY) } })
document.documentElement.addEventListener('pointerleave', () => { Q.delete('px'); Q.delete('py') })
let tt = T0, last = performance.now()
addEventListener('pointerdown', e => { if (e.target.closest('#panel')) return; presses0.push([e.clientX, e.clientY, tt, 1]); if (presses0.length > 4) presses0.shift() })
let resizing; addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => location.reload(), 400) })

const W6 = [0, 1, 2, 3, 4, 5]
const S = { phase: 0, knockUntil: -1, mind: 0, demo: true, clock: 0,
  slots: W6.map(() => ({ r: 0, a: 0, t: -99, kind: 0, owed: false })),
  since: 0, count: 0, ans: 99, busy: false, next: 0 }
const PHASES = ['idle', 'thinking', 'writing']
const tool = () => { S.phase = 1; S.knockUntil = tt + 0.3 }
// 36 s, as /desktop-event-horizon think demo: thinking from 0 s, tool calls at 6,
// 10, 10.6 and 16 s, writing from 21 s, the answer at 27 s, idle to 36 s
const DEMO = [[0, () => (S.phase = 1)], [6, tool], [10, tool], [10.6, tool], [16, tool], [21, () => (S.phase = 2)], [27, () => (S.phase = 0)]]
function demoStep(dt) {
  const a = S.clock, b = (S.clock + dt) % 36
  for (const [at, fn] of DEMO) if (b >= a ? at > a && at <= b : at > a || at <= b) fn()
  if (a === 0) DEMO[0][1]()
  S.clock = b
}

const loop = (now) => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now
  if (!document.hidden) {
    tt += dt
    if (S.demo) demoStep(dt)
    const wave = $('answer').value === 'wave' ? 1 : 0
    const target = tt < S.knockUntil ? 2 : [0, 1, 0.55][S.phase]
    S.mind += (target - S.mind) * (1 - Math.exp(-dt / 0.08))
    // the work buffer
    const m = S.mind
    const busy = S.busy ? m > 0.2 : m > 0.3
    const starting = busy && !S.busy, ending = !busy && S.busy
    S.since = starting ? 0 : S.since + (busy ? dt : 0)
    const gap = (4.5 + (1.2 - 4.5) * Math.min(S.since / 30, 1)) * (m > 0.8 ? 1 : 1.8)
    S.count = starting ? 0.8 : S.count - (busy ? dt : 0)
    if (busy && S.count <= 0) {
      S.count = gap
      const s = S.slots[S.next]; S.next = (S.next + 1) % 6
      Object.assign(s, { r: 8 + 3.5 * Math.random(), a: 6.2832 * Math.random(), t: tt, kind: 1 })
    }
    S.ans = ending ? 0 : Math.min(S.ans + dt, 99)
    S.busy = busy
    S.slots.forEach((s, i) => {
      if (ending && !wave) s.owed = true
      if (s.kind && tt - s.t > 7.5) s.kind = 0
      if (s.owed && (!s.kind || tt - s.t > 3)) {
        Object.assign(s, { r: 9 + 3 * Math.random(), a: i * Math.PI / 3 + 0.5 * Math.random(), t: tt, kind: 2, owed: false })
      }
    })
    const arrive = S.slots.reduce((n, s) => n + (s.kind === 2 ? Math.exp(-((tt - s.t - 5.8) ** 2) / 0.25) : 0), 0)
    const surge = wave ? 0.5 * Math.exp(-S.ans * 1.6) : 0.35 * Math.exp(-S.ans * 1.5) + Math.min(arrive, 1.5)
    const users = presses0.filter(c => tt - c[2] < 7.6)
    presses0.length = 0; presses0.push(...users)
    window.PRESS = [0, 1, 2, 3].map(i => users[i] ? [users[i][0], users[i][1], tt - users[i][2], 1] : null)
      .concat(S.slots.map(s => (s.kind ? [s.r, s.a, tt - s.t, 2] : null)))
    window.EXTRA = { knock: Math.min(Math.max(m - 1, 0), 1), ansAge: S.ans, wave, surge }
    $('st').textContent = `${PHASES[S.phase]}${tt < S.knockUntil ? ' + tool call' : ''} · mind ${m.toFixed(2)} · work ${S.since.toFixed(0)} s`
    frame(tt)
  }
  requestAnimationFrame(loop)
}
const stopDemo = () => { S.demo = false; $('demo').textContent = 'Demo, 36 s: stopped' }
$('demo').onclick = () => { S.demo = !S.demo; S.clock = 0; $('demo').textContent = S.demo ? 'Demo, 36 s: running' : 'Demo, 36 s: stopped' }
$('bThink').onclick = () => { stopDemo(); S.phase = 1 }
$('bTool').onclick = () => { stopDemo(); tool() }
$('bWrite').onclick = () => { stopDemo(); S.phase = 2 }
$('bAnswer').onclick = () => { stopDemo(); S.phase = 0 }
$('seq').onchange = () => { VALS.play = +$('seq').value + 6 * pace0 }
$('light').onchange = () => { const l = $('light').checked; VALS.flags = baseFlags + (l ? 16 : 0); document.body.style.background = l ? '#fff' : '#000' }
VALS.play = +$('seq').value + 6 * pace0
frame(tt)
requestAnimationFrame(loop)
