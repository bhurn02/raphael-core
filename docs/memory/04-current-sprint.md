# Raphael Core Current Sprint

**Updated:** 2026-12-10 14:23:23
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

## Active: Phase 1, Spike

- [x] 1.1 to 1.4 spike run in the desktop app ([log](log/2026-12.md)): audio through a per-OS player (ADR-011), pulse by CSS keyframes in the backdrop (ADR-012), no `prompt.change` on the desktop; owner chose READING with an affirmative on send, LISTENING only with the mic (ADR-013)

## Active: Phase 2, Look

- [x] 2.1 to 2.3 look ([log](log/2026-12.md)): launcher theme colors (gold, teal), Voice Core ported from the artboard with keyframe pulse, core in the right margin (ADR-015), HUD band with outlined fonts (ADR-014)

## Active: Phase 3, Voice

- [x] 3.1 to 3.6 voice ([log](log/2026-12.md)): warm Kokoro bridge inside the mod (ADR-016), launcher clips as WAV with `ack` / `ack_ja` cut from `analysis` (Whisper-checked), Haiku summary, reply flow, boot line, per-OS player (ADR-011)

## Active: Phase 4, Settings

- [x] 4.1 to 4.2 settings ([log](log/2026-12.md)): voice, Call me Sensei, motion, palette, core side and voice folder in `$.store`, applied at once; `/raphael` and a RAPHAEL // CONFIG pane
- [x] 4.2b settings moved from the docked pane into Raphael's band: a cog beside the HUD and `/raphael` open them in place ([log](log/2026-12.md))
- [ ] Settings in the app: cog and band panel checked by the owner 2026-12-10; palette teal, side left, motion off still to try

## Next: Phase 4B, persona lines round 2

- [ ] 4B.1 to 4B.6 planned in `02-delivery-plan.md` (cue endings, result clips, task send line, usage warning, neutral boot, tier states)
- [ ] 4B.3 send line for coding tasks (owner: tasks only): keyword check and lines in; clips `task_ack*` not rendered yet, so the bare send line plays ([log](log/2026-12.md))
- Owner answers 2026-12-10: keep "Input not recognized" (for the mic); keep the address in the send line; English voice says Master (to build); Great Sage stays teal (4B.6 tier color closed); 4B.2 push line and 4B.5 neutral boot wait on a plain-English explanation

## Done: Phase 4A, Persona

- [x] Spec, ADR-018 and plan tasks 4A.1 to 4A.5 written; launcher pack saved ([log](log/2026-12.md))

- [x] 4A.4 bridge swaps kanji prefixes for hiragana before misaki ([log](log/2026-12.md)); its unittests still to add
- [x] 4A.3 persona tags, caption and spoken split, prefix added by the mod ([log](log/2026-12.md))
- [x] 4A.1 voice packs (`pack`), `cues` and `address` (先生 or 陛下) settings; one address per turn ([log](log/2026-12.md))
- [x] 4A.2 persona clips rendered and Whisper-checked, 先生 and 陛下 takes ([log](log/2026-12.md)); owner ear check open
- [x] 4A.5 work cues on `tool.call` during READING, throttled, `cues` setting ([log](log/2026-12.md)); seen live once the mod reloads
- [ ] Owner ear check of the persona clips; usage-limit warning waits for a readable usage value (spec section 6)

## Next: Phase 5, Terminal

## Early: Phase 6

- [x] 6.1 setup guide written in `README.md` ([log](log/2026-12.md)); its check (followed on a clean venv) is open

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

- **FIRST FIX next session (owner):** the voice engines keep running after Claude or raphael-core is closed, until 30 min idle. Make them stop when the app closes or the mod is turned off (session end hook, parent-process check in the bridge), run only one at a time, idle out sooner and poll slower when idle. Measured: two bridges, about 1 GB ([log](log/2026-12.md))
- Owner answers 2026-12-10 (ADR-020, queued): Tier setting Great Sage or Raphael sets palette and voice (boot per tier); send word Great Sage "Affirmative", Raphael ryoukai (confirm reading); push line stays ours; add address `none` (4B.5, yes). Explain in plain English, no kanji: the owner does not read kanji

- Mic toggle not visible to mods, so LISTENING is dormant (BL-VOICE-003)
- Work laptop: TypeScript not installed (`.venv-ja` built 2026-12-10) ([log](log/2026-12.md))
- Pulse and voice line up roughly (screens mid-clip, meter peak); a finer sync check waits for the real reply flow (3.4)
- Teal palette and reduced motion not yet looked at in the app; light spots a touch dimmer than the launcher's web copy
- Dictation not tested by voice; terminal `prompt.change` origins untested
- pyopenjtalk-plus prints an ONNX Runtime warning to stdout on import; the Phase 2 bridge must keep stdout clean ([log](log/2026-12.md))

## Guardrails

- Follow `docs/memory/03-rules.md`.
