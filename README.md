![The Raphael Voice Core, gold, while Claude works](docs/images/hero.svg)

# Raphael Core

A mod for the Claude desktop app. Raphael's Voice Core sits in the margin, pulses while Claude works, and speaks a short line when a reply finishes, with an English subtitle in the band above the prompt. A recorded clip plays when one fits; anything else is summarized by Haiku and spoken by Kokoro on your own machine. That summary is the only network call.

## Skill Tiers

| Tier | Core | Band | Voice |
|---|---|---|---|
| **Raphael** (default) | <img src="docs/images/core-raphael.svg" width="200" alt="Gold Voice Core"> | <img src="docs/images/hud-raphael.svg" width="420" alt="Gold HUD band with a Report subtitle"> | Gold. Boots with "Ready for instructions", takes a task with "Understood" (了解, ryōkai) |
| **Great Sage** | <img src="docs/images/core-great-sage.svg" width="200" alt="Teal Voice Core"> | <img src="docs/images/hud-great-sage.svg" width="420" alt="Teal HUD band with an Affirmative subtitle"> | Teal. Greets you with "Welcome back", takes a task with "Affirmative" (肯定, kōtei) |

Switch with `/raphael tier great-sage` or `/raphael tier raphael`. The core and band draw in the desktop and mobile apps; the terminal is planned (Phase 5).

## Setup

You need the Claude desktop app (Code tab) and the lemo-opuscar folder with the Kokoro model and two Python 3.12 venvs:

| Part | Where | Without it |
|---|---|---|
| lemo-opuscar | `~/lemo-opuscar`, or `LEMO_OPUSCAR_HOME`, or `/raphael path <folder>` | No voice for summarized lines |
| Kokoro model | `<lemo>/core/tts/kokoro-v1.0.onnx`, `voices-v1.0.bin` | Subtitles only, one warning toast |
| Kokoro venv | `<lemo>/.venv` | Subtitles only, one warning toast |
| Japanese venv | `<lemo>/.venv-ja` | Recorded Japanese clips still play; summarized Japanese lines show as subtitles |

1. **Voice folder.** Copy or clone lemo-opuscar to `%USERPROFILE%\lemo-opuscar` and check that the two model files are in `core\tts\`.

2. **Kokoro venv** (skip if `<lemo>\.venv\Scripts\python.exe` exists). Known good: kokoro-onnx 0.6.1, onnxruntime 1.32.0, numpy 2.5.5, soundfile 0.14.0.

   ```powershell
   py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv"
   ```

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" -m pip install kokoro-onnx==0.6.1 onnxruntime numpy soundfile
   ```

3. **Japanese venv.**

   ```powershell
   py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv-ja"
   ```

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv-ja\Scripts\python.exe" -m pip install misaki==0.9.4 pyopenjtalk-plus==0.4.1.post10 fugashi==1.5.2 unidic-lite==1.0.8 jaconv==0.5.0 mojimoji==0.0.13 SudachiPy==0.7.0 sudachidict-core==20261015
   ```

   This should exit 0. The ONNX Runtime warning it prints is expected; the bridge keeps it out of its protocol.

   ```powershell
   & "$env:USERPROFILE\lemo-opuscar\.venv-ja\Scripts\python.exe" -c "import misaki, pyopenjtalk"
   ```

   If lemo-opuscar is a git checkout, add `.venv-ja/` to its `.git/info/exclude`.

4. **Repo ownership.** If git says "dubious ownership":

   ```powershell
   git config --global --add safe.directory C:/System/raphael-core
   ```

### Load the mod

- **Every session:** add `C:\System\raphael-core\mod` to the `CLAUDE_CODE_PLUGIN_DIRS` environment variable and restart the app. Edits need a restart.
- **One session, with hot reload:** ask Claude to load Raphael Core for testing. It loads the plugin-authoring skill, which starts the app's watch on the session's mods folder, then links `mod/` into `~/.claude/dev-mods/<session id>/raphael-core`; the app asks once to turn on mods. A link made before the skill loads is not picked up. Edits reload when each turn ends.

## Use

`/raphael` opens the RAPHAEL // CONFIG panel in the band (the cog beside the HUD does the same). `/raphael <name> <value>` changes one setting at once. Settings are kept across sessions.

| Command | What it does |
|---|---|
| `/raphael tier great-sage` · `raphael` | Skill Tier: palette, boot line and send word |
| `/raphael voice on` · `off` | Off: subtitles only |
| `/raphael sensei on` · `off` | Call me Sensei: Japanese voice with English subtitles; off, English voice |
| `/raphael address sensei` · `emperor` · `none` | Japanese says 先生 (Sensei) or 陛下 (Your Majesty), English says Master, once per turn; `none` never addresses you |
| `/raphael cues on` · `off` | Work cues spoken while Claude works: "Querying repository.", "Analyzing...", then "Target located." or "Analysis complete." |
| `/raphael motion on` · `off` | Off: a still core and still level bars |
| `/raphael side right` · `left` | Which margin the core sits in |
| `/raphael pack persona` · `launcher` | Persona lines, or the earlier launcher lines |
| `/raphael path <folder>` · `auto` | The lemo-opuscar folder; `auto` uses `LEMO_OPUSCAR_HOME` or `~/lemo-opuscar` |

A prompt that starts with a work verb ("fix ...", "please run the tests", "commit and push") gets the longer send line, "Initiating codebase analysis."; a question or a request for an explanation gets the short one.

The voice engine starts with the first session and stops about 15 seconds after the last session that uses it closes, or when the mod is turned off. Only one runs at a time.

### Try the voice

| Command | Plays |
|---|---|
| `/raphael-spike boot` | The boot line for the current tier, voice and address |
| `/raphael-spike reply <text>` | `<text>` as a finished reply. A glossary line plays its clip at once (try `Validation complete. All tests passed.`); anything else is summarized and rendered |
| `/raphael-spike reply --ack <text>` | The send line first, then the reply |
| `/raphael-spike reading`, then `/raphael-spike cue <tool>` | A work cue for a tool name (`Grep`, `WebSearch`, `Read`, `Agent`); a `reply` after it plays the cue's ending first |
| `/raphael-spike look` · `standby` · `listening` | The theme, or the core in one state |

A round to check everything, then back to your settings:

1. `/raphael tier great-sage`, then `/raphael-spike boot`: teal, "Koku. Shisutemu kidō. Okaerinasai, sensei."
2. Send "fix the readme typo": 《Affirmative》 "Initiating codebase analysis."
3. `/raphael sensei off`, send any prompt: "Affirmative, Master."
4. `/raphael address none`, send a prompt: no Sensei, 陛下 or Master in any line.
5. Ask "where is cueFor defined?": "Querying repository." while Claude searches, "Target located." as the reply comes.
6. `/raphael tier raphael`, `/raphael address sensei`, `/raphael sensei on`.

One clip on its own (names are in `mod/assets/voice/persona/`):

```powershell
(New-Object Media.SoundPlayer "C:\System\raphael-core\mod\assets\voice\persona\gs_ack_ja.wav").PlaySync()
```

Every clip in a row, its name printed first:

```powershell
Get-ChildItem "C:\System\raphael-core\mod\assets\voice\persona\*.wav" | ForEach-Object { $_.Name; (New-Object Media.SoundPlayer $_.FullName).PlaySync() }
```

Clip names: `<line>` English, `<line>_master` English with Master, `<line>_ja` Japanese with 先生, `_ja_emperor` with 陛下, `_ja_none` with no address; a `gs_` prefix is Great Sage's take.

## How it works

```mermaid
flowchart LR
  app[Claude desktop app] --> hooks[mod/hooks/register.tsx]
  hooks -->|unmatched reply| haiku[Haiku summary]
  hooks -->|matched line| clips[mod/assets/voice]
  hooks -->|request file| queue[plugin data: bridge/]
  queue --> bridge[mod/bridge/raphael_bridge.py<br/>Kokoro venv]
  bridge -->|Japanese text| ja[mod/bridge/ja_phonemes.py<br/>Japanese venv, misaki]
  bridge -->|WAV and envelope| queue
  clips --> player[mod/hooks/player.ts]
  queue --> player
  player --> os[PowerShell SoundPlayer, afplay, paplay or aplay]
  hooks --> scene[mod/hooks/scene.ts: core]
  hooks --> hud[mod/hooks/hud.ts: band]
```

The mod and the bridge talk through files in the plugin's data folder. Sessions sign in to the bridge (`clients/<session>.json`) and sign out at session end; `owner.json` keeps it to one.

## Develop

The gate, before every commit:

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

Persona clips come from `tools/persona-lines.json`. Render only the lines you changed:

```powershell
& "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" tools/make_persona_clips.py --ids boot_ja,gs_ack
```

Then check them with Whisper against a copy of `mod/assets/voice/persona/` (it writes a `words.json` beside the clips; add `--lang en` for English-only lines):

```powershell
& "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" "$env:USERPROFILE\lemo-opuscar\core\tts\asr_check.py" tools/persona-lines.json <copy of the persona folder>
```

The README images are drawn by the mod's own code:

```powershell
node tools/render_readme_images.mjs
```

## Troubleshooting

| You see | Cause | Fix |
|---|---|---|
| Toast "Raphael: voice bridge not found. Replies show as subtitles only." | Kokoro venv or model missing | Setup steps 1 and 2, or `/raphael path <folder>` |
| Japanese replies silent, English fine | `.venv-ja` missing | Setup step 3 |
| `/raphael` missing in a new session | The dev link is per session | Load it in that session, or use `CLAUDE_CODE_PLUGIN_DIRS` |
| A line failed to render | The bridge's answer | Read the `error` field in `~/.claude/plugins/data/raphael-core-inline/bridge/*.res.json` |

## Docs

- Product: `docs/raphael-core/01-prd.md` · plan: `docs/raphael-core/02-delivery-plan.md` · specs: `docs/raphael-core/specs/`
- Voice and wording: `RAPHAEL_PERSONA.md`; the earlier launcher lines are in `voice-packs/launcher-v1/`
- Decisions and project memory: `docs/memory/00-index.md`

No license file yet.
