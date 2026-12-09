# Raphael Core Engineering & ICM Memory Workflow

## Mandatory Knowledge Graph Search Protocol
Before using `Read`, `Grep`, `Glob`, or `Bash` to explore the codebase:
1. **Sub-second Symbol & Impact Lookups:** Use `code-review-graph` MCP tools (`query_graph_tool`, `get_impact_radius_tool`, `semantic_search_nodes_tool`) to trace function callers, data access, and blast radius.
2. **Macro Architecture & Communities:** Run `graphify query "<question>"` via Bash for community relationships, architectural dependencies, or cross-module paths (`graphify path "<A>" "<B>"`).

## Required Context & Documentation Hierarchy
Read the active project memory and specification files before modifying code:

### 1. ICM Memory & Code Rules (layered: index loaded, detail on demand)
@docs/memory/00-index.md
@docs/memory/03-rules.md

Before the first change of a session, read `docs/memory/04-current-sprint.md` and search `docs/memory/02-decisions.md` for `queued` and for the current task or batch. Read `docs/memory/01-architecture.md` and `docs/memory/05-backlog.md` when the task touches structure or priorities, then open only the detail files (`decisions/`, `architecture/`, `log/`) the task needs. A skill's "read the ledger only" rule never replaces these reads. `graphify-out/GRAPH_REPORT.md` (if present) for graph context.

### 2. Product Specifications
- `docs/raphael-core/01-prd.md` (PRD v0.1, section 6.4 is the state and moment map in place of a user journey)
- `docs/raphael-core/02-delivery-plan.md` (phased delivery plan)
- Specs per deliverable go in a `specs` folder beside the PRD when one is needed; future-phase work is tracked in `docs/memory/05-backlog.md`
- `C:\System\rafael-launcher` (`THEME.md`, `design/tokens.json`, `web/voice-core/`, `app/assets/`): source of truth for look and voice

## Engineering & Architectural Guardrails
- Strictly follow `docs/memory/03-rules.md` before generating any code.
- The mod talks to the outside only through `$`; only `bridge/` touches Kokoro and misaki. Machine paths are settings.
- **Protected areas:** none yet.
- **UI & Styling Discipline:** no redesign (launcher assets, launcher skills for new parts); fonts bundled, zero CDN links. Avoid em dashes (U+2014) and en dashes (U+2013) in prose and copy, and avoid generic purple/blue AI gradients.
- **Timestamps:** write `YYYY-MM-DD HH:mm:ss` in memory files, ADRs, and logs.

## Mission & Definition of Done
- Execute tasks strictly aligned with `docs/memory/04-current-sprint.md` and the active branch scope.
- Preserve architectural patterns and prevent breaking dependencies identified in the knowledge graph.
- Done means: the gate passes (`claude plugin validate mod` · `tsc -p mod` · `claude plugin test mod` · `<Kokoro venv python> -m unittest discover -s mod/bridge/tests`), the change is verified in the running app, and memory is updated.

## Session Wrap-Up Protocol
Before completing any task or making a git commit, execute in order:
1. Update core memory files in `docs/memory/`:
   - `00-index.md` "Now": active work, queued decisions, conventions.
   - `04-current-sprint.md`: one line per finished batch or task; detail goes to `log/YYYY-MM.md`; finished runs and sprints move to `archive/`.
   - `02-decisions.md`: new decisions as `decisions/ADR-NNN-<slug>.md` plus one index row; set `built <commit>` on rows that shipped.
   - `01-architecture.md`: structural changes in the matching `architecture/*.md`, and the module map when a module is added.
   - Check: `python C:/Users/Bhurn/.claude/skills/project-studio/scripts/icm_check.py --strict` (memory rows must be ok).
2. Run codebase graph updates at the project root:
   - `code-review-graph build`
   - `graphify update .`

**Performance Rule:** NEVER run full graph updates during active coding. Only run them once during the final wrap-up step.
