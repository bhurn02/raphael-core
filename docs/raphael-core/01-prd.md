# Raphael Core PRD

**Version:** 0.1 · **Updated:** 2026-12-09 21:15:42 · **Status:** Locked 2026-12-09

## 1. Summary

Raphael Core is a Claude desktop mod that gives Claude the Raphael Voice Core identity from the Raphael TV launcher (`C:\System\rafael-launcher`) and the "TV Home Screen · Raphael HUD" design canvas (Voice core artboard). It themes the app, keeps an animated Voice Core panel beside the chat, and has Raphael speak a one-line summary of each reply in a local Kokoro voice. Like the launcher, Raphael speaks Japanese and shows an English subtitle; "Call me Sensei" is on by default, and turning it off switches the voice to English.

## 2. Problem and current state

- Raphael exists today as an Android TV launcher with its own voice, captions and animated core. Claude, where the owner does most of their work, has none of it.
- Claude's desktop app shows plain text; replies are silent.
- The launcher already has the pieces worth reusing: the palette and type in `THEME.md` and `design/tokens.json`, recorded voice lines in `app/assets/voice/` (English plus seven `_ja` Sensei takes with `env.txt` envelopes), the Kokoro voices `af_heart` and `jf_alpha`, and the misaki phoneme pipeline for Japanese (launcher ADR-010).

## 3. Users and roles

One role: the **owner**, a single person using Claude in the desktop app (Code tab) on Windows 11. No other users, accounts or permissions.

## 4. Goals and non-goals

Goals:

1. Claude's desktop app looks like Raphael: the Voice Core palette, Rajdhani and Share Tech Mono, dark ground.
2. The Voice Core lives in the backdrop behind the conversation, like a full-window theme scene (core framed so the chat column stays readable), and shows Raphael's state: STANDBY, READING (a prompt was sent: Raphael says an affirmative and reads while Claude works), SPEAKING, and LISTENING only while Claude's mic is toggled on (ADR-013). If the backdrop cannot pulse with speech smoothly, the core moves to a pane beside the chat.
3. When Claude finishes a reply, Raphael says a one-line summary of it, with a caption tagged by the persona (Notice, Answer, Affirmative, Negative, Understood, Report, Warning; `specs/voice-persona.md`, ADR-018).
4. A Raphael settings surface, modelled on the launcher's: voice on or off, Call me Sensei, motion, palette.
5. Japanese by default: with Call me Sensei on (the default), Raphael speaks Japanese, addresses the owner as 先生, and shows the English subtitle with its tag, as in the launcher. Off: English voice, same subtitle.
6. Runs on Windows 11 first and on macOS and Linux without changes, like other Claude theme mods: no Windows-only paths or players in the desktop path.
7. Microphone: the owner talks to Raphael through the app's built-in dictation (the mic in the prompt box; the terminal's voice dictation where the build has it). Typing and dictated text do not change the core (the desktop app does not show them to mods). LISTENING shows only while Claude's mic is toggled on, once the app exposes that toggle to mods; on send, Raphael answers with an affirmative and goes to READING (ADR-013).
8. A terminal version: a simple Jarvis-style core in the row above the prompt (block-character or raster core that pulses while Raphael speaks, state label, subtitle), with the same voice.

Non-goals:

- Reading full replies aloud, or reading code.
- Using the anime's art, lettering or voice (launcher ADR-006 holds here too).
- The editor (VS Code) surface beyond what the terminal version gives.
- Raw microphone capture inside the mod: mods have no audio input, so v0.1 relies on dictation (goal 7).

## 5. First release scope

v0.1 ships theme, panel and voice together.

### 5.1 Deliverables

| # | Deliverable | Notes |
|---|---|---|
| D1 | Theme | `$.theme.set` at session start; "Raphael (gold)" by default, "Great Sage (teal)" as the alternative; dark only |
| D2 | Voice Core backdrop | Animated SVG core behind the conversation (layout like a full-window theme scene), pulsing with speech, still under reduced motion |
| D3 | HUD overlay | RAPHAEL title, state label, subtitle strip with tag; in the backdrop, or a pane beside the chat if the spike says so |
| D4 | Reply voice | On reply completion, one model call returns an English subtitle, its tag and a Japanese line; Kokoro renders the spoken line, the mod plays it, shows the subtitle and pulses the core |
| D5 | Fixed lines | Recorded launcher clips for session start (boot) and notices; `_ja` take when Sensei is on |
| D6 | Settings | Voice, Call me Sensei (on by default), motion, palette; a `/raphael` command opens them |
| D8 | Terminal core | `AbovePrompt` row: animated core (Raster or block characters), state, subtitle; audio through a per-OS player command, since the terminal's own player is silent on Windows and Linux |
| D9 | Prompt acknowledgement | `prompt.submit` plays the affirmative line and sets READING until the reply; LISTENING only from the mic toggle when the app exposes it (ADR-013) |
| D7 | TTS bridge | Python script that takes text and a voice, runs Kokoro (misaki phonemes for Japanese), returns WAV plus an envelope |

## 6. Workflows

### 6.1 Session start

```mermaid
sequenceDiagram
  participant App as Claude desktop
  participant Mod as Raphael mod
  App->>Mod: session.start
  Mod->>App: theme.set (palette from settings)
  Mod->>App: open Voice Core pane
  Mod->>App: play boot clip (boot_ja when Sensei is on)
  Mod->>App: caption "Notice · System initialized. Ready for instructions."
```

### 6.2 A reply

```mermaid
sequenceDiagram
  participant Owner
  participant Mod as Raphael mod
  participant TTS as Kokoro bridge
  Owner->>Mod: prompt.submit (affirmative line, state READING)
  Note over Mod: Claude works
  Mod->>Mod: turn.complete: take the reply text
  Mod->>Mod: model call: tag + English caption + short spoken line + Japanese line (prefix added by the mod)
  Mod->>TTS: Japanese line + jf_alpha (English line + af_heart with Sensei off)
  TTS-->>Mod: WAV + envelope
  Mod->>Owner: play audio, state SPEAKING, caption, core pulses from envelope
  Mod->>Owner: back to STANDBY when playback ends
```

A new prompt while Raphael speaks cuts the speech off.

### 6.3 Settings

The owner runs `/raphael` or opens the panel's settings, changes a toggle, and the change applies at once (palette re-sends the theme; Sensei switches the voice and fixed clips; address picks 先生 or 陛下; pack switches persona and launcher lines; cues silences work cues). Settings: `specs/voice-persona.md` section 7.

### 6.4 States and moments

This section stands in for a separate user journey (`03-user-journey.md`): the mod has one user, no menus and no routes, so a state and moment map covers what a journey would. The owner approved this on 2026-12-09.

```mermaid
stateDiagram-v2
  [*] --> STANDBY: session start (boot line)
  STANDBY --> READING: prompt sent (affirmative line)
  READING --> SPEAKING: reply finishes, voice on
  READING --> STANDBY: reply finishes, voice off
  SPEAKING --> STANDBY: playback ends
  SPEAKING --> READING: new prompt while speaking (speech cut off, affirmative)
  SPEAKING --> STANDBY: Kokoro missing or slow, or audio fails (subtitle only)
  STANDBY --> LISTENING: Claude mic toggled on (once the app exposes it)
  LISTENING --> STANDBY: mic toggled off
```

What the owner sees follows the launcher, not the Voice core artboard's demo label (owner, 2026-12-09). STANDBY, LISTENING and SPEAKING are internal state names only; on screen the launcher's conventions apply:

- **Header:** `RAPHAEL` (Rajdhani Light, wide letter spacing) with a `//` scan line under it, as the launcher's `// HOME SCAN · HISENSE A4` (`MainActivity.java:243-246`); here `// CLAUDE · <project>`.
- **Status line:** `SYSTEM NOMINAL` in the line color, or `ATTENTION REQUIRED` in gold when something needs the owner (`MainActivity.java:837-838`).
- **Reading:** after a prompt is sent, the acknowledgment line with the caption 《Understood》 Understood. (ADR-018), then work cues (《Notice》 Searching... / Analyzing...) as tools run, spoken unless cues are off, and the core pulses as the launcher does while a line plays, until the reply finishes (ADR-013).
- **Listening:** only while Claude's mic is toggled on: the core's listening rings plus the caption 《Listening》 Speak now… (`MainActivity.java:94, 113`). Listening captions are not logged (`MainActivity.java:645`).
- **Speaking:** the caption 《Notice》, 《Answer》, 《Affirmative》, 《Negative》, 《Understood》, 《Report》 or 《Warning》 with its detailed line, while the voice says the prefix and a shorter line, while the core pulses with the voice (`notice`, `showSub`).
- **Idle:** the last caption fades; a long idle may show `RAPHAEL // STANDBY`, as the launcher's screensaver (`RafaelDream.java:42`).

States on each surface:

Desktop placement (ADR-014, ADR-015): the core sits in the right margin of the backdrop, clear of the chat column; the HUD is a row in the band above the prompt.

| State or case | Desktop backdrop | HUD band above the prompt | Terminal row |
|---|---|---|---|
| Idle (STANDBY) | Core turns slowly, low glow | RAPHAEL, `// CLAUDE · <project>`, `SYSTEM NOMINAL`; last caption fades out | Small dim core, `SYSTEM NOMINAL` |
| Reading (READING) | Core pulses while Claude responds, with the launcher's own pulse for a line playing with no loudness read (`0.45 + 0.4 x abs(sin 9t x sin 2.3t)`) | 《Understood》 Understood., then work cues | Core brightens, 《Understood》 Understood. |
| Listening (LISTENING, mic toggled only) | Listening tick rings, faster glow | 《Listening》 Speak now… | Core brightens, 《Listening》 |
| Speaking (SPEAKING) | Core and rays pulse with the clip's envelope | 《tag》 caption with level bars | Core pulses with the envelope, 《tag》 caption |
| Voice off | As idle after a reply | Caption shows, no audio, no pulse | Caption only |
| Kokoro missing or slow (no clip after a timeout) | Stays idle | Caption shows; `ATTENTION REQUIRED` and one 《Warning》 per session naming the cause | Caption, one 《Warning》 |
| Audio won't play | Stays idle | Caption shows; `ATTENTION REQUIRED`, one 《Warning》 | Caption, one 《Warning》 |
| Reduced motion | Still core at rest, full opacity; no rotation or pulse | Header, status and captions only | Static core, text only |

Moments:

| Moment | What Raphael does |
|---|---|
| Session start | Theme set, core drawn, boot line (`boot_ja` with Sensei on), caption 《Notice》 System initialized. Ready for instructions. |
| Typing or dictating | Nothing changes (not visible to mods on the desktop) |
| Mic toggled on | Listening rings and 《Listening》 Speak now…, once the app exposes the toggle (ADR-013) |
| Prompt sent | 《Understood》 Understood.: English "Understood." or, with Sensei, 「了解しました、先生。」 (`ack`, `ack_ja`), then READING while Claude works |
| Tools run | Caption 《Notice》 Searching... or Analyzing...; spoken once per change, at most every 6 s, unless the `cues` setting is off |
| Reply finishes | Glossary clip, or Haiku line rendered by Kokoro; speaking with its 《tag》 caption |
| New prompt while speaking | Speech cut off, affirmative, reading |
| A setting changes | Applies at once: palette re-sends the theme, Sensei switches voice and clips, voice off stops speech, motion off stills the core |

## 7. Data and integrations

- **Claude mod API** (`claude-code` types, build 2.1.330): `$.theme.set`, `ui.render` Pane and Backdrop, `turn.complete`, `prompt.submit`, `$.audio.play` with base64 WAV, `$.process.run`, `$.store` for settings, `$.command.register`, `$.model` for the summary.
- **Kokoro TTS**, local, through the owner's existing Python environment from the launcher project. Voices `af_heart` (English) and `jf_alpha` (Japanese).
- **misaki** `JAG2P` with `pyopenjtalk-plus`, `fugashi`, `unidic-lite`, `jaconv`, `mojimoji` on Python 3.12 for Japanese phonemes (launcher ADR-010).
- **Assets copied from the launcher:** voice clips and `env.txt`, fonts, palette tokens.
- No network calls, no accounts, no stored personal data beyond settings in `$.store`.

## 8. Constraints

- Windows 11 first; macOS and Linux must work with no code changes (the TTS bridge is plain Python; the terminal player is picked per OS). Audio plays through a per-OS player on every surface (ADR-011).
- Local only: no cloud TTS (launcher ADR-010 rejected edge-tts).
- Original art and voice only.
- No redesign. The look, core geometry, palette, type, voice lines and clips come from the launcher (`THEME.md`, `design/tokens.json`, `web/voice-core/voice-core.js`, `app/assets/`). A component the launcher lacks is built with the skills the launcher used, so it matches: lemo-opuscar's hologram-hud style, `url-to-motion-design`, video-shotcraft motion references and `frontend-design` (launcher `docs/rafael-hub/04-launch-plan.md`, Credits).
- Reduced motion: the core holds still and stays readable.
- Kokoro on CPU takes a few seconds per line; the summary stays to one line to keep that short.
- The repo is private (`bhurn02/raphael-core`) until the owner decides otherwise.

## 9. Success measures

- On a reply, Raphael's voice starts within a few seconds of the text finishing (to be measured on this PC in Phase 1).
- With Sensei on (the default), every spoken line is Japanese with an English subtitle; with it off, every spoken line is English.
- The theme passes `makeColors` with no "Desktop won't paint this theme" line.

## 10. Open questions

1. Resolved 2026-12-09: Kokoro runs from `C:\Users\Bhurn\lemo-opuscar\.venv` (Python 3.12.3, `kokoro_onnx`, `soundfile`), with `core\tts\kokoro-v1.0.onnx` and `voices-v1.0.bin` beside `core\tts\tts.py`, set up by the lemo-opuscar voice tools (launcher launch plan, Credits). The Japanese packages from launcher ADR-010 (`misaki`, `pyopenjtalk-plus`, `fugashi`, `unidic-lite`, `jaconv`, `mojimoji`) are still installed, in a separate Python 3.12.3 venv that the session which built the Sensei takes made in its temporary scratchpad (`%LOCALAPPDATA%\Temp\claude\sª299642275\scratchpad\javenv`, 2026-12-08). Temp folders can be cleared, so Phase 0 moves it to a durable place instead of reinstalling. The bridge reads the venv path from a setting, so other machines point it at their own.
2. Resolved 2026-12-09: glossary first. A reply that matches a line in the launcher's `tools/voice-lines.json` or `tools/voice-lines-ja.json` (boot, report, analysis, not heard and the rest) plays that recorded clip with its `env.txt` envelope, at no cost. Only a reply with no match goes to the cheapest Claude model (Haiku) for the subtitle, the tag and the Japanese line, and Kokoro renders it.
3. Resolved 2026-12-09 (spike): `$.audio.play` resolves but is silent in the Windows desktop app; audio goes through a per-OS player started with `$.process` (ADR-011).
4. Resolved 2026-12-09 (spike): timed redraws reach about 2 draws/s, so the envelope is baked into CSS keyframes per utterance and the core stays in the backdrop (ADR-012).
5. Resolved 2026-12-09: the desktop app raises no `prompt.change` for typing or dictation. Owner decision: no LISTENING from typing; a sent prompt gets an affirmative line and READING; LISTENING only while Claude's mic is toggled on (ADR-013).
6. Later option: an always-listening helper (local speech-to-text through `$.process.spawn`, filling the prompt with `$.prompt.fill`) so the core reacts to your voice level itself. Heavier: a speech model and an OS mic permission.
