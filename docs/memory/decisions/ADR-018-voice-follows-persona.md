# ADR-018: Raphael's voice follows the persona, with the launcher lines as a switchable pack

**Date:** 2026-12-10 10:30:00 · **Status:** queued (owner, 2026-12-10) · **Target:** Plan Phase 4A (BL-VOICE-004)

- **Context:** `RAPHAEL_PERSONA.md` sets how Raphael speaks: a single-word prefix with a period, seven intents, a caption and voice split, work cues, and hiragana for Japanese prefixes. The mod today uses the launcher's recorded lines ("System online. Welcome back.", "Affirmative.") and five launcher tags including Tip.
- **Decision:** Spec `docs/raphael-core/specs/voice-persona.md`. Seven persona tags (Notice, Answer, Affirmative, Negative, Understood, Report, Warning); Tip dropped. Fixed moments use persona lines pre-rendered with the same Kokoro voices; the send line becomes 《Understood》. Haiku returns a detailed caption and a shorter spoken line, and the mod adds the prefix. Work cues show as captions during READING and are spoken by default, with a `cues` setting to silence them. The bridge swaps kanji prefixes for hiragana before misaki. The launcher lines stay as a `launcher` pack, selected by a `pack` setting; the files are saved in `voice-packs/launcher-v1/` and git tag `voice-launcher-v1`.
- **Rejected:** Keep the launcher clips at fixed moments and apply the persona to Haiku lines only (owner chose persona lines); keep Tip as an eighth tag; cues caption only or left out.
- **Amends:** ADR-005 (the glossary holds persona lines first), ADR-013 (send caption 《Understood》 instead of 《Answer》 Affirmative.), PRD 6.1, 6.2 and 6.4.
- **Consequences:** New clips need a render tool and a Whisper check; one more setting pair (`pack`, `cues`); spoken cues add audio during long turns and are throttled. The launcher's `report` line leaves the default pack.
