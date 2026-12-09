# ADR-011: Audio through a per-OS player on every surface

**Date:** 2026-12-09 22:19:02 · **Status:** accepted

- **Context:** Phase 1.2 spike in the Windows desktop app (Claude Code 2.1.330). `$.audio.play` with `{ asset: 'assets/voice/boot.ogg' }` and with a base64 WAV both resolved without error, but a Windows audio-session peak meter showed every process silent. The same meter showed 0.32 for a PowerShell `SoundPlayer` and 0.300 (the tone's exact amplitude) for the mod's own `$.process.run` of `powershell.exe` playing the WAV from stdin (exit 0, 1033 ms for a 0.6 s tone). Detail in `log/2026-12.md`.
- **Decision:** The mod never relies on `$.audio.play` for speech. It plays every clip through a per-OS player started with `$.process` (ADR-008's player, now on the desktop too): Windows `powershell.exe` with `Media.SoundPlayer` on WAV bytes or a WAV path; macOS `afplay`; Linux `paplay` or `aplay`. A resolved `$.audio.play` is not proof of sound.
- **Rejected:** `$.audio.play` on Windows (silent in this build); waiting for an app fix (blocks the core feature).
- **Consequences:** `SoundPlayer` plays PCM WAV only, so the glossary clips ship as WAV (converted from the launcher's OGG when copied) and the bridge writes WAV. Plan task 5.2 (`mod/hooks/player.ts`) moves forward into Phase 3. Playback is a child process, so a new prompt cuts speech by killing it (`$.process.spawn`). Re-test `$.audio.play` after app updates; if it starts sounding on Windows, the player can fall back to it.
