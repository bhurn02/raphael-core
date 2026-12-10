# Raphael Core

A Claude desktop mod: the Raphael Voice Core theme, panel and voice.

Raphael sits in the right margin of the Claude desktop app, pulses while Claude works, and speaks a short line when a reply finishes: a recorded line when one fits, otherwise a line written by the cheapest Claude model and rendered by local Kokoro. Everything but that one model call stays on your machine.

## What you need

| Part | Where it lives | Needed for |
|---|---|---|
| Claude desktop app (Code tab) | | Loading the mod |
| This repo | anywhere, e.g. `C:\System\raphael-core` | The mod itself, in `mod/` |
| lemo-opuscar folder | `~/lemo-opuscar`, or set `LEMO_OPUSCAR_HOME`, or `/raphael path <folder>` | Kokoro model and both venvs |
| Kokoro model | `<lemo>/core/tts/kokoro-v1.0.onnx` and `voices-v1.0.bin` | Any made-up spoken line |
| Kokoro venv (Python 3.12) | `<lemo>/.venv` | English lines; the bridge itself |
| Japanese venv (Python 3.12) | `<lemo>/.venv-ja` | Made-up Japanese lines with Call me Sensei on |
| TypeScript (`tsc`) | global npm | The gate's type check only |

Without the Kokoro venv or model, Raphael still runs: replies show as subtitles only, with one warning toast per session. Without the Japanese venv, recorded Japanese clips still play; made-up Japanese lines fall back to subtitles.

## Setup on a new machine (Windows)

1. **Get the voice folder.** Clone or copy lemo-opuscar to `%USERPROFILE%\lemo-opuscar` (or anywhere, then point the setting at it). Check that `core\tts\kokoro-v1.0.onnx` and `core\tts\voices-v1.0.bin` are there.

2. **Kokoro venv** (skip if `<lemo>\.venv\Scripts\python.exe` exists):

   ```powershell
   py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv"
   ```

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" -m pip install kokoro-onnx==0.6.1 onnxruntime numpy soundfile
   ```

   Known good: kokoro-onnx 0.6.1, onnxruntime 1.32.0, numpy 2.5.5, soundfile 0.14.0.

3. **Japanese venv:**

   ```powershell
   py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv-ja"
   ```

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv-ja\Scripts\python.exe" -m pip install misaki==0.9.4 pyopenjtalk-plus==0.4.1.post10 fugashi==1.5.2 unidic-lite==1.0.8 jaconv==0.5.0 mojimoji==0.0.13 SudachiPy==0.7.0 sudachidict-core==20261015
   ```

   Check it: the command below exits 0. pyopenjtalk-plus prints an ONNX Runtime warning on import; that is expected, and the bridge keeps it off its protocol.

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv-ja\Scripts\python.exe" -c "import misaki, pyopenjtalk"
   ```

   If lemo-opuscar is a git checkout, keep the venvs out of it: add `.venv-ja/` to its `.git/info/exclude`.

4. **Repo ownership.** If git says "dubious ownership" (the folder was made by an administrator):

   ```powershell
   git config --global --add safe.directory C:/System/raphael-core
   ```

5. **Launcher (optional, for design work only):** clone the launcher next to this repo as `C:\System\rafael-launcher`. The mod does not read it at run time.

## Loading the mod

**While developing (hot reload, one session):** in a Claude Code session, ask Claude to load Raphael Core for testing. It links `mod/` into that session's `~/.claude/dev-mods/<session id>/raphael-core` and the app asks once to turn on mods. Edits reload when the turn ends. Each session needs its own link.

**Every session:** add `C:\System\raphael-core\mod` to the `CLAUDE_CODE_PLUGIN_DIRS` environment variable and restart the app. No hot reload this way.

## Using it

- `/raphael` opens the RAPHAEL // CONFIG pane.
- `/raphael <name> <value>` changes one setting at once: `voice on|off`, `sensei on|off` (Japanese voice), `address sensei|emperor|none` (the Japanese voice calls you 先生 (Sensei) or 陛下 (Your Majesty), the English voice Master, once per turn; none never), `motion on|off`, `tier great-sage|raphael` (Skill Tier: Great Sage is teal and says "Affirmative", Raphael is gold and says "Understood"; it replaced the palette option), `side right|left`, `pack persona|launcher` (persona lines, or the earlier launcher lines), `cues on|off` (work cues spoken while Claude works), `path <folder>|auto`.
- Settings are kept across sessions.

## Checks (the gate)

```powershell
claude plugin validate mod
```

```powershell
tsc -p mod
```

```powershell
claude plugin test mod
```

```powershell
& "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" -m unittest discover -s mod/bridge/tests
```

## Troubleshooting

| You see | Cause | Fix |
|---|---|---|
| Toast "Raphael: voice bridge not found. Replies show as subtitles only." | Kokoro venv or model missing | Steps 1 and 2, or `/raphael path <folder>` |
| Japanese replies silent, English fine | `.venv-ja` missing (bridge answers `Japanese voice needs --ja-python`) | Step 3 |
| Mod loads in one session only | Dev link is per session | Load it in that session too, or use `CLAUDE_CODE_PLUGIN_DIRS` |
| Bridge errors to inspect | Result files in `~/.claude/plugins/data/raphael-core-inline/bridge/*.res.json` | Read the `error` field |

## Docs

- Product: `docs/raphael-core/01-prd.md` · plan: `docs/raphael-core/02-delivery-plan.md` · specs: `docs/raphael-core/specs/`
- Voice and wording: `RAPHAEL_PERSONA.md`, spec `specs/voice-persona.md`; the earlier launcher lines are in `voice-packs/launcher-v1/`
- Project memory: `docs/memory/00-index.md`
