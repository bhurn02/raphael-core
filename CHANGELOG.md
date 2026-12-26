# Changelog

## 1.1.0 (2026-12-26)

- `/raphael on` and `/raphael off`, also in the settings panel: turns the whole mod on or off; every other setting is kept
- Plugin icon made from the gold core

## 1.0.0 (2026-12-12)

First public release.

- Voice Core in the margin of the Claude desktop app, with the HUD band above the prompt; the core and band also draw in the mobile app
- Raphael (gold) and Great Sage (teal) Skill Tiers
- Spoken one-line report for each reply, written by Haiku and rendered locally by Kokoro; recorded lines for boot, the send line, work cues and common results
- Japanese voice with English subtitles by default (Call me Sensei); English voice with Master when it is off; address 先生, 陛下 or none
- `/raphael` settings panel and commands: tier, voice, sensei, address, cues, motion, side, pack, path
- `/raphael setup` installs the Lemo-Opuscar core and the Kokoro voice engine on Windows, macOS and Linux; the mod never downloads on its own
- Marketplace install: `claude plugin marketplace add bhurn02/raphael-core`, then `claude plugin install raphael-core@raphael-core`
- One voice engine at a time, stopped when Claude closes; a session that ends leaves the bridge even on engines without `$.fs.remove`
- MIT license
