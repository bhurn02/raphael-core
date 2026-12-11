# Raphael Core Engineering Rules

**Updated:** 2026-12-09 21:41:32 (initial scaffold)
**Apply before generating or merging code.** Review every session.

---

## 1. Architecture Boundaries

1. The mod reaches the outside only through `$` (process, audio, model, store); the bridge is the only code that touches Kokoro or misaki.
2. The state machine (STANDBY, LISTENING, SPEAKING) follows PRD section 6.4; every surface reads the same state.
3. Speech never blocks Claude: a slow or failed render falls back to the subtitle only.

## 2. Data Access & Security

1. No network calls except the `$.model` summary call. No cloud TTS. The setup script downloads only when the owner types `/raphael setup` (ADR-023), never on load or on its own.
2. No personal data stored beyond settings in `$.store`.
3. Machine paths (venvs, model) are settings, never hard-coded in shipped code.

## 3. UI / UX Guardrails

1. No redesign: colors, type, geometry, clips and lines come from the launcher; new parts use the launcher's skills (ADR-002).
2. Fonts are bundled files, never loaded from a CDN or Google Fonts.
3. No em dashes or en dashes in prose, copy, alt text, metadata, or comments. Use a colon, comma, middle dot, or "to".
4. No generic purple, violet, indigo, or blue AI gradients, glows, or gradient text.
5. Text meets WCAG 2.2 AA contrast; every animation has a reduced-motion path (a still core at rest).
6. Original art and voice only (ADR-010).

## 4. Documentation & Memory

1. Timestamps use `YYYY-MM-DD HH:mm:ss`.
2. Every decision with a real alternative becomes `decisions/ADR-NNN-<slug>.md` plus one row in `02-decisions.md`; an accepted decision not built yet is `queued` with a Target and is listed under "Now" in `00-index.md`.

## 5. Knowledge Graph & Session Wrap-Up

1. Query the graphs before broad file reads.
2. Run `code-review-graph build` and `graphify update .` only at wrap-up.

## 6. Quick Pre-Merge Checklist

- [ ] Gate passes: `claude plugin validate mod` · `tsc -p mod` · `claude plugin test mod` · `<Kokoro venv python> -m unittest discover -s mod/bridge/tests`
- [ ] No CDN links, em or en dashes, or banned gradients in the diff
- [ ] Memory files updated
- [ ] Graphs rebuilt at wrap-up
