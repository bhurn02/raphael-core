# ADR-024: A master switch turns the whole mod on or off

**Date:** 2026-12-24 09:17:00 · **Status:** accepted

- **Context:** Owner: "add a setting to turn on/off our raphael core". Until now only the parts could be turned off (voice, motion, cues); removing the look meant disabling the plugin.
- **Decision:** An `enabled` setting, on by default, in `$.store` with the others: `/raphael on`, `/raphael off`, and "Raphael Core" at the top of the settings panel. Off: theme cleared, no core, band or voice, and the session leaves the voice bridge (ADR-021). Every other setting is kept. The boot line still plays at most once per session.
- **Rejected:** Pointing to the plugin manager only (more steps, and `/raphael` goes away with it); keeping a small cog in the band while off (off should look like plain Claude).
- **Consequences:** While off the only way back is `/raphael on` (or `/raphael` for the panel), so the off message says so. `$.theme.clear()` drops whichever mod's theme stands, so it runs only when the owner turns Raphael off, never at session start. Like the other settings, a change reaches other open sessions when they restart or reload.
