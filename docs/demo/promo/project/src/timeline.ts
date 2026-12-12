// The one source of timing for both cuts (video-shotcraft: SHOTS is the single source of truth).
// Frames at 30 fps. Voice cues and sound effects are pinned relative to a shot's start.

export const FPS = 30;

export type ShotId = 'silence' | 'boot' | 'dive' | 'understood' | 'cues' | 'report' | 'tiers' | 'end';
export type Shot = { from: number; dur: number };
export type Cut = { width: number; height: number; total: number; shots: Partial<Record<ShotId, Shot>>; voice: Voice[] };
export type Voice = { clip: ClipId; from: number };

export type ClipId = 'boot_ja' | 'task_ack_ja' | 'cue_query_ja' | 'cue_search_done_ja' | 'validated_ja' | 'gs_ack_ja';

/** Measured clip lengths in frames (ffprobe, rounded up). */
export const CLIP_FRAMES: Record<ClipId, number> = {
  boot_ja: 83,
  task_ack_ja: 119,
  cue_query_ja: 50,
  cue_search_done_ja: 52,
  validated_ja: 142,
  gs_ack_ja: 61,
};

/** Subtitles exactly as the mod shows them (mod/hooks/persona-clips.ts: tag, ja, en). */
export const LINES: Record<ClipId, { tag: string; ja: string; en: string }> = {
  boot_ja: { tag: 'Notice', ja: 'システム起動。指示を待機しています。', en: 'System initialized. Ready for instructions.' },
  task_ack_ja: { tag: 'Understood', ja: 'コードベースの解析を開始します、先生。', en: 'Initiating codebase analysis.' },
  cue_query_ja: { tag: 'Notice', ja: 'リポジトリを照会中。', en: 'Querying repository.' },
  cue_search_done_ja: { tag: 'Notice', ja: '対象を確認しました。', en: 'Target located.' },
  validated_ja: { tag: 'Report', ja: '検証完了。すべてのテストが正常に通過しました。', en: 'Validation complete. All tests passed.' },
  gs_ack_ja: { tag: 'Affirmative', ja: '承知しました、先生。', en: 'Affirmative.' },
};

const s = (from: number, dur: number): Shot => ({ from, dur });

const WIDE_SHOTS = {
  silence: s(0, 90),
  boot: s(90, 150),
  dive: s(240, 75),
  understood: s(315, 123),
  cues: s(438, 150),
  report: s(588, 192),
  tiers: s(780, 135),
  end: s(915, 195),
};

export const WIDE: Cut = {
  width: 1920,
  height: 1080,
  total: 1110,
  shots: WIDE_SHOTS,
  voice: [
    { clip: 'boot_ja', from: WIDE_SHOTS.boot.from + 34 },
    { clip: 'task_ack_ja', from: WIDE_SHOTS.understood.from + 3 },
    { clip: 'cue_query_ja', from: WIDE_SHOTS.cues.from + 12 },
    { clip: 'cue_search_done_ja', from: WIDE_SHOTS.cues.from + 84 },
    { clip: 'validated_ja', from: WIDE_SHOTS.report.from + 18 },
    { clip: 'gs_ack_ja', from: WIDE_SHOTS.tiers.from + 54 },
  ],
};

const TALL_SHOTS = {
  silence: s(0, 75),
  boot: s(75, 130),
  dive: s(205, 45),
  understood: s(250, 123),
  cues: s(373, 114),
  report: s(487, 153),
  end: s(640, 155),
};

export const TALL: Cut = {
  width: 1080,
  height: 1920,
  total: 795,
  shots: TALL_SHOTS,
  voice: [
    { clip: 'boot_ja', from: TALL_SHOTS.boot.from + 32 },
    { clip: 'task_ack_ja', from: TALL_SHOTS.understood.from + 3 },
    { clip: 'cue_query_ja', from: TALL_SHOTS.cues.from + 6 },
    { clip: 'cue_search_done_ja', from: TALL_SHOTS.cues.from + 60 },
    { clip: 'validated_ja', from: TALL_SHOTS.report.from + 6 },
    { clip: 'gs_ack_ja', from: TALL_SHOTS.end.from + 9 },
  ],
};

/** The voice line playing at a frame, with its local frame, or null. */
export const voiceAt = (cut: Cut, frame: number) => {
  for (const v of cut.voice) {
    const local = frame - v.from;
    if (local >= 0 && local < CLIP_FRAMES[v.clip]) return { ...v, local };
  }
  return null;
};

/** The last voice line that started at or before a frame (its subtitle stays up after it ends). */
export const lastVoice = (cut: Cut, frame: number, within?: Shot) => {
  let best: (Voice & { local: number }) | null = null;
  for (const v of cut.voice) {
    if (v.from <= frame && (!within || (v.from >= within.from && v.from < within.from + within.dur))) best = { ...v, local: frame - v.from };
  }
  return best;
};

/** Synthesized effects (public/audio/sfx), pinned relative to a shot's start; volumes sit under the voice. */
export type Sfx = { src: string; from: number; volume: number };
export const sfxFor = (cut: Cut): Sfx[] => {
  const S = cut.shots;
  const tall = cut.height > cut.width;
  const list: Sfx[] = [
    { src: 'room', from: S.silence!.from, volume: 0.6 }, // the silence: low room tone
    { src: 'hud_boot', from: S.boot!.from - 30, volume: 0.75 }, // sweep and data chirps over the silence; the chord stab lands as the core ignites
    { src: 'air', from: S.dive!.from - 22, volume: 0.6 }, // light leak into the app
    { src: 'click', from: S.dive!.from + S.dive!.dur - 9, volume: 0.45 }, // the prompt is sent
    { src: 'tick', from: S.cues!.from, volume: 0.5 }, // flash cut
    { src: 'lock', from: cut.voice.find((v) => v.clip === 'cue_search_done_ja')!.from, volume: 0.5 }, // reticle bites on "Target located."
    { src: 'swell', from: S.report!.from, volume: 0.45 }, // the pull back
  ];
  // The system chime before Raphael speaks; a softer ping before a work cue.
  for (const v of cut.voice) {
    const cue = v.clip.startsWith('cue_');
    list.push({ src: cue ? 'prompt_soft' : 'prompt_chime', from: v.from - 10, volume: cue ? 0.5 : 0.55 });
  }
  if (tall) {
    list.push({ src: 'shimmer', from: S.end!.from, volume: 0.55 }); // ripple behind the end card
    list.push({ src: 'settle', from: S.end!.from + 36 + 6 + 52, volume: 0.5 }); // the wordmark crystallizes
  } else {
    list.push({ src: 'shimmer', from: S.tiers!.from + 18, volume: 0.6 }); // gold to teal ripple
    list.push({ src: 'air', from: S.end!.from - 22, volume: 0.45 }); // light leak out of the tiers
    list.push({ src: 'settle', from: S.end!.from + 9 + 52, volume: 0.5 }); // the wordmark crystallizes
  }
  return list;
};
