// Shared parts, adapted from the approved shot cards' demo source (video-shotcraft):
// blur-slide (title reveal), radial-wave (power-on wave), karaoke-fill-sync (subtitle fill),
// light-leak-burn (seam), letterspace-materialize (end wordmark). Tuned values kept from the demos.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { EASE, bezier, ramp, mix } from './fx/Polish';

export const C = {
  ground: '#02090B',
  gold: '#FFC53D',
  teal: '#3DFFE5',
  text: '#FFF6E2',
  dim: '#8C7B5A',
};
export const JA_FONT = '"Yu Gothic UI", "Yu Gothic", Meiryo, sans-serif';
export const RAJ = 'Rajdhani, sans-serif';
export const MONO = 'ShareTech, monospace';

/** The launcher's fonts, from files in public/fonts (no CDN). */
export const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: Rajdhani; src: url(${staticFile('fonts/Rajdhani-Light.ttf')}); font-weight: 300; }
    @font-face { font-family: Rajdhani; src: url(${staticFile('fonts/Rajdhani-Medium.ttf')}); font-weight: 500; }
    @font-face { font-family: Rajdhani; src: url(${staticFile('fonts/Rajdhani-SemiBold.ttf')}); font-weight: 600; }
    @font-face { font-family: ShareTech; src: url(${staticFile('fonts/ShareTechMono-Regular.ttf')}); }
  `}</style>
);

// ───────── blur-slide: words rise out of a blur (demo: dy 64, blur 18, dur 22, stagger 4) ─────────
export const BlurWords: React.FC<{
  text: string;
  frame: number;
  start: number;
  stagger?: number;
  dur?: number;
  dy?: number;
  blur?: number;
  style?: React.CSSProperties;
  gap?: string;
}> = ({ text, frame, start, stagger = 4, dur = 22, dy = 64, blur = 18, style, gap = '0.24em' }) => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap, whiteSpace: 'nowrap', ...style }}>
    {text.split(' ').map((w, i) => {
      const p = ramp(frame, start + i * stagger, dur, EASE.out);
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            opacity: p,
            transform: `translateY(${((1 - p) * dy).toFixed(2)}px)`,
            filter: p >= 0.999 ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`,
          }}
        >
          {w}
        </span>
      );
    })}
  </div>
);

// ───────── radial-wave: a 17 x 9 dot field lit by one wave from the center ─────────
const COLS = 17;
const ROWS = 9;
const CXg = (COLS - 1) / 2;
const CYg = (ROWS - 1) / 2;
const MAX_D = Math.hypot(CXg, CYg);
const DOTS = Array.from({ length: ROWS * COLS }, (_, i) => {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  return { x: (c + 0.5) / COLS, y: (r + 0.5) / ROWS, dist: Math.hypot(c - CXg, r - CYg) / MAX_D };
});
const segE = (t: number, a: number, b: number, e: (x: number) => number) => e(Math.min(1, Math.max(0, (t - a) / (b - a))));
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3);
/** `t` 0 to 1 over the card's 114 frames. The second (return) wave is left out: one power-on only. */
export const DotWave: React.FC<{ t: number; width: number; height: number; color?: string; opacity?: number }> = ({ t, width, height, color = C.gold, opacity = 1 }) => (
  <AbsoluteFill style={{ opacity }}>
    {DOTS.map(({ x, y, dist }, i) => {
      const w1 = segE(t, dist * 0.35, dist * 0.35 + 0.18, outCubic);
      const s = w1 * (1 + 0.5 * Math.sin(w1 * Math.PI));
      const front = Math.sin(w1 * Math.PI);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 8,
            height: 8,
            margin: -4,
            borderRadius: '50%',
            left: x * width,
            top: y * height,
            background: color,
            transform: `scale(${s.toFixed(3)})`,
            opacity: 0.12 + w1 * 0.28 + front * 0.4,
            boxShadow: front > 0.4 ? `0 0 12px ${color}` : 'none',
          }}
        />
      );
    })}
  </AbsoluteFill>
);

// ───────── karaoke-fill-sync: the band's subtitle revealed left to right with the voice ─────────
/** Two layers of the same band: without and with the subtitle; the top one is unmasked as `p` grows. */
export const KaraokeReveal: React.FC<{ p: number; base: React.ReactNode; filled: React.ReactNode; width: number; height: number }> = ({ p, base, filled, width, height }) => {
  const FEATHER = 4;
  const edge = p * (100 + FEATHER * 2) - FEATHER;
  const mask = `linear-gradient(90deg, #000 ${(edge - FEATHER).toFixed(2)}%, transparent ${(edge + FEATHER).toFixed(2)}%)`;
  return (
    <div style={{ position: 'relative', width, height }}>
      <div style={{ position: 'absolute', inset: 0 }}>{base}</div>
      {p > 0 && <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: mask, maskImage: mask }}>{filled}</div>}
    </div>
  );
};

// ───────── light-leak-burn: warm leak from the top right, hard cut at the peak ─────────
/** Intensity: ease-in 27 frames up to the peak (the cut), ease-out 43 frames after (demo envelope). */
export const leak = (frame: number, peak: number) => {
  if (frame < peak - 27 || frame > peak + 43) return 0;
  if (frame <= peak) return Math.pow((frame - (peak - 27)) / 27, 2.2);
  return 1 - EASE.out((frame - peak) / 43);
};
export const LightLeak: React.FC<{ frame: number; peak: number; width: number; height: number }> = ({ frame, peak, width, height }) => {
  const k = leak(frame, peak);
  if (k <= 0) return null;
  const travel = frame <= peak ? 0 : (frame - peak) / 43; // retreats toward the bottom left after the peak
  const cx = mix(0.78, 0.3, travel) * width;
  const cy = mix(0.18, 0.75, travel) * height;
  const hot = Math.pow(k, 3);
  const R = Math.max(width, height);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: cx - R,
          top: cy - R * 0.55,
          width: R * 2,
          height: R * 1.1,
          transform: 'rotate(-34deg)',
          opacity: k,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,243,220,${(0.95 * hot).toFixed(3)}) 0%, rgba(255,197,61,${(0.85 * k).toFixed(3)}) 22%, rgba(255,140,40,${(0.5 * k).toFixed(3)}) 45%, rgba(140,60,10,${(0.2 * k).toFixed(3)}) 65%, rgba(0,0,0,0) 80%)`,
        }}
      />
      <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: width * 0.08, opacity: k * 0.7, background: 'linear-gradient(270deg, rgba(255,214,140,0.8), rgba(255,214,140,0))' }} />
    </AbsoluteFill>
  );
};

// ───────── letterspace-materialize: skeleton capitals drawn all at once ─────────
/** Single-line capitals in a 64-high box: baseline 59, cap top 5. Drawn for RAPHAEL CORE. */
const GLYPHS: Record<string, { w: number; d: string }> = {
  R: { w: 46, d: 'M 6 59 L 6 5 L 25 5 C 36 5 41 11 41 19 C 41 27 36 33 25 33 L 6 33 M 23 33 L 41 59' },
  A: { w: 48, d: 'M 4 59 L 24 5 L 44 59 M 11 41 L 37 41' },
  P: { w: 44, d: 'M 6 59 L 6 5 L 25 5 C 36 5 41 11 41 19 C 41 27 36 33 25 33 L 6 33' },
  H: { w: 46, d: 'M 6 5 L 6 59 M 40 5 L 40 59 M 6 32 L 40 32' },
  E: { w: 40, d: 'M 36 5 L 6 5 L 6 59 L 36 59 M 6 32 L 31 32' },
  L: { w: 38, d: 'M 6 5 L 6 59 L 35 59' },
  C: { w: 46, d: 'M 42 15 C 38 8 32 4 25 4 C 12 4 4 16 4 32 C 4 48 12 60 25 60 C 32 60 38 56 42 49' },
  O: { w: 50, d: 'M 25 4 C 12 4 4 16 4 32 C 4 48 12 60 25 60 C 38 60 46 48 46 32 C 46 16 38 4 25 4' },
  ' ': { w: 30, d: '' },
};
const strokeEase = bezier(0.5, 0, 0.3, 1);
export const Wordmark: React.FC<{ word: string; frame: number; start: number; scale?: number; track?: number; color?: string }> = ({
  word,
  frame,
  start,
  scale = 1.5,
  track = 34,
  color = C.text,
}) => {
  const DUR = 52;
  const e = ramp(frame, start, DUR, strokeEase);
  const rise = ramp(frame, start + DUR * 0.7, DUR * 0.3, EASE.swift);
  const fall = 1 - ramp(frame, start + DUR, 14, EASE.out);
  const glow = e >= 1 ? fall : rise;
  const H = 64 * scale;
  return (
    <div style={{ display: 'flex', gap: track, alignItems: 'center', justifyContent: 'center' }}>
      {word.split('').map((ch, i) => {
        const g = GLYPHS[ch];
        return (
          <svg key={i} width={g.w * scale} height={H} viewBox={`0 0 ${g.w} 64`} style={{ overflow: 'visible', display: 'block' }}>
            {e > 0 && g.d && (
              <path
                d={g.d}
                fill="none"
                stroke={color}
                strokeWidth={5.5 / scale}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - e}
                style={{ filter: `drop-shadow(0 0 ${((5 + glow * 10) / scale).toFixed(2)}px rgba(255,197,61,${(0.3 + glow * 0.4).toFixed(3)}))` }}
              />
            )}
          </svg>
        );
      })}
    </div>
  );
};

/** A small mono HUD label with a dim second line. */
export const Label: React.FC<{ top: string; sub?: string; color?: string; style?: React.CSSProperties; p?: number }> = ({ top, sub, color = C.gold, style, p = 1 }) => (
  <div
    style={{
      fontFamily: MONO,
      letterSpacing: '0.12em',
      color,
      fontSize: 22,
      textShadow: '0 0 12px rgba(2,9,11,0.95), 0 0 2px rgba(2,9,11,1)',
      background: 'rgba(2,9,11,0.78)',
      padding: '12px 18px',
      boxShadow: '0 0 40px 20px rgba(2,9,11,0.55)',
      opacity: p,
      transform: `translateY(${((1 - p) * 12).toFixed(1)}px)`,
      filter: p >= 0.999 ? undefined : `blur(${((1 - p) * 6).toFixed(1)}px)`,
      ...style,
    }}
  >
    {top}
    {sub && <div style={{ color: 'rgba(255,246,226,0.72)', fontSize: 17, marginTop: 6 }}>{sub}</div>}
  </div>
);
