# 00 Memory Index (always loaded)

**Updated:** 2026-12-11 17:30:00
**How it works:** like a skill. This file and `03-rules.md` load every session through `CLAUDE.md`. The index files below hold one line per item; detail files open only when the task touches them.

## Files

| File | Holds | Read when |
|---|---|---|
| [01-architecture.md](01-architecture.md) | Overview, surfaces, module map | Adding, moving or connecting modules, hooks, the bridge or assets |
| [02-decisions.md](02-decisions.md) | ADR index with Status and Target, files in `decisions/` | Changing behavior or structure; starting a batch (search `queued`) |
| [03-rules.md](03-rules.md) | Engineering rules and the pre-merge gate | Always loaded |
| [04-current-sprint.md](04-current-sprint.md) | Active goals, project-studio ledger (one line per batch), open items | Session start, before any change |
| [05-backlog.md](05-backlog.md) | Future work by priority | Picking the next task; deferring work |
| `log/YYYY-MM.md` | Batch-level work detail | A ledger row links there |
| `archive/` | Closed sprints and finished or superseded runs | History questions only |

## Now

- **Active:** Phase 4B round 2 built (tier, Master, address none, cue endings, result clips); owner ear check passed 2026-12-10 (all clips); 4B.4 waits on a usage value; Phase 4A Persona built (spec `docs/raphael-core/specs/voice-persona.md`), ear check passed; Phase 4 in-app check passed 2026-12-11 (teal, left, motion off); next Phase 5 Terminal in `docs/raphael-core/02-delivery-plan.md`; layout source is the Voice core artboard (ADR-006), on-screen text per PRD 6.4
- **Queued decisions:** none
- **Done 2026-12-11:** ADR-022 built: `setup.ps1` (venvs, pinned packages, Kokoro files with SHA-256 check, bridge tests) and README one-command setup; tested on a fresh folder; built 9bd787d. README hero animated WebP checked on GitHub by the owner 2026-12-11 (passed). Setup amended: Lemo-Opuscar cloned on its own, Kokoro optional (asked), mod registered; README Raphael's toolkit added. Desktop launch: marketplace install, `/raphael setup`, `setup.sh` (ADR-023, plugin 1.0.0)
- **Done 2026-12-10:** voice engines stop with Claude, one at a time (ADR-021); owner check passed 2026-12-11 (quit and mod off leave no bridge)
- **2026-12-11:** boot line plays once per session across reloads (`claimBoot`), owner check passed, unit test in `mod/tests/boot.test.tsx`
- **Open items:** in `04-current-sprint.md`: mic (BL-VOICE-003), dictation and terminal origins wait on Phase 5 or the platform
- **Next session:** on the personal laptop, install from the marketplace (not the env var) and run `/raphael setup` as the clean-machine check, then plan Phase 5 Terminal. The mod now loads in every session on the work laptop through `CLAUDE_CODE_PLUGIN_DIRS` (no dev link needed there; edits need an app restart). Personal laptop: pull `main`, set the same variable or use the dev link. `docs/demo/demo.mp4` stays on the work laptop (not committed).

## Conventions

- **Test data:** one glossary reply (boot) and one unmatched reply, each with Sensei on and off
- **Every session:** `CLAUDE_CODE_PLUGIN_DIRS` = `C:\System\raphael-core\mod` (user variable, set on the work laptop 2026-12-11); do not add a dev link in a session that already loads it (two copies)
- **Dev loading:** load the plugin-authoring skill first, then a junction in the session's `~/.claude/dev-mods/<session>/raphael-core` pointing at `mod/` hot-reloads it (a link made before the skill loads is not picked up)
- **Gate:** `claude plugin validate mod` · `tsc -p mod` · `claude plugin test mod` · `<Kokoro venv python> -m unittest discover -s mod/bridge/tests`
- **Launcher:** `C:\System\rafael-launcher` is the source of truth for look and voice (ADR-002)

## Writing memory

- **Layers:** index files stay short (00 and 03 under 6 KB, 01, 02, 04, 05 under 10 KB); a line that needs more than one line becomes a link to a detail file.
- **Decisions:** new file `decisions/ADR-NNN-<slug>.md` plus one row in `02-decisions.md`, statuses as in the layout table.
- **Wrap-up:** update Now, set ADR statuses that shipped, one line per batch in the ledger with detail in `log/`, move finished runs and sprints to `archive/`, then `icm_check.py --strict` and the graph rebuild.
