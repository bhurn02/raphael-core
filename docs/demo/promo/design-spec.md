# Raphael Core promo · design spec

**Updated:** 2026-12-12 · **Mode:** video-shotcraft co-creation · **Status:** storyboard approved; draft 2 rendered; boot sound approved by the owner 2026-12-12

## Confirmed

| Item | Decision |
|---|---|
| Brief | Launch video for X, TikTok, Reels, Threads, Facebook and the README; ends on the install |
| Audience | Claude users first, Tensura fans second |
| Opening line | "Claude works in silence. Raphael reports." |
| Voice | Japanese clips from `mod/assets/voice/persona/`, English subtitles in the HUD band, Japanese line above it |
| Footage | The mod's own core and HUD drawings (`scene.ts`, `hud.ts`, `docs/images/*.svg`) plus clean app stills of one tidy sample conversation |
| Look | A + C with the B opening: styleframes in `styleframes/out/f1.png` to `f5.png` |
| Tokens | Ground #02090B, gold #FFC53D, teal #3DFFE5, text #FFF6E2, dim #8C7B5A; Rajdhani 300/500/600 and Share Tech Mono from the launcher's font files; Japanese in the system's Yu Gothic UI |
| Rules | No em or en dashes on screen; no purple or blue gradients; no CDN fonts; original art and voice (ADR-010); no real chat text, paths or memory files |
| Cuts | 16:9 1920x1080 at 37 s, 9:16 1080x1920 at 24.8 s, both 30 fps (boot shot lengthened 1 s for the HUD boot-up) |

## Shot map (approved)

| # | Moment | Card · style |
|---|---|---|
| 1 | Silence | `blur-slide` |
| 2 | Boot | `radial-wave` |
| 3 | Inside Claude | `space-camera-moves · drone-dive-landing` |
| 4 | Send line | `voice-waveform-live` |
| 5 | Subtitles | `type-rhythm-sync · karaoke-fill-sync` |
| 6 | Work cues | `fui-hud-moves · reticle-lock-on` |
| 7 | Report | `tension-camera-moves · pull-back-isolation` |
| 8 | Tiers | `theme-switch-moves · palette-theme-ripple` |
| 9 | End card | `letterspace-materialize` |
| seams | Cuts | `transition-hidden-cut · light-leak-burn`, `shot-transitions · flash-cut` |

## Subtitles (from `mod/hooks/persona-clips.ts`: tag, Japanese line, English subtitle)

| Clip | Tag | Japanese (shown above the band) | English (in the band) |
|---|---|---|---|
| boot_ja | Notice | システム起動。指示を待機しています。 | System initialized. Ready for instructions. |
| task_ack_ja | Understood | コードベースの解析を開始します、先生。 | Initiating codebase analysis. |
| cue_query_ja | Notice | リポジトリを照会中。 | Querying repository. |
| cue_search_done_ja | Notice | 対象を確認しました。 | Target located. |
| validated_ja | Report | 検証完了。すべてのテストが正常に通過しました。 | Validation complete. All tests passed. |
| gs_ack_ja | Affirmative | 承知しました、先生。 | Affirmative. |

## Clip lengths (measured)

boot_ja 2.75 s · task_ack_ja 3.96 s · cue_query_ja 1.66 s · cue_search_done_ja 1.73 s · validated_ja 4.71 s · gs_ack_ja 2.02 s

## Storyboard 16:9 (36 s, 1080 frames)

| # | Time · frames | Moment | Card | Main action | Source | Subtitle and sound |
|---|---|---|---|---|---|---|
| 1 | 0.0 to 3.0 · 0 to 90 | Silence | blur-slide | A faint gold ember breathes; "Claude works in silence." blurs in at 0.5 s and holds; STATE · STANDBY in mono | ember drawn in code | Low room tone only |
| 2 | 3.0 to 7.0 · 90 to 210 | Boot | radial-wave | One light wave from the center at 3.2 s wakes the gold core; "Raphael reports." at 4.2 s; band slides up | `core-raphael.svg`, `hud.ts` look | boot_ja at 3.4 s; 《Notice》 System initialized. Ready for instructions.; soft rise into the wave |
| seam | 7.0 | | light-leak-burn | The core's rays burn through to the app | | Air whoosh |
| 3 | 7.0 to 9.5 · 210 to 285 | Inside Claude | drone-dive-landing | The whole Claude window, then a dive down to the margin core; the prompt "fix the failing test" is sent at 9.2 s | clean app still | Prompt send click |
| 4 | 9.5 to 13.6 · 285 to 408 | Send line | voice-waveform-live | Close on the core and the band; the bars move with the clip | core + band | task_ack_ja at 9.6 s; 《Understood》 Initiating codebase analysis. |
| seam | 13.6 | | flash-cut | Hard cut on the clip's end | | Tick |
| 5 | 13.6 to 18.6 · 408 to 558 | Work cues | reticle-lock-on | App view with the left callouts; a reticle scans the repo list, then bites on "Target located." at 16.4 s; hold 1.5 s | app still + callouts | cue_query_ja at 14.0 s (《Notice》 Querying repository.); cue_search_done_ja at 16.4 s (《Notice》 Target located.); lock click on the bite |
| 6 | 18.6 to 25.0 · 558 to 750 | Report | pull-back-isolation | Slow pull back from the band to the full core; a small mono label "Spoken on your machine · Kokoro" at 22.5 s; hold to 25.0 | core + band | validated_ja at 19.2 s; 《Report》 Validation complete. All tests passed.; low swell |
| 7 | 25.0 to 29.5 · 750 to 885 | Tiers | palette-theme-ripple | A ripple from the center turns gold to teal at 25.6 s; TIER · GREAT SAGE label; hold | `core-great-sage.svg` | gs_ack_ja at 26.4 s (承知しました、先生。); 《Affirmative》 Affirmative.; shimmer on the ripple |
| seam | 29.5 | | light-leak-burn | Teal rays burn to black | | Air |
| 8 | 29.5 to 36.0 · 885 to 1080 | End card | letterspace-materialize | Gold and teal cores dim at the sides; RAPHAEL CORE forms with wide spacing at 29.8 s; install command at 31.5 s; repo line at 32.5 s; hold 3.5 s | wordmark in Rajdhani | Settle tone; silence at the end |

## Storyboard 9:16 (24 s, 720 frames)

Same shots, reframed with the core centered and the band below it; shot 3 shortened, the tier shot folded into the end card.

| # | Time | Moment | Notes |
|---|---|---|---|
| 1 | 0.0 to 2.5 | Silence | "Claude works in silence." two lines |
| 2 | 2.5 to 6.0 | Boot | boot_ja at 2.8 s |
| 3 | 6.0 to 7.5 | Inside Claude | 1.5 s dive, prompt sent at 7.3 s |
| 4 | 7.5 to 11.6 | Send line | task_ack_ja at 7.6 s |
| 5 | 11.6 to 15.4 | Work cues | cue_query_ja at 11.8 s, cue_search_done_ja at 13.6 s |
| 6 | 15.4 to 20.5 | Report | validated_ja at 15.6 s |
| 7 | 20.5 to 24.0 | End card | the core ripples to teal behind the wordmark at 20.8 s (gs_ack_ja), install command at 22.0 s, hold |

## Open for production

- Clean app stills: one tidy sample conversation (prompt "fix the failing test"), captured at 2x
- Sound design: synthesized in code (rise, air, tick, lock click, swell, shimmer, settle), or CC0 effects from Freesound with the owner's yes

## Sound (approved 2026-12-12)

All original, made in code: `project/scripts/make_hud_sfx.py` (seeded) and ffmpeg generators.

- **HUD boot-up** (`hud_boot`): sub hum, detuned power sweep and data chirps over the last second of the silence; a chord stab (A5, E6, A6) lands as the core ignites with one bloom.
- **System chime** (`prompt_chime`, E6 then B6) 10 frames before every spoken line; a softer single ping (`prompt_soft`) before the work cues.
- Room tone, air, click, tick, lock, swell, shimmer and settle under the shots; the voice peaks highest.
