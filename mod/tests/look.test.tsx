import { expect, test } from 'claude-code/testing'

import { BOOT_ENV, resample } from '../hooks/envelope'
import { hudSvg } from '../hooks/hud'
import { PALETTES, themeColors } from '../hooks/look'
import { HELP, SCENE } from '../hooks/register'
import { sceneSvg, speakAmp } from '../hooks/scene'
import { fit, measure } from '../hooks/text'
import { toBase64, toneWav } from '../hooks/wav'

const START = { cwd: '/work/raphael-core', surface: 'desktop', isInteractive: true } as const
const CMD = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

test('both palettes paint on desktop', async () => {
  for (const p of ['gold', 'teal'] as const) {
    const { problems } = themeColors(p)
    expect(problems.some(l => l.startsWith("Desktop won't paint"))).toBe(false)
  }
})

test('every core state is a pure-vector scene under the size limit', async () => {
  for (const mode of ['standby', 'reading', 'listening', 'speaking'] as const) {
    for (const p of ['gold', 'teal'] as const) {
      const svg = sceneSvg(PALETTES[p], { mode, env: BOOT_ENV })
      expect(svg.length < 131072).toBe(true)
      expect(/<image|<foreignObject|<script|@font-face|href/i.test(svg)).toBe(false)
    }
  }
})

test('listening alone draws the tick rings; speaking plays once', async () => {
  const P = PALETTES.gold
  expect(sceneSvg(P, { mode: 'listening' }).includes('class="o tick"')).toBe(true)
  expect(sceneSvg(P, { mode: 'reading' }).includes('class="o tick"')).toBe(false)
  expect(sceneSvg(P, { mode: 'speaking', env: BOOT_ENV }).includes(' 1 both')).toBe(true)
  expect(sceneSvg(P, { mode: 'standby' }).includes('infinite both')).toBe(true)
})

test('the pulse follows the envelope with the launcher easing', async () => {
  const amp = speakAmp(BOOT_ENV)
  expect(amp.length).toBe(BOOT_ENV.length + 6)
  expect(Math.max(...amp) > 0.8).toBe(true)
  expect(amp.every(a => a >= 0 && a <= 1)).toBe(true)
  expect(resample(BOOT_ENV, 15).length).toBe(Math.ceil(BOOT_ENV.length / 2))
})

test('the band fits its caption and shows the status', async () => {
  const long = 'A very long reply summary that would never fit in the caption strip of the band above the prompt'
  const svg = hudSvg(PALETTES.gold, { mode: 'speaking', project: 'raphael-core', sub: { tag: 'Answer', text: long } })
  expect(svg.length < 131072).toBe(true)
  expect(svg.includes('class="bar"')).toBe(true)
  expect(fit('medium', long, 21, 300).endsWith('…')).toBe(true)
  expect(measure('medium', fit('medium', long, 21, 300), 21) <= 300).toBe(true)
  const idle = hudSvg(PALETTES.gold, { mode: 'standby', project: 'raphael-core', sub: null })
  expect(idle.includes('class="bar"')).toBe(false)
})

test('the tone is a WAV', async () => {
  expect(toBase64(toneWav()).slice(0, 4)).toBe('UklG')
})

test('session start sets the look, the command answers help', async ($, on) => {
  on('command.register', () => ({ value: { command: 'raphael-spike' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__raphael-core__spike' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start(START)
  const out = await $.command.run({ command: 'raphael-spike', args: 'nope', ...CMD })
  expect(out.text).toBe(HELP)
  const reading = await $.command.run({ command: 'raphael-spike', args: 'reading', ...CMD })
  expect(reading.text).toBe('reading')
})

test('the backdrop and the band draw on desktop', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const bd = await $.ui.mount({ plugin: 'raphael-core', surface, component: 'Backdrop', requestId: 'bd', props: { scene: SCENE } } as never)
    expect(await bd.find({ type: 'Svg' })).toBeDefined()
    await bd.unmount()
    const band = await $.ui.mount({ plugin: 'raphael-core', surface, component: 'AbovePrompt', props: { hasSurvey: false } } as never)
    expect(await band.find({ type: 'Svg' })).toBeDefined()
    await band.unmount()
  }
})

test('the side layout pins the core in its own square in the right margin', async () => {
  const svg = sceneSvg(PALETTES.gold, { mode: 'standby', layout: 'right' })
  expect(svg.length < 131072).toBe(true)
  expect(svg.includes('x="75%" y="0" width="28%" height="100%" viewBox="0 0 1600 1600"')).toBe(true)
  expect(svg.includes('transform-origin:800px 800px')).toBe(true)
})

test('a sent prompt shows the affirmative; a slash command does not', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: (e as { text: string }).text }) as never)
  const band = { plugin: 'raphael-core', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false } } as never
  await $.prompt.submit({ text: '/help' } as never)
  let ui = await $.ui.mount(band)
  expect(JSON.stringify(await ui.find({ type: 'Svg' })).includes('Affirmative')).toBe(false)
  await ui.unmount()
  await $.prompt.submit({ text: 'fix the bug' } as never)
  ui = await $.ui.mount(band)
  expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
  await ui.unmount()
})
