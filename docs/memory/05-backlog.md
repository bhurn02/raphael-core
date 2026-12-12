# Raphael Core Backlog (Future Phases)

**Updated:** 2026-12-12 18:20:00
**Priority flags:** Green = Core · Yellow = Post-Core · Red = Nice-to-Have

---

| ID | Item | Priority | Source |
|---|---|---|---|
| BL-VOICE-001 | Always-listening helper: local speech-to-text, core reacts to the owner's voice level | Yellow | PRD section 10, ADR-007 |
| BL-VOICE-002 | More recorded glossary lines for common Claude replies | Yellow | ADR-005 |
| BL-VOICE-003 | LISTENING from Claude's mic toggle, once the mod API exposes it (re-test each app update) | Green | ADR-013 |
| BL-UI-003 | Optional quiet mode: while Claude works, replace the step rows with one RAPHAEL card showing the core state (idea from the effortless textless mod; must not fight it when both are on) | Yellow | owner, 2026-12-09 |
| BL-VOICE-004 | Adopt `RAPHAEL_PERSONA.md`: summary tags add Negative and Understood; Japanese prefixes (告 解 是 否) in hiragana or verified phonemes before Kokoro; summary returns a detailed caption and a shorter spoken line | Green | owner, 2026-12-09; built in Phase 4A (f5ea9c1, ADR-018) |
| BL-UI-001 | Editor (VS Code) surface beyond the terminal row | Red | PRD section 4 non-goals |
| BL-UI-002 | Flightdeck features replicated in Raphael: HUD options (model, effort, context, usage, permission checks, subagents, turn receipt, session log) in Raphael colors, each switchable; after Phase 5 | Green | owner, 2026-12-09 (Flightdeck screenshot); 2026-12-12 roadmap |
| BL-SUITE-001 | All-in-one plugin: replicate effortless (effort per prompt), cache-tax and prompt-cache-control (keep-warm during breaks, cache meter, TTL countdown, Clear with handoff) inside Raphael, spoken as Warning or Notice; one ADR and spec per feature; originals are MIT, credited | Green | owner, 2026-12-12 |
| BL-REL-001 | Public launch: repo set public by the owner 2026-12-12; positioning, release and promotion next, before Phase 5 Terminal | Green | PRD section 8; owner, 2026-12-12 |
| BL-REL-002 | Marketplace install | Done | built 2026-12-11 (ADR-023); clean-machine install passed on the personal laptop 2026-12-12; open: a macOS or Linux run |
