import { expect, test } from 'claude-code/testing'

import { coreSvg, SCENE } from '../hooks/backdrop'
import { BOOT_ENV, resample } from '../hooks/envelope'
import { HELP } from '../hooks/register'
import { toBase64, toneWav } from '../hooks/wav'

test('the tone is a 16-bit mono WAV of the right length', async () => {
  const wav = toneWav(0.6, 440, 24000)
  const head = String.fromCharCode(...wav.subarray(0, 4), ...wav.subarray(8, 12))
  expect(head).toBe('RIFFWAVE')
  expect(wav.length).toBe(44 + 14400 * 2)
  expect(toBase64(wav).slice(0, 4)).toBe('UklG')
})

test('the envelope keeps its length in time at 15 and 30 fps', async () => {
  expect(resample(BOOT_ENV, 30).length).toBe(BOOT_ENV.length)
  expect(resample(BOOT_ENV, 15).length).toBe(Math.ceil(BOOT_ENV.length / 2))
})

test('the core scene is pure vector, short, and grows with the level', async () => {
  const still = coreSvg(0)
  expect(still.length < 131072).toBe(true)
  expect(still.includes('<image')).toBe(false)
  expect(coreSvg(1) === still).toBe(false)
})

test('an unknown subcommand answers the help text', async ($, on) => {
  on('command.register', () => ({ value: { command: 'rafael-spike' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const out = await $.command.run({ command: 'rafael-spike', args: 'nope', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  expect(out.text).toBe(HELP)
  const none = await $.command.run({ command: 'rafael-spike', args: 'origins', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  expect(none.text?.startsWith('Origins: none yet')).toBe(true)
})

test('the backdrop draws the core on desktop and mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'rafael-core',
      surface,
      component: 'Backdrop',
      requestId: 'bd',
      props: { scene: SCENE },
    } as never)
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})
