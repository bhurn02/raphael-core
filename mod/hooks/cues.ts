// Work cues while Claude works (spec specs/voice-persona.md section 6, ADR-018):
// a tool call during READING shows "Querying repository.", "Searching...", "Analyzing..."
// or "Accelerating processing." and, with the cues setting on, speaks it. When the
// reply comes, the last cue's ending ("Target located." or "Analysis complete.") plays
// while the reply line renders, and the reply cuts it (plan 4B.1).

export type CueKind = 'query' | 'search' | 'analysis' | 'accel'

/** When the caption and voice last changed, and to which cue. */
export type CueState = { kind?: CueKind; shownAt: number; spokenAt: number }

export const CAPTION_GAP_MS = 2000
export const VOICE_GAP_MS = 6000

/** Searches of the repository. */
const QUERY = new Set(['Grep', 'Glob', 'LSP'])
const SEARCH = new Set(['WebSearch', 'WebFetch', 'ToolSearch'])
const ACCEL = new Set(['Agent', 'Task'])

/** Which cue a tool call stands for. */
export function cueFor(tool: string): CueKind {
  if (ACCEL.has(tool)) return 'accel'
  if (QUERY.has(tool)) return 'query'
  if (SEARCH.has(tool) || /search|query|find|lookup/i.test(tool)) return 'search'
  return 'analysis'
}

/**
 * Whether a cue changes the caption and whether it is spoken: the caption changes
 * only to a new kind and at most every 2 s; the voice speaks a new kind at most
 * every 6 s, and only when `canSpeak` (cues and voice on, a clip to play).
 */
export function nextCue(st: CueState, kind: CueKind, now: number, canSpeak: boolean): { show: boolean; speak: boolean } {
  const show = kind !== st.kind && now - st.shownAt >= CAPTION_GAP_MS
  const speak = show && canSpeak && now - st.spokenAt >= VOICE_GAP_MS
  return { show, speak }
}

export const NO_CUE: CueState = { shownAt: -Infinity, spokenAt: -Infinity }

/** The clip id that closes a run of cues of this kind. */
export function cueEnding(kind: CueKind): string {
  return kind === 'query' || kind === 'search' ? 'cue_search_done' : 'cue_analysis_done'
}

/** The caption shown when a cue has no clip. */
export const CUE_TEXT: Record<CueKind, string> = {
  query: 'Querying repository.',
  search: 'Searching...',
  analysis: 'Analyzing...',
  accel: 'Accelerating processing.',
}
