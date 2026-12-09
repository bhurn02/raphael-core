# ADR-012: Backdrop pulse baked into CSS keyframes, not timed redraws

**Date:** 2026-12-09 22:19:02 · **Status:** accepted

- **Context:** Phase 1.3 spike. A `$.clock.every` timer stepped the boot envelope into a `$.state` atom read by the `Backdrop` render hook. Timer ticks were steady (15 fps: 14.5/s, gap p50 68.6 ms; 30 fps: 28.4/s, gap p50 34.6 ms), but the app drew the backdrop about 2 times a second at both rates (draw gap p50 508 ms, p95 566 to 630 ms). Timed redraws cannot pulse with speech. CPU was not separable from this session's own work and is not a deciding number.
- **Decision:** Keep the core in the backdrop (ADR-006 stands). Each utterance redraws the backdrop once, with the clip's envelope baked into the SVG as CSS keyframes (scale and glow per 1/30 s frame, `animation-iteration-count: 1`, duration = clip length), started together with the player. Between utterances the scene uses slow CSS motion for idle and listening. Reduced motion shows the still core at rest.
- **Rejected:** Timer-driven redraws (about 2 draws/s); moving to a pane now (the owner wants the backdrop, and the CSS path has not failed). A pane with a `Client` frame clock stays the fallback if Phase 2.2 finds the keyframe pulse rough or out of sync.
- **Consequences:** Phase 2.2 builds the scene with a keyframe generator and checks by eye that the pulse is smooth and in time with the clip. Start offset between the draw and the player process (about 0.4 s to first sound in the spike) may need a delay on the animation.
