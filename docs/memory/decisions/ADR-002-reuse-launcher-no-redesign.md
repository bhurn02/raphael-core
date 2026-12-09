# ADR-002: Reuse the launcher's look and voice; no redesign

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** Most assets already exist in `C:\System\rafael-launcher`: `THEME.md`, `design/tokens.json`, `web/voice-core/voice-core.js`, fonts and voice clips in `app/assets/` (owner, 2026-12-09).
- **Decision:** Palette, type, core geometry, voice lines, clips and envelopes are copied from the launcher. A component the launcher lacks is built with the skills the launcher used: lemo-opuscar hologram-hud, `url-to-motion-design`, video-shotcraft motion references, `frontend-design` (launcher `docs/rafael-hub/04-launch-plan.md`, Credits).
- **Rejected:** A fresh visual direction for Claude (inconsistent with the TV, more work).
- **Consequences:** Launcher changes may need to be copied over; the launcher stays the source of truth for the look.
