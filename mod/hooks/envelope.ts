// The launcher's boot envelope: RMS per 800-sample frame at 24 kHz (30 fps),
// over the clip peak (rafael-launcher app/assets/voice/env.txt).
export const BOOT_ENV = [
  0.02, 0.04, 0.06, 0.26, 0.9, 0.38, 0.08, 0.05, 0.4, 1.0, 1.0, 0.85, 0.55,
  0.53, 0.81, 0.96, 0.92, 0.87, 0.82, 0.62, 0.45, 0.37, 0.31, 0.28, 0.26, 0.3,
  0.32, 0.1, 0.01, 0.0, 0.0, 0.0, 0.0, 0.18, 0.59, 0.98, 1.0, 0.8, 0.15, 0.13,
  0.24, 0.91, 0.87, 0.87, 0.58, 0.18, 0.86, 0.62, 0.37, 0.3, 0.16, 0.11, 0.03,
  0.0, 0.09, 0.04, 0.01, 0.0, 0.0,
]

/** Resamples a 30 fps envelope to `fps`, keeping the clip's length in time. */
export function resample(env: readonly number[], fps: number): number[] {
  const step = 30 / fps
  const out: number[] = []
  for (let t = 0; t < env.length; t += step) {
    const i = Math.floor(t)
    const a = env[i] ?? 0
    const b = env[i + 1] ?? a
    out.push(a + (b - a) * (t - i))
  }
  return out
}
