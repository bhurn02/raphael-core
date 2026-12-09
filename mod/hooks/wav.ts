// A short sine tone as a 16-bit mono PCM WAV, base64, for the audio spike.

export function toneWav(seconds = 0.6, hz = 440, rate = 24000): Uint8Array {
  const samples = Math.round(seconds * rate)
  const bytes = new Uint8Array(44 + samples * 2)
  const view = new DataView(bytes.buffer)
  const text = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i))
  }
  text(0, 'RIFF')
  view.setUint32(4, 36 + samples * 2, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, samples * 2, true)
  const fade = Math.round(rate * 0.02)
  for (let i = 0; i < samples; i++) {
    const edge = Math.min(1, i / fade, (samples - 1 - i) / fade)
    const v = Math.sin((2 * Math.PI * hz * i) / rate) * 0.3 * edge
    view.setInt16(44 + i * 2, Math.round(v * 32767), true)
  }
  return bytes
}

export function toBase64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(s)
}
