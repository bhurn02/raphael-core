"""Bridge tests: pure functions and the file protocol, no Kokoro needed.

Runs under pytest or `python -m unittest` (the gate's pytest when present).
"""
import json
import os
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import raphael_bridge as rb  # noqa: E402


class Envelope(unittest.TestCase):
    def test_frames_at_30_fps_over_peak(self):
        a = np.concatenate([np.zeros(800), np.full(800, 0.5), np.full(800, 0.25)]).astype(np.float32)
        self.assertEqual(rb.envelope(a), [0.0, 1.0, 0.5])

    def test_partial_last_frame_counts(self):
        self.assertEqual(len(rb.envelope(np.ones(801, dtype=np.float32))), 2)

    def test_empty(self):
        self.assertEqual(rb.envelope(np.zeros(0, dtype=np.float32)), [])


class Shape(unittest.TestCase):
    def test_trim_keeps_pads(self):
        a = np.concatenate([np.zeros(24000), np.ones(2400), np.zeros(24000)]).astype(np.float32)
        t = rb.trim(a)
        self.assertEqual(len(t), 2400 + int(0.03 * 24000) + int(0.08 * 24000) - 1)

    def test_level_hits_target_or_peak_cap(self):
        a = (np.sin(np.linspace(0, 200, 24000)) * 0.01).astype(np.float32)
        out = rb.level(a)
        rms = float(np.sqrt(np.mean(np.square(out))))
        self.assertTrue(abs(rms - rb.TARGET_RMS) < 1e-3 or np.abs(out).max() <= 0.99 + 1e-6)
        self.assertLessEqual(float(np.abs(out).max()), 0.99 + 1e-6)

    def test_japanese_voices(self):
        self.assertTrue(rb.is_japanese('jf_alpha'))
        self.assertFalse(rb.is_japanese('af_heart'))


class Protocol(unittest.TestCase):
    def test_request_becomes_result_and_errors_are_answered(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)

            def render(text, voice, out):
                if text == 'boom':
                    raise ValueError('bad line')
                return {'wav': str(out), 'env': [0.5], 'seconds': 0.1, 'voice': voice}

            t = threading.Thread(target=rb.serve, args=(q, render, 5.0, 0.01), daemon=True)
            t.start()
            for _ in range(200):
                if (q / 'ready.json').exists():
                    break
                time.sleep(0.01)
            (q / 'a.req.json').write_text(json.dumps({'text': 'hello', 'voice': 'af_heart'}))
            (q / 'b.req.json').write_text(json.dumps({'text': 'boom', 'voice': 'af_heart'}))
            for _ in range(300):
                if (q / 'a.res.json').exists() and (q / 'b.res.json').exists():
                    break
                time.sleep(0.01)
            a = json.loads((q / 'a.res.json').read_text())
            b = json.loads((q / 'b.res.json').read_text())
            self.assertEqual(a['voice'], 'af_heart')
            self.assertTrue(a['wav'].endswith('a.wav'))
            self.assertIn('bad line', b['error'])
            self.assertFalse((q / 'a.req.json').exists())
            (q / 'stop').write_text('')
            t.join(2)
            self.assertFalse(t.is_alive())
            self.assertFalse((q / 'ready.json').exists())

    def test_half_written_request_waits_then_answers(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            req = q / 'c.req.json'
            req.write_text('')
            render = lambda text, voice, out: {'wav': str(out), 'env': [], 'seconds': 0.0, 'text': text}
            self.assertFalse(rb.answer(q, req, render))
            self.assertFalse((q / 'c.res.json').exists())
            self.assertTrue(req.exists())
            req.write_text(json.dumps({'text': 'hi', 'voice': 'af_heart'}))
            self.assertTrue(rb.answer(q, req, render))
            self.assertEqual(json.loads((q / 'c.res.json').read_text())['text'], 'hi')

    def test_request_that_never_parses_is_answered_with_an_error(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            req = q / 'd.req.json'
            req.write_text('{')
            self.assertTrue(rb.answer(q, req, lambda *a: {}, settle=0.0))
            self.assertIn('JSONDecodeError', json.loads((q / 'd.res.json').read_text())['error'])


def dead_pid() -> int:
    import subprocess

    proc = subprocess.Popen([sys.executable, '-c', 'pass'])
    proc.wait()
    return proc.pid


class OneBridge(unittest.TestCase):
    def test_second_claim_fails_while_owner_lives(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            self.assertTrue(rb.claim(q))
            self.assertTrue(rb.claim(q))  # the owner again
            self.assertFalse(rb.claim(q, pid=dead_pid()))
            rb.release(q)
            self.assertFalse((q / 'owner.json').exists())

    def test_dead_owner_is_taken_over(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            (q / 'owner.json').write_text(json.dumps({'pid': dead_pid()}))
            self.assertTrue(rb.claim(q))
            self.assertEqual(json.loads((q / 'owner.json').read_text())['pid'], os.getpid())

    def test_pid_alive(self):
        self.assertTrue(rb.pid_alive(os.getpid()))
        self.assertFalse(rb.pid_alive(dead_pid()))
        self.assertFalse(rb.pid_alive(0))


class Clients(unittest.TestCase):
    def test_dead_client_is_dropped(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            (q / 'clients').mkdir()
            (q / 'clients' / 'live.json').write_text(json.dumps({'pid': os.getpid()}))
            (q / 'clients' / 'gone.json').write_text(json.dumps({'pid': dead_pid()}))
            self.assertEqual(rb.live_clients(q), 1)
            self.assertFalse((q / 'clients' / 'gone.json').exists())

    def test_left_client_is_dropped(self):
        # An engine without $.fs.remove marks a session that ended with pid -1.
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            (q / 'clients').mkdir()
            (q / 'clients' / 'left.json').write_text(json.dumps({'pid': -1}))
            self.assertEqual(rb.live_clients(q), 0)
            self.assertFalse((q / 'clients' / 'left.json').exists())

    def test_serve_exits_when_no_client_is_left(self):
        with tempfile.TemporaryDirectory() as d:
            q = Path(d)
            t = threading.Thread(target=rb.serve, args=(q, lambda *a: {}, 60.0, 0.01, 0.01, 0.0), daemon=True)
            t.start()
            t.join(5)
            self.assertFalse(t.is_alive())
            self.assertFalse((q / 'ready.json').exists())


class SpeakableJa(unittest.TestCase):
    def test_prefix_becomes_hiragana(self):
        self.assertEqual(rb.speakable_ja('告。完了しました。'), 'こく。完了しました。')
        self.assertEqual(rb.speakable_ja('了解。'), 'りょうかい。')

    def test_kanji_inside_a_line_stays(self):
        self.assertEqual(rb.speakable_ja('了解しました。'), '了解しました。')
        self.assertEqual(rb.speakable_ja('報告書です。'), '報告書です。')


if __name__ == '__main__':
    unittest.main()
