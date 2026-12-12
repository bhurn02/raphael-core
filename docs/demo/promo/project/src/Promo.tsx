import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CoreScene, Band, HUD_W, HUD_H, type Tier } from './mod';
import { BlurWords, C, DotWave, Fonts, JA_FONT, KaraokeReveal, Label, LightLeak, MONO, RAJ, Wordmark } from './parts';
import { EASE, ramp, mix, bezier } from './fx/Polish';
import { CLIP_FRAMES, LINES, lastVoice, sfxFor, voiceAt, type Cut, type ShotId } from './timeline';

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

type Ctx = { cut: Cut; frame: number; tall: boolean; W: number; H: number };

const shotAt = (cut: Cut, frame: number): { id: ShotId; local: number } | null => {
  for (const [id, s] of Object.entries(cut.shots)) {
    if (s && frame >= s.from && frame < s.from + s.dur) return { id: id as ShotId, local: frame - s.from };
  }
  return null;
};

/** The owner's clean capture: Claude desktop app, a sample session, Raphael reading (1908 x 1026). */
const STILL = { src: 'art/app-reading.png', w: 1908, h: 1026, core: [1703, 512] as const, ui: { x: 570, y: 805, w: 775, h: 221 } };

/** Dims the capture's own HUD band and the effort bar above it, so only the live band reads. */
const UiDim: React.FC<{ scale: number; left: number; top: number; k?: number }> = ({ scale, left, top, k = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: left + STILL.ui.x * scale,
      top: top + STILL.ui.y * scale,
      width: STILL.ui.w * scale,
      height: STILL.ui.h * scale,
      background: 'rgba(2,9,11,0.9)',
      opacity: k,
      filter: 'blur(6px)',
    }}
  />
);

const TALL_MASK = 'radial-gradient(circle 600px at 960px 520px, #000 62%, transparent 100%)';

// ───────── the core, placed and scaled; the 1920 x 1080 scene has its core at (960, 520) ─────────
const Core: React.FC<{ ctx: Ctx; tier: Tier; scale?: number; y?: number; opacity?: number; mode?: 'standby' | 'reading' }> = ({ ctx, tier, scale = 1, y, opacity = 1, mode }) => {
  const v = voiceAt(ctx.cut, ctx.frame);
  const speaking = v && !mode;
  const cy = y ?? (ctx.tall ? 820 : 520);
  return (
    <div
      style={{
        position: 'absolute',
        left: ctx.W / 2 - 960,
        top: cy - 520,
        width: 1920,
        height: 1080,
        transformOrigin: '960px 520px',
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        // 9:16: the 1920 x 1080 scene is wider than the frame and shorter than it; fade its edges into the ground
        ...(ctx.tall ? { WebkitMaskImage: TALL_MASK, maskImage: TALL_MASK } : {}),
      }}
    >
      <CoreScene tier={tier} frame={ctx.frame} mode={speaking ? 'speaking' : mode ?? 'reading'} clip={speaking ? v.clip : undefined} speakFrom={speaking ? v.from : 0} />
    </div>
  );
};

// ───────── the HUD band with the karaoke subtitle and the Japanese line above it ─────────
const Subtitle: React.FC<{ ctx: Ctx; tier: Tier; bottom?: number; within: ShotId }> = ({ ctx, tier, bottom, within }) => {
  const shot = ctx.cut.shots[within]!;
  const v = lastVoice(ctx.cut, ctx.frame, shot);
  const scale = ctx.tall ? 1.05 : 1.6;
  const bw = HUD_W * scale;
  const bh = HUD_H * scale;
  const yBottom = bottom ?? (ctx.tall ? 260 : 90);
  const enter = ramp(ctx.frame, shot.from, 12, EASE.out);
  const mode = v && v.local < CLIP_FRAMES[v.clip] ? 'speaking' : 'reading';
  const line = v ? LINES[v.clip] : null;
  const p = v ? interpolate(v.local, [2, CLIP_FRAMES[v.clip] * 0.82], [0, 1], clamp) : 0;
  const jaIn = v ? ramp(v.local, 0, 20, EASE.out) : 0;
  return (
    <>
      {line && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: yBottom + bh + 22,
            textAlign: 'center',
            fontFamily: JA_FONT,
            fontSize: ctx.tall ? 34 : 30,
            color: 'rgba(255,246,226,0.8)',
            opacity: jaIn,
            transform: `translateY(${((1 - jaIn) * 26).toFixed(1)}px)`,
            filter: jaIn >= 0.999 ? undefined : `blur(${((1 - jaIn) * 9).toFixed(1)}px)`,
          }}
        >
          {line.ja}
        </div>
      )}
      {line && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            bottom: yBottom + bh + (ctx.tall ? 90 : 76),
            textAlign: 'center',
            fontFamily: RAJ,
            fontWeight: 600,
            fontSize: ctx.tall ? 50 : 56,
            lineHeight: 1.15,
            color: C.text,
            opacity: jaIn,
            textShadow: '0 0 18px rgba(2,9,11,0.95)',
          }}
        >
          <span style={{ color: tier === 'teal' ? C.teal : C.gold }}>{line.tag}.</span> {line.en.startsWith(line.tag) ? line.en.slice(line.tag.length + 1).trim() : line.en}
        </div>
      )}
      <div style={{ position: 'absolute', left: (ctx.W - bw) / 2, bottom: yBottom - (1 - enter) * 30, opacity: enter }}>
        <KaraokeReveal
          p={p}
          width={bw}
          height={bh}
          base={<Band tier={tier} mode={mode} frame={ctx.frame} sub={null} scale={scale} />}
          filled={<Band tier={tier} mode={mode} frame={ctx.frame} sub={line ? { tag: line.tag, text: line.en } : null} scale={scale} />}
        />
      </div>
    </>
  );
};

/** Darkens the top and the band area so labels and subtitles read over the rays. */
const Scrim: React.FC<{ ctx: Ctx }> = ({ ctx }) => (
  <AbsoluteFill
    style={{
      background: ctx.tall
        ? 'linear-gradient(180deg, rgba(2,9,11,0.92) 0%, rgba(2,9,11,0) 22%, rgba(2,9,11,0) 62%, rgba(2,9,11,0.9) 80%, rgba(2,9,11,0.96) 100%)'
        : 'linear-gradient(180deg, rgba(2,9,11,0.9) 0%, rgba(2,9,11,0) 24%, rgba(2,9,11,0) 58%, rgba(2,9,11,0.88) 78%, rgba(2,9,11,0.95) 100%)',
    }}
  />
);

const Corner: React.FC<{ ctx: Ctx; p?: number }> = ({ ctx, p = 1 }) => (
  <div style={{ position: 'absolute', left: ctx.tall ? 64 : 72, top: ctx.tall ? 90 : 56, opacity: p, fontFamily: MONO, letterSpacing: '0.12em', fontSize: 18, color: C.dim }}>
    <div style={{ fontFamily: RAJ, fontWeight: 500, letterSpacing: '0.5em', fontSize: 26, color: C.text, marginBottom: 6 }}>RAPHAEL</div>
    // CLAUDE · RAPHAEL-CORE
  </div>
);

// ───────── 1 · silence (blur-slide) ─────────
const Silence: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const breathe = 0.85 + 0.15 * Math.sin((local / 30) * Math.PI * 0.9);
  const cy = ctx.tall ? 820 : 520;
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <div
        style={{
          position: 'absolute',
          left: ctx.W / 2 - 170,
          top: cy - 170,
          width: 340,
          height: 340,
          borderRadius: '50%',
          opacity: breathe * ramp(local, 0, 30, EASE.out),
          background: 'radial-gradient(circle, rgba(255,197,61,0.32) 0%, rgba(255,197,61,0.08) 38%, rgba(2,9,11,0) 70%)',
        }}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 1060 : 560 }}>
        {ctx.tall ? (
          <>
            <BlurWords text="Claude works" frame={local} start={12} style={{ fontFamily: RAJ, fontWeight: 300, fontSize: 104, color: C.text }} />
            <BlurWords text="in silence." frame={local} start={20} style={{ fontFamily: RAJ, fontWeight: 300, fontSize: 104, color: C.text, marginTop: 8 }} />
          </>
        ) : (
          <BlurWords text="Claude works in silence." frame={local} start={12} style={{ fontFamily: RAJ, fontWeight: 300, fontSize: 96, color: C.text, letterSpacing: '0.02em' }} />
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 1330 : 700, display: 'flex', justifyContent: 'center' }}>
        <Label
          top={local >= 62 ? 'STATE · BOOTING' : 'STATE · STANDBY'}
          color={local >= 62 ? C.gold : C.dim}
          p={ramp(local, 40, 16, EASE.out) * (local >= 62 && local % 6 < 2 ? 0.55 : 1)}
        />
      </div>
      <Corner ctx={ctx} p={ramp(local, 0, 20, EASE.out)} />
    </AbsoluteFill>
  );
};

// ───────── 2 · boot (radial-wave, power-on) ─────────
const Boot: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const t = local / 114;
  const on = ramp(local, 0, 12, EASE.out);
  const bloom = local < 16 ? Math.exp(-local / 4) : 0; // the chord stab: one bright bloom as the core ignites
  const push = mix(0.96, 1.02, ramp(local, 0, ctx.cut.shots.boot!.dur, EASE.smooth));
  const titleTop = ctx.tall ? 250 : 70;
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Core ctx={ctx} tier="gold" scale={push} opacity={on} mode={voiceAt(ctx.cut, ctx.frame) ? undefined : 'standby'} />
      <Scrim ctx={ctx} />
      <DotWave t={t} width={ctx.W} height={ctx.H} opacity={0.55 * (1 - ramp(local, 60, 40, EASE.out))} />
      {bloom > 0.01 && (
        <AbsoluteFill
          style={{
            mixBlendMode: 'screen',
            opacity: bloom,
            background: `radial-gradient(circle at 50% ${ctx.tall ? 820 : 520}px, rgba(255,243,220,0.9) 0%, rgba(255,197,61,0.45) 18%, rgba(255,197,61,0) 45%)`,
          }}
        />
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: titleTop }}>
        <BlurWords text="Raphael reports." frame={local} start={30} stagger={5} style={{ fontFamily: RAJ, fontWeight: 600, fontSize: ctx.tall ? 92 : 80, letterSpacing: '0.04em', color: C.gold }} />
      </div>
      <Subtitle ctx={ctx} tier="gold" within="boot" />
    </AbsoluteFill>
  );
};

// ───────── 3 · inside Claude (drone-dive-landing on the owner's capture: the window, then down onto the margin core) ─────────
const Dive: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const dur = ctx.cut.shots.dive!.dur;
  const k = interpolate(local, [0, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.2, 1) });
  const fit = ctx.tall ? ctx.H / STILL.h : ctx.W / STILL.w; // start: whole window (tall: fill the height)
  const s = fit * mix(ctx.tall ? 1 : 1.08, 2.2, k);
  const [cx, cy] = STILL.core;
  // the camera starts on the window's center and lands on the core
  const fx = mix(STILL.w / 2, cx, k);
  const fy = mix(STILL.h / 2, cy, k);
  const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const left = cl(ctx.W / 2 - fx * s, ctx.W - STILL.w * s, 0); // the still always covers the frame
  const top = cl(ctx.H / 2 - fy * s, ctx.H - STILL.h * s, 0);
  const tilt = mix(14, 0, k);
  return (
    <AbsoluteFill style={{ background: C.ground, perspective: 2400, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `rotateX(${tilt.toFixed(2)}deg)`, transformOrigin: '50% 60%' }}>
        <Img src={staticFile(STILL.src)} style={{ position: 'absolute', left, top, width: STILL.w * s, height: STILL.h * s }} />
        <UiDim scale={s} left={left} top={top} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(2,9,11,0) 35%, rgba(2,9,11,${(0.6 - k * 0.4).toFixed(2)}) 85%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 200 : 70, display: 'flex', justifyContent: 'center' }}>
        <Label top="INSIDE THE CLAUDE DESKTOP APP" sub="the core lives in the margin" p={ramp(local, 6, 16, EASE.out) * (1 - ramp(local, dur - 14, 12, EASE.out))} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── 4 · the send line (voice-waveform-live: the core and the band move with the clip) ─────────
const Understood: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const settle = mix(1.42, 1.3, ramp(local, 0, 40, EASE.out));
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Core ctx={ctx} tier="gold" scale={settle} />
      <Scrim ctx={ctx} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 300 : 120, display: 'flex', justifyContent: 'center' }}>
        <Label top="PROMPT SENT · fix the failing test" sub="Raphael answers before Claude starts" p={ramp(local, 0, 14, EASE.out)} />
      </div>
      <Subtitle ctx={ctx} tier="gold" within="understood" />
    </AbsoluteFill>
  );
};

// ───────── 5 · work cues (reticle-lock-on, stand-in still until the captures arrive) ─────────
const Cues: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const lock = ctx.cut.voice.find((v) => v.clip === 'cue_search_done_ja')!.from - ctx.cut.shots.cues!.from;
  const sc = ctx.tall ? 1.55 : 1.12;
  const imgW = STILL.w * sc;
  const imgH = STILL.h * sc;
  // keep the margin core in frame: right third in 16:9, centered in 9:16
  const left = ctx.tall ? ctx.W - STILL.w * sc : ctx.W * 0.8 - STILL.core[0] * sc; // 9:16: the window's right edge on the frame's
  const top = ctx.tall ? 820 - STILL.core[1] * sc : ctx.H * 0.46 - STILL.core[1] * sc;
  const tx = left + STILL.core[0] * sc;
  const ty = top + STILL.core[1] * sc;
  // scan path before the lock, then snap onto the core with a small overshoot (the bite)
  const scanK = interpolate(local, [10, lock], [0, 1], clamp);
  const sx = mix(left + imgW * 0.5, tx - 40, EASE.smooth(scanK)) + Math.sin(local / 7) * 30 * (1 - scanK);
  const sy = mix(top + imgH * 0.22, ty + 20, EASE.smooth(scanK));
  const bite = local >= lock ? 1 + 0.18 * Math.exp(-(local - lock) / 4) * Math.cos((local - lock) / 2.2) : 1;
  const x = local >= lock ? tx : sx;
  const y = local >= lock ? ty : sy;
  const size = (local >= lock ? 200 : 150) * bite;
  const locked = local >= lock;
  const col = locked ? C.gold : 'rgba(255,197,61,0.7)';
  const arm = 34;
  return (
    <AbsoluteFill style={{ background: C.ground, overflow: 'hidden' }}>
      <Img src={staticFile(STILL.src)} style={{ position: 'absolute', width: imgW, height: imgH, left, top, opacity: 0.92 }} />
      <UiDim scale={sc} left={left} top={top} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(2,9,11,0.97) ${ctx.tall ? 20 : 30}%, rgba(2,9,11,0.35) ${ctx.tall ? 55 : 62}%, rgba(2,9,11,0.1))` }} />
      <div style={{ position: 'absolute', left: ctx.tall ? 70 : 120, top: ctx.tall ? 260 : 300, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Label top="STATE · READING" sub="Claude is searching the repository" p={ramp(local, 4, 14, EASE.out)} />
        <Label top="CUE · SPOKEN" sub="a line for each tool Claude runs" p={ramp(local, 14, 14, EASE.out)} />
        <Label top={locked ? 'TARGET LOCATED' : 'SCANNING'} sub={locked ? 'the cue ends when the search lands' : 'reticle on the search'} color={locked ? C.gold : C.text} p={ramp(local, 24, 14, EASE.out)} />
      </div>
      <svg width={ctx.W} height={ctx.H} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} stroke={col} strokeWidth={locked ? 3 : 2} fill="none">
          {[
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([a, b], i) => (
            <path key={i} d={`M ${(a * size) / 2} ${(b * size) / 2 - b * arm} L ${(a * size) / 2} ${(b * size) / 2} L ${(a * size) / 2 - a * arm} ${(b * size) / 2}`} />
          ))}
          {locked && <circle r={6} fill={C.gold} stroke="none" opacity={ramp(local, lock, 6, EASE.out)} />}
        </g>
      </svg>
      <Subtitle ctx={ctx} tier="gold" within="cues" />
    </AbsoluteFill>
  );
};

// ───────── 6 · the report (pull-back-isolation: 2.2 to rest over 110 frames, ease-out cubic) ─────────
const Report: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const scale = interpolate(local, [0, 110], [2.2, 1], { easing: Easing.out(Easing.cubic), ...clamp });
  const kokoro = ctx.tall ? 100 : 117;
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Core ctx={ctx} tier="gold" scale={scale} />
      <Scrim ctx={ctx} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 300 : 110, display: 'flex', justifyContent: 'center' }}>
        <Label top="SPOKEN ON YOUR MACHINE · KOKORO" sub="no cloud voice, Japanese with English subtitles" p={ramp(local, kokoro, 18, EASE.out)} />
      </div>
      <Subtitle ctx={ctx} tier="gold" within="report" />
    </AbsoluteFill>
  );
};

// ───────── 7 · tiers (palette-theme-ripple: a ripple from the core turns gold to teal) ─────────
const rippleEase = bezier(0.12, 0.8, 0.2, 1);
const Tiers: React.FC<{ ctx: Ctx; local: number; start?: number; within?: ShotId }> = ({ ctx, local, start = 18, within = 'tiers' }) => {
  const cy = ctx.tall ? 820 : 520;
  const R = Math.hypot(ctx.W, ctx.H);
  const k = rippleEase(Math.min(1, Math.max(0, (local - start) / 34)));
  const r = k * R;
  const echo = rippleEase(Math.min(1, Math.max(0, (local - start - 4) / 34))) * R;
  const settle = local > start ? mix(1.035, 1, ramp(local, start, 34, EASE.out)) : 1;
  const teal = local >= start;
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Core ctx={ctx} tier="gold" />
      {teal && (
        <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at 50% ${cy}px)` }}>
          <AbsoluteFill style={{ background: C.ground }} />
          <Core ctx={ctx} tier="teal" scale={settle} />
        </AbsoluteFill>
      )}
      {teal && k < 1 && (
        <svg width={ctx.W} height={ctx.H} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={ctx.W / 2} cy={cy} r={r} fill="none" stroke="#E6FBFF" strokeWidth={3} opacity={1 - k * 0.6} />
          <circle cx={ctx.W / 2} cy={cy} r={r} fill="none" stroke={C.teal} strokeWidth={18} opacity={(1 - k) * 0.35} style={{ filter: 'blur(8px)' }} />
          <circle cx={ctx.W / 2} cy={cy} r={echo} fill="none" stroke={C.teal} strokeWidth={1.5} opacity={(1 - k) * 0.6} />
        </svg>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 300 : 110, display: 'flex', justifyContent: 'center' }}>
        <Label top="SKILL TIER · GREAT SAGE" sub="/raphael tier great-sage" color={C.teal} p={ramp(local, start + 24, 16, EASE.out)} />
      </div>
      <Scrim ctx={ctx} />
      <Subtitle ctx={ctx} tier={teal ? 'teal' : 'gold'} within={within} />
    </AbsoluteFill>
  );
};

// ───────── 8 · end card (letterspace-materialize) ─────────
const SIDE_MASK = 'radial-gradient(circle 340px at 960px 520px, #000 45%, transparent 100%)';
const End: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => {
  const inst = ramp(local, ctx.tall ? 40 : 60, 20, EASE.out);
  const repo = ramp(local, ctx.tall ? 58 : 90, 20, EASE.out);
  const sides = 0.28 * ramp(local, 0, 30, EASE.out);
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      {!ctx.tall && (
        <>
          <div style={{ position: 'absolute', inset: 0, transform: 'translateX(-560px)', WebkitMaskImage: SIDE_MASK, maskImage: SIDE_MASK }}>
            <Core ctx={ctx} tier="gold" scale={0.62} opacity={sides} mode="reading" />
          </div>
          <div style={{ position: 'absolute', inset: 0, transform: 'translateX(560px)', WebkitMaskImage: SIDE_MASK, maskImage: SIDE_MASK }}>
            <Core ctx={ctx} tier="teal" scale={0.62} opacity={sides} mode="reading" />
          </div>
        </>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 820 : 430 }}>
        {ctx.tall ? (
          <>
            <Wordmark word="RAPHAEL" frame={local} start={6} scale={1.55} track={26} />
            <div style={{ height: 40 }} />
            <Wordmark word="CORE" frame={local} start={6} scale={1.55} track={26} />
          </>
        ) : (
          <Wordmark word="RAPHAEL CORE" frame={local} start={9} scale={1.5} track={30} />
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 1150 : 620, display: 'flex', justifyContent: 'center', opacity: inst, transform: `translateY(${((1 - inst) * 16).toFixed(1)}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: ctx.tall ? 30 : 36, lineHeight: 1.6, color: C.text, padding: '20px 36px', border: '1px solid rgba(255,197,61,0.45)', whiteSpace: 'nowrap', letterSpacing: '0.02em', background: 'rgba(2,9,11,0.85)' }}>
          <div>claude plugin marketplace add bhurn02/raphael-core</div>
          <div>claude plugin install raphael-core@raphael-core</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: ctx.tall ? 1340 : 810, textAlign: 'center', fontFamily: MONO, fontSize: 32, letterSpacing: '0.08em', color: C.teal, opacity: repo }}>
        github.com/bhurn02/raphael-core · MIT · fan project
      </div>
    </AbsoluteFill>
  );
};

// Tall cut: the tier ripple plays behind the end card's first second.
const TallEnd: React.FC<{ ctx: Ctx; local: number }> = ({ ctx, local }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ opacity: 1 - ramp(local, 40, 20, EASE.out) }}>
      <Tiers ctx={ctx} local={local} start={0} within="end" />
    </AbsoluteFill>
    <AbsoluteFill style={{ opacity: ramp(local, 36, 18, EASE.out) }}>
      <End ctx={ctx} local={local - 36} />
    </AbsoluteFill>
  </AbsoluteFill>
);

export const Promo: React.FC<{ cut: Cut }> = ({ cut }) => {
  const frame = useCurrentFrame();
  const ctx: Ctx = { cut, frame, tall: cut.height > cut.width, W: cut.width, H: cut.height };
  const at = shotAt(cut, frame);
  const S = cut.shots;
  // flash-cut at the end of the send line: two bright frames
  const flash = 0; // straight cut on the tick (review: the wash read as grey)
  return (
    <AbsoluteFill style={{ background: C.ground, overflow: 'hidden' }}>
      <Fonts />
      {at?.id === 'silence' && <Silence ctx={ctx} local={at.local} />}
      {at?.id === 'boot' && <Boot ctx={ctx} local={at.local} />}
      {at?.id === 'dive' && <Dive ctx={ctx} local={at.local} />}
      {at?.id === 'understood' && <Understood ctx={ctx} local={at.local} />}
      {at?.id === 'cues' && <Cues ctx={ctx} local={at.local} />}
      {at?.id === 'report' && <Report ctx={ctx} local={at.local} />}
      {at?.id === 'tiers' && <Tiers ctx={ctx} local={at.local} />}
      {at?.id === 'end' && (ctx.tall ? <TallEnd ctx={ctx} local={at.local} /> : <End ctx={ctx} local={at.local} />)}
      {/* seams: light-leak-burn into the app, and out of the tiers */}
      <LightLeak frame={frame} peak={S.dive!.from} width={ctx.W} height={ctx.H} />
      {!ctx.tall && <LightLeak frame={frame} peak={S.end!.from} width={ctx.W} height={ctx.H} />}
      {flash > 0 && <AbsoluteFill style={{ background: '#FFF6E2', opacity: flash }} />}
      <Audio src={staticFile('audio/sfx/room.wav')} loop volume={0.18} />
      {sfxFor(cut).map((x, i) => (
        <Sequence key={`sfx-${i}`} from={Math.max(0, x.from)}>
          <Audio src={staticFile(`audio/sfx/${x.src}.wav`)} volume={x.volume} />
        </Sequence>
      ))}
      {cut.voice.map((v, i) => (
        <Sequence key={i} from={v.from} durationInFrames={CLIP_FRAMES[v.clip] + 4}>
          <Audio src={staticFile(`audio/voice/${v.clip}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
