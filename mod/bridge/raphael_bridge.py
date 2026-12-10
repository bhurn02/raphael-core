"""Raphael Core TTS bridge: text and a voice in, WAV and an envelope out (ADR-001, ADR-003).

Runs in the Kokoro venv (kokoro_onnx, numpy, soundfile). Japanese goes through
misaki phonemes from a helper in the Japanese venv (ja_phonemes.py).

    python raphael_bridge.py render --model-dir DIR [--ja-python PY] --voice af_heart --out x.wav  < text
    python raphael_bridge.py serve  --model-dir DIR [--ja-python PY] --dir QUEUE [--idle 1800]

render prints one JSON line {"wav", "env", "seconds"}. serve keeps Kokoro loaded and
answers request files: QUEUE/<id>.req.json {"text", "voice"} becomes QUEUE/<id>.wav and
QUEUE/<id>.res.json {"wav", "env", "seconds"} or {"error"}. It writes QUEUE/ready.json
once loaded, refreshed every 2 s as a heartbeat ({"pid", "at"}), and exits after `idle` seconds with no request, or when QUEUE/stop exists.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

SR = 24000
FRAME = 800  # 30 fps at 24 kHz, as the launcher's env.txt
TARGET_RMS = 10 ** (-19 / 20)  # the launcher's takes sit near -19 dB mean
JA_VOICES = ('jf_', 'jm_')


def envelope(a: np.ndarray) -> list[float]:
    """RMS per 800-sample frame over the loudest frame, two decimals (launcher THEME.md)."""
    if len(a) == 0:
        return []
    n = int(np.ceil(len(a) / FRAME))
    padded = np.zeros(n * FRAME, dtype=np.float32)
    padded[: len(a)] = a
    rms = np.sqrt(np.mean(np.square(padded.reshape(n, FRAME)), axis=1))
    peak = float(rms.max()) or 1.0
    return [round(float(v) / peak, 2) for v in rms]


def trim(a: np.ndarray, sr: int = SR) -> np.ndarray:
    """Cuts leading and trailing silence, keeping 30 ms before and 80 ms after (lemo-opuscar tts.py)."""
    if len(a) == 0:
        return a
    nz = np.where(np.abs(a) > np.abs(a).max() * 0.02)[0]
    if len(nz) == 0:
        return a
    return a[max(0, nz[0] - int(0.03 * sr)): nz[-1] + int(0.08 * sr)]


def level(a: np.ndarray) -> np.ndarray:
    """Brings the mean level to about -19 dB, never past a 0.99 peak."""
    rms = float(np.sqrt(np.mean(np.square(a)))) if len(a) else 0.0
    if rms == 0:
        return a
    gain = TARGET_RMS / rms
    peak = float(np.abs(a).max()) * gain
    if peak > 0.99:
        gain *= 0.99 / peak
    return (a * gain).astype(np.float32)


def is_japanese(voice: str) -> bool:
    return voice.startswith(JA_VOICES)


# Persona status prefixes (RAPHAEL_PERSONA.md section 2) and their on'yomi in hiragana.
# A bare kanji prefix can be misread (告 as つげ), so it reaches misaki as hiragana.
JA_PREFIXES = {
    '告': 'こく', '解': 'かい', '是': 'ぜ', '肯定': 'こうてい', '否': 'ひ',
    '了解': 'りょうかい', '了': 'りょう', '報告': 'ほうこく', '警告': 'けいこく',
}


def speakable_ja(text: str) -> str:
    """Swaps a leading persona prefix (kanji then 。) for its hiragana; the 。 pause stays."""
    t = text.lstrip()
    for kanji in sorted(JA_PREFIXES, key=len, reverse=True):
        if t.startswith(kanji + '。'):
            return JA_PREFIXES[kanji] + t[len(kanji):]
    return t


class Phonemizer:
    """The ja_phonemes.py helper, started once and kept for every Japanese line."""

    def __init__(self, python: str) -> None:
        helper = Path(__file__).with_name('ja_phonemes.py')
        env = {**os.environ, 'PYTHONIOENCODING': 'utf-8'}
        self.proc = subprocess.Popen(
            [python, '-u', str(helper)], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL, env=env,
        )

    def __call__(self, text: str) -> str:
        assert self.proc.stdin and self.proc.stdout
        self.proc.stdin.write((text.replace('\n', ' ') + '\n').encode('utf-8'))
        self.proc.stdin.flush()
        reply = json.loads(self.proc.stdout.readline().decode('utf-8') or '{"error": "helper ended"}')
        if 'error' in reply:
            raise RuntimeError(reply['error'])
        return reply['ph']


class Voice:
    def __init__(self, model_dir: str, ja_python: str | None) -> None:
        from kokoro_onnx import Kokoro

        d = Path(model_dir)
        self.kokoro = Kokoro(str(d / 'kokoro-v1.0.onnx'), str(d / 'voices-v1.0.bin'))
        self.ja = Phonemizer(ja_python) if ja_python else None

    def render(self, text: str, voice: str, out: Path) -> dict:
        import soundfile as sf

        if is_japanese(voice):
            if self.ja is None:
                raise RuntimeError('Japanese voice needs --ja-python')
            a, sr = self.kokoro.create(self.ja(speakable_ja(text)), voice=voice, speed=1.0, is_phonemes=True)
        else:
            a, sr = self.kokoro.create(text, voice=voice, speed=1.0, lang='en-us')
        a = level(trim(np.asarray(a, dtype=np.float32), sr))
        out.parent.mkdir(parents=True, exist_ok=True)
        sf.write(str(out), a, sr, subtype='PCM_16')
        return {'wav': str(out), 'env': envelope(a), 'seconds': round(len(a) / sr, 3)}


def answer(queue: Path, req: Path, render, settle: float = 2.0) -> bool:
    """Turns one request file into its WAV and result file (written whole, then renamed).

    The mod writes requests in place, so a file can be seen empty or half written. One that
    does not parse yet and is younger than `settle` seconds is left for the next poll (False).
    """
    rid = req.name[: -len('.req.json')]
    try:
        try:
            ask = json.loads(req.read_text(encoding='utf-8'))
        except (ValueError, OSError):
            try:
                young = time.time() - req.stat().st_mtime < settle
            except OSError:
                young = True
            if young:
                return False
            raise
        result = render(ask['text'], ask['voice'], queue / f'{rid}.wav')
    except Exception as err:
        result = {'error': f'{type(err).__name__}: {err}'}
    tmp = queue / f'{rid}.res.tmp'
    tmp.write_text(json.dumps(result), encoding='utf-8')
    os.replace(tmp, queue / f'{rid}.res.json')
    req.unlink(missing_ok=True)
    return True


def serve(queue: Path, render, idle: float, poll: float = 0.05) -> None:
    queue.mkdir(parents=True, exist_ok=True)
    (queue / 'stop').unlink(missing_ok=True)
    beat_at = 0.0

    def beat() -> None:
        tmp = queue / 'ready.tmp'
        tmp.write_text(json.dumps({'pid': os.getpid(), 'at': time.time()}), encoding='utf-8')
        os.replace(tmp, queue / 'ready.json')

    last = time.monotonic()
    try:
        while time.monotonic() - last < idle and not (queue / 'stop').exists():
            if time.monotonic() - beat_at > 2:
                beat()
                beat_at = time.monotonic()
            reqs = sorted(queue.glob('*.req.json'), key=lambda p: p.stat().st_mtime)
            done = 0
            for req in reqs:
                if answer(queue, req, render):
                    done += 1
                    last = time.monotonic()
            if not done:
                time.sleep(poll)
    finally:
        (queue / 'ready.json').unlink(missing_ok=True)


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog='raphael_bridge')
    ap.add_argument('mode', choices=['render', 'serve'])
    ap.add_argument('--model-dir', required=True)
    ap.add_argument('--ja-python')
    ap.add_argument('--voice', default='af_heart')
    ap.add_argument('--out')
    ap.add_argument('--dir')
    ap.add_argument('--idle', type=float, default=1800)
    args = ap.parse_args(argv)
    voice = Voice(args.model_dir, args.ja_python)
    if args.mode == 'render':
        text = sys.stdin.buffer.read().decode('utf-8').strip()
        print(json.dumps(voice.render(text, args.voice, Path(args.out or 'raphael.wav'))))
    else:
        serve(Path(args.dir), voice.render, args.idle)


if __name__ == '__main__':
    main()
