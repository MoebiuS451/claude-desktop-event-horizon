// A supermassive black hole on the GPU: a thin accretion disk seen through the
// lens of its own gravity. The light paths are Schwarzschild null geodesics,
// integrated each frame in the orbit equation u'' = 1.5 u^2 - u (u = 1/r, rs = 1)
// into two small tables, indexed by the ray's impact parameter b and the angle φ
// it has swept: in Schwarzschild a ray stays in one plane, so its disk crossings
// sit at known angles (the line of nodes, then every half turn) and its way out
// is one angle more. The picture reads those tables per pixel, at full sharpness,
// with no step loop: front-to-back disk images (primary, the lensed far side above
// and below the shadow, the next order near the photon ring), Doppler and
// gravitational shifts, and the sky behind, lensed by the same rays.
// Five camera sequences play in a loop, each fading in and out of black.
// The pointer slows time around it; a press drops a tidal stream into the hole.
// While Claude works, the turn feeds it streams of its own, more often the longer
// it runs; each tool call flashes the photon ring; the answer either lets the
// matter fall back in a last wave, or sends a ripple out from the horizon.
import {
  PI, abs, atan, buffer, clamp, composer, cos, dot, dt, dx, dy, exp, first, floor, fwidth, int, length, log, max, min, mix, mod,
  normalize, picture, pointers, pow, scene, shader, sign, step, sin, size, smoothstep, sqrt, table, time, unsigned,
  values, vec2, vec3, vec4,
} from 'claude-code/shader'
import type { Buffer, int as Int, vec2 as V2, vec3 as V3, vec4 as V4 } from 'claude-code/shader'

const v = values({
  play: [0, 17],     // sequence + 6 x pace. sequence: 0 cycle, 1 equatorial, 2 inclined, 3 polar, 4 grazing, 5 eclipse; pace 0 slow, 1 normal, 2 fast
  fill: [0, 1.2],    // context vs relaunch threshold: glow hugging the shadow, green <0.6, amber 0.6-1, red pulsing >1
  flags: [0, 1023],  // +1 stars, +2 pointer effects, +4 context gauge, +8 cold cache, +16 light mode forced, +32 dark mode forced, +64 answer = wave,
                     // +128 x presence: 0 auto, 1 100%, 2 70%, 3 50%, 4 30%, 5 -100% (the photographic negative)
  disk: [0, 23],     // palette (0 accretion, 1 quasar, 2 hawking, 3 singularity) + 4 x muted + 8 x doppler (0 off, 1 soft, 2 physical)
  mind: [0, 2],      // Claude at work: 0 idle, 1 thinking or calling tools, 0.55 writing, 2 for 300 ms at a tool call (the app glides between them)
  exposure: [0.3, 1.5],
  scale: [0.2, 1.2], // apparent size: the camera moves back, the lens never widens
  glow: [0, 1.5],
})

// Per sequence, three rows:
//   cam:   distance (rs), inclination from the disk axis (deg), yaw drift over the sequence (rad), tan(half fov)
//   aim:   roll (deg), picture shift x, y (screen units), yaw at the start (deg)
//   extra: exposure factor, companion star (eclipse), its path across (rs), 0
const SHOTS = table([
  // 1. Equatorial: nearly edge-on, the far side lensed into arches above and below the shadow
  [24, 84, 0.25, 0.4], [-7, 0, 0.04, 0], [1, 0, 0, 0],
  // 2. Inclined: from 60 degrees, the disk opens and the arch thins
  [26, 60, 0.3, 0.42], [-12, 0, 0, 40], [1, 0, 0, 0],
  // 3. Polar: from above, the disk a spiral round a ringed shadow
  [26, 9, 0.6, 0.56], [0, 0, 0, 0], [1.05, 0, 0, 0],
  // 4. Grazing: close in, the sky drawn into arcs round the photon sphere
  [6.2, 75, 0.12, 0.8], [-4, 0, -0.14, 35], [0.75, 0, 0, 0],
  // 5. Eclipse: a companion star slides behind the hole, its light lensed into arcs and a ring
  [30, 78, 0.08, 0.38], [-5, 0, 0.02, 200], [1, 1, 18, 0],
])

const BC = 2.598076  // critical impact parameter, 3 sqrt(3) / 2 rs: the shadow's edge
const ISCO = 3       // innermost stable circular orbit
const ROUT = 13      // outer edge of the disk
const PHIMAX = 9.6   // the orbit table's last angle: three crossings at most
const S0 = -5.4      // the b axis of the tables, dense at the shadow's edge:
const SR = 14.5      //   b = BC + 0.0125 (e^s - e^-s), s from S0 to S0 + SR (b from 0 to ~110)

const flag = (k: number) => mod(floor(v.flags / k), 2)
// The disk value: palette 0-3, plus 4 when muted (less color, less light), plus
// 8 x the Doppler setting (fixed settings only: a packed value must never change
// while a thread runs, the app would glide it through the codes in between)
const diskLow = () => mod(floor(v.disk + 0.5), 8)
const muted = () => (diskLow() > 3.5 ? 1 : 0)
const pal = () => mod(diskLow(), 4)
const doppler = () => {
  const k = floor((v.disk + 0.5) / 8)
  return k > 1.5 ? 1 : k > 0.5 ? 0.4 : 0
}

function hash(n: Int): Int {
  let x = int(n)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  return x
}
function h3(x: number, y: number, z: number): number {
  return unsigned(hash(int(int(x) * 73856093 ^ int(y) * 19349663 ^ int(z) * 83492791))) / 4294967296
}
function cross(a: V3, b: V3): V3 {
  return vec3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
}

// Value noise in 2D, periodic in x over `per` cells (no seam round the disk).
function vnoise(x: number, y: number, per: number): number {
  const ix = floor(x)
  const iy = floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const x0 = mod(ix, per)
  const x1 = mod(ix + 1, per)
  const a = h3(x0, iy, per)
  const b = h3(x1, iy, per)
  const c = h3(x0, iy + 1, per)
  const d = h3(x1, iy + 1, per)
  return mix(mix(a, b, ux), mix(c, d, ux), uy)
}

// The plasma: round the orbit the cells are long, across the radius (log r) short,
// so the matter streaks into filaments. `lod` is the pixel's footprint in log r:
// an octave finer than a pixel fades to its mean (no moire on the edge-on disk).
function plasma(r: number, ang: number, seed: number, lod: number): number {
  const lr = log(r)
  const ax = ang / (2 * PI)
  let f = 0
  let amp = 0.5
  for (const o of [0, 1, 2, 3, 4]) {
    const per = 12 * pow(2, o)
    const fr = 14 * pow(2.3, o)
    const n = vnoise(ax * per, lr * fr + seed + o * 3.7, per)
    f = f + amp * mix(n, 0.5, smoothstep(0.3, 0.75, lod * fr))
    amp = amp * 0.5
  }
  const rn = vnoise(ax * 56, lr * 70 + seed * 3, 56)
  const rr = 1 - abs(2 * rn - 1)
  const rid = mix(rr * rr, 0.45, smoothstep(0.3, 0.75, lod * 70))
  return clamp(f * 1.3 - 0.22 + 0.55 * rid * f, 0, 1)
}

// Radiated flux, zero torque at the inner edge (softened), 1 at its peak (r ~ 3.46)
function flux(r: number): number {
  return (289 / max(r * r * r, 1)) * max(1 - 0.92 * sqrt(ISCO / max(r, 0.5)), 0)
}

// Black body at T kelvin, from Planck at three wavelengths, brightest channel 1
function blackbody(t: number): V3 {
  const tk = max(t, 800)
  const br = 1 / (0.0846 * (exp(14388 / (0.61 * tk)) - 1))
  const bg = 1 / (0.0503 * (exp(14388 / (0.55 * tk)) - 1))
  const bb = 1 / (0.0217 * (exp(14388 / (0.465 * tk)) - 1))
  const m = max(max(br, bg), max(bb, 0.0000001))
  return vec3(br / m, bg / m, bb / m)
}

// The disk's palette at an observed temperature ratio t (about 0.4 to 1.6)
function tint(t: number): V3 {
  const d = pal()
  // accretion: amber to white-gold
  const acc = vec3(blackbody(4700 * t) * vec3(1.0, 0.86, 0.72))
  // quasar: violet, electric blue, white
  const qua = vec3(mix(mix(vec3(0.5, 0.2, 1.0), vec3(0.2, 0.55, 1.0), smoothstep(0.45, 0.85, t)), vec3(0.88, 0.94, 1.0), smoothstep(0.85, 1.3, t)))
  // hawking: ash, ember, a dull infrared glow
  const haw = vec3(mix(mix(vec3(0.3, 0.24, 0.22), vec3(0.85, 0.16, 0.05), smoothstep(0.4, 0.8, t)), vec3(1.0, 0.42, 0.12), smoothstep(0.8, 1.3, t)))
  // singularity: silver
  const sil = vec3(vec3(0.86, 0.89, 0.93) * (0.7 + 0.3 * smoothstep(0.4, 1.2, t)))
  return vec3(acc * max(1 - abs(d), 0) + qua * max(1 - abs(d - 1), 0) + haw * max(1 - abs(d - 2), 0) + sil * max(1 - abs(d - 3), 0))
}
function power(): number {
  const d = pal()
  return max(1 - abs(d), 0) + 1.2 * max(1 - abs(d - 1), 0) + 0.28 * max(1 - abs(d - 2), 0) + max(1 - abs(d - 3), 0)
}

// Which sequence plays, and how far into it.
function seq(): V3 {
  const shot = mod(floor(v.play + 0.5), 6)
  const paceIdx = floor((v.play + 0.5) / 6)
  const pace = paceIdx < 0.5 ? 0.6 : paceIdx < 1.5 ? 1 : 1.6
  const hold = shot >= 0.5 ? 1 : 0
  const dur = (48 / pace) * (hold > 0.5 ? 3 : 1)
  const idx = hold > 0.5 ? clamp(shot - 1, 0, 4) : mod(floor(time / dur), 5)
  return vec3(idx, mod(time, dur) / dur, dur)
}

// The camera of a sequence. A smaller hole moves the camera back (scale), the lens
// unchanged; the grazing view is left as framed. Once the hole and its lensed disk
// are narrower than 1.5 times the conversation column (the prompt box's edges), the
// picture slides so the hole sits on the column's left or right edge, a side drawn
// at random for each sequence (as blue-marble does with its small Earth).
function camera(idx: number, ph: number, dur: number) {
  const cam = SHOTS.at(idx * 3)
  const aim = SHOTS.at(idx * 3 + 1)
  const fx = SHOTS.at(idx * 3 + 2)
  const s = abs(idx - 3) < 0.5 ? 1 : clamp(v.scale, 0.2, 1.2)
  const D = cam.x / s
  const inc = cam.y * 0.0174533
  const yaw = aim.w * 0.0174533 + cam.z * (ph - 0.5)
  const back = vec3(sin(inc) * sin(yaw), cos(inc), sin(inc) * cos(yaw))
  const ro = vec3(back * D)
  const fwd = vec3(-back)
  const rgt = vec3(normalize(vec3(-fwd.z, 0, fwd.x)))
  const up = vec3(cross(rgt, fwd))
  const rl = aim.x * 0.0174533
  const rc = vec3(rgt * cos(rl) + up * sin(rl))
  const uc = vec3(up * cos(rl) - rgt * sin(rl))
  const aspect = size.x / max(size.y, 1)
  const colL = composer.z - composer.x > 0.05 ? composer.x : 0.3
  const colR = composer.z - composer.x > 0.05 ? composer.z : 0.7
  const colW = (colR - colL) * 2 * aspect
  const rq = (ROUT * 1.15) / (max(D, 1) * cam.w)
  const small = 1 - smoothstep(1.3, 1.7, (2 * rq) / max(colW, 0.01))
  const side = h3(floor(time / dur), 5, 7) > 0.5 ? colL : colR
  const shift = ((side - 0.5) * 2 * aspect - aim.y) * small
  return { ro, D, fwd, rc, uc, th: cam.w, ax: aim.y + shift, ay: aim.z, fx }
}

// Screen point (points) to the picture plane (the shot's shift applied)
function qOf(at: V2, ax: number, ay: number): V2 {
  return vec2((at - size * 0.5) / max(size.y * 0.5, 1) - vec2(ax, ay))
}
function rayOf(q: V2, fwd: V3, rc: V3, uc: V3, th: number): V3 {
  return vec3(normalize(vec3(fwd + (rc * q.x + uc * q.y) * th)))
}

// The table axis for b, and back
function xOfB(b: number): number {
  const z = (b - BC) / 0.025
  const a = log(abs(z) + sqrt(z * z + 1))
  return clamp((sign(z) * a - S0) / SR, 0, 1)
}
function bOfX(x: number): number {
  const s = x * SR + S0
  return BC + 0.0125 * (exp(s) - exp(-s))
}

// One RK4 step of u'' = 1.5 u^2 - u, in (u, w = u')
function rk4(u: number, w: number, h: number): V2 {
  const k1w = 1.5 * u * u - u
  const u2 = u + 0.5 * h * w
  const w2 = w + 0.5 * h * k1w
  const k2w = 1.5 * u2 * u2 - u2
  const u3 = u + 0.5 * h * w2
  const w3 = w + 0.5 * h * k2w
  const k3w = 1.5 * u3 * u3 - u3
  const u4 = u + h * w3
  const w4 = w + h * k3w
  const k4w = 1.5 * u4 * u4 - u4
  return vec2(u + (h / 6) * (w + 2 * w2 + 2 * w3 + w4), w + (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w))
}

// Orbit table: u and u' after a ray of impact parameter b (across) has swept the
// angle φ (up) from the camera, inward. u = 2 once it has fallen in, u < 0 once out.
const orbit = buffer({ size: [512, 128], float: 32, filter: 'linear' }, p => {
  const s = vec3(seq())
  const c = camera(s.x, s.y, s.z)
  const b = bOfX(floor(p.cell.x) / 511)
  const phiT = (floor(p.cell.y) / 127) * PHIMAX
  const u0 = 1 / c.D
  let u = u0
  let w = sqrt(max(1 / (b * b) - u0 * u0 * (1 - u0), 0))
  const h = phiT / 48
  for (let i = 0; i < 48; i++) {
    const n = vec2(rk4(u, w, h))
    u = n.x
    w = n.y
    if (u > 1.02) {
      u = 2
      w = 0
      break
    }
    if (u < 0) {
      u = -0.01
      w = 0
      break
    }
  }
  return vec4(u, w, 0, 1)
})

// Exit table: the angle at which a ray of impact parameter b leaves for infinity
// (its direction there) or falls through the horizon, and which (1 fallen).
const exit = buffer({ size: [512, 1], float: 32, filter: 'linear' }, p => {
  const s = vec3(seq())
  const c = camera(s.x, s.y, s.z)
  const b = bOfX(floor(p.cell.x) / 511)
  const u0 = 1 / c.D
  let u = u0
  let w = sqrt(max(1 / (b * b) - u0 * u0 * (1 - u0), 0))
  const h = 0.1
  let phi = 0
  let end = 12.8
  let fell = 1
  let done = 0
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 64; i++) {
      const n = vec2(rk4(u, w, h))
      if (n.x >= 1) {
        end = phi + (h * (1 - u)) / max(n.x - u, 0.0001)
        fell = 1
        done = 1
        break
      }
      if (n.x <= 0) {
        end = phi + (h * u) / max(u - n.x, 0.0001)
        fell = 0
        done = 1
        break
      }
      u = n.x
      w = n.y
      phi = phi + h
    }
    if (done > 0.5) break
  }
  return vec4(end, fell, 0, 1)
})

// A ray's plane: e1 toward the camera, e2 the way the ray turns; b; the first angle
// at which the ray meets the disk plane (then every half turn).
function plane(ro: V3, D: number, rd: V3) {
  const e1 = vec3(ro / D)
  const perp = vec3(rd - e1 * dot(rd, e1))
  const lp = length(perp)
  const e2 = vec3(perp / max(lp, 0.00001))
  const node = mod(atan(-e1.y, e2.y), PI)
  return { e1, e2, b: D * lp, node }
}

// The tables, interpolated here: many GPUs cannot filter 32-bit float textures
// and fall back to the nearest texel (blocks on the disk), so read four texels.
function orbitAt(xb: number, yq: number) {
  const fx = clamp(xb, 0, 1) * 511
  const fy = clamp(yq, 0, 1) * 127
  const i = floor(fx)
  const j = floor(fy)
  const tx = fx - i
  const ty = fy - j
  const a = vec4(orbit.at(vec2(i, j)))
  const b = vec4(orbit.at(vec2(i + 1, j)))
  const c = vec4(orbit.at(vec2(i, j + 1)))
  const d = vec4(orbit.at(vec2(i + 1, j + 1)))
  return vec4(mix(mix(a, b, tx), mix(c, d, tx), ty))
}
function exitAt(xb: number) {
  const fx = clamp(xb, 0, 1) * 511
  const i = floor(fx)
  return vec4(mix(vec4(exit.at(vec2(i, 0))), vec4(exit.at(vec2(i + 1, 0))), fx - i))
}

// The k-th disk crossing of a ray: where, which way the light goes, and ok = 1 if
// the ray gets there before falling in or leaving.
function crossing(e1: V3, e2: V3, xb: number, node: number, end: number, k: number) {
  const phk = node + k * PI
  const o = orbitAt(xb, phk / PHIMAX)
  const u = o.x
  const ok = phk < end && u > 0.0005 && u < 1 ? 1 : 0
  const r = 1 / max(u, 0.0005)
  const er = vec3(e1 * cos(phk) + e2 * sin(phk))
  const ep = vec3(e2 * cos(phk) - e1 * sin(phk))
  const pos = vec3(er * r)
  const dir = vec3(normalize(vec3(er * (-o.y / max(u * u, 0.000001)) + ep * r)))
  return { pos, dir, r, ok }
}

// The last four presses: where each one landed on the disk (r, angle) and when.
// A new press takes the oldest slot.
const streams: Buffer = buffer({ size: [4, 1], float: 32, filter: 'nearest' }, p => {
  const slot = floor(p.cell.x)
  const prev = vec4(streams.at(vec2(slot, 0)))
  let oldest = 0
  let oldT = streams.at(vec2(0, 0)).z
  let latest = oldT
  for (const j of [1, 2, 3]) {
    const tj = streams.at(vec2(j, 0)).z
    if (tj < oldT) {
      oldT = tj
      oldest = j
    }
    latest = max(latest, tj)
  }
  const s = vec3(seq())
  const c = camera(s.x, s.y, s.z)
  let next = prev
  for (const ptr of pointers) {
    const fresh = time - latest > 0.15 ? 1 : 0
    if (ptr.down > 0.5 && ptr.age < 0.05 && flag(2) > 0.5 && fresh > 0.5 && abs(slot - oldest) < 0.5) {
      const rd = rayOf(qOf(ptr.at, c.ax, c.ay), c.fwd, c.rc, c.uc, c.th)
      const P = plane(c.ro, c.D, rd)
      const xb = xOfB(P.b)
      const end = exitAt(xb).x
      const k0 = crossing(P.e1, P.e2, xb, P.node, end, 0)
      const k1 = crossing(P.e1, P.e2, xb, P.node, end, 1)
      const use0 = k0.ok > 0.5 && k0.r > ISCO && k0.r < ROUT ? 1 : 0
      const use1 = k1.ok > 0.5 && k1.r > ISCO && k1.r < ROUT ? 1 : 0
      // Off the disk's images: straight down to its plane
      const tp = -c.ro.y / (abs(rd.y) > 0.0001 ? rd.y : 0.0001)
      const lp = vec3(c.ro + rd * max(tp, 0))
      const pos = vec3(use0 > 0.5 ? k0.pos : use1 > 0.5 ? k1.pos : lp)
      const r0 = clamp(length(vec2(pos.x, pos.z)), ISCO + 0.5, ROUT - 1.5)
      next = vec4(r0, atan(pos.z, pos.x), time, 1)
    }
  }
  return next
})

// Claude at work. Texels 0-5: the streams the turn feeds the hole (r, angle,
// birth time, kind: 0 none, 1 while working, 2 the answer's last wave; +4 while a
// last-wave stream is owed to the slot). Texel 6: seconds of work, countdown to
// the next stream, seconds since the answer, 1 while busy. Texel 7: the slot due
// next, 1 the frame a stream is due, 1 the frame the answer comes. Every texel
// reads the frame before, so a texel-7 event is taken up one frame later.
const work: Buffer = buffer({ size: [8, 1], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x)
  const me = vec4(work.at(vec2(i, 0)))
  const st = vec4(work.at(vec2(6, 0)))
  const ev = vec4(work.at(vec2(7, 0)))
  const h = dt > 0 ? min(dt, 0.1) : 0.033
  // busy past 0.3, idle again under 0.2 (the glide from writing to idle crosses once)
  const busy = st.w > 0.5 ? (v.mind > 0.2 ? 1 : 0) : v.mind > 0.3 ? 1 : 0
  const starting = busy > 0.5 && st.w < 0.5 ? 1 : 0
  const ending = busy < 0.5 && st.w > 0.5 ? 1 : 0
  const since = starting > 0.5 ? 0 : st.x + h * busy
  // a stream every 4.5 s at first, every 1.2 s by 30 s of work; slower while writing
  const gap = mix(4.5, 1.2, min(since / 30, 1)) * (v.mind > 0.8 ? 1 : 1.8)
  let count = starting > 0.5 ? 0.8 : st.y - h * busy
  const due = busy > 0.5 && count <= 0 ? 1 : 0
  if (due > 0.5) {
    count = gap
  }
  const ans = ending > 0.5 ? 0 : min(st.z + h, 99)
  const state = vec4(since, count, ans, busy)
  const events = vec4(due > 0.5 ? mod(ev.x + 1, 6) : ev.x, due, ending, 0)
  // a stream slot
  const kind = mod(me.w, 4)
  const age = time - me.z
  let owed = me.w > 3.5 ? 1 : 0
  if (ev.z > 0.5 && flag(64) < 0.5) {
    owed = 1
  }
  let next = vec4(me.x, me.y, me.z, kind > 0.5 && age > 7.5 ? 0 : kind)
  if (ev.y > 0.5 && abs(i - ev.x) < 0.5) {
    next = vec4(8 + 3.5 * h3(i, floor(time * 13), 3), 2 * PI * h3(i + 7, floor(time * 7), 9), time, 1)
  } else if (owed > 0.5 && (kind < 0.5 || age > 3)) {
    // the last wave: six streams round the disk, each as soon as its slot is free
    next = vec4(9 + 3 * h3(i, floor(time * 11), 5), i * (PI / 3) + 0.5 * h3(i + 3, floor(time * 5), 2), time, 2)
    owed = 0
  }
  next = vec4(next.x, next.y, next.z, next.w + 4 * owed)
  const out = vec4(i > 6.5 ? events : i > 5.5 ? state : next)
  return first ? (i > 5.5 && i < 6.5 ? vec4(0, 0, 99, 0) : vec4(0)) : out
})

// One tidal stream at a disk point: a soft filament from where it landed, winding
// inward ahead of the disk's own turn, its head reaching the horizon in six
// seconds, then gone. st: r, angle, birth time; on: 1 when it exists.
function filament(st: V4, on: number, r: number, ang: number): V2 {
  const age = time - st.z
  const life = on * smoothstep(0, 0.4, age) * (1 - smoothstep(6, 7.5, age))
  const rA = max(st.x, 1.5)
  const head = mix(rA, 1, smoothstep(0, 6, age))
  const span = smoothstep(head - 0.3, head + 0.25, r) * (1 - smoothstep(rA - 0.3, rA + 1.4, r))
  const tail = exp(-max(r - head, 0) / max(0.4 * (rA - head) + 0.3, 0.3))
  const target = st.y + 2.4 * log(rA / max(r, 1)) + sqrt(0.5 / (rA * rA * rA)) * age * 9.6
  const da = mod(ang - target + PI, 2 * PI) - PI
  const xw = (da * r) / (0.14 + 0.045 * r)
  // a hot core, a thin darker sheath round it (it reads over the bright disk), a halo
  const k = exp(-xw * xw)
  const wide = exp(-xw * xw * 0.08)
  const amt = span * (0.3 + 0.7 * tail) * life
  return vec2((k + wide * 0.18) * amt, max(exp(-xw * xw * 0.25) - k, 0) * amt)
}

// All the streams at a disk point: the presses (pointer effects on), and the
// streams of Claude's work
function streamAt(r: number, ang: number): V2 {
  let sum = vec2(0)
  for (const j of [0, 1, 2, 3]) {
    const st = vec4(streams.at(vec2(j, 0)))
    sum = vec2(sum + filament(st, (st.w > 0.5 ? 1 : 0) * flag(2), r, ang))
  }
  for (const j of [0, 1, 2, 3, 4, 5]) {
    const st = vec4(work.at(vec2(j, 0)))
    sum = vec2(sum + filament(st, mod(st.w, 4) > 0.5 ? 1 : 0, r, ang))
  }
  return sum
}

// The light of one disk crossing: premultiplied emission (rgb) and its opacity (a).
// t1, t2, wf: the two phases of the flow (crossfaded so the shear never winds up).
function emit(pos: V3, dir: V3, r: number, ok: number, lod: number, dens: number, wP: number) {
  const ang = atan(pos.z, pos.x)
  const vel = vec3(normalize(vec3(-pos.z, 0, pos.x)))
  const beta = clamp(sqrt(0.5 / max(r - 1, 0.05)), 0, 0.8)
  const gam = 1 / sqrt(1 - beta * beta)
  const dop = 1 / (gam * (1 - beta * dot(vel, -dir)))
  const gg = sqrt(max(1 - 1 / r, 0))
  const g = gg * mix(1, dop, doppler()) * (1 - 0.3 * wP)
  const env = smoothstep(ISCO * 0.92, ISCO * 1.25, r) * smoothstep(ROUT, ROUT * 0.55, r)
  const fl = flux(r) * env
  // a lensed image thinner than a pixel (the higher orders) fades out; the photon
  // ring term carries its light
  const thin = 1 - smoothstep(0.25, 0.9, lod)
  const alpha = clamp((0.35 + 0.65 * smoothstep(0.1, 0.6, dens)) * env * 1.1, 0, 0.97) * thin * ok
  const tr = pow(flux(max(r, ISCO * 1.02)), 0.25)
  const e = vec3(tint(tr * g) * (pow(fl, 1.5) * pow(g, 4) * (0.3 + 1.6 * dens * dens) * 2.6 * power()))
  const sv = vec2(streamAt(r, ang) * (ok * gg * gg))
  const si = sv.x
  // the stream's core: blue-white, hotter than the disk round it
  const es = vec3(mix(tint(1.4 * g), vec3(0.7, 0.86, 1.0), 0.75) * (pow(g, 3) * 5 * si))
  const dark = 1 - 0.85 * min(sv.y, 1)
  return vec4(e * (alpha * dark) + es, clamp(alpha + 0.35 * min(si, 1) * (1 - alpha), 0, 0.98))
}

// The disk's density at a crossing, the two flow phases crossfaded
function density(pos: V3, r: number, lod: number, t1: number, t2: number, wf: number): number {
  const ang = atan(pos.z, pos.x)
  const om = sqrt(0.5 / max(r * r * r, 0.001)) * 6
  const d1 = plasma(r, ang - om * t1, 0, lod)
  const d2 = plasma(r, ang - om * t2 + 2.1, 5.3, lod)
  return mix(d2, d1, smoothstep(0, 1, wf))
}

// Glow: the disk's light at a quarter of the sharpness, without its texture,
// mipmapped so the picture can read it blurred (bloom).
const bloom = buffer({ scale: 0.25, filter: 'mipmap' }, p => {
  const s = vec3(seq())
  const c = camera(s.x, s.y, s.z)
  const rd = rayOf(qOf(vec2(p.uv * size), c.ax, c.ay), c.fwd, c.rc, c.uc, c.th)
  const P = plane(c.ro, c.D, rd)
  const xb = xOfB(P.b)
  const end = exitAt(xb).x
  const k0 = crossing(P.e1, P.e2, xb, P.node, end, 0)
  const k1 = crossing(P.e1, P.e2, xb, P.node, end, 1)
  const a = vec4(emit(k0.pos, k0.dir, k0.r, k0.ok, 0, 0.5, 0))
  const b = vec4(emit(k1.pos, k1.dir, k1.r, k1.ok, 0, 0.5, 0))
  return vec4(a.rgb + b.rgb * (1 - a.a), 1)
})

// Stars by direction: cells of space (no grid on the sky, no poles), one star at
// most a cell, kept inside it. foot: the pixel's footprint in direction.
function starLayer(d: V3, sc: number, dens: number, foot: number): number {
  const sp = vec3(d * sc)
  const ce = vec3(floor(sp))
  const hh = h3(ce.x + 17, ce.y, ce.z)
  const pj = vec3(normalize(vec3(ce + 0.2 + vec3(h3(ce.x, ce.y, ce.z + 5), h3(ce.x + 9, ce.y, ce.z), h3(ce.x, ce.y + 3, ce.z)) * 0.6)) * sc)
  const off = vec3(abs(vec3(pj - ce - 0.5)))
  const inside = off.x < 0.45 && off.y < 0.45 && off.z < 0.45 && hh < dens ? 1 : 0
  const s0 = 0.035
  const wd = clamp(foot * sc * 0.75, s0, 0.12)
  const dd = length(vec3(sp - pj))
  const mag = pow(h3(ce.x + 3, ce.y + 7, ce.z), 6) * 1.6 + 0.05
  return inside * mag * exp(-(dd * dd) / (wd * wd)) * ((s0 * s0) / (wd * wd))
}

const hole = picture(px => {
  const s = vec3(seq())
  const idx = s.x
  const ph = s.y
  const fade = smoothstep(0, 0.05, ph) * smoothstep(1, 0.95, ph)
  const c = camera(idx, ph, s.z)
  const fx = vec4(c.fx)

  // The pointer: time slows around it, the picture bends a little toward it
  const pOn = flag(2)
  const q0 = vec2(qOf(px.point, c.ax, c.ay))
  let wP = 0
  let warp = vec2(0)
  for (const ptr of pointers) {
    const live = (1 - clamp(ptr.gone, 0, 1)) * pOn
    const d = vec2(q0 - qOf(ptr.at, c.ax, c.ay))
    const w = live * exp(-dot(d, d) / 0.035)
    wP = max(wP, w)
    warp = vec2(warp + d * (0.06 * w))
  }
  // Claude at work: a tool call flashes the photon ring; the answer surges the
  // disk, then (fall back) flashes the ring as each stream of the last wave
  // reaches the horizon, or (wave) sends a ripple out from the shadow
  const knock = clamp(v.mind - 1, 0, 1)
  const ansAge = vec4(work.at(vec2(6, 0))).z
  const wave = flag(64)
  let arrive = 0
  for (const j of [0, 1, 2, 3, 4, 5]) {
    const st = vec4(work.at(vec2(j, 0)))
    const ag = time - st.z
    arrive = arrive + (abs(mod(st.w, 4) - 2) < 0.5 ? 1 : 0) * exp(-((ag - 5.8) * (ag - 5.8)) / 0.25)
  }
  const surge = mix(0.35 * exp(-ansAge * 1.5), 0.5 * exp(-ansAge * 1.6), wave) + min(arrive, 1.5) * (1 - wave)
  if (wave > 0.5 && ansAge < 3) {
    const P0 = plane(c.ro, c.D, rayOf(q0, c.fwd, c.rc, c.uc, c.th))
    const gq = vec2(dx(P0.b), dy(P0.b))
    const R = BC + 0.4 + ansAge * 4
    const env = exp(-((P0.b - R) * (P0.b - R)) / 1.96) * (1 - smoothstep(1, 2.6, ansAge)) * 0.5
    const db = 0.9 * sin((P0.b - R) * 2.6) * env
    warp = vec2(warp + gq * ((db * dx(q0).x) / max(dot(gq, gq), 0.000001)))
  }
  const rd = rayOf(vec2(q0 + warp), c.fwd, c.rc, c.uc, c.th)
  const P = plane(c.ro, c.D, rd)
  const b = P.b
  const fb = max(fwidth(b), 0.0001)
  const xb = xOfB(b)
  const ex = vec4(exitAt(xb))

  // The disk, front to back: the first crossing, the lensed one, the next order
  const k0 = crossing(P.e1, P.e2, xb, P.node, ex.x, 0)
  const k1 = crossing(P.e1, P.e2, xb, P.node, ex.x, 1)
  const k2 = crossing(P.e1, P.e2, xb, P.node, ex.x, 2)
  const lod0 = min(fwidth(log(max(k0.r, 1))), 1)
  const lod1 = min(fwidth(log(max(k1.r, 1))), 1)
  const lod2 = min(fwidth(log(max(k2.r, 1))), 1)
  // time dilation: within each flow phase (bounded), so the lag stays a smooth swirl
  const tl = time * 1.6
  const wf = 1 - abs(1 - mod(tl, 18) / 9)
  const t1 = mod(tl, 18) * (1 - 0.6 * wP)
  const t2 = mod(tl + 9, 18) * (1 - 0.6 * wP)
  const a0 = vec4(emit(k0.pos, k0.dir, k0.r, k0.ok, lod0, density(k0.pos, k0.r, lod0, t1, t2, wf), wP))
  const a1 = vec4(emit(k1.pos, k1.dir, k1.r, k1.ok, lod1, density(k1.pos, k1.r, lod1, t1, t2, wf), wP))
  const a2 = vec4(emit(k2.pos, k2.dir, k2.r, k2.ok, lod2, 0.5, wP))
  const T0 = 1 - a0.a
  const T1 = T0 * (1 - a1.a)
  const T = T1 * (1 - a2.a)
  let col = vec3((a0.rgb + a1.rgb * T0 + a2.rgb * T1) * (1 + 0.8 * surge + 0.15 * knock))

  // Glow of the disk, and the photon ring: rays grazing the photon sphere wind
  // round it and gather light, a thin line on the shadow's edge
  const gl = v.glow
  // four taps on the coarse level, a texel apart there: no blocks. The level and
  // the spread follow the hole's size, so a small hole gets no square halo.
  const zl = clamp(log(v.scale) / 0.693147, -2.5, 0)
  const lvW = 3.5 + zl
  const lvF = max(1.5 + zl, 0.5)
  const bt = vec2(vec2(11.3, 11.3) * exp(zl * 0.693147) / max(bloom.size, vec2(1, 1)))
  const wide = vec3(bloom.sample(vec2(px.uv + bt), lvW).rgb + bloom.sample(vec2(px.uv - bt), lvW).rgb + bloom.sample(vec2(px.uv + vec2(bt.x, -bt.y)), lvW).rgb + bloom.sample(vec2(px.uv + vec2(-bt.x, bt.y)), lvW).rgb)
  // (lighter over the shadow, which stays black)
  const open = smoothstep(BC - fb, BC + fb, b)
  col = vec3(col + (bloom.sample(px.uv, lvF).rgb * 0.12 + wide * 0.035) * (gl * (0.3 + 0.7 * open)))
  const ring = exp(-max(b - BC, 0) / max(0.02, fb * 1.2)) * smoothstep(BC - fb, BC + fb, b)
  col = vec3(col + mix(tint(1.2), vec3(0.85, 0.93, 1.0), min(knock + surge, 1) * 0.6) * (ring * 1.4 * T * gl * power() * (1 + 3 * knock + 2 * surge)))

  // The sky, lensed by the same rays; the shadow's edge smoothed over a pixel
  const dOut = vec3(normalize(vec3(P.e1 * cos(ex.x) + P.e2 * sin(ex.x))))
  const foot = max(length(vec3(fwidth(dOut))), 0.00001)
  // Stars drawn out along the Einstein ring are dimmed past a short stretch
  const pixA = (c.th * px.px) / max(size.y * 0.5, 1)
  const mu = pixA / max(min(length(vec3(dx(dOut))), length(vec3(dy(dOut)))), 0.0000001)
  const soft = clamp(2.5 / mu, 0.15, 1)
  const stars = starLayer(dOut, 70, 0.11, foot) + starLayer(dOut, 23, 0.035, foot) * 1.6
  const tw = h3(floor(dOut.x * 70), floor(dOut.y * 70), floor(dOut.z * 70) + 5)
  const starCol = vec3(mix(vec3(1.0, 0.82, 0.62), vec3(0.75, 0.85, 1.0), tw))
  let sky = vec3(starCol * (stars * soft * flag(1)))
  // The companion star of the eclipse: it slides behind the hole, its disc and
  // glare lensed into arcs, then a ring as it lines up
  const sd = vec3(normalize(vec3(c.ro * (-60 / c.D) + c.rc * ((ph - 0.5) * 2 * fx.z) + c.uc * 3.5)))
  const ds = length(vec3(dOut - sd))
  const rho = 0.026
  const limb = sqrt(max(1 - (ds * ds) / (rho * rho), 0))
  const comp = (smoothstep(rho, rho * 0.85, ds) * (0.55 + 0.45 * limb) * 4 + (0.00045 / (ds * ds + 0.0004)) * gl) * fx.y
  sky = vec3(sky + vec3(1.0, 0.9, 0.76) * comp)
  col = vec3(col + sky * (T * open))

  // Muted: less color and less light, the effect in the background
  const mu0 = dot(col, vec3(0.2126, 0.7152, 0.0722))
  col = vec3(mix(col, vec3(mix(vec3(mu0), col, 0.45) * 0.7), muted()))

  // Cold cache: a redshift. The scene sinks to one dim ember scale, with a faint
  // red glow round the shadow (blue would read as the light mode's own negative)
  const lum = dot(col, vec3(0.2126, 0.7152, 0.0722))
  const ember = vec3(mix(vec3(0.9, 0.16, 0.06) * lum, vec3(1.0, 0.55, 0.38) * lum, smoothstep(0.3, 1.4, lum)))
  const coldGlow = exp(-max(b - BC, 0) / 1.6) * smoothstep(BC - 0.05, BC + 0.05, b) * 0.09
  col = vec3(mix(col, ember * 0.85 + vec3(0.6, 0.05, 0.02) * coldGlow, flag(8)))

  // Context gauge: a soft glow hugging the shadow, set by b, so it follows the hole
  // from any camera; green to 60% of the relaunch threshold, amber to it, red and
  // breathing past it. It keeps its colors on a cold scene.
  const fl = v.fill
  const lip = b - BC
  const halo = exp(-max(lip, 0) / 0.3) * smoothstep(-0.03, 0.03, lip)
  const gt = vec3(mix(mix(vec3(0.3, 0.95, 0.55), vec3(1.0, 0.68, 0.22), smoothstep(0.55, 0.65, fl)), vec3(1.0, 0.22, 0.16), smoothstep(0.97, 1.03, fl)))
  const pulse = fl > 1 ? 0.7 + 0.3 * sin(time * 2.4) : 1
  const gA = halo * T * 0.26 * pulse * flag(4)
  // Light mode: forced by the mod (+16 light, +32 dark), or read off the still
  // picture under the shader, whose ground turns white when the app shows light (scene.ts)
  const light = max(flag(16), step(0.5, scene.sample(vec2(0.004, 0.004)).r)) * (1 - flag(32))
  // Presence (flags +128 x level): 0 auto (100% in dark, the negative in light),
  // 1 100%, 2 70%, 3 50%, 4 30%, 5 -100% (the photographic negative in both modes)
  const pres = floor((v.flags + 0.5) / 128)
  const negOn = pres > 4.5 ? 1 : pres < 0.5 ? light : 0
  const level = pres < 1.5 ? 1 : pres < 2.5 ? 0.7 : pres < 3.5 ? 0.5 : 0.3
  const onPaper = max(light, negOn)
  col = vec3(col + gt * (gA * (1 - onPaper)))

  // Filmic tone map, display gamma, the fade, dither
  const ec = vec3(col * (v.exposure * fx.x))
  const tm = vec3(clamp((ec * (ec * 2.51 + 0.03)) / (ec * (ec * 2.43 + 0.59) + 0.14), 0, 1))
  const o = vec3(pow(tm, vec3(0.4545)) * fade)
  // Below 100% the scene shows as if partly see-through, over black in dark or a
  // white page in light, and a little greyer the lower it goes. On the page the
  // shadow and the disk's light are what shows; empty space is the page itself.
  const ml = dot(o, vec3(0.2126, 0.7152, 0.0722))
  const softC = vec3(mix(o, vec3(mix(vec3(ml), o, 0.75)), clamp((1 - level) * 2, 0, 1)))
  const paper = vec3(0.98, 0.98, 0.976)
  const objA = level * clamp(max((1 - open) * fade, ml * 1.5), 0, 1)
  const veiled = vec3(mix(vec3(softC * level), vec3(mix(paper, softC, objA)), light))
  const negRaw = vec3(mix(veiled, vec3(1) - o, negOn))
  // Cold on the negative: its tones onto red ink over pale paper
  const nl = dot(negRaw, vec3(0.2126, 0.7152, 0.0722))
  const redInk = vec3(mix(vec3(0.42, 0.04, 0.03), vec3(1.0, 0.96, 0.94), nl))
  const neg0 = vec3(mix(negRaw, redInk, flag(8) * negOn))
  // On a pale ground (light, or the negative) the gauge is laid on after, in its
  // own colors, deep enough to read
  const ink = clamp(gA * 4 * onPaper, 0, 0.9)
  const neg = vec3(mix(neg0, gt * 0.5, ink))
  const dith = (h3(px.pixel.x, px.pixel.y, floor(time * 60)) - 0.5) / 255
  return vec4(neg + dith, 1)
})

export default shader({ fps: 30, passes: [orbit, exit, streams, work, bloom, hole] })
