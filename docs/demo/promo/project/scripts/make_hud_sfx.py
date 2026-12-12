"""Original HUD sounds for the promo, made in code (no samples): boot-up and the system chime.

Run with the Kokoro venv's Python (numpy + soundfile):
    python scripts/make_hud_sfx.py public/audio/sfx
Deterministic: a fixed seed, so every run writes the same files.
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
rng = np.random.default_rng(7)


def t_of(seconds: float) -> np.ndarray:
    return np.arange(int(SR * seconds)) / SR


def env_ad(t: np.ndarray, attack: float, decay: float) -> np.ndarray:
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay)


def bell(f: float, t: np.ndarray, decay: float) -> np.ndarray:
    """Glassy partials (1, 2.76, 5.4) with faster decay up high."""
    return (
        np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
        + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (decay * 0.45))
        + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / (decay * 0.2))
    )


def reverb(x: np.ndarray, mix: float = 0.3, seconds: float = 1.2) -> np.ndarray:
    """A small comb + allpass room; enough to give a HUD 'space' without wash."""
    x = np.copy(x)
    fade = int(SR * 0.04)
    x[-fade:] *= np.linspace(1, 0, fade)  # no click where the dry signal ends
    out = np.copy(x)
    n = len(x)
    pad = np.zeros(n + int(SR * seconds))
    pad[:n] = x
    wet = np.zeros_like(pad)
    for delay_ms, gain in ((29.7, 0.78), (37.1, 0.75), (41.1, 0.72), (43.7, 0.7)):
        d = int(SR * delay_ms / 1000)
        buf = np.copy(pad)
        for i in range(d, len(buf)):
            buf[i] += gain * buf[i - d]
        wet += buf
    wet /= 4
    for delay_ms, g in ((5.0, 0.7), (1.7, 0.7)):
        d = int(SR * delay_ms / 1000)
        y = np.zeros_like(wet)
        for i in range(len(wet)):
            xi = wet[i]
            yd = y[i - d] if i >= d else 0.0
            xd = wet[i - d] if i >= d else 0.0
            y[i] = -g * xi + xd + g * yd
        wet = y
    full = np.zeros(len(pad))
    full[:n] = out * (1 - mix)
    full += wet * mix
    tail = int(SR * 0.25)
    full[-tail:] *= np.linspace(1, 0, tail) ** 2  # the room fades out instead of stopping
    return full


def stereo(m: np.ndarray, width_ms: float = 0.6) -> np.ndarray:
    d = int(SR * width_ms / 1000)
    r = np.concatenate([np.zeros(d), m[: len(m) - d]])
    return np.stack([m, r], axis=1)


def norm(x: np.ndarray, peak_db: float) -> np.ndarray:
    p = np.max(np.abs(x)) or 1.0
    return x / p * (10 ** (peak_db / 20))


def hud_boot() -> np.ndarray:
    dur = 1.7
    t = t_of(dur)
    # sub hum swelling in
    hum = 0.4 * (0.5 * np.sin(2 * np.pi * 55 * t) + 0.25 * np.sin(2 * np.pi * 110 * t)) * np.clip(t / 0.6, 0, 1) * np.exp(-np.maximum(t - 1.0, 0) / 0.35)
    # detuned power sweep 180 to 1600 Hz, exponential, over 0.95 s
    sweep_t = np.clip(t / 0.95, 0, 1)
    f = 180 * (1600 / 180) ** sweep_t
    phase = 2 * np.pi * np.cumsum(f) / SR
    sweep = (np.sin(phase) + 0.6 * np.sin(phase * 1.006)) * (sweep_t ** 1.6) * (t < 1.0) * 0.32
    # data chirps, denser toward the lock
    chirps = np.zeros_like(t)
    times = np.sort(0.12 + 0.86 * (1 - np.sqrt(1 - rng.random(26))))
    for k, t0 in enumerate(times):
        fr = rng.uniform(1900, 5200)
        L = rng.uniform(0.012, 0.03)
        i0 = int(t0 * SR)
        tt = np.arange(int(L * SR)) / SR
        blip = (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * fr * 3 * tt)) * np.hanning(len(tt))
        chirps[i0 : i0 + len(tt)] += blip * (0.1 + 0.12 * k / len(times))
    # lock-on stab at 1.0 s: A5 + E6 + A6, bell timbre
    stab = np.zeros_like(t)
    i0 = int(1.0 * SR)
    ts = t[: len(t) - i0]
    for fq, g in ((880.0, 0.5), (1318.5, 0.38), (1760.0, 0.3)):
        stab[i0:] += g * bell(fq, ts, 0.42)
    stab[i0 : i0 + 240] += np.linspace(0.6, 0, 240) * rng.uniform(-1, 1, 240)  # transient click
    x = hum + sweep + chirps + 0.55 * stab
    return norm(stereo(reverb(x, 0.28, 1.0)), -3.0)


def chime(notes: tuple[float, ...], gap: float, decay: float) -> np.ndarray:
    dur = gap * len(notes) + decay * 3
    t = t_of(dur)
    x = np.zeros_like(t)
    for k, fq in enumerate(notes):
        i0 = int(k * gap * SR)
        ts = t[: len(t) - i0]
        x[i0:] += bell(fq, ts, decay) * env_ad(ts, 0.002, 10)
        x[i0 : i0 + 96] += np.linspace(0.25, 0, 96) * rng.uniform(-1, 1, 96)
    return norm(stereo(reverb(x, 0.32, 0.9)), -4.0)


if __name__ == "__main__":
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/audio/sfx")
    out.mkdir(parents=True, exist_ok=True)
    sf.write(out / "hud_boot.wav", hud_boot().astype(np.float32), SR, subtype="PCM_16")
    # System window chime before a spoken line: E6 then B6
    sf.write(out / "prompt_chime.wav", chime((1318.5, 1975.5), 0.075, 0.28).astype(np.float32), SR, subtype="PCM_16")
    # Softer single ping before a work cue: B6
    sf.write(out / "prompt_soft.wav", (chime((1975.5,), 0.05, 0.18) * 0.6).astype(np.float32), SR, subtype="PCM_16")
    for f in ("hud_boot", "prompt_chime", "prompt_soft"):
        d, sr = sf.read(out / f"{f}.wav")
        print(f, round(len(d) / sr, 2), "s", round(20 * np.log10(np.max(np.abs(d)) + 1e-9), 1), "dB")
