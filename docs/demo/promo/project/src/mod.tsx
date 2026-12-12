// The mod's own drawing code, used as-is: the Voice Core (sceneSvg) and the HUD band (hudSvg).
// They animate with CSS; Remotion needs every frame reproducible, so each frame pauses every
// animation inside the drawing and sets its clock to that frame's time (deterministic render).
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { sceneSvg, type CoreMode } from '../../../../../mod/hooks/scene';
import { hudSvg, HUD_W, HUD_H } from '../../../../../mod/hooks/hud';
import { PALETTES, type PaletteName } from '../../../../../mod/hooks/look';
import { PERSONA_CLIPS } from '../../../../../mod/hooks/persona-clips';
import type { ClipId } from './timeline';

export { HUD_W, HUD_H };
export type Tier = PaletteName;

const Frozen: React.FC<{ svg: string; seconds: number; style?: React.CSSProperties }> = ({ svg, seconds, style }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const a of el.getAnimations({ subtree: true })) {
      a.pause();
      a.currentTime = Math.max(0, seconds) * 1000;
    }
  });
  return <div ref={ref} style={style} dangerouslySetInnerHTML={{ __html: svg }} />;
};

/**
 * The full 1920 x 1080 Voice Core scene (ground, light spots, core at 960,520).
 * Speaking: the clip's real loudness envelope drives the pulse.
 * `frame` is the cut's frame; `speakFrom` the frame the clip starts (speaking only).
 */
export const CoreScene: React.FC<{
  tier: Tier;
  mode: CoreMode;
  frame: number;
  clip?: ClipId;
  speakFrom?: number;
  style?: React.CSSProperties;
}> = ({ tier, mode, frame, clip, speakFrom = 0, style }) => {
  const speaking = mode === 'speaking' && clip;
  const start = speaking ? speakFrom : 0;
  const svg = useMemo(
    () =>
      sceneSvg(PALETTES[tier], {
        mode,
        env: speaking ? PERSONA_CLIPS[clip].env : undefined,
        delayMs: 0,
        clock: start / 30,
        layout: 'center',
      })
        .replace(/<svg([^>]*)>/, (_m, a) => `<svg${a.replace(/ (width|height)="[^"]*"/g, '')} width="1920" height="1080">`)
        // Two scenes can share the page (gold and teal): give each its own gradient ids.
        .replace(/id="([^"]+)"/g, `id="${tier}-$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#${tier}-$1)`)
        .replace(/href="#([^"]+)"/g, `href="#${tier}-$1"`),
    [tier, mode, clip, start, speaking],
  );
  return <Frozen svg={svg} seconds={(frame - start) / 30} style={{ width: 1920, height: 1080, ...style }} />;
};

/** The HUD band as the mod draws it (960 x 64), on the band's own dark ground. */
export const Band: React.FC<{
  tier: Tier;
  mode: CoreMode;
  frame: number;
  sub?: { tag: string; text: string } | null;
  scale?: number;
}> = ({ tier, mode, frame, sub, scale = 1.6 }) => {
  const P = PALETTES[tier];
  const svg = useMemo(() => {
    const hud = hudSvg(P, { mode, project: 'raphael-core', sub: sub ?? null, motion: true, attention: false });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HUD_W} ${HUD_H}" width="${HUD_W * scale}" height="${HUD_H * scale}"><rect width="${HUD_W}" height="${HUD_H}" rx="8" fill="${P.ground[2]}" fill-opacity="0.92" stroke="${P.lineSoft}" stroke-width="1"/>${hud}</svg>`;
  }, [P, mode, sub?.tag, sub?.text, scale]);
  return <Frozen svg={svg} seconds={frame / 30} style={{ width: HUD_W * scale, height: HUD_H * scale }} />;
};

export const palette = (t: Tier) => PALETTES[t];
