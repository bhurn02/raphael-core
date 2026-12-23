# Raphael Core Decisions (index)

**Updated:** 2026-12-24 09:17:00 (ADR-018 persona)
**Read when:** before changing behavior, structure or a rule; before starting a batch (search the Status column for `queued`).
**Detail:** one file per decision in `decisions/`. Open only the rows the task touches.

**Status vocabulary:** `proposed` · `accepted` (in force, nothing pending) · `queued` (accepted, not built; Target names the batch or backlog id, and the row is listed in `00-index.md` "Now") · `built <commit>` · `superseded by ADR-NNN` · `rejected`.

| ADR | Date | Title | Status | Target |
|---|---|---|---|---|
| [ADR-001](decisions/ADR-001-mod-plus-python-bridge.md) | 2026-12-09 | Build as a Claude mod plus a Python TTS bridge | accepted | |
| [ADR-002](decisions/ADR-002-reuse-launcher-no-redesign.md) | 2026-12-09 | Reuse the launcher's look and voice; no redesign | accepted | |
| [ADR-003](decisions/ADR-003-local-kokoro-venvs.md) | 2026-12-09 | Local Kokoro from the existing venvs, paths as settings | accepted | |
| [ADR-004](decisions/ADR-004-japanese-default-english-subtitles.md) | 2026-12-09 | Japanese voice by default with English subtitles | accepted | |
| [ADR-005](decisions/ADR-005-glossary-first-haiku-fallback.md) | 2026-12-09 | Glossary first, cheapest model for the rest | accepted | |
| [ADR-006](decisions/ADR-006-core-in-backdrop-pane-fallback.md) | 2026-12-09 | Voice Core in a full-window backdrop, pane as fallback | accepted | |
| [ADR-007](decisions/ADR-007-mic-through-dictation.md) | 2026-12-09 | Microphone through the app's dictation | accepted | |
| [ADR-008](decisions/ADR-008-terminal-core-row.md) | 2026-12-09 | Terminal gets a simple core row and a per-OS player | accepted | |
| [ADR-009](decisions/ADR-009-state-map-replaces-user-journey.md) | 2026-12-09 | PRD state map replaces the user journey | accepted | |
| [ADR-010](decisions/ADR-010-original-art-and-voice.md) | 2026-12-09 | Original art and voice only | accepted | |
| [ADR-011](decisions/ADR-011-audio-through-os-player.md) | 2026-12-09 | Audio through a per-OS player on every surface | built 349162b | |
| [ADR-012](decisions/ADR-012-backdrop-pulse-by-css-keyframes.md) | 2026-12-09 | Backdrop pulse baked into CSS keyframes, not timed redraws | built 3e46642 | |
| [ADR-013](decisions/ADR-013-listening-state-on-desktop.md) | 2026-12-09 | READING with an affirmative on send; LISTENING only with the mic | accepted | |
| [ADR-014](decisions/ADR-014-hud-band-outlined-fonts.md) | 2026-12-09 | HUD in the band above the prompt, text as outlined launcher fonts | built 3e46642 | |
| [ADR-015](decisions/ADR-015-core-in-right-margin.md) | 2026-12-09 | The core sits in the right margin of the backdrop | built 3e46642 | |
| [ADR-016](decisions/ADR-016-warm-bridge-inside-the-mod.md) | 2026-12-09 | A warm voice bridge that ships inside the mod | built 349162b | |
| [ADR-017](decisions/ADR-017-official-name-raphael.md) | 2026-12-09 | The official English name is RAPHAEL | accepted | |
| [ADR-018](decisions/ADR-018-voice-follows-persona.md) | 2026-12-10 | Voice follows the persona; launcher lines as a switchable pack | built f5ea9c1 | |
| [ADR-019](decisions/ADR-019-english-subtitles-timed-by-player.md) | 2026-12-10 | Subtitles are the English of the line heard, timed by the player | built 978c942 | |
| [ADR-020](decisions/ADR-020-tier-option.md) | 2026-12-10 | Skill Tier setting (Great Sage or Raphael) replaces Palette, sets colors and voice lines | built 81094f6 | Phase 4B |
| [ADR-021](decisions/ADR-021-bridge-lives-with-its-sessions.md) | 2026-12-10 | The voice bridge lives only while a session uses it; one per queue | built d1fcaa1 | |
| [ADR-022](decisions/ADR-022-setup-script-and-install-path.md) | 2026-12-11 | One-command voice engine setup; env var install now, marketplace after Phase 5 | built 9bd787d | marketplace part: ADR-023 |
| [ADR-023](decisions/ADR-023-marketplace-launch-and-raphael-setup.md) | 2026-12-11 | Marketplace install now, voice engine through `/raphael setup`, `setup.sh` for macOS and Linux | accepted | done |
| [ADR-024](decisions/ADR-024-master-switch.md) | 2026-12-24 | Master switch: `/raphael on`, `/raphael off` and a panel setting for the whole mod | accepted | done |
