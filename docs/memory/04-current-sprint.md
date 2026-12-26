# Raphael Core Current Sprint

**Updated:** 2026-12-26 22:42:20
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
- [x] Settings in the app: cog and band panel checked by the owner 2026-12-10; Great Sage (teal), side left and right, motion off checked by the owner 2026-12-11 ("all look right")
- [x] Master switch `/raphael on`, `/raphael off` and in the panel (ADR-024, [log](log/2026-12.md)): built, gate passed, commands checked with `claude -p`; owner check in the desktop app passed 2026-12-24 09:57:08
- [ ] Release 1.1.0: version and changelog ready, gate passed (2026-12-26, [log](log/2026-12.md)); tag and GitHub release wait on the owner

## Next: Phase 4B, persona lines round 2

- [x] 4B round 2 built ([log](log/2026-12.md)): Skill Tier (ADR-020), English Master, address none (4B.5), cue endings (4B.1), result clips (4B.2), task clips rendered (4B.3); ear check passed; 4B.4 usage warning waits on a readable usage value; 4B.6 closed
- [x] Send line only for prompts that start with a work verb; README lists every command ([log](log/2026-12.md))
- Owner answers 2026-12-10: keep "Input not recognized" (for the mic); keep the address in the send line; English voice says Master (to build); Great Sage stays teal (4B.6 tier color closed); 4B.2 push line and 4B.5 neutral boot wait on a plain-English explanation

## Done: Phase 4A, Persona

- [x] Spec, ADR-018 and plan tasks 4A.1 to 4A.5 written; launcher pack saved ([log](log/2026-12.md))

- [x] 4A.4 bridge swaps kanji prefixes for hiragana before misaki ([log](log/2026-12.md)); unittests added 2026-12-10
- [x] 4A.3 persona tags, caption and spoken split, prefix added by the mod ([log](log/2026-12.md))
- [x] 4A.1 voice packs (`pack`), `cues` and `address` (先生 or 陛下) settings; one address per turn ([log](log/2026-12.md))
- [x] 4A.2 persona clips rendered and Whisper-checked, 先生 and 陛下 takes ([log](log/2026-12.md)); owner ear check open
- [x] 4A.5 work cues on `tool.call` during READING, throttled, `cues` setting ([log](log/2026-12.md)); seen live once the mod reloads
- [x] Owner ear check of the persona clips passed (2026-12-10); usage-limit warning still waits for a readable usage value (spec section 6)

## Next: ADR-022, setup and install

- [x] `setup.ps1` and README one-line setup with clips-only note (2026-12-11, [log](log/2026-12.md)); fresh folder from empty to 16 tests passing, re-run skips all; marketplace waits for BL-REL-002 after Phase 5
- [x] Setup: dependencies automatic (Lemo-Opuscar `core/` sparse clone, mod registered), Kokoro asked as optional; README setup is clone, script, restart; Raphael's toolkit added (2026-12-11, ADR-022 amendment, [log](log/2026-12.md))
- [x] Marketplace install (ADR-023, 2026-12-11, [log](log/2026-12.md)): `marketplace.json`, plugin 1.0.0, `/raphael setup`, `setup.sh` for macOS and Linux, README install like Lemo-Opuscar's; gate passes; open: owner runs `/raphael setup` in the app, a clean-machine marketplace install, a real macOS or Linux run
- [x] Mod loads in every session on the work laptop: `CLAUDE_CODE_PLUGIN_DIRS` set 2026-12-11, app restarted, one bridge; dev link removed from the session that had both

## Next: Phase 5, Terminal

## Early: Phase 6

- [x] 6.1 setup guide written in `README.md` ([log](log/2026-12.md)); followed on a clean folder through `setup.ps1` (2026-12-11, 16 tests pass); second machine run is next session

## project-studio

- **Started:** 2026-12-12 18:03:06
- **Mode / track:** launch / Open-Source Git Project (Claude Code plugin), commercializing no; L4 channels: Claude and skill directories, Reddit, X post and thread, Show HN
- **Stack:** Claude mod (TypeScript hooks module) + Python Kokoro bridge
- **Scope:** `docs/raphael-core/04-launch-plan.md`, `README.md`, `LICENSE` (MIT, owner 2026-12-12), GitHub metadata, release; adoption goal: plugin installs
- **Binding constraints:** no redesign (ADR-002), original art and voice (ADR-010), no dashes, no CDN; nothing posted, tagged or submitted without the owner's yes
- **Companions:** found product-marketing, copywriting, cro, copy-editing, stop-slop, dx-fact-check, publish-project-to-github, launch, directory-submissions, community-marketing, social; fallback: readme-studio (README sections inline), pricing (not needed, free)
- **Routed in:** BL-REL-001

| Batch | Status | Commit | Notes |
|---|---|---|---|
| L1 | done | c476616 | launch plan signed 2026-12-12 18:20:34; roadmap: terminal, Flightdeck HUD, effort and cache (BL-SUITE-001) |
| L2 | done | a3565f6 | MIT LICENSE, CHANGELOG, README roadmap and license, 3 corrections, live counts 0 stars 0 forks (2026-12-12 18:22:07) |
| L3 | done | 22104f6 | user name out of doc paths, bridge leave fix, gate green, metadata set, v1.0.0 released (2026-12-12 18:37:48) |
| L4 | done | 9ddd391 | 13 channel rows, drafts: PR line, Reddit x2, Show HN, X post and thread, Dev.to outline; nothing posted (2026-12-12 18:43:51) |

- **Promo video (2026-12-12 20:37:12):** two cuts rendered, source in `docs/demo/promo/` ([log](log/2026-12.md))

**Open items:** owner approves each draft before it goes out; `claude-code-mod` topic for the mods catalog; plugin icon for the Anthropic directory; subreddit rules unread (fetch blocked); fallback: social, copy-editing, stop-slop, launch rules applied inline

- **Earlier runs:** docs (finished 2026-12-10) and new-project (finished 2026-12-09), in [archive/project-studio-runs.md](archive/project-studio-runs.md)

## Open items

- [x] Voice engines stop with Claude (ADR-021, [log](log/2026-12.md)): one bridge per queue, sessions join and leave, exit 15 s after the last; checked 2026-12-11 on the work laptop: quitting Claude and turning the mod off both left no bridge (gone within about 8 s of unload, so the engine ends it before the 15 s grace; no leak); one bridge after restart
- [x] Owner ear check of every clip passed (2026-12-10 16:56:48): "awesome"

- [x] Two voices overlapped on the first load (2026-12-11): a reload reruns `session.start` with fresh module variables, so the earlier load's boot clip could not be cut and a second one played. Fixed (uncommitted): `claimBoot` in `register.tsx`, a `booted` value in `$.state` that survives reloads, so the boot line plays once per session; owner check passed 2026-12-11 (one voice on the first reload, silent on the next); built f719c52, unit test c5cc617
- [x] Flaky bridge test fixed 2026-12-11: on Windows a file's mtime can read a hair after `time.time()`, so `settle=0` still counted a request young; `answer()` now never waits when `settle` is 0 (5 of 5 runs pass)
- [x] Unit test for the boot guard (`mod/tests/boot.test.tsx`, 2026-12-11): two `session.start` calls spawn one boot clip; fails with 2 when the guard is removed
- Mic toggle not visible to mods, so LISTENING is dormant (BL-VOICE-003)
- Work laptop: TypeScript 7.0.2 installed globally 2026-12-11, `tsc -p mod` passes (`.venv-ja` built 2026-12-10) ([log](log/2026-12.md))
- Pulse and voice line up roughly (screens mid-clip, meter peak); a finer sync check waits for the real reply flow (3.4)
- Light spots a touch dimmer than the launcher's web copy (teal and reduced motion passed 2026-12-11)
- Dictation not tested by voice; terminal `prompt.change` origins untested
- [x] pyopenjtalk-plus ONNX Runtime warning kept off stdout: `ja_phonemes.py` wraps the import in `redirect_stdout` (checked 2026-12-11)

## Guardrails

- Follow `docs/memory/03-rules.md`.
