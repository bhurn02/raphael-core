// The HUD band above the prompt: the artboard's header and caption strip
// (design/VoiceCore.dc.html) in one row, since the backdrop sits under the
// app's panels where text would not read (ADR-014).

import type { ScenePalette } from './look'
import type { CoreMode } from './scene'
import { GLYPHS } from './glyphs'
import { fit, measure, textSvg } from './text'

export type Caption = { tag: string; text: string }

export type HudState = {
  mode: CoreMode
  project: string
  sub?: Caption | null
  attention?: boolean
  motion?: boolean
}

export const HUD_W = 960
export const HUD_H = 64

/** 《 and 》 drawn as strokes, `size` px tall, from x; returns [svg, width]. */
function bracket(open: boolean, x: number, base: number, size: number, color: string): [string, number] {
  const w = size * 0.42
  const h = size * 0.62
  const top = base - size * 0.72
  const one = (dx: number) =>
    open
      ? `M${(x + dx + w * 0.55).toFixed(1)} ${top.toFixed(1)}L${(x + dx).toFixed(1)} ${(top + h / 2).toFixed(1)}L${(x + dx + w * 0.55).toFixed(1)} ${(top + h).toFixed(1)}`
      : `M${(x + dx).toFixed(1)} ${top.toFixed(1)}L${(x + dx + w * 0.55).toFixed(1)} ${(top + h / 2).toFixed(1)}L${(x + dx).toFixed(1)} ${(top + h).toFixed(1)}`
  const d = one(0) + one(w * 0.42)
  return [`<path d="${d}" fill="none" stroke="${color}" stroke-width="${(size * 0.08).toFixed(1)}" stroke-linejoin="miter"/>`, w + size * 0.12]
}

const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** True when every character has an outline in the launcher face. */
const drawable = (t: string) => [...t].every(ch => GLYPHS.medium.adv[ch] !== undefined)

/**
 * One subtitle line. Latin text is drawn as outlines in the launcher face; text the face
 * lacks (Japanese, should any reach it) falls back to an SVG text element in the system's Japanese UI font,
 * since an outline set for every kanji would not fit the mod. Cut with an ellipsis to `max`.
 */
function line(t: string, x: number, y: number, size: number, max: number, fill: string): string {
  if (drawable(t)) return textSvg('medium', fit('medium', t, size, max), x, y, size, fill)
  const width = (s: string) => [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e7f ? size : size * 0.55), 0)
  let cut = t
  while (cut.length > 0 && width(cut) > max) cut = cut.slice(0, -1)
  if (cut !== t) cut = cut.slice(0, -1) + '…'
  return (
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" ` +
    `font-family="'Yu Gothic UI','Yu Gothic','Meiryo','Hiragino Sans','Noto Sans CJK JP',sans-serif" font-weight="500">${xml(cut)}</text>`
  )
}

export function hudSvg(P: ScenePalette, s: HudState): string {
  const motion = s.motion ?? true
  const busy = s.mode !== 'standby'
  const mid = HUD_H / 2
  let body = ''

  // Header: RAPHAEL and the scan line (artboard: 56 px Light, 22 px tracking; mono 18 px).
  body += textSvg('light', 'RAPHAEL', 18, 30, 26, P.text, 10)
  const scan = fit('mono', `// CLAUDE · ${s.project.toUpperCase()}`, 11, 200, 1.6)
  body += textSvg('mono', scan, 19, 50, 11, P.hot, 1.6)

  // Status, right (launcher: SYSTEM NOMINAL in the line color, ATTENTION REQUIRED in gold).
  const status = s.attention ? 'ATTENTION REQUIRED' : 'SYSTEM NOMINAL'
  const statusColor = s.attention ? '#FFC53D' : P.line
  const sw = measure('mono', status, 12, 2)
  body += textSvg('mono', status, HUD_W - 18 - sw, 36, 12, statusColor, 2)

  // Caption strip, between them (artboard: bars, 《tag》 24 px, text 26 px).
  const left = 236
  const right = HUD_W - 40 - sw
  if (s.sub) {
    body += `<rect x="${left}" y="6" width="${right - left}" height="${HUD_H - 12}" fill="rgba(12,6,0,0.72)" stroke="${P.lineSoft}" stroke-width="1"/>`
    let x = left + 18
    for (let i = 0; i < 4; i++) {
      const cls = busy && motion ? ' class="bar"' : ''
      body += `<rect${cls} x="${x}" y="${mid - 13}" width="3" height="26" fill="${P.line}" style="animation-delay:${(-i * 0.09).toFixed(2)}s"/>`
      x += 6.5
    }
    x += 12
    const [o, ow] = bracket(true, x, mid + 7, 20, P.hot)
    body += o
    x += ow
    const tag = s.sub.tag.toUpperCase() === s.sub.tag ? s.sub.tag : s.sub.tag
    body += textSvg('semibold', tag, x, mid + 7, 20, P.hot, 2.4)
    x += measure('semibold', tag, 20, 2.4) + 4
    const [c, cw] = bracket(false, x, mid + 7, 20, P.hot)
    body += c
    x += cw + 12
    body += line(s.sub.text, x, mid + 7, 21, right - 16 - x, '#FFFDF6')
  }

  const css =
    '@keyframes bar{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}' +
    '.bar{animation:bar .38s ease-in-out infinite;transform-box:fill-box;transform-origin:center}'
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HUD_W} ${HUD_H}" width="${HUD_W}" height="${HUD_H}">` +
    `<style>${css}</style>${body}</svg>`
  )
}

/** The settings cog beside the HUD: eight square teeth around a ring, in the line color. */
export function cogSvg(color: string): string {
  const teeth: string[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const x = 8 + 6 * Math.cos(a)
    const y = 8 + 6 * Math.sin(a)
    teeth.push(`<rect x="${(x - 1.3).toFixed(2)}" y="${(y - 1.3).toFixed(2)}" width="2.6" height="2.6" transform="rotate(${i * 45} ${x.toFixed(2)} ${y.toFixed(2)})"/>`)
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">' +
    `<g fill="${color}">${teeth.join('')}</g>` +
    `<circle cx="8" cy="8" r="4.6" fill="none" stroke="${color}" stroke-width="1.6"/>` +
    `<circle cx="8" cy="8" r="1.6" fill="${color}"/></svg>`
  )
}
