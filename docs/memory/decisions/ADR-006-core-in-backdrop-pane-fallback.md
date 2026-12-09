# ADR-006: Voice Core in a full-window backdrop, pane as fallback

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** The owner wants the layout of a full-window theme scene, not a side panel, and a side pane only if that is not possible (owner, 2026-12-09). Backdrops are SVG with CSS motion; pulsing with speech needs timed redraws.
- **Decision:** The core is the backdrop behind the conversation, framed so the chat column stays readable. Phase 1.3 measures envelope-driven redraws; if they are not smooth, the core moves to a pane beside the chat.
- **Rejected:** Side pane from the start (not what the owner asked for).
- **Consequences:** Depends on the spike; this ADR is updated with its result.
