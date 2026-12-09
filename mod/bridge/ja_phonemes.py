"""Japanese text to Kokoro phonemes with misaki JAG2P (launcher ADR-010), as a helper.

Runs in the Japanese venv. Reads one line of text per request on stdin and
answers one JSON line {"ph": "..."} on stdout. pyopenjtalk-plus prints an ONNX
Runtime warning on import; it is kept off stdout so the protocol stays clean.
"""
import contextlib
import io
import json
import sys


def main() -> None:
    with contextlib.redirect_stdout(io.StringIO()) as noise:
        from misaki import ja

        g2p = ja.JAG2P()
    if noise.getvalue():
        sys.stderr.write(noise.getvalue())
    out = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', line_buffering=True)
    for line in io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8'):
        text = line.strip()
        try:
            ph, _ = g2p(text) if text else ('', None)
            out.write(json.dumps({'ph': ph}, ensure_ascii=False) + '\n')
        except Exception as err:  # one bad line must not end the helper
            out.write(json.dumps({'error': str(err)}) + '\n')


if __name__ == '__main__':
    main()
