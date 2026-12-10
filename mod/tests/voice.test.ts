import { expect, test } from 'claude-code/testing'

import { CLIPS } from '../hooks/clips'
import { CAPTION_GAP_MS, NO_CUE, VOICE_GAP_MS, cueFor, nextCue } from '../hooks/cues'
import { clip, match } from '../hooks/glossary'
import { layout } from '../hooks/paths'
import { PERSONA_CLIPS } from '../hooks/persona-clips'
import { playerArgv } from '../hooks/player'
import {
  LAUNCHER_TAGS,
  TAGS,
  addressEn,
  addressJa,
  clean,
  fallback,
  parse,
  parseLauncher,
  spokenEn,
  spokenJa,
  subtitleOf,
  stripAddress,
  toTag,
} from '../hooks/summary'

test('the summary line parses: caption, spoken lines with one prefix, no address, dashes dropped', async () => {
  const l = parse('Here: {"tag":"Report","subtitle":"Build passed \u2014 two tests added","ja":"ビルド成功です、先生。"}')
  expect(l?.tag).toBe('Report')
  expect(l?.subtitle).toBe('Build passed , two tests added')
  expect(l?.ja).toBe('報告。ビルド成功です。')
  expect(l?.say).toBe('Report. Build passed , two tests added.')
  expect(parse('{"tag":"Tip","subtitle":"x"}')?.tag).toBe('Answer')
  expect(parse('{"tag":"Shout","subtitle":"Hi"}')?.tag).toBe('Answer')
  expect(parse('{"tag":"Report","caption":"20 of 20 passed.","say":"All checks passed"}')?.say).toBe(
    'Report. All checks passed.',
  )
  expect(parse('no json here')).toBe(null)
  expect(parse('{"tag":"Report","subtitle":""}')).toBe(null)
})

test('spoken lines: seven tags, prefix once, ten words, no exclamations or apologies', async () => {
  expect(TAGS.length).toBe(7)
  expect(toTag('Negative')).toBe('Negative')
  expect(toTag('Tip')).toBe('Answer')
  expect(spokenEn('Warning', 'Warning. Usage at ninety seven percent!')).toBe('Warning. Usage at ninety seven percent.')
  expect(spokenEn('Negative', 'Sorry, the type check failed')).toBe('Negative. the type check failed.')
  expect(spokenEn('Report', 'one two three four five six seven eight nine ten eleven')).toBe(
    'Report. one two three four five six seven eight nine ten.',
  )
  expect(spokenJa('Notice', '告。システム起動。')).toBe('告。システム起動。')
  expect(spokenJa('Answer', '問題ありません！')).toBe('解。問題ありません。')
  expect(spokenJa('Report', '   ')).toBe(null)
})

test('the owner is addressed at most once: model addresses stripped, one added at the end', async () => {
  expect(stripAddress('了解しました、先生。')).toBe('了解しました。')
  expect(stripAddress('先生、検証完了です、先生。')).toBe('検証完了です。')
  expect(stripAddress('陛下、問題ありません。')).toBe('問題ありません。')
  expect(addressJa('報告。検証完了、先生。', '陛下')).toBe('報告。検証完了、陛下。')
  expect(addressJa('報告。先生、検証完了。先生。', '先生')).toBe('報告。検証完了、先生。')
  expect(addressJa('報告。検証完了、先生。', null)).toBe('報告。検証完了。')
  expect(addressJa('解。問題ありません', '先生')).toBe('解。問題ありません、先生。')
})

test('the launcher pack keeps its prompt shape: Tip allowed, no prefix, no address', async () => {
  expect(LAUNCHER_TAGS.includes('Tip')).toBe(true)
  const l = parseLauncher('{"tag":"Tip","subtitle":"Use the cache.","ja":"キャッシュを使ってください、先生。"}')
  expect(l?.tag).toBe('Tip')
  expect(l?.say).toBe('Use the cache.')
  expect(l?.ja).toBe('キャッシュを使ってください。')
  expect(parseLauncher('{"tag":"Shout","subtitle":"Hi"}')?.tag).toBe('Answer')
})

test('without a model line the first sentence is the caption and the spoken line', async () => {
  const f = fallback('**Fixed** the `parser` bug. Then I ran the tests.\n```\ncode\n```')
  expect(f.subtitle).toBe('Fixed the parser bug.')
  expect(f.say).toBe('Answer. Fixed the parser bug.')
  expect(f.ja).toBe(null)
  expect(clean('x'.repeat(200), 20).length).toBe(20)
})

test('glossary: a reply that is a launcher line plays its clip, Japanese take with Sensei', async () => {
  expect(match('Here is the current system status.', true)?.id).toBe('report_ja')
  expect(match('Report. Here is the current system status.', false)?.id).toBe('report')
  expect(match('Here is the current system status, plus more.', true)).toBe(null)
  expect(clip('ack', true)?.clip.text).toBe('Affirmative.')
  expect(clip('boot', false)?.id).toBe('boot')
  expect(clip('boot', false)?.dir).toBe('launcher')
  expect(clip('nope', true)).toBe(null)
})

test('packs: the persona pack prefers its clips, takes 陛下 for emperor, and never borrows report', async () => {
  // The launcher pack never reads persona clips.
  expect(clip('boot', true, 'launcher', 'emperor')?.dir).toBe('launcher')
  expect(clip('boot', true, 'launcher', 'emperor')?.id).toBe('boot_ja')
  // The persona pack: its own take when it has one, else the launcher's.
  const boot = clip('boot', true, 'persona', 'emperor')
  expect(boot?.id).toBe(PERSONA_CLIPS.boot_ja_emperor ? 'boot_ja_emperor' : 'boot_ja')
  expect(clip('ack', true, 'persona', 'sensei')?.id).toBe('ack_ja')
  expect(clip('report', false, 'persona')).toBe(null)
  expect(match('Here is the current system status.', false, 'persona')).toBe(null)
})

test('every clip has an envelope that matches its length at 30 fps', async () => {
  const tags: readonly string[] = [...TAGS, 'Tip']
  for (const [id, c] of [...Object.entries(CLIPS), ...Object.entries(PERSONA_CLIPS)]) {
    expect(Math.abs(c.env.length - Math.ceil(c.seconds * 30)) <= 1).toBe(true)
    expect(tags.includes(c.tag)).toBe(true)
    expect(id.length > 0).toBe(true)
  }
})

test('paths follow lemo-opuscar on each OS', async () => {
  const R = String.raw
  const w = layout(R`C:\Users\me\lemo-opuscar`, true, R`C:\mods\raphael-core`, R`C:\data\raphael`)
  expect(w.kokoroPython).toBe(R`C:\Users\me\lemo-opuscar\.venv\Scripts\python.exe`)
  expect(w.jaPython).toBe(R`C:\Users\me\lemo-opuscar\.venv-ja\Scripts\python.exe`)
  expect(w.modelDir).toBe(R`C:\Users\me\lemo-opuscar\core\tts`)
  expect(w.bridge).toBe(R`C:\mods\raphael-core\bridge\raphael_bridge.py`)
  const u = layout('/home/me/lemo-opuscar', false, '/mods/raphael-core', '/data/raphael')
  expect(u.kokoroPython).toBe('/home/me/lemo-opuscar/.venv/bin/python')
})

test('the player command per OS', async () => {
  const wav = String.raw`C:\x\a.wav`
  const w = playerArgv(wav, true)
  expect(w.argv[0]).toBe('powershell.exe')
  expect(w.input).toBe(wav + String.fromCharCode(10))
  expect(w.argv.at(-1)).toContain("WriteLine('go')")
  expect(playerArgv('/x/a.wav', false, true).argv).toEqual(['sh', '-c', 'echo go; exec afplay "$1"', 'raphael-play', '/x/a.wav'])
  expect(playerArgv('/x/a.wav', false).argv.at(-1)).toBe('/x/a.wav')
})

test('work cues: kind per tool, caption every 2 s at most, voice every 6 s at most', async () => {
  expect(cueFor('Grep')).toBe('search')
  expect(cueFor('mcp__code-review-graph__query_graph_tool')).toBe('search')
  expect(cueFor('Read')).toBe('analysis')
  expect(cueFor('Bash')).toBe('analysis')
  expect(cueFor('Agent')).toBe('accel')
  expect(nextCue(NO_CUE, 'search', 0, true)).toEqual({ show: true, speak: true })
  const st = { kind: 'search' as const, shownAt: 0, spokenAt: 0 }
  expect(nextCue(st, 'search', 10_000, true)).toEqual({ show: false, speak: false })
  expect(nextCue(st, 'analysis', CAPTION_GAP_MS - 1, true)).toEqual({ show: false, speak: false })
  expect(nextCue(st, 'analysis', CAPTION_GAP_MS, true)).toEqual({ show: true, speak: false })
  expect(nextCue(st, 'analysis', VOICE_GAP_MS, true)).toEqual({ show: true, speak: true })
  expect(nextCue(st, 'analysis', VOICE_GAP_MS, false)).toEqual({ show: true, speak: false })
})

test('subtitle is the line heard, without the prefix the tag already shows', () => {
  expect(subtitleOf('報告。ビルド成功です、先生。')).toBe('ビルド成功です、先生。')
  expect(subtitleOf('Report. All checks passed.')).toBe('All checks passed.')
  expect(subtitleOf('Understood.')).toBe('Understood.')
})

test('a Japanese line addressing the owner gets the same address in its English subtitle', () => {
  expect(addressEn('Build passed.', '陛下')).toBe('Build passed, Your Majesty.')
  expect(addressEn('Build passed.', '先生')).toBe('Build passed, Sensei.')
  expect(addressEn('Build passed.', null)).toBe('Build passed.')
})
