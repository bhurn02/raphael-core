# ADR-006: Voice Core in a full-window backdrop, pane as fallback

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** The owner wants the layout of a full-window theme scene, not a side panel, and a side pane only if that is not possible (owner, 2026-12-09). Backdrops are SVG with CSS motion; pulsing with speech needs timed redraws.
- **Decision:** The core is the backdrop behind the conversation, framed so the chat column stays readable. The layout is the "Voice core" artboard of the owner's design canvas (claude.ai/artifact/ACyK8EcyMbp6AvLvr2sjo1, `VoiceCore.dc.html`, 1920x1080) ported as it is: core centered at (960, 520), RAPHAEL top left, the caption strip with level bars and 《tag》 bottom center. No new layout is drawn. The artboard's demo label `VOICE CORE · STANDBY / LISTENING / SPEAKING` and its demo buttons are not ported: header, status line and captions follow the launcher (PRD 6.4; owner, 2026-12-09). Phase 1.3 measures envelope-driven redraws; if they are not smooth, the core moves to a pane beside the chat.
- **Rejected:** Side pane from the start (not what the owner asked for).
- **Consequences:** Spike result 2026-12-09 22:19:02: timed redraws reach only about 2 draws/s, so the pulse is baked into CSS keyframes per utterance and the core stays in the backdrop (ADR-012). Phase 2 (2026-12-09 22:47:09): the app centers the chat over the backdrop, so the core moved to the right margin (ADR-015) and the HUD to the band above the prompt (ADR-014).
