# ADR-007: Microphone through the app's dictation

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** Mods have no audio input. The desktop prompt box has a mic button and dictated text arrives as `prompt.change` (origin `engine`).
- **Decision:** The owner talks through the app's dictation (the terminal's where the build has it). The core shows LISTENING while text arrives. An always-listening helper with local speech-to-text stays in the backlog.
- **Rejected:** Raw mic capture through a helper process in v0.1 (needs a speech model and OS mic permission).
- **Consequences:** The core reacts to words arriving, not to the owner's voice level.
