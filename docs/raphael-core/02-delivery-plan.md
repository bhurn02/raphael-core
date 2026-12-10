# Raphael Core Delivery Plan

**Version:** 0.1 · **Updated:** 2026-12-09 21:33:19 · **Status:** Draft · **Source:** `01-prd.md` (locked 2026-12-09), section 6.4 in place of a user journey

Each phase ends with working software that can be checked on this PC. The mod lives in `mod/` (`.claude-plugin/plugin.json`, `hooks/hooks.json`, `hooks/register.tsx`, `types/index.d.ts`); the TTS bridge lives in `bridge/`. Checks per task: `claude plugin validate mod`, `tsc -p mod`, `claude plugin test mod`, plus the hand check named.

## Phase 0: Scaffold and tooling (N3, N4)

| Task | Files | Check |
|---|---|---|
| 0.1 ICM scaffold: memory, rules, ignores | `CLAUDE.md`, `.cursor/rules/icm-memory.mdc`, `docs/memory/*`, ignore files | `icm_check.py --strict` |
| 0.2 Graphs | `graphify-out/`, `.code-review-graph/` (ignored) | `graphify update .`, `code-review-graph status` |
| 0.3 Keep the Japanese venv: rebuild the existing `javenv` (temp scratchpad) at a durable path beside the Kokoro venv from its own package list (`pip freeze`); the old one is left as it is | none in repo; path recorded in `docs/memory/01-architecture.md` | `python -c "import misaki, pyopenjtalk"` prints nothing |

## Phase 1: Spike (answers PRD open questions 3, 4, 5)

| Task | Files | Check |
|---|---|---|
| 1.1 Mod skeleton that loads | `mod/**` | Mod listed as enabled, `validate` clean |
| 1.2 Audio on Windows desktop: play `boot.ogg` (asset) and a base64 WAV | `mod/hooks/register.tsx`, `mod/assets/voice/boot.ogg` | Heard in the desktop app; result in an ADR |
| 1.3 Backdrop pulse: core SVG redrawn from an envelope at 15 and 30 fps | `mod/hooks/backdrop.tsx` | Smooth or not, CPU noted; decides backdrop or pane (ADR) |
| 1.4 Dictation vs typing in `prompt.change` | `mod/hooks/register.tsx` | Log of origins while dictating |

## Phase 2: Look (D1, D2, D3)

| Task | Files | Check |
|---|---|---|
| 2.1 Theme from launcher tokens with `makeColors`, gold and teal | `mod/hooks/look.ts`, `mod/hooks/make-colors.*` | No "Desktop won't paint" line |
| 2.2 Core scene ported from `web/voice-core/voice-core.js`, framed like a full-window scene | `mod/hooks/backdrop.tsx` | Under 131,072 chars; reduced motion shows a still core |
| 2.3 HUD: title, state label, subtitle strip with tag and level bars, in the band above the prompt (ADR-014) | `mod/hooks/hud.ts` | All three states drawn from a test |

## Phase 3: Voice (D4, D5, D7, D9)

| Task | Files | Check |
|---|---|---|
| 3.1 Bridge: text + voice in, WAV + envelope out (`af_heart`, `jf_alpha` through misaki), warm service (ADR-016) | `mod/bridge/raphael_bridge.py` | Renders one English and one Japanese line; envelope matches the launcher's `env.txt` rule |
| 3.2 Glossary: launcher lines and clips with envelopes, plus `ack` / `ack_ja` trimmed from the launcher's `analysis` clips (ADR-013) | `mod/assets/voice/*`, `mod/hooks/glossary.ts` | A matching reply plays the clip, no model call |
| 3.3 Haiku summary: subtitle, tag, Japanese line | `mod/hooks/summary.ts` | One call per unmatched reply; JSON shape tested |
| 3.4 Reply flow and state machine from PRD 6.4 (STANDBY, READING, SPEAKING; LISTENING dormant), affirmative on submit, cut-off on new prompt, failure fallbacks | `mod/hooks/register.tsx` | Test per state and failure row |
| 3.5 Boot line at session start (`boot_ja` with Sensei) | same | Heard at start |
| 3.6 Per-OS player through `$.process`, moved here from 5.2 (ADR-011) | `mod/hooks/player.ts` | Heard on Windows (peak meter); macOS and Linux commands unit-tested |

## Phase 4: Settings (D6)

| Task | Files | Check |
|---|---|---|
| 4.1 Settings in `$.store`: voice, Call me Sensei (on), motion, palette, venv path | `mod/types/index.d.ts`, `mod/hooks/settings.ts` | Survive a restart |
| 4.2 `/raphael` command | same | Each toggle applies at once (PRD 6.3) |

## Phase 4A: Persona (ADR-018, spec `specs/voice-persona.md`)

| Task | Files | Check |
|---|---|---|
| 4A.1 Launcher pack saved and switchable: clips under `assets/voice/<pack>/`, `pack` setting, `/raphael pack` | `voice-packs/launcher-v1/`, `mod/hooks/settings.ts`, `mod/hooks/glossary.ts` | Switching packs changes the next line at once |
| 4A.2 Persona fixed lines and cue clips rendered with `af_heart` / `jf_alpha`, envelopes generated | `tools/make_persona_clips.py`, `mod/assets/voice/persona/*`, `mod/hooks/clips.ts` | Whisper matches each line; owner ear check |
| 4A.3 Seven tags, caption and spoken split, prefix added by the mod, Tip maps to Answer | `mod/hooks/summary.ts` | Parser and fallback tests |
| 4A.4 Bridge swaps kanji prefixes for hiragana before misaki | `mod/bridge/ja_phonemes.py` | One unittest per prefix |
| 4A.5 Work cues on `tool.call` during READING, throttled, `cues` setting; check whether usage is readable for the limit warning | `mod/hooks/register.tsx`, `mod/hooks/settings.ts` | Caption and clip per tool kind; silent with cues off |

## Phase 4B: Persona lines, round 2 (from `RAPHAEL_PERSONA.md` sections 3 and 4)

Lines the persona file names that the mod does not say yet. Each clip gets an English take, a Japanese take per address, an `en` subtitle (ADR-019), a Whisper check and the owner's ear check.

| Task | Files | Check |
|---|---|---|
| 4B.1 Cue endings spoken before the reply when cues ran: `cue_analysis_done` (Analysis complete. 解析完了。), `cue_search_done` (Target located. 対象を確認しました。), `cue_query` (Querying repository.) for search tools on the repo | `tools/persona-lines.json`, `mod/hooks/cues.ts`, `mod/hooks/register.tsx` | Heard once at the end of a tool run, cut by the reply |
| 4B.2 Glossary clips for common results: `validated` (Validation complete. All tests passed.), `check_failed` (Negative. Type check failed. Isolating the error.), `pushed` with "to main" and 反映 given its reading はんえい in the spoken text | `tools/persona-lines.json`, `mod/hooks/glossary.ts` | A matching reply plays the clip, no model call |
| 4B.3 Send line for a task: "Understood. Initiating codebase analysis." (了解。コードベースの解析を開始します。) in place of the bare "Understood." (owner to choose: every prompt, or tasks only) | `tools/persona-lines.json`, `mod/hooks/register.tsx` | Owner choice, then heard on send |
| 4B.4 Usage-limit warning: "Warning. Five-hour usage limit at ninety-seven percent. Recommend saving state." rendered at run time with the real percent | `mod/hooks/register.tsx`, bridge | Needs a usage value a mod can read: check the engine first |
| 4B.5 Neutral Japanese boot (告。システム起動。指示を待機しています。) for an address setting `none` (Japanese voice, no address) | `mod/hooks/settings.ts`, clips | Owner choice |
| 4B.6 Tier states (persona section 6): Great Sage red eye during autonomous work, Ciel palette | `mod/hooks/look.ts`, scene | Owner choice; rule 3.4 bars blue glows |

## Phase 5: Terminal (D8)

| Task | Files | Check |
|---|---|---|
| 5.1 `AbovePrompt` row: core (Raster or block characters), state, subtitle | `mod/hooks/terminal.tsx` | Seen in `claude` on Windows Terminal |
| 5.2 Terminal playback through the 3.6 player | `mod/hooks/terminal.tsx` | Heard in `claude` on Windows Terminal |

## Phase 6: Other machines and release prep

| Task | Files | Check |
|---|---|---|
| 6.1 Setup guide: venv, packages, model download, settings | `README.md` | Followed on a clean venv |
| 6.2 Marketplace manifest for the private repo | `.claude-plugin/marketplace.json` | `/plugin install` from the repo works |

## ADR drafts (written to `docs/memory/decisions/` in N3)

| ADR | Decision |
|---|---|
| ADR-001 | Build as a Claude mod (hooks module) plus a Python TTS bridge, not a separate app |
| ADR-002 | Reuse the launcher's look, geometry, voice lines and clips; new parts use the launcher's skills (no redesign) |
| ADR-003 | Kokoro local TTS from the lemo-opuscar venv, path as a setting; Japanese through misaki phonemes (launcher ADR-010) |
| ADR-004 | Japanese voice by default with English subtitles; Call me Sensei on by default, off means English voice |
| ADR-005 | Glossary first, Haiku only for replies with no matching line |
| ADR-006 | Core in a full-window backdrop; side pane as the fallback (Phase 1.3 confirmed the backdrop, ADR-012) |
| ADR-007 | Mic through the app's dictation; no raw audio capture in v0.1; an always-listening helper stays in the backlog (LISTENING narrowed by ADR-013) |
| ADR-008 | Terminal gets a simple core row and plays audio through a per-OS player |
| ADR-009 | User journey (U1, U2) replaced by PRD 6.4, approved by the owner: one user, no menus, no routes |
| ADR-010 | Original art and voice only (launcher ADR-006 carried over) |
