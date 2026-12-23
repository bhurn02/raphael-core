# Raphael Core Architecture

**Product:** Raphael Core · the Raphael Voice Core from the TV launcher, inside Claude: theme, animated core and spoken replies
**Updated:** 2026-12-09 22:19:02 (Phase 1 spike)
**PRD:** `docs/raphael-core/01-prd.md` · **Plan:** `docs/raphael-core/02-delivery-plan.md` · **Journey:** PRD section 6.4 (ADR-009)
**Read when:** before a change that adds, moves or connects modules, hooks, the bridge or assets. Open the module file the task touches.

---

## Product Priorities (north star)

1. Raphael feels like the launcher: same look, same voice, Japanese with English subtitles by default.
2. Speech arrives within a few seconds of a reply and never blocks Claude.
3. Works on Windows 11 first and on macOS and Linux without code changes.

## 1. Surfaces

| Surface | Where | Audience | Status |
|---|---|---|---|
| Desktop theme and backdrop core | Claude desktop app (Code tab) | owner | planned |
| HUD overlay or pane | same | owner | planned (ADR-006) |
| Terminal core row | `claude` in a terminal | owner | planned (ADR-008) |

## 2. Stack

- **Mod:** Claude hooks module in TypeScript (`mod/hooks/register.tsx`), API from the `claude-code` types
- **Voice bridge:** Python 3.12, `kokoro_onnx` in `%USERPROFILE%\lemo-opuscar\.venv`; Japanese phonemes from misaki in `%USERPROFILE%\lemo-opuscar\.venv-ja` (Python 3.12.3, rebuilt 2026-12-09 from the old `javenv` freeze, kept out of that repo by its local `.git/info/exclude`; ADR-003); both paths are settings on other machines (work laptop: both venvs present, `.venv-ja` built 2026-12-10 with the README pins on Python 3.12, excluded from lemo-opuscar git; setup steps in `README.md`)
- **Summary model:** cheapest Claude model through `$.model`, only for replies with no glossary match (ADR-005)
- **Assets:** copied from `C:\System\rafael-launcher` (ADR-002); clips played as WAV (ADR-011)
- **Audio out:** `$.process` runs a per-OS player (Windows `powershell.exe` SoundPlayer); `$.audio.play` is silent on Windows in this build
- **Hosting:** private GitHub repo `bhurn02/raphael-core`, installed as a plugin

## 3. Code Structure

```text
mod/        the Claude mod: manifest, hooks, types, assets (voice clips, fonts)
bridge/     Python TTS bridge: text + voice in, WAV + envelope out
tools/      make_glyphs.py (launcher fonts to mod/hooks/glyphs.ts), make_clips.py (launcher clips to WAV and mod/hooks/clips.ts)
docs/       PRD, delivery plan, ICM memory
```

## Module map

| Module | Holds | File |
|---|---|---|
| mod | `look.ts` theme colors and palettes, `scene.ts` Voice Core backdrop (core in the right margin, ADR-015), `hud.ts` + `text.ts` + generated `glyphs.ts` band above the prompt (ADR-014), `settings.ts` owner settings in `$.store` with `/raphael` and a config pane, master switch included (ADR-024), `setup.ts` `/raphael setup` running the shipped `setup.ps1` or `setup.sh` (ADR-023), `register.tsx` states and `/raphael-spike` checks. Audio through a per-OS player (ADR-011), pulse by CSS keyframes (ADR-012) | added as `architecture/mod.md` once its notes outgrow one line |
| bridge | `mod/bridge/raphael_bridge.py` warm Kokoro service and `ja_phonemes.py` helper, file queue in the plugin data folder (ADR-016); mod side `paths.ts`, `bridge.ts`, `player.ts`, `summary.ts`, `glossary.ts` + generated `clips.ts` | added as `architecture/bridge.md` when needed |

## 4. Related Memory & Specs

- Decisions: `docs/memory/02-decisions.md`
- Rules: `docs/memory/03-rules.md`
- Sprint: `docs/memory/04-current-sprint.md`
- Backlog: `docs/memory/05-backlog.md`
