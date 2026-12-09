# ADR-008: Terminal gets a simple core row and a per-OS player

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** The terminal draws no theme, backdrop or SVG, and its own clip player is silent on Windows and Linux (mod API types). The owner wants a Jarvis-style version there too.
- **Decision:** An `AbovePrompt` row with a Raster or block-character core, state and subtitle; audio through a per-OS player started with `$.process`.
- **Rejected:** No terminal support (the owner asked for it).
- **Consequences:** A second drawing of the core to keep in step with the backdrop.
