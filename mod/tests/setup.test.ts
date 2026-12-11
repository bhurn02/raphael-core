import { expect, test } from 'claude-code/testing'

import { failureLine, setupArgv, stepsIn } from '../hooks/setup'

test('setup runs the shipped script with Kokoro, non-interactive', () => {
  const argv = setupArgv('C:\\Users\\me\\.claude\\plugins\\cache\\raphael-core\\', '')
  expect(argv).toEqual([
    'powershell.exe', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
    '-File', 'C:\\Users\\me\\.claude\\plugins\\cache\\raphael-core\\setup.ps1', '-Kokoro',
  ])
})

test('setup passes the voice folder setting on', () => {
  expect(setupArgv('C:\\mod', 'D:\\voice').slice(-2)).toEqual(['-VoiceDir', 'D:\\voice'])
})

test('setup runs setup.sh on macOS and Linux', () => {
  expect(setupArgv('/Users/me/.claude/plugins/cache/raphael-core/', '')).toEqual([
    'sh', '/Users/me/.claude/plugins/cache/raphael-core/setup.sh', '--kokoro',
  ])
  expect(setupArgv('/home/me/mod', '/data/voice').slice(-2)).toEqual(['--voice-dir', '/data/voice'])
})

test('steps are read from the == lines, even mid-piece', () => {
  expect(stepsIn('   ok: done\r\n\r\n== Kokoro venv (.venv)\r\nCollecting numpy\n== Kokoro model (C:\\v)\n')).toEqual([
    'Kokoro venv (.venv)',
    'Kokoro model (C:\\v)',
  ])
  expect(stepsIn('   ok: nothing here')).toEqual([])
})

test('a failure shows the script message, not the PowerShell frame', () => {
  const out = [
    '== Kokoro voice engine (optional)',
    'Kokoro needs Python 3.12: run winget install Python.Python.3.12, then try again.',
    'At C:\\mod\\setup.ps1:61 char:30',
    '+   if (-not $Interactive) { throw $Otherwise }',
    '    + CategoryInfo          : OperationStopped: (...) [], RuntimeException',
    '    + FullyQualifiedErrorId : Kokoro needs Python 3.12',
  ].join('\r\n')
  expect(failureLine(out)).toBe('Kokoro needs Python 3.12: run winget install Python.Python.3.12, then try again.')
  expect(failureLine('')).toBe('setup failed')
})
