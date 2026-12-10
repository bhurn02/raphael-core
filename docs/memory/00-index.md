# 00 Memory Index (always loaded)

**Updated:** 2026-12-10 14:23:23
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

- **Active:** Phase 4B persona lines round 2 (plan `02-delivery-plan.md`): 4B.3 task send line in code, clips not rendered; English voice to say Master (queued in ADR-019); Phase 4A Persona built (spec `docs/raphael-core/specs/voice-persona.md`), owner ear check open; Phase 4 in-app check open; next Phase 5 Terminal in `docs/raphael-core/02-delivery-plan.md`; layout source is the Voice core artboard (ADR-006), on-screen text per PRD 6.4
- **Queued decisions:** ADR-020 Tier setting (Phase 4B); English voice says Master (ADR-019)
- **First fix next session:** voice engines must stop when Claude closes or raphael-core is turned off, and only one may run (see `04-current-sprint.md`)
- **Open items:** 4 in `04-current-sprint.md`

## Conventions

- **Test data:** one glossary reply (boot) and one unmatched reply, each with Sensei on and off
- **Dev loading:** a junction in the session's `~/.claude/dev-mods/<session>/raphael-core` pointing at `mod/` hot-reloads it
- **Gate:** `claude plugin validate mod` · `tsc -p mod` · `claude plugin test mod` · `<Kokoro venv python> -m unittest discover -s mod/bridge/tests`
- **Launcher:** `C:\System\rafael-launcher` is the source of truth for look and voice (ADR-002)

## Writing memory

- **Layers:** index files stay short (00 and 03 under 6 KB, 01, 02, 04, 05 under 10 KB); a line that needs more than one line becomes a link to a detail file.
- **Decisions:** new file `decisions/ADR-NNN-<slug>.md` plus one row in `02-decisions.md`, statuses as in the layout table.
- **Wrap-up:** update Now, set ADR statuses that shipped, one line per batch in the ledger with detail in `log/`, move finished runs and sprints to `archive/`, then `icm_check.py --strict` and the graph rebuild.
