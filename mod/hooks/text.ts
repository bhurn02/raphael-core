// Text as paths in the launcher's fonts (an Svg may not embed a font).

import { GLYPHS, type Face } from './glyphs'

export type FaceName = keyof typeof GLYPHS

const esc = (s: string) => s.replace(/[<>&"]/g, '')

/** Width in px of `text` at `size` px with `tracking` px between letters. */
export function measure(face: FaceName, text: string, size: number, tracking = 0): number {
  const F: Face = GLYPHS[face]
  let w = 0
  for (const ch of text) w += ((F.adv[ch] ?? F.adv['?'] ?? 0) * size) / F.upm + tracking
  return Math.max(0, w - tracking)
}

/** Cuts `text` with an ellipsis so it fits `max` px. */
export function fit(face: FaceName, text: string, size: number, max: number, tracking = 0): string {
  if (measure(face, text, size, tracking) <= max) return text
  let s = text
  while (s.length > 0 && measure(face, s + '…', size, tracking) > max) s = s.slice(0, -1)
  return s.trimEnd() + '…'
}

/** One `<g>` drawing `text` with its baseline at (x, y). */
export function textSvg(face: FaceName, text: string, x: number, y: number, size: number, fill: string, tracking = 0): string {
  const F: Face = GLYPHS[face]
  const k = size / F.upm
  let pen = 0
  let parts = ''
  for (const ch of text) {
    const key = F.adv[ch] === undefined ? '?' : ch
    const d = F.d[key]
    if (d) parts += `<path transform="translate(${pen.toFixed(0)} 0)" d="${d}"/>`
    pen += (F.adv[key] ?? 0) + tracking / k
  }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(5)})" fill="${esc(fill)}">${parts}</g>`
}
