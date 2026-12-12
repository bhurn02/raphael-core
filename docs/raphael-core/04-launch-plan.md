# Raphael Core Launch Plan

**Updated:** 2026-12-12 18:03:06 · **Status:** signed 2026-12-12 18:20:34 · **Target:** Open-Source Git Project (Claude Code plugin) · **Commercializing:** no · **Backlog:** BL-REL-001

## 1. Positioning

**One line.** Raphael, the Wisdom King, inside Claude: an animated voice core that reads while Claude works and speaks a one-line report when the reply lands. (`mod/.claude-plugin/plugin.json:4`, `.claude-plugin/marketplace.json`)

**Target developer persona.** A developer who works in Claude Code and the Claude desktop app most of the day, on Windows, macOS or Linux, and finds tools through plugin marketplaces, awesome lists, r/ClaudeAI and X. Anime fans who use Claude are the second audience. (owner, 2026-12-12; README "Install")

**Core pain.** Claude's desktop app is silent: you only know a long turn finished, and what it did, by watching the window. Raphael speaks one line per reply through the bridge in `mod/bridge/raphael_bridge.py`, with an English subtitle in the HUD band. (PRD section 2; ADR-019)

**Differentiation.**

| Alternative | What it gives | What Raphael Core adds |
|---|---|---|
| Claude Code themes (for example ishuagrawal/claude-code-themes) | Colors | An animated core with state, and a voice |
| TTS notification hooks | A beep or a generic spoken line | A persona with seven status prefixes, subtitles, a one-line report of what the reply said |
| Cloud TTS voice mods (ElevenLabs, OpenAI) | Strong voices | No API key and no cloud TTS: Kokoro runs on your machine (rules 2.1, ADR-003) |
| Silent Claude | Nothing to install | Recorded lines work right after install; full voice is one command away |

(alternatives named by the owner, 2026-12-12)

**Adoption goal.** Plugin installs: `claude plugin install raphael-core@raphael-core`. Stars and contributors are not tracked as goals for this launch. (owner, 2026-12-12)

**License and model.** MIT, chosen by the owner 2026-12-12; `LICENSE` is added in L2 (today the repo has none, README "License"). Free, no paid tier, no open-core split. The anime IP stays out: original art and Kokoro voices only (ADR-010), fan disclaimer kept in the README.

## 2. Offer and call to action

**One primary CTA (cro check).** Install the mod:

```
claude plugin marketplace add bhurn02/raphael-core
claude plugin install raphael-core@raphael-core
```

Lives in the README "Install" section and closes every post. The click path ends in a restart of the desktop app and the boot line. `/raphael setup` is the second step, shown after install, never as a competing CTA. Desktop app users get the **+**, Plugins, Add marketplace path in the same section.

**What to say about limits.** Terminal surface is planned (Phase 5); microphone waits on the platform (BL-VOICE-003); full voice needs Python 3.12, git and about 350 MB. Every post states the optional download plainly.

## 3. Messages

| Theme | Line | Proof |
|---|---|---|
| Hear the report | Raphael speaks one line when the reply lands | `mod/hooks/summary.ts`, README "Use" |
| Local voice | Kokoro on your machine, no cloud TTS | rules 2.1, ADR-003, README "About Raphael's voice" |
| In character | Seven status prefixes, Japanese with English subtitles, Raphael and Great Sage tiers | `docs/raphael-core/specs/voice-persona.md`, ADR-018 |
| Easy start | Two commands to install; recorded lines work at once | README "Install", clean-machine check 2026-12-12 |

**Words to avoid:** "official", "the anime's voice", "widely used", "battle-tested", any count not fetched in L2.

## 4. Roadmap (public)

Raphael Core grows into one all-in-one plugin: the voice core plus the session tools the owner runs today as separate plugins. Posts and the README may name these as planned, never as shipped.

| Next | What | Source |
|---|---|---|
| 1 | **Terminal version:** a core in the row above the prompt in `claude` (raster or block characters), state, subtitle, and the same voice through the per-OS player | delivery plan Phase 5 (5.1, 5.2) |
| 2 | **HUD options with Flightdeck info:** the HUD band and a panel restyled in Raphael colors, each part switchable: model, effort, context, usage, permission checks, subagents, turn receipt, session log | BL-UI-002, owner 2026-12-12 |
| 3 | **Effort and cache inside Raphael:** reasoning effort set per prompt and shown under the prompt box; prompt-cache meter, countdown to expiry, keep-warm during breaks and the cost of a cold cache, spoken as Raphael's Warning or Notice lines | BL-SUITE-001, owner 2026-12-12 |

**Features replicated inside Raphael Core** (owner, 2026-12-12): Raphael builds its own versions of these features, so one plugin replaces the four. They are written for Raphael Core in its look and voice; the originals are MIT (licenses fetched 2026-12-12) and are credited in the README toolkit as the inspiration. Any code copied rather than rewritten keeps its copyright notice in `THIRD_PARTY_NOTICES.md`.

| Plugin | Author repo | Brings |
|---|---|---|
| Flightdeck 0.6.2 | scasella/claude-flightdeck | Live agent dashboard: vitals, permission checks, subagent cards, turn receipt, session log |
| effortless 1.72.0 | HeyCubit/effortless | Automatic effort per prompt, cache-warm countdown |
| cache-tax | karanb192/cache-tax | Keep-warm (`/keepwarm 90m` pings the cache during a break; costs tokens, so you choose the window), rewrite-cost estimate before a cold send |
| prompt-cache-control | Nasrallah-Adel/claude-prompt-cache-control | Cache read and write meter, TTL countdown, Clear with a handoff brief |

Each feature gets its own ADR and spec before it is built (which parts come first, settings names, what Raphael speaks). The originals keep working side by side until Raphael's version replaces them.

## 5. Run order

1. **L2:** README hygiene (license section, MIT `LICENSE`, CHANGELOG, issue templates if wanted), fact-check against the code, live counts.
2. **L3:** private-path and secret scan of the public tree, GitHub description and topics, gate output, `v1.0.0` tag and release (plugin is already `1.0.0`) after the owner's yes.
3. **L4:** drafts for Claude and skill directories, r/ClaudeAI plus one anime subreddit, an X post and thread with `docs/images/demo.webp`, and Show HN. Nothing is posted.

## Signature

- [x] Signed by the owner: 2026-12-12 18:20:34

## L2 fact-check (2026-12-12)

| Claim | Source | Result |
|---|---|---|
| Install: `claude plugin marketplace add bhurn02/raphael-core`, `claude plugin install raphael-core@raphael-core` | `.claude-plugin/marketplace.json`, `mod/.claude-plugin/plugin.json:2`; clean-machine install 2026-12-12 | confirmed |
| `/raphael` settings: tier, voice, sensei, address, cues, motion, side, pack, setup, path | `mod/hooks/register.tsx:343` (argument hint) | confirmed |
| `/raphael-spike` look, standby, listening, boot, reply, `--ack`, cue | `mod/hooks/register.tsx:238`, `:241`, `:258`, `:276` | confirmed |
| Full voice is about 350 MB | `kokoro-v1.0.onnx` 311 MB + `voices-v1.0.bin` 27 MB on this machine | confirmed |
| Diagram nodes (`register.tsx`, `player.ts`, `scene.ts`, `hud.ts`, `raphael_bridge.py`, `ja_phonemes.py`) | `ls mod/hooks mod/bridge` | confirmed |
| Bridge error file under `plugins/data/raphael-core-inline` | marketplace installs use `raphael-core-raphael-core` (`ls ~/.claude/plugins/data`) | corrected |
| Clip playback commands used `C:\System\raphael-core` | private machine path | corrected to paths from the clone root |
| "No license file yet" | owner chose MIT 2026-12-12 | corrected: `LICENSE`, `mod/LICENSE`, manifest `license`, badge |

**Live traction** (fetched 2026-12-12):

```
$ gh api repos/bhurn02/raphael-core --jq "{stars:.stargazers_count,forks:.forks_count,visibility:.visibility}"
{"forks":0,"stars":0,"visibility":"public"}
$ gh search code "bhurn02/raphael-core"        -> none found
$ gh search code "raphael-core@raphael-core"   -> none found
```

Downloads: not published to npm, PyPI or crates.io (plugin marketplace only, no install counter). External use: none found. Social-proof gate: no popularity claim in the README or this plan; none may be added.

**For L3:** tracked files outside the README still carry local paths with the owner's user name (`CLAUDE.md:42`, `docs/raphael-core/01-prd.md:175`, `docs/memory/`); these are docs, not runtime paths.
