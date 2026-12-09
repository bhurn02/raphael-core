# ADR-001: Build as a Claude mod plus a Python TTS bridge

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** The owner wants Raphael inside Claude: a theme, the Voice Core and spoken replies (PRD sections 1, 4). Claude mods can theme the app, draw a backdrop, pane and terminal row, react to `turn.complete` and `prompt.submit`, run processes and play audio (mod API types, build 2.1.330). Kokoro is Python.
- **Decision:** A hooks module in `mod/` (TypeScript, `register.tsx`) owns the look, state and playback; a Python script in `bridge/` turns text plus a voice into WAV plus an envelope, run through `$.process.run`.
- **Rejected:** A separate desktop app or overlay window (would not live inside Claude's UI); Kokoro in JavaScript or ONNX inside the mod (mods have no Node or file system of their own).
- **Consequences:** Two languages to test. The bridge needs a Python 3.12 venv on each machine.
