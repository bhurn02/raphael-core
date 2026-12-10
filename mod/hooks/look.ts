// The look: theme colors and scene palettes, from the launcher
// (rafael-launcher design/tokens.json, THEME.md section 3, design/VoiceCore.dc.html).
// Dark only: the Voice Core is a night scene in both palettes (ADR-002).

import type { ThemeColors } from 'claude-code'

import { makeColors } from './make-colors.js'

export type PaletteName = 'gold' | 'teal'

/** Scene colors, exactly as the launcher's voice-core.js and VoiceCore artboard. */
export type ScenePalette = {
  line: string
  hot: string
  glow: string
  band: string
  coreA: string
  coreB: string
  glowMid: string
  diaFill: string
  lineSoft: string
  text: string
  ground: [string, string, string]
  /** Six light spots: [x%, y%, radius px, rgba]. */
  spots: [number, number, number, string][]
}

const SPOT_AT: [number, number, number][] = [
  [12, 20, 160], [88, 26, 200], [8, 78, 180], [90, 80, 190], [30, 8, 140], [70, 94, 150],
]
const spots = (colors: string[]): ScenePalette['spots'] =>
  SPOT_AT.map(([x, y, r], i) => [x, y, r, `rgba(${colors[i] ?? '0,0,0,0'})`])

export const PALETTES: Record<PaletteName, ScenePalette> = {
  // "Raphael (gold)", the default
  gold: {
    line: 'hsl(40,100%,60%)', hot: '#FFE9A8', glow: 'rgba(255,190,70,0.85)', band: 'hsla(186,70%,62%,0.55)',
    coreA: 'rgba(255,236,170,0.95)', coreB: 'rgba(255,150,30,0.45)', glowMid: 'rgba(255,150,40,0.45)',
    diaFill: 'rgba(60,24,0,0.35)', lineSoft: 'hsla(40,100%,60%,0.45)', text: '#FFF6E2',
    ground: ['#5A2A06', '#2A1003', '#0B0502'],
    spots: spots(['40,200,190,0.5', '40,170,220,0.45', '255,170,60,0.5', '40,200,170,0.45', '255,210,120,0.4', '255,190,90,0.4']),
  },
  // "Great Sage (teal)"
  teal: {
    line: 'hsl(172,100%,62%)', hot: '#D9FFF6', glow: 'rgba(90,255,220,0.8)', band: 'hsla(42,100%,62%,0.5)',
    coreA: 'rgba(225,255,240,0.95)', coreB: 'rgba(60,220,190,0.45)', glowMid: 'rgba(60,200,170,0.4)',
    diaFill: 'rgba(0,30,30,0.35)', lineSoft: 'hsla(172,100%,62%,0.45)', text: '#E6FBFF',
    ground: ['#0C3A3A', '#06201F', '#02090B'],
    spots: spots(['255,180,70,0.4', '40,170,220,0.45', '40,220,180,0.45', '255,190,90,0.4', '120,255,220,0.35', '40,200,220,0.4']),
  },
}

// App colors. Surfaces from each palette's darkest ground, text from the artboard
// (gold) and the HUD tokens (teal); accent is the palette's line color.
const SURFACES = {
  gold: {
    'surface-0': '#0B0502', 'surface-1': '#130A04', 'surface-2': '#1A0F07', 'surface-3': '#21140A',
    'text-primary': '#FFF6E2', 'text-secondary': '#E6D6BC', 'text-muted': '#B9A68A',
  },
  teal: {
    'surface-0': '#02090B', 'surface-1': '#061114', 'surface-2': '#0A181C', 'surface-3': '#0E2024',
    'text-primary': '#E6FBFF', 'text-secondary': '#9FC9D3', 'text-muted': '#7FA9B3',
  },
}

const ROLES = {
  gold: { accent: '#FFB833', warning: '#FFC53D', pro: '#52D7E8', success: '#3DDCA8', danger: '#FF6A4D' },
  teal: { accent: '#3DFFE5', warning: '#FFC53D', pro: '#FFB31F', success: '#3DDC97', danger: '#FF6A4D' },
}

export function themeColors(palette: PaletteName): { theme: ThemeColors; problems: string[] } {
  return makeColors({
    label: palette === 'gold' ? 'Raphael (gold)' : 'Great Sage (teal)',
    only: 'dark',
    roles: ROLES[palette],
    dark: { gray: { anchors: SURFACES[palette] } },
  })
}
