# Rafael Core Current Sprint

**Updated:** 2026-12-09 21:58:02
**Branch:** main
**Read when:** at session start and before any change. Batch detail lives in `log/`; closed history in `archive/`.

---

## Active: Phase 0, Scaffold and Tooling

- [x] PRD drafted and locked (2026-12-09)
- [x] User journey replaced by PRD section 6.4 (ADR-009, owner approved 2026-12-09)
- [x] Delivery plan and ADR-001 to ADR-010 approved (2026-12-09 21:41:32)
- [x] ICM scaffold committed
- [x] graphify and code-review-graph initialized
- [x] Japanese venv rebuilt at a durable path (plan task 0.3, [log](log/2026-12.md))

## Next: Phase 1, Spike (audio on Windows, backdrop pulse, dictation)

## project-studio

- **Started:** 2026-12-09 21:15:42
- **Mode / track:** new-project / n/a
- **Stack:** Claude mod (TypeScript hooks module) + Python Kokoro bridge
- **Scope:** PRD, delivery plan, ADRs, ICM scaffold, graph tooling
- **Binding constraints:** reuse launcher assets, no redesign (ADR-002); Windows 11 first, cross-platform
- **User journey:** none; U1 and U2 replaced on purpose by PRD section 6.4, owner approved 2026-12-09 (one user, no menus, no routes; ADR-009)
- **Test data:** n/a (no app yet)
- **impeccable initialized:** no
- **Mockups:** off
- **Companions:** found brainstorming, writing-plans, graphify, frontend-design; fallback: PRD and plan written inline from the intake answers (brainstorming, writing-plans not invoked)

- **Routed in:** none

| Batch | Status | Commit | Notes |
|---|---|---|---|
| N1 | done | | PRD locked 2026-12-09 |
| U1 | skipped | | replaced by PRD 6.4 (ADR-009) |
| U2 | skipped | | replaced by PRD 6.4 (ADR-009) |
| N2 | done | | plan and ADR-001 to ADR-010 approved |
| N3 | done | 7d28df7 | ICM scaffold, icm_check current |
| N4 | done | 7d28df7 | graphs built (0 nodes, no code yet); MCP registration not run |
| N5 | done | 8621bba | handoff: next is Phase 0.3 then the Phase 1 spike |

## Open items

- Audio playback in the Windows desktop app untested (PRD open question 3, plan 1.2)
- Backdrop pulse smoothness (PRD open question 4, plan 1.3)
- Dictation vs typing in `prompt.change` (PRD open question 5, plan 1.4)
- pyopenjtalk-plus prints an ONNX Runtime warning to stdout on import; the Phase 2 bridge must keep stdout clean ([log](log/2026-12.md))

## Guardrails

- Follow `docs/memory/03-rules.md`.
