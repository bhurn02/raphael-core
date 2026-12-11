# Raphael Core Backlog (Future Phases)

**Updated:** 2026-12-11 10:30:00
**Priority flags:** Green = Core · Yellow = Post-Core · Red = Nice-to-Have

---

| ID | Item | Priority | Source |
|---|---|---|---|
| BL-VOICE-001 | Always-listening helper: local speech-to-text, core reacts to the owner's voice level | Yellow | PRD section 10, ADR-007 |
| BL-VOICE-002 | More recorded glossary lines for common Claude replies | Yellow | ADR-005 |
| BL-VOICE-003 | LISTENING from Claude's mic toggle, once the mod API exposes it (re-test each app update) | Green | ADR-013 |
| BL-UI-002 | Optional quiet mode: while Claude works, replace the step rows with one RAPHAEL card showing the core state (idea from the effortless textless mod; must not fight it when both are on) | Yellow | owner, 2026-12-09 |
| BL-VOICE-004 | Adopt `RAPHAEL_PERSONA.md`: summary tags add Negative and Understood; Japanese prefixes (告 解 是 否) in hiragana or verified phonemes before Kokoro; summary returns a detailed caption and a shorter spoken line | Green | owner, 2026-12-09; built in Phase 4A (f5ea9c1, ADR-018) |
| BL-UI-001 | Editor (VS Code) surface beyond the terminal row | Red | PRD section 4 non-goals |
| BL-UI-002 | Flightdeck-style session HUD (model, effort, context, usage, permission gate, session log) restyled in Raphael colors beside the Voice Core; parked 2026-12-09 until the core is seen | Yellow | owner, 2026-12-09 (Flightdeck screenshot) |
| BL-REL-001 | Public release decision and launch | Red | PRD section 8 |
| BL-REL-002 | Marketplace install: `.claude-plugin/marketplace.json`, README install line, public or private repo choice, secrets scan | Yellow | owner, 2026-12-11; ADR-022, after Phase 5 |
