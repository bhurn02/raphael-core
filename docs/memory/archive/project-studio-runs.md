# Archived project-studio runs

**Updated:** 2026-12-12 19:00:00

Moved from `04-current-sprint.md` when the launch run started.

### Earlier run: docs (finished 2026-12-10 16:57:44)

- **Started:** 2026-12-10 16:31:05
- **Mode / track:** docs / n/a · deliverable README, vibe Visual (modeled on the structure of ishuagrawal/claude-code-themes), reader: owner on another machine
- **Stack:** Claude mod (TypeScript hooks module) + Python Kokoro bridge
- **Scope:** `README.md`, `docs/images/` (rendered by `tools/render_readme_images.mjs`)
- **Binding constraints:** no redesign (ADR-002), no dashes, no CDN, images from the mod's own drawing code
- **Companions:** found none of product-marketing, dx-fact-check, stop-slop; fallback: inline D1 notes, fact-check by hand, D4 cut list

| Batch | Status | Commit | Notes |
|---|---|---|---|
| D1 | done | c01510d | facts from code: Haiku summary, per-OS player, desktop and mobile surfaces, no license, no marketplace yet |
| D2 | done | c01510d | README rewritten: hero, tier table with core and band images, setup, use, try, mermaid, develop |
| D3 | done | c01510d | images rendered from scene.ts and hud.ts and checked in Edge; romaji fixed (Koku); every command traced |
| D4 | done | c01510d | rules scan clean |

**Open items:** none; README checked on GitHub by the owner (2026-12-10 16:57:44); feel matched to RAFAEL Hub (owner); real captures as hero and tier stills, drawn SVGs kept as The core up close

### Earlier run: new-project (finished 2026-12-09 21:46:56)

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
