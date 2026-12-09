# ADR-005: Glossary first, cheapest model for the rest

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** Each reply needs a spoken line. The launcher has recorded lines with text in `tools/voice-lines.json` and `tools/voice-lines-ja.json` and envelopes in `env.txt` (owner, 2026-12-09: reuse our own responses first).
- **Decision:** A reply that matches a glossary line plays its recorded clip and envelope. Otherwise one call to the cheapest Claude model (Haiku) returns the English subtitle, the tag and the Japanese line together; Kokoro renders it.
- **Rejected:** Claude writes a hidden line in every reply (clutters replies); summarizing every reply with a model (costs more, slower).
- **Consequences:** A small cost per unmatched reply; the matching rule needs tests.
