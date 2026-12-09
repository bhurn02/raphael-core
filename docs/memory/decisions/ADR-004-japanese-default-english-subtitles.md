# ADR-004: Japanese voice by default with English subtitles

**Date:** 2026-12-09 21:41:32 · **Status:** accepted

- **Context:** The owner wants Raphael to behave like the launcher: Japanese speech with the English subtitle (owner, 2026-12-09). In the launcher, Call me Sensei switches to the `_ja` takes and captions stay English (launcher ADR-010).
- **Decision:** Call me Sensei is on by default: Raphael speaks Japanese (`jf_alpha`, misaki phonemes), calls the owner 先生 and shows the English subtitle with its tag. Off: English voice (`af_heart`), same subtitle.
- **Rejected:** English by default with Japanese as an option (the owner chose the reverse).
- **Consequences:** Every unmatched reply needs a Japanese line, so the summary call returns one (ADR-005).
