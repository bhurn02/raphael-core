<p align="center">
  <img src="docs/images/demo.webp" alt="Raphael in the Claude desktop app: the gold core in the right margin, the boot line spoken with its subtitle in the band, then a switch to the teal Great Sage tier and back" width="800">
</p>

<h1 align="center">Raphael Core</h1>

<p align="center">
  <b>Summon Raphael, the Wisdom King, inside Claude.</b><br>
  A fan-made mod for <i>That Time I Got Reincarnated as a Slime</i> (転生したらスライムだった件, <i>Tensei Shitara Slime Datta Ken</i>): an animated voice core in the margin of the Claude desktop app that reads while Claude works, speaks a one-line report when the reply lands, and subtitles every line in English.
</p>

<p align="center">
  <img alt="Claude desktop app mod" src="https://img.shields.io/badge/Claude%20desktop-mod-FFC53D?style=flat&labelColor=02090B">
  <img alt="Voice: local Kokoro" src="https://img.shields.io/badge/voice-local%20Kokoro-3DFFE5?style=flat&labelColor=02090B">
  <img alt="Built with Claude Code" src="https://img.shields.io/badge/built%20with-Claude%20Code-E6FBFF?style=flat&labelColor=02090B">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-FFC53D?style=flat&labelColor=02090B"></a>
</p>

> **Rimuru:** Raphael, I do most of my work in Claude now, and it never says a word. Can you take over?
>
> **Understood.** Initiating codebase analysis.

[How this started](#how-this-started) · [Skill Tiers](#skill-tiers) · [Install](#install) · [Use](#use) · [Try the voice](#try-the-voice) · [How it works](#how-it-works) · [Develop](#develop) · [Troubleshooting](#troubleshooting) · [Roadmap](#roadmap) · [Raphael's toolkit](#raphaels-toolkit)

## How this started

It began with the TV. On 2026-12-08, [RAFAEL Hub](https://github.com/bhurn02/rafael-hub) turned a slow Hisense Android TV into Rafael's home screen: a gold voice core, glyph rings, spoken lines in Kokoro's voice, and Call me Sensei for the Japanese takes. The next evening the question was why Claude, where most of the work happens, had none of it.

On 2026-12-09 at 21:42 the PRD for this mod was locked: the launcher's core, palette and voice, brought into the Claude desktop app without a redesign. By 23:20 the same night it had a spike (sound and a pulsing backdrop), the launcher's Voice Core ported to one SVG, a warm Kokoro bridge with Haiku writing the lines, and a settings panel. At 23:33 it took the official English name, RAPHAEL, and a persona spec of its own: seven status prefixes, a voice that says the meaning while the subtitle shows the detail.

The day after added the persona's voice: 先生 or 陛下 takes, work cues while Claude searches and reads, the Great Sage and Raphael Skill Tiers, Master for the English voice, and a voice engine that stops when Claude closes. Each step came from the owner trying it and saying what was wrong, down to "script does not match the prompt" when a question got the task line. The commit history and `docs/memory/` keep the whole record.

## Skill Tiers

> **Notice.** Two tiers available. Raphael is the default.

| Tier | In the app | Voice |
|---|---|---|
| **Raphael** (default) | <img src="docs/images/app-raphael.png" width="480" alt="Claude desktop app with the gold Raphael core in the right margin and the band subtitle: Notice, System initialized. Ready for instructions."> | Gold. Boots with "Ready for instructions", takes a task with "Understood" (了解, ryōkai) |
| **Great Sage** | <img src="docs/images/app-great-sage.png" width="480" alt="Claude desktop app with the teal Great Sage core in the right margin and the band subtitle: Notice, System online. Welcome back."> | Teal. Greets you with "Welcome back", takes a task with "Affirmative" (肯定, kōtei) |

Switch with `/raphael tier great-sage` or `/raphael tier raphael`. The core and band draw in the desktop and mobile apps; the terminal is planned (Phase 5).

### The core up close

Drawn by the mod's own code (`scene.ts` and `hud.ts`), animated as in the app.

<p align="center">
  <img src="docs/images/hero.svg" alt="The gold Voice Core up close: glyph rings, a diamond and light rays around a bright core" width="800">
</p>

<p align="center">
  <img src="docs/images/core-raphael.svg" width="260" alt="Gold Raphael core">
  <img src="docs/images/core-great-sage.svg" width="260" alt="Teal Great Sage core">
</p>

<p align="center">
  <img src="docs/images/hud-raphael.svg" width="640" alt="Gold HUD band with the subtitle Report, Validation complete. All tests passed.">
  <br>
  <img src="docs/images/hud-great-sage.svg" width="640" alt="Teal HUD band with the subtitle Affirmative, Initiating codebase analysis.">
</p>

## Install

> **Report.** One line installs the mod. One command adds the voice engine.

**The mod.** In a terminal:

```
claude plugin marketplace add bhurn02/raphael-core
claude plugin install raphael-core@raphael-core
```

Or, at a Claude Code prompt in a terminal: `/plugin install raphael-core --marketplace bhurn02/raphael-core`, then `y` to add the marketplace. In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `bhurn02/raphael-core`, then **Add plugin**.

Restart the Claude desktop app. Raphael boots in the next session and already speaks every recorded line: boot, the send line, work cues and common results.

**Full voice.** Type this in Claude:

```
/raphael setup
```

It installs [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar)'s voice core and the **Kokoro voice engine** (about 350 MB, a few minutes), showing each step as a toast. When it finishes, Raphael speaks a one-line report for every reply, with no restart. It needs git and Python 3.12. Windows, macOS and Linux each run their own script (`setup.ps1` or `setup.sh`, shipped in the mod).

| | Raphael speaks | Download |
|---|---|---|
| **Mod only** | The recorded lines; other replies show as subtitles | A few MB |
| **With `/raphael setup`** | Every line: the recorded ones and a one-line report for each reply | About 350 MB, plus Python packages |

**Why a second step?** Most mods are a few files of code. Raphael also speaks lines it has never heard before, on your machine, with no cloud voice: that takes Kokoro and a Japanese reader, which live in Python. The mod never downloads anything on its own: only when you type `/raphael setup`.

### Update or uninstall

Update, then restart the Claude desktop app:

```
claude plugin marketplace update raphael-core && claude plugin update raphael-core@raphael-core
```

Uninstall with `claude plugin uninstall raphael-core@raphael-core`. The voice engine stays in its folder (`~/lemo-opuscar`); delete that folder to remove it too.

<details>
<summary><b>What setup does</b>, and how to do it by hand</summary>

The voice folder is `LEMO_OPUSCAR_HOME` if set, else `~/lemo-opuscar` (`%USERPROFILE%\lemo-opuscar` on Windows). If it is missing, setup clones Lemo-Opuscar there with only its `core/` folder (about 26 MB: the Kokoro core and `asr_check.py`; the whole library: `git -C <folder> sparse-checkout disable`). If it is already there, it is left as it is and its model and venvs are reused. Without git, an empty folder works.

| Part | Where | Without it |
|---|---|---|
| Kokoro model | `<voice folder>/core/tts/kokoro-v1.0.onnx`, `voices-v1.0.bin` | Subtitles only, one warning toast |
| Kokoro venv | `<voice folder>/.venv` | Subtitles only, one warning toast |
| Japanese venv | `<voice folder>/.venv-ja` | Recorded Japanese clips still play; summarized Japanese lines show as subtitles |

The model files come from the [kokoro-onnx release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) and are checked by SHA-256; the bridge tests run at the end. Running it again skips what is in place. Another voice folder: `/raphael path <folder>`, then `/raphael setup`.

By hand, with the default folder on Windows (on macOS and Linux use `python3.12`, `~/lemo-opuscar` and `bin/python`):

```powershell
py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv"
```

```powershell
& "$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe" -m pip install kokoro-onnx==0.6.1 onnxruntime==1.32.0 numpy==2.5.5 soundfile==0.14.0
```

```powershell
py -3.12 -m venv "$env:USERPROFILE\lemo-opuscar\.venv-ja"
```

```powershell
& "$env:USERPROFILE\lemo-opuscar\.venv-ja\Scripts\python.exe" -m pip install misaki==0.9.4 pyopenjtalk-plus==0.4.1.post10 fugashi==1.5.2 unidic-lite==1.0.8 jaconv==0.5.0 mojimoji==0.0.13 SudachiPy==0.7.0 sudachidict-core==20261015
```

Then put the two model files in `core/tts/`. The ONNX Runtime warning the Japanese venv prints on import is expected; the bridge keeps it out of its protocol.

</details>

### From a clone, for development

```powershell
git clone https://github.com/bhurn02/raphael-core.git; cd raphael-core
```

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

The repo's `setup.ps1` runs the same setup (it asks before Kokoro; `-Kokoro` or `-NoKokoro` answer up front) and adds `mod/` to the `CLAUDE_CODE_PLUGIN_DIRS` user variable, so the mod loads from the clone in every session; edits need an app restart. On macOS and Linux run `sh mod/setup.sh` and point `CLAUDE_CODE_PLUGIN_DIRS` at `mod/` yourself. Do not also install from the marketplace (two copies).

For hot reload in one session, ask Claude to load Raphael Core for testing: it loads the plugin-authoring skill, which starts the app's watch on the session's mods folder, then links `mod/` into `~/.claude/dev-mods/<session id>/raphael-core`; the app asks once to turn on mods. A link made before the skill loads is not picked up. Edits reload when each turn ends. Not in a session that already loads the mod.

## Use

> **Answer.** One command per setting. Changes apply at once.

`/raphael` opens the RAPHAEL // CONFIG panel in the band (the cog beside the HUD does the same). `/raphael <name> <value>` changes one setting at once. Settings are kept across sessions.

| Command | What it does |
|---|---|
| `/raphael on` · `off` | The whole mod. Off: no theme, core, band or voice, and the voice engine stops; `/raphael on` brings it back |
| `/raphael tier great-sage` · `raphael` | Skill Tier: palette, boot line and send word |
| `/raphael voice on` · `off` | Off: subtitles only |
| `/raphael sensei on` · `off` | Call me Sensei: Japanese voice with English subtitles; off, English voice |
| `/raphael address sensei` · `emperor` · `none` | Japanese says 先生 (Sensei) or 陛下 (Your Majesty), English says Master, once per turn; `none` never addresses you |
| `/raphael cues on` · `off` | Work cues spoken while Claude works: "Querying repository.", "Analyzing...", then "Target located." or "Analysis complete." |
| `/raphael motion on` · `off` | Off: a still core and still level bars |
| `/raphael side right` · `left` | Which margin the core sits in |
| `/raphael pack persona` · `launcher` | Persona lines, or the earlier launcher lines |
| `/raphael setup` | Installs the Lemo-Opuscar core and the Kokoro voice engine for full voice; steps show as toasts |
| `/raphael path <folder>` · `auto` | The voice folder; `auto` uses `LEMO_OPUSCAR_HOME` or `~/lemo-opuscar` |

A prompt that starts with a work verb ("fix ...", "please run the tests", "commit and push") gets the longer send line, "Initiating codebase analysis."; a question or a request for an explanation gets the short one.

The voice engine starts with the first session and stops about 15 seconds after the last session that uses it closes, or when the mod is turned off. Only one runs at a time.

### Try the voice

> **Notice.** Every moment can be summoned on demand.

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

One clip on its own, from the root of a clone (names are in `mod/assets/voice/persona/`):

```powershell
(New-Object Media.SoundPlayer "$PWD\mod\assets\voice\persona\gs_ack_ja.wav").PlaySync()
```

Every clip in a row, its name printed first:

```powershell
Get-ChildItem ".\mod\assets\voice\persona\*.wav" | ForEach-Object { $_.Name; (New-Object Media.SoundPlayer $_.FullName).PlaySync() }
```

Clip names: `<line>` English, `<line>_master` English with Master, `<line>_ja` Japanese with 先生, `_ja_emperor` with 陛下, `_ja_none` with no address; a `gs_` prefix is Great Sage's take.

## How it works

> **Answer.** The mod draws and decides. The bridge speaks. Only the summary leaves the machine.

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

> **Warning.** Run the gate before every commit.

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

The images under The core up close are drawn by the mod's own code:

```powershell
node tools/render_readme_images.mjs
```

## Troubleshooting

> **Negative.** Voice unavailable. Isolating the cause.

| You see | Cause | Fix |
|---|---|---|
| Toast "Raphael: voice engine not installed (type /raphael setup). Replies show as subtitles only." | Kokoro venv or model missing | `/raphael setup`, or `/raphael path <folder>` if the engine is elsewhere |
| Japanese replies silent, English fine | `.venv-ja` missing | `/raphael setup` |
| `/raphael` missing in a new session | The dev link is per session | Load it in that session, or use `CLAUDE_CODE_PLUGIN_DIRS` |
| A line failed to render | The bridge's answer | Read the `error` field in `~/.claude/plugins/data/raphael-core-raphael-core/bridge/*.res.json` (`raphael-core-inline` when loaded from a clone) |

## About Raphael's voice

> **Notice.** All voices are synthetic. No actor is imitated.

Raphael's voice in the anime belongs to its voice actors, and a fan project has no way to ask their permission, so this mod never imitates or clones them. Every line is spoken by Kokoro (through `kokoro-onnx`), an open text-to-speech model (Apache-2.0), with its built-in synthetic voices: `af_heart` in English and `jf_alpha` in Japanese, the Japanese read through [misaki](https://github.com/hexgrad/misaki) and OpenJTalk so the words come out right. The glyphs on the core are an invented script from the launcher. The anime's art, lettering and voice are not used.

Fixed moments (boot, the send line, work cues, common results) are clips rendered ahead of time in `mod/assets/voice/`; anything else is rendered on your machine as the reply lands. Please keep new lines synthetic or your own voice.

## Roadmap

> **Notice.** Planned, not shipped. Raphael is becoming one plugin for the whole session.

| Next | What |
|---|---|
| 1 | **Terminal:** the core, its state and the subtitle in the row above the prompt in `claude`, with the same voice |
| 2 | **HUD options:** session info in the band and a panel, in Raphael's colors, each part switchable: model, effort, context, usage, permission checks, subagents, turn receipt, session log |
| 3 | **Effort and cache:** reasoning effort set per prompt, a prompt-cache meter and countdown, keep-warm during a break, and the cost of a cold cache, with Raphael speaking the warning |

Items 2 and 3 are Raphael's own versions of features from [Flightdeck](https://github.com/scasella/claude-flightdeck), [effortless](https://github.com/HeyCubit/effortless), [cache-tax](https://github.com/karanb192/cache-tax) and [prompt-cache-control](https://github.com/Nasrallah-Adel/claude-prompt-cache-control) (all MIT), credited here as the inspiration.

## Docs

- Product: `docs/raphael-core/01-prd.md` · plan: `docs/raphael-core/02-delivery-plan.md` · specs: `docs/raphael-core/specs/`
- Voice and wording: `RAPHAEL_PERSONA.md`; the earlier launcher lines are in `voice-packs/launcher-v1/`
- Decisions and project memory: `docs/memory/00-index.md`

## Raphael's toolkit

> **Report.** Listing every skill and tool used in the summoning.

| Credit | What it did |
|---|---|
| [RAFAEL Hub](https://github.com/bhurn02/rafael-hub) (MIT) | The source of the look and voice: the Voice Core, gold and teal palettes, glyphs and the launcher's voice lines, ported without a redesign |
| [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) by lemomo-ai | The voice folder: its Kokoro core and layout, which setup clones; its `asr_check.py` checks every rendered clip; its venv's fontTools outlined the HUD type |
| `plugin-authoring` | The mod itself: hooks, the Voice Core backdrop, the HUD band, `/raphael`, the settings panel and hot reload |
| [project-studio](https://github.com/bhurn02/project-studio) by kinetic.bhurn | The PRD, the delivery plan and ADRs, the agent memory in `docs/memory/`, and this README |
| `brainstorming`, `writing-plans` | The intake and the phased plan behind the PRD |
| [graphify](https://graphify.com), [code-review-graph](https://code-review-graph.com) | Knowledge graphs of the codebase, rebuilt at each wrap-up |
| [Kokoro TTS](https://github.com/thewh1teagle/kokoro-onnx), voices `af_heart` and `jf_alpha` (Apache-2.0) | Every spoken line, recorded clips and live replies, in English and Japanese |
| [misaki](https://github.com/hexgrad/misaki) with OpenJTalk | Reads the Japanese lines into phonemes so Kokoro pronounces them right |
| Whisper | Listens back to each rendered clip to confirm it says the script |
| Claude Haiku | Writes the one-line report for each reply (`$.model`, the mod's only network call) |
| Rajdhani and Share Tech Mono (SIL Open Font License) | The HUD type, outlined into paths in `mod/hooks/glyphs.ts` because mods cannot load fonts |
| [Claude Code](https://claude.com/claude-code) | Built the mod, bridge, scripts and docs with the owner |

## License

[MIT](LICENSE). Kokoro and its voices are Apache-2.0; the HUD fonts are SIL Open Font License.

Raphael Core is an unofficial fan project. *That Time I Got Reincarnated as a Slime* (転生したらスライムだった件, *Tensei Shitara Slime Datta Ken*) and its characters belong to their creators and publishers; this project is not affiliated with or endorsed by them.
