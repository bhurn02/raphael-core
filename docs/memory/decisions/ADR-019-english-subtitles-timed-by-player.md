# ADR-019: Subtitles are the English of the line heard, timed by the player

**Date:** 2026-12-10 16:10:00 · **Status:** built 978c942 (owner, 2026-12-10) · Plan Phase 4A (amends spec section 3)

- **Context:** The HUD showed a separate English caption (technical detail) while the voice said a shorter line, often in Japanese, so the owner never read what Raphael said. The pulse and caption started 350 ms after the player was asked, a guess at powershell start-up, so they drifted from the voice.
- **Decision:** The subtitle is the line heard, in English: the English spoken line, or the English translation of a Japanese line, with the address in English (Sensei, Your Majesty). The `《Tag》` stands for the spoken prefix, so the subtitle leaves it out. Japanese clips carry an `en` translation in `tools/persona-lines.json`; Haiku's `ja` is asked to be a faithful translation of `say`. The player loads the clip and prints `go` as playback starts; the SPEAKING pulse and the subtitle start then (plus 60 ms output latency, at most 3 s wait).
- **Rejected:** Japanese text on screen (the owner wants English subtitles for the Japanese voice-over); Japanese with English under it; keeping the technical caption.
- **Amends:** spec `voice-persona.md` section 3 (the Haiku `caption` field is no longer shown), ADR-018.
- **Amended 2026-12-10 (owner, option 1):** the subtitle under a Japanese line is the persona file's English line for that moment (the English take), not our own translation; Haiku replies show the English `say` line, no address. So boot in Japanese shows "System initialized. Ready for instructions." while the voice greets the owner. Queued: the English voice addresses the owner as Master (owner, yes).
- **Consequences:** the technical detail (commit ids, counts in digits) leaves the HUD. Kanji in the HUD, should any reach it, are drawn with a system Japanese font, since the outlined launcher faces have Latin only.
