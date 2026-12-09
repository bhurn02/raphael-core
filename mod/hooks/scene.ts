// The Voice Core backdrop: a port of the launcher's design/VoiceCore.dc.html
// (same seeded geometry, layers, palettes and motion as web/voice-core/voice-core.js),
// redrawn as ONE pure-vector SVG with CSS motion, since a backdrop is an Svg.
//
// Loudness ("amp") drives the core scale, ray, halo and ring brightness. The
// launcher sets it every frame from script; here each state bakes it into CSS
// keyframes (ADR-012): idle and listening loop, speaking plays a clip's envelope once.

import type { ScenePalette } from './look'

export type CoreMode = 'standby' | 'reading' | 'speaking' | 'listening'
export type Geometry = 'diamond' | 'hexagram' | 'both'

export type SceneState = {
  mode: CoreMode
  /** Speaking: the clip's loudness at 30 fps (launcher env.txt). */
  env?: readonly number[]
  /** Speaking: wait this long before the pulse starts, to meet the player. */
  delayMs?: number
  /** Seconds since the session's core started, so rings keep turning across redraws. */
  clock?: number
  geometry?: Geometry
  /** Where the core sits: centered on the window, or pinned in a side margin. */
  layout?: 'center' | 'right' | 'left'
  /** False: no animation at all, the core at rest (the motion setting). */
  motion?: boolean
}

const CX = 960
const CY = 520
const f = (n: number) => n.toFixed(1)

type Geo = ReturnType<typeof build>
const cached = new Map<string, Geo>()

/** The launcher's seeded build(): glyph script, rings, rays, core and petals (seed 7). */
function build(cx: number, cy: number) {
  let seed = 7
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  type Cmd = [string, ...number[]]
  const PARTS: Cmd[][] = [
    [['M', 0, -18], ['L', 0, 14], ['Q', 0, 20, -6, 18]],
    [['M', 0, -18], ['Q', 6, -21, 9, -14]],
    [['M', 0, -6], ['Q', 10, -6, 9, 2], ['Q', 8, 9, 0, 8]],
    [['M', 0, -2], ['Q', -10, -2, -9, 6], ['Q', -8, 12, 0, 12]],
    [['M', -7, -2], ['L', 7, -6]],
    [['M', 0, -14], ['L', 4, -10], ['L', 0, -6], ['L', -4, -10], ['L', 0, -14]],
    [['M', -8, -14], ['Q', -8, -20, 0, -18]],
    [['M', 2, 12], ['Q', 9, 12, 9, 19]],
    [['M', -6, 6], ['Q', 0, 2, 6, 6]],
  ]
  const glyphs: Cmd[][] = []
  for (let g = 0; g < 26; g++) {
    const parts = [rnd() > 0.3 ? 0 : 1]
    const n = 1 + Math.floor(rnd() * 3)
    for (let k = 0; k < n; k++) {
      const p = 1 + Math.floor(rnd() * (PARTS.length - 1))
      if (!parts.includes(p)) parts.push(p)
    }
    if (parts[0] === 1) parts.unshift(0)
    glyphs.push(parts.flatMap(i => PARTS[i] ?? []))
  }
  const draw = (gl: Cmd[], map: (x: number, y: number) => [number, number]) =>
    gl
      .map(([c, ...v]) => {
        const o: string[] = []
        for (let i = 0; i < v.length; i += 2) {
          const [x, y] = map(v[i] ?? 0, v[i + 1] ?? 0)
          o.push(f(x) + ' ' + f(y))
        }
        return c + o.join(' ')
      })
      .join('')
  const glyph = (i: number) => glyphs[i % glyphs.length] ?? []
  const ring = (R: number, s: number, gap: number, off: number) => {
    const n = Math.floor((2 * Math.PI * R) / (22 * s + gap))
    let d = ''
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2
      const ux = Math.cos(th)
      const uy = Math.sin(th)
      d += draw(glyph(i * 7 + off), (x, y) => [cx + (R - y * s) * ux - x * s * uy, cy + (R - y * s) * uy + x * s * ux])
    }
    return d
  }
  const column = (x0: number, y0: number, y1: number, s: number) => {
    let d = ''
    let i = 0
    for (let y = y0; y <= y1; y += 46 * s) d += draw(glyph(i++ * 5 + 3), (x, yy) => [x0 + x * s, y + yy * s])
    return d
  }
  const row = (x0: number, x1: number, y0: number, s: number) => {
    let d = ''
    let i = 0
    for (let x = x0; x <= x1; x += 24 * s) d += draw(glyph(i++ * 3 + 1), (xx, y) => [x + xx * s, y0 + y * s])
    return d
  }
  let raysW = ''
  let raysG = ''
  for (let i = 0; i < 200; i++) {
    const a = (i / 200) * Math.PI * 2 + rnd() * 0.02
    const r0 = 170 + rnd() * 120
    const r1 = 620 + rnd() * 1000
    const seg = 'M' + f(cx + Math.cos(a) * r0) + ' ' + f(cy + Math.sin(a) * r0) + 'L' + f(cx + Math.cos(a) * r1) + ' ' + f(cy + Math.sin(a) * r1)
    if (i % 4 === 0) raysG += seg
    else raysW += seg
  }
  const poly = (n: number, r: number, jit: number, rot: number) => {
    let d = ''
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2
      const rr = r + (rnd() - 0.5) * jit
      d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(cy + Math.sin(a) * rr)
    }
    return d + 'Z'
  }
  const tri = (r: number, rot: number) => poly(3, r, 0, rot)
  let burst = ''
  const streaks = ['', '', '', '']
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + rnd() * 0.05
    const r0 = 10 + rnd() * 30
    const r1 = 70 + rnd() * 80
    const seg = 'M' + f(cx + Math.cos(a) * r0) + ' ' + f(cy + Math.sin(a) * r0) + 'L' + f(cx + Math.cos(a) * r1) + ' ' + f(cy + Math.sin(a) * r1)
    burst += seg
    streaks[(i * 5 + Math.floor(rnd() * 3)) % 4] += seg
  }
  let ticks = ''
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const r1 = i % 6 === 0 ? 236 : 218
    ticks += 'M' + f(cx + Math.cos(a) * 196) + ' ' + f(cy + Math.sin(a) * 196) + 'L' + f(cx + Math.cos(a) * r1) + ' ' + f(cy + Math.sin(a) * r1)
  }
  const petals: { d: string; style: string }[] = []
  for (let i = 0; i < 28; i++) {
    const a = rnd() * Math.PI * 2
    const d = 200 + rnd() * 260
    const x = cx + Math.cos(a) * d
    const y = cy + Math.sin(a) * d * 0.85
    const l = 8 + rnd() * 14
    petals.push({
      d: 'M' + f(x) + ' ' + f(y) + 'q' + f(l * 0.5) + ' ' + f(-l * 0.35) + ' ' + f(l) + ' 0q' + f(-l * 0.5) + ' ' + f(l * 0.35) + ' ' + f(-l) + ' 0z',
      style: '--dx:' + f(Math.cos(a) * (300 + rnd() * 300)) + 'px;--dy:' + f(Math.sin(a) * (240 + rnd() * 240)) + 'px;--r:' + f(rnd() * 360) + 'deg;animation-delay:-' + f(rnd() * 9) + 's',
    })
  }
  return {
    bandOuter: ring(650, 2.7, 16, 2),
    ringInner: ring(331, 1.05, 6, 0),
    ringTiny: ring(470, 0.42, 5, 5),
    strips: column(cx - 321, cy - 128, cy + 132, 0.5) + column(cx + 321, cy - 128, cy + 132, 0.5),
    plates: row(cx - 34, cx + 34, cy - 304, 0.55) + row(cx - 34, cx + 34, cy + 304, 0.55),
    raysW,
    raysG,
    triA: tri(520, -Math.PI / 2) + tri(520, Math.PI / 2),
    triB: tri(430, 0) + tri(430, Math.PI),
    burst,
    streaks,
    ticks,
    coreRing: poly(14, 158, 10, 0.1),
    coreRing2: poly(14, 140, 6, 0.32),
    petals,
  }
}

export function geometry(cx = CX, cy = CY): Geo {
  const key = `${cx},${cy}`
  let g = cached.get(key)
  if (!g) {
    g = build(cx, cy)
    cached.set(key, g)
  }
  return g
}

// Loudness per state, the launcher's own formulas (VoiceCore.dc.html loop()).
const IDLE = (t: number) => 0.15 + 0.1 * Math.sin(t * 1.3)
const LISTEN = (t: number) => 0.4 + 0.22 * Math.sin(t * 4.2) + 0.1 * Math.sin(t * 11)
// Reading: Raphael has the prompt and Claude responds. The launcher's own pulse
// for a line playing with no loudness read yet (VoiceCore.dc.html, mode speak).
const READ = (t: number) => 0.45 + 0.4 * Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3))

/** A looping state's loudness, sampled over its period. */
function loop(fn: (t: number) => number, period: number, step = 1 / 15): { amp: number[]; seconds: number } {
  const amp: number[] = []
  for (let t = 0; t <= period + 1e-9; t += step) amp.push(fn(t))
  return { amp, seconds: period }
}

/**
 * A clip's loudness as the core shows it: the launcher eases amp toward
 * 0.2 + 0.8 x level, fast up (0.35) and slow down (0.12) per 60 fps frame.
 */
export function speakAmp(env: readonly number[]): number[] {
  let amp = 0.15
  const out: number[] = []
  for (const level of [...env, 0, 0, 0, 0, 0, 0]) {
    const target = Math.min(1, 0.2 + 0.8 * level)
    for (let k = 0; k < 2; k++) amp += (target - amp) * (target > amp ? 0.35 : 0.12)
    out.push(amp)
  }
  return out
}

/** What amp drives, as the launcher's CSS: core scale, rays, halo, lit rings. */
function ampRules(name: string, amp: readonly number[]): string {
  const pct = (i: number) => (amp.length > 1 ? (i / (amp.length - 1)) * 100 : 0).toFixed(2) + '%'
  const frames = (fn: (a: number) => string) => amp.map((a, i) => `${pct(i)}{${fn(a)}}`).join('')
  return (
    `@keyframes ${name}c{${frames(a => `transform:scale(${(0.94 + a * 0.2).toFixed(3)})`)}}` +
    `@keyframes ${name}r{${frames(a => `opacity:${(0.35 + a * 0.65).toFixed(3)}`)}}` +
    `@keyframes ${name}h{${frames(a => `opacity:${(0.55 + a * 0.45).toFixed(3)};transform:scale(${(0.9 + a * 0.35).toFixed(3)})`)}}` +
    `@keyframes ${name}l{${frames(a => `opacity:${(0.6 + a * 0.4).toFixed(3)}`)}}`
  )
}

/** Rotation periods (s) of the launcher's classes, to keep phase across redraws. */
const TURNS: Record<string, number> = { cw1: 240, cw2: 90, cw3: 14, ccw1: 160, ccw2: 300, ccw3: 60, br: 7, bok: 26 }

export function sceneSvg(P: ScenePalette, state: SceneState): string {
  const side = state.layout === 'right' || state.layout === 'left'
  // Side: the core is drawn in its own 1600 x 1600 box pinned to a margin.
  const cx = side ? 800 : CX
  const cy = side ? 800 : CY
  const G = geometry(cx, cy)
  const geo = state.geometry ?? 'both'
  const clock = state.clock ?? 0
  const phase = Object.entries(TURNS)
    .map(([cls, period]) => `.${cls}{animation-delay:-${(clock % period).toFixed(2)}s}`)
    .join('')

  let amp: number[]
  let seconds: number
  let count = 'infinite'
  let delay = 0
  if (state.mode === 'speaking' && state.env && state.env.length > 0) {
    amp = speakAmp(state.env)
    seconds = amp.length / 30
    count = '1'
    delay = (state.delayMs ?? 0) / 1000
  } else {
    const l =
      state.mode === 'listening'
        ? loop(LISTEN, (3 * 2 * Math.PI) / 4.2)
        : state.mode === 'reading'
          ? loop(READ, (2 * Math.PI) / 2.3, 1 / 30)
          : loop(IDLE, (2 * Math.PI) / 1.3)
    amp = l.amp
    seconds = l.seconds
  }
  const anim = (k: string, ease = 'linear') =>
    `animation:a${k} ${seconds.toFixed(3)}s ${ease} ${delay.toFixed(2)}s ${count} both`

  // Resting values (amp 0.15) so a still core looks finished under reduced motion.
  const css =
    `.o{transform-box:view-box;transform-origin:${cx}px ${cy}px}` +
    '@keyframes cw{to{transform:rotate(360deg)}}@keyframes ccw{to{transform:rotate(-360deg)}}' +
    '@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}' +
    '@keyframes drift{0%{transform:translate(0,0) rotate(var(--r));opacity:0}12%{opacity:.9}100%{transform:translate(var(--dx),var(--dy)) rotate(calc(var(--r) + 220deg));opacity:0}}' +
    '@keyframes tick{0%{transform:scale(1.35);opacity:0}40%{opacity:1}100%{transform:scale(.92);opacity:0}}' +
    '@keyframes bok{0%,100%{transform:rotate(0deg) scale(1)}50%{transform:rotate(8deg) scale(1.06)}}' +
    '@keyframes streak{0%{stroke-dashoffset:200;opacity:0}15%{opacity:1}70%{opacity:1}100%{stroke-dashoffset:0;opacity:0}}' +
    '.cw1{animation:cw 240s linear infinite}.cw2{animation:cw 90s linear infinite}.cw3{animation:cw 14s linear infinite}' +
    '.ccw1{animation:ccw 160s linear infinite}.ccw2{animation:ccw 300s linear infinite}.ccw3{animation:ccw 60s linear infinite}' +
    '.br{animation:breathe 7s ease-in-out infinite}' +
    '.drift{animation:drift 9s linear infinite;transform-box:fill-box;transform-origin:center}' +
    '.tick{animation:tick 1.1s cubic-bezier(.33,1,.68,1) infinite}' +
    '.bok{animation:bok 26s ease-in-out infinite;transform-box:view-box;transform-origin:960px 518px}' +
    '.st{stroke-dasharray:30 170;animation:streak 2s linear infinite}' +
    '.st1{animation-duration:2.1s}.st2{animation-duration:2.9s;animation-delay:-.9s}.st3{animation-duration:1.7s;animation-delay:-.5s}.st4{animation-duration:3.5s;animation-delay:-2.2s}' +
    phase +
    ampRules('a', amp) +
    `.core{transform:scale(.97);${anim('c')}}` +
    `.rays{opacity:.448;${anim('r')}}` +
    `.halo{opacity:.618;transform:scale(.953);${anim('h')}}` +
    `.ringlit{opacity:.66;${anim('l')}}`

  const still =
    `.o{transform-box:view-box;transform-origin:${cx}px ${cy}px}` +
    '.core{transform:scale(.97)}.rays{opacity:.448}.halo{opacity:.618;transform:scale(.953)}.ringlit{opacity:.66}'
  const style = state.motion === false ? still : css

  const [g0, g1, g2] = P.ground
  const spotDefs = P.spots
    .map(([x, y, r, c], i) => `<radialGradient id="s${i}" gradientUnits="userSpaceOnUse" cx="${f(x * 20.8 - 80)}" cy="${f(y * 12.4 - 80)}" r="${r}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>`)
    .join('')
  const spotRects = P.spots.map((_, i) => `<rect x="-80" y="-80" width="2080" height="1240" fill="url(#s${i})"/>`).join('')
  const diaPath = (rr: number) => `M${cx} ${cy - rr} L${cx + rr} ${cy} L${cx} ${cy + rr} L${cx - rr} ${cy} Z`
  const plate = (x: number, y: number, w: number, h: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(10,4,0,0.55)" stroke="${P.line}" stroke-width="2"/>`

  const tri =
    geo !== 'diamond'
      ? `<g class="o cw2"><path d="${G.triA}" fill="none" stroke="${P.line}" stroke-opacity="0.75" stroke-width="3"/></g>` +
        `<g class="o ccw3"><path d="${G.triB}" fill="none" stroke="${P.line}" stroke-opacity="0.55" stroke-width="2"/></g>`
      : ''
  const dia =
    geo !== 'hexagram'
      ? `<g class="o br"><path d="${diaPath(400)}" fill="${P.diaFill}" stroke="${P.line}" stroke-width="10" stroke-linejoin="miter"/>` +
        `<path d="${diaPath(344)}" fill="none" stroke="${P.hot}" stroke-opacity="0.7" stroke-width="3"/>` +
        `<path d="M${cx - 360} ${cy - 90} L${cx - 450} ${cy} L${cx - 360} ${cy + 90} M${cx + 360} ${cy - 90} L${cx + 450} ${cy} L${cx + 360} ${cy + 90}" fill="none" stroke="${P.line}" stroke-width="8"/>` +
        plate(cx - 338, cy - 148, 34, 296) + plate(cx + 304, cy - 148, 34, 296) +
        `<path d="${G.strips}" fill="none" stroke="${P.hot}" stroke-width="1.6" stroke-linecap="round"/>` +
        plate(cx - 42, cy - 324, 84, 40) + plate(cx - 42, cy + 284, 84, 40) +
        `<path d="${G.plates}" fill="none" stroke="${P.hot}" stroke-width="1.6" stroke-linecap="round"/></g>`
      : ''
  const listen =
    state.mode === 'listening'
      ? `<g filter="url(#gl8)"><g class="o tick"><path d="${G.ticks}" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none"/></g>` +
        `<g class="o tick" style="animation-delay:-.55s"><path d="${G.ticks}" stroke="${P.line}" stroke-width="3" stroke-linecap="round" fill="none"/></g></g>`
      : ''
  const shadow = (id: string, layers: [number, string][]) =>
    `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">` +
    layers.map(([sd, c]) => `<feDropShadow dx="0" dy="0" stdDeviation="${sd}" flood-color="${c}"/>`).join('') +
    '</filter>'

  const defs =
    '<defs>' +
    `<radialGradient id="gnd" gradientUnits="userSpaceOnUse" cx="960" cy="518" r="1112"><stop offset="0" stop-color="${g0}"/><stop offset="0.4" stop-color="${g1}"/><stop offset="0.75" stop-color="${g2}"/><stop offset="1" stop-color="${g2}"/></radialGradient>` +
    spotDefs +
    `<radialGradient id="mid" gradientUnits="userSpaceOnUse" cx="960" cy="518" r="512"><stop offset="0" stop-color="${P.glowMid}"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient>` +
    `<radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="367.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.2" stop-color="${P.coreA}"/><stop offset="0.42" stop-color="${P.coreB}"/><stop offset="0.7" stop-color="rgba(0,0,0,0)"/></radialGradient>` +
    '<radialGradient id="vig" gradientUnits="userSpaceOnUse" cx="960" cy="518" r="1344" gradientTransform="translate(960 518) scale(1 0.5625) translate(-960 -518)"><stop offset="0.55" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,0.55)"/></radialGradient>' +
    '<filter id="bl18" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="18"/></filter>' +
    shadow('gl6', [[3, P.glow]]) +
    shadow('gl16', [[2, P.glow], [8, P.glow]]) +
    shadow('gl8', [[4, P.glow]]) +
    shadow('glc', [[5, '#FFFFFF'], [17, P.glow]]) +
    '</defs>'
  const ground =
    '<rect width="1920" height="1080" fill="url(#gnd)"/>' +
    `<g class="bok" filter="url(#bl18)">${spotRects}</g>` +
    (side ? '' : '<rect width="1920" height="1080" fill="url(#mid)"/>')
  const core =
    (side ? `<circle cx="${cx}" cy="${cy}" r="${f(512 * 1600 / 1080)}" fill="url(#mid2)"/>` : '') +
    `<g class="o ccw2"><path d="${G.bandOuter}" fill="none" stroke="${P.band}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="560" fill="none" stroke="${P.line}" stroke-opacity="0.35" stroke-width="1.5"/>` +
    `<circle cx="${cx}" cy="${cy}" r="720" fill="none" stroke="${P.line}" stroke-opacity="0.25" stroke-width="1.5"/>` +
    `<g class="rays" style="mix-blend-mode:screen" filter="url(#gl6)">` +
    `<g class="o cw1"><path d="${G.raysW}" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2" fill="none"/></g>` +
    `<g class="o ccw1"><path d="${G.raysG}" stroke="${P.line}" stroke-opacity="0.8" stroke-width="3.2" fill="none"/></g></g>` +
    `<g filter="url(#gl16)">${tri}${dia}` +
    `<g class="ringlit"><circle cx="${cx}" cy="${cy}" r="296" fill="none" stroke="${P.line}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="366" fill="none" stroke="${P.line}" stroke-width="2.5"/>` +
    `<g class="o cw2"><path d="${G.ringInner}" fill="none" stroke="${P.line}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    `<g class="o ccw3"><path d="${G.ringTiny}" fill="none" stroke="${P.hot}" stroke-opacity="0.7" stroke-width="1.3" stroke-linecap="round"/></g></g></g>` +
    listen +
    '<circle class="halo o" cx="${cx}" cy="${cy}" r="260" fill="url(#halo)"/>' +
    `<g class="core o" filter="url(#glc)"><g class="o cw3"><path d="${G.burst}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.6" fill="none"/>` +
    G.streaks.map((d, i) => `<path class="st st${i + 1}" d="${d}" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none"/>`).join('') +
    '</g>' +
    `<path d="${G.coreRing}" fill="none" stroke="#FFFDF4" stroke-width="16" stroke-linejoin="round"/>` +
    `<path d="${G.coreRing2}" fill="none" stroke="${P.hot}" stroke-opacity="0.8" stroke-width="5" stroke-linejoin="round"/></g>` +
    G.petals.map(p => `<path class="drift" d="${p.d}" fill="#FFF8EC" fill-opacity="0.85" style="${p.style}"/>`).join('')
  const vignette = '<rect width="1920" height="1080" fill="url(#vig)"/>'
  const open = 'xmlns="http://www.w3.org/2000/svg"'
  if (!side) {
    return `<svg ${open} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><style>${style}</style>${defs}${ground}${core}${vignette}</svg>`
  }
  // Side: ground and vignette fill the window; the core keeps its own square,
  // pinned to the margin, with its rays free to reach across the window.
  const x = state.layout === 'right' ? '75%' : '-3%'
  const full = (inner: string) => `<svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${inner}</svg>`
  const mid2 = `<defs><radialGradient id="mid2" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${f(512 * 1600 / 1080)}"><stop offset="0" stop-color="${P.glowMid}"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs>`
  return (
    `<svg ${open} width="100%" height="100%"><style>${style}</style>` +
    full(defs.replace('id="gnd" gradientUnits="userSpaceOnUse" cx="960" cy="518" r="1112"', `id="gnd" gradientUnits="userSpaceOnUse" cx="${state.layout === 'right' ? 1709 : 211}" cy="540" r="1500"`) + ground) +
    `<svg x="${x}" y="0" width="28%" height="100%" viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid meet" style="overflow:visible">${defs.replace(/id="/g, 'id="c').replace(/url\(#/g, 'url(#c')}${mid2}${core.replace(/url\(#(?!mid2)/g, 'url(#c')}</svg>` +
    full(vignette) +
    '</svg>'
  )
}
