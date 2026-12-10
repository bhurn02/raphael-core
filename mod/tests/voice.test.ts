import { expect, test } from 'claude-code/testing'

import { CLIPS } from '../hooks/clips'
import { clip, match } from '../hooks/glossary'
import { layout } from '../hooks/paths'
import { playerArgv } from '../hooks/player'
import { clean, fallback, parse } from '../hooks/summary'

test('the summary line parses, keeps its tag and drops dashes', async () => {
  const l = parse('Here: {"tag":"Report","subtitle":"Build passed \u2014 two tests added","ja":"ビルド成功です、先生。"}')
  expect(l?.tag).toBe('Report')
  expect(l?.subtitle).toBe('Build passed , two tests added')
  expect(l?.ja).toBe('報告。ビルド成功です、先生。')
  expect(l?.say).toBe('Report. Build passed , two tests added.')
  expect(parse('{"tag":"Tip","subtitle":"x"}')?.tag).toBe('Answer')
  expect(parse('{"tag":"Shout","subtitle":"Hi"}')?.tag).toBe('Answer')
  expect(parse('no json here')).toBe(null)
  expect(parse('{"tag":"Report","subtitle":""}')).toBe(null)
})

test('without a model line the first sentence is the subtitle', async () => {
  const f = fallback('**Fixed** the `parser` bug. Then I ran the tests.\n```\ncode\n```')
  expect(f.subtitle).toBe('Fixed the parser bug.')
  expect(f.ja).toBe(null)
  expect(clean('x'.repeat(200), 20).length).toBe(20)
})

test('glossary: a reply that is a launcher line plays its clip, Japanese take with Sensei', async () => {
  expect(match('Here is the current system status.', true)?.id).toBe('report_ja')
  expect(match('Report. Here is the current system status.', false)?.id).toBe('report')
  expect(match('Here is the current system status, plus more.', true)).toBe(null)
  expect(clip('ack', true)?.clip.text).toBe('Affirmative.')
  expect(clip('boot', false)?.id).toBe('boot')
  expect(clip('nope', true)).toBe(null)
})

test('every clip has an envelope that matches its length at 30 fps', async () => {
  for (const [id, c] of Object.entries(CLIPS)) {
    expect(Math.abs(c.env.length - Math.ceil(c.seconds * 30)) <= 1).toBe(true)
    expect(['Notice', 'Answer', 'Report', 'Warning', 'Tip'].includes(c.tag)).toBe(true)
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
  expect(playerArgv('/x/a.wav', false, true).argv).toEqual(['afplay', '/x/a.wav'])
  expect(playerArgv('/x/a.wav', false).argv.at(-1)).toBe('/x/a.wav')
})
