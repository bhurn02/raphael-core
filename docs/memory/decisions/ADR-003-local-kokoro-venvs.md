# ADR-003: Local Kokoro from the existing venvs, paths as settings

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** Kokoro runs from `C:\Users\Bhurn\lemo-opuscar\.venv` (Python 3.12.3, `kokoro_onnx`, model in `core\tts\`). The Japanese packages (`misaki`, `pyopenjtalk-plus`, `fugashi`, `unidic-lite`, `jaconv`, `mojimoji`) live in a separate 3.12.3 venv in an old session's temp scratchpad (`javenv`, 2026-12-08). Launcher ADR-010 rejected cloud TTS.
- **Decision:** Use both venvs as they are; Phase 0 rebuilds `javenv` at a durable path beside the Kokoro venv from its own package list. The bridge reads both paths from settings, so other machines point at their own.
- **Rejected:** Reinstalling from scratch (the working venv exists); edge-tts or another cloud voice (online, redistribution terms unclear).
- **Consequences:** Setup on a new machine is manual and documented in the README (Phase 6).
