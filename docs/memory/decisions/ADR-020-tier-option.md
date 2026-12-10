# ADR-020: A Skill Tier setting, Great Sage or Raphael, replaces Palette and sets voice lines

**Date:** 2026-12-10 17:40:00 · **Status:** queued (owner, 2026-12-10) · Target Phase 4B

- **Context:** RAPHAEL_PERSONA.md section 6 names tiers; the boot line differs between the persona's English and its Sensei-mode Japanese, and the owner asked for both, one per tier.
- **Decision:** A Skill Tier setting (`tier`: `great-sage` or `raphael`) replaces the Palette option, which is removed from the settings panel and `/raphael` (owner, 2026-12-10); a stored `palette` maps to its tier (teal to Great Sage, gold to Raphael): Great Sage uses the teal palette and Raphael the gold one (Great Sage stays teal, owner). The tier also picks voice lines. Boot: Great Sage "Notice. System online. Welcome back, Sensei." (Japanese 告。システム起動。おかえりなさい、先生。); Raphael "System initialized. Ready for instructions." Send line: Great Sage says "Affirmative", Raphael says ryoukai (了解, "Understood") (owner, 5; confirm the reading in the next session). Subtitles follow the tier's English line (ADR-019 option 1).
- **Also decided 2026-12-10:** push line stays ours (変更をコミットし、プッシュしました, "Changes committed and pushed"), not the persona file's 反映 line; add an address setting `none` (Japanese voice that never addresses the owner, boot 告。システム起動。指示を待機しています。 "Standing by for instructions") (4B.5).
- **Rejected:** one boot line for both; the persona file's push line.
- **Consequences:** new clips per tier (boot, send line, possibly more), a settings migration from `palette` to `tier`, a pane row change.
