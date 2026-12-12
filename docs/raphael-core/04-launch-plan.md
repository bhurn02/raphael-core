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

## L4 distribution kit (2026-12-12)

Nothing here has been posted, submitted or opened as a pull request. Each draft goes out only after the owner approves it word for word.

### Checklist

| Channel | Why this one | Status | Draft |
|---|---|---|---|
| [awesome-claude-code-mods](https://github.com/karanb192/awesome-claude-code-mods) (mods.aidojo.si) | The catalog of Claude Code mods; its scanner finds repos with the `claude-code-mod` topic within hours of a push | done: `claude-code-mod` topic added 2026-12-12 (owner), picked up after the next push | none needed |
| [Build with Claude, Themes](https://buildwithclaude.com/themes) ([davepoon/buildwithclaude](https://github.com/davepoon/buildwithclaude)) | 110 listed themes, a Desktop app group of mods with animated backdrops (Snowfall, Pixel Office); entries are added by PR to `web-ui/lib/themes.json` (CONTRIBUTING, "Contributing Themes") | sent: [davepoon/buildwithclaude#1034](https://github.com/davepoon/buildwithclaude/pull/1034), 2026-12-12 | themes.json entry D |
| [claudecodeagents.com, Themes & HUDs](https://www.claudecodeagents.com/mods/category/ui/) | 59 mods ranked by GitHub stars (Flightdeck is there at 357); an aggregator: each page shows the curated lists that carry the mod ("Listed in": awesome-claude-code, jqueryscript/awesome-claude-code, subinium/awesome-claude-code); no submit form seen (owner screenshots, 2026-12-12) | later: follows from the list PRs above; nothing to submit |
| [awesome-claude-code-plugins](https://github.com/ccplugins/awesome-claude-code-plugins) | Plugin list | blocked: GitHub refused the PR ("does not have the correct permissions to execute CreatePullRequest"); the list has merged nothing since 2026-08-12; branch `add-raphael-core` kept on the owner's fork | PR summary A |
| [jqueryscript/awesome-claude-code](https://github.com/jqueryscript/awesome-claude-code) | General Claude Code list, read by claudecodeagents.com | held: the maintainer adds entries in his own batches and merged none of the last 30 PRs; entries show star counts; revisit once Raphael Core has stars | PR summary A |
| [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Largest list, but the maintainer asks for projects with users first and takes suggestions through issues only | later: after outside installs or stars | issue text B |
| Anthropic plugin directory | Reviewed listing in Claude's own plugin browser | ready: icon added at `mod/.claude-plugin/icon.png` (1024 px, the gold core); validator warning cleared | listing copy C |
| r/ClaudeAI | Claude users, the main audience | owner posts today (decided 2026-12-12); check the rules and flair first | Reddit 1 |
| r/TenseiSlime | Tensura fans, the second audience | owner posts today (decided 2026-12-12); check fan-content and self-promotion rules first | Reddit 2 |
| Show HN | Developer audience with a technical angle (local TTS, file-queue bridge, mod API) | in about a week, after Reddit feedback (decided 2026-12-12) | Show HN |
| X post and thread | Claude and anime crowds; the demo carries it | owner posts today with `docs/demo/raphael-core-promo-16x9.mp4` (37 s, with sound) | X |
| TikTok | Short video reaches anime fans and developers outside the Claude crowd | ready: `docs/demo/raphael-core-promo-9x16.mp4` (26.6 s, with sound) | TikTok |
| Instagram Reel | Same vertical video; fans and creators | ready: `docs/demo/raphael-core-promo-9x16.mp4` | Instagram |
| Threads | Short text plus the video; the X crowd on Meta | ready: `docs/demo/raphael-core-promo-9x16.mp4` | Threads |
| Facebook | Anime fan groups and a personal post | ready: `docs/demo/raphael-core-promo-16x9.mp4` on the profile, `docs/demo/raphael-core-promo-9x16.mp4` in groups; post in groups only where their rules allow fan projects | Facebook |
| Dev.to | A build write-up for search and developers | later: write after the first posts | Dev.to outline |
| Product Hunt | Wide launch audience | later: needs a warmed-up account and supporters; no product page beyond the repo | none |
| skills.sh, awesome-claude-skills, MCP registries, Cursor directories | Not a fit: Raphael Core is a mod, not a skill; its one tool is registered inside the mod, not an MCP server; it does not run in Cursor | skipped | none |
| npm, PyPI, crates.io | No package to publish: installs go through the plugin marketplace | skipped | none |

### PR summary A (one line to add, matching each list's format)

```
- [Raphael Core](https://github.com/bhurn02/raphael-core): Tensura fan mod for the Claude desktop app. An animated voice core that speaks a one-line report of each reply, voiced locally by Kokoro, with English subtitles. MIT.
```

### themes.json entry D (Build with Claude)

Appended to `web-ui/lib/themes.json` in a PR, per the repo's CONTRIBUTING:

```json
{
  "slug": "raphael-core",
  "name": "Raphael Core",
  "author": "bhurn02",
  "repo": "bhurn02/raphael-core",
  "path": "mod",
  "kind": "desktop",
  "appearance": "dark",
  "description": "Raphael from Tensura as a gold or teal voice core in the margin that pulses while Claude works, then speaks a one-line report of each reply in a local Kokoro voice, with English subtitles.",
  "preview": "https://raw.githubusercontent.com/bhurn02/raphael-core/main/docs/images/app-raphael.png",
  "install": [
    "/plugin marketplace add bhurn02/raphael-core",
    "/plugin install raphael-core@raphael-core"
  ]
}
```

PR title: `Add Raphael Core theme`. PR body: one line, "Desktop app mod: Raphael's voice core in the margin with spoken one-line reports, local Kokoro voice. MIT."

### Issue text B (later)

> **Raphael Core** · https://github.com/bhurn02/raphael-core
> A mod for the Claude desktop app: an animated voice core in the margin and a HUD band above the prompt. When a reply lands, Raphael speaks a one-line report of it, rendered on your machine by Kokoro, with an English subtitle. Japanese voice by default, English with one setting. Installs with two commands; the voice engine is an optional `/raphael setup`. MIT.

### Listing copy C (later)

- **Name:** Raphael Core
- **Short (60):** A voice core that speaks a one-line report of each reply
- **Description:** Raphael from *That Time I Got Reincarnated as a Slime*, as a fan mod for the Claude desktop app. A gold or teal voice core sits in the margin and shows Raphael's state. When Claude finishes, Raphael speaks one line about the reply, in a local Kokoro voice, with an English subtitle. Unofficial fan project; original art and synthetic voices.

### Reddit 1: r/ClaudeAI

**DRAFT** · video: `docs/demo/raphael-core-promo-16x9.mp4` (upload it as the post's video, text in the body)

**Title:** I gave Claude a voice core: Raphael speaks a one-line report when each reply lands (local TTS, open source)

I do most of my work in the Claude desktop app, and on long runs I kept watching the window to see whether it was done. So I built a mod: an animated voice core in the margin that pulses while Claude works, and when the reply lands, Raphael says one line about it with a subtitle.

- The line comes from Haiku; the voice is Kokoro running on your machine. No cloud TTS and no API key.
- Recorded lines play right after install (boot, the send line, work cues like "Querying repository." while Claude searches).
- Japanese voice with English subtitles by default; `/raphael sensei off` for English.
- Two tiers: Raphael (gold) and Great Sage (teal).

Install:

```
claude plugin marketplace add bhurn02/raphael-core
claude plugin install raphael-core@raphael-core
```

Then `/raphael setup` if you want every reply spoken (about 350 MB, Python 3.12).

It is a fan project for *That Time I Got Reincarnated as a Slime*, built with Claude Code. Next up: a terminal version and session info (effort, context, cache) in the HUD. Feedback welcome, especially on what the one-line report should say.

Repo: https://github.com/bhurn02/raphael-core

### Reddit 2: r/TenseiSlime

**DRAFT** · video: `docs/demo/raphael-core-promo-9x16.mp4`

**Title:** I made Raphael (and Great Sage) into a voice core for my AI coding assistant

Fan project: Raphael lives in the corner of the Claude app I use for work. A gold core with glyph rings pulses while it works, and when it finishes Raphael reports back: "Report. Validation complete. All tests passed." Japanese voice by default, calling you 先生 or 陛下, with English subtitles. Switch to the Great Sage tier for the teal core and "Affirmative."

The voices are synthetic (Kokoro); I did not use or imitate the anime's voice actors, and the art is original.

Free and open source: https://github.com/bhurn02/raphael-core

### Show HN

**DRAFT** · HN takes no video: link `docs/demo/raphael-core-promo-16x9.mp4` from the repo README or a first comment if you upload it to GitHub or YouTube

**Title:** Show HN: Raphael Core, a voice core mod for Claude with local Kokoro TTS

**Body:**

Raphael Core is a mod for the Claude desktop app. It draws an animated core in the margin that shows state (standby, reading, speaking), and when a reply lands it speaks a one-line report of it with a subtitle.

How it works: the mod is a TypeScript hooks module. A reply that matches a recorded line plays its clip at once; anything else goes to Haiku for a one-line summary, then to a Python bridge running Kokoro (kokoro-onnx) on your machine. The mod and the bridge talk through request and response files in the plugin's data folder; one bridge serves every session and exits about 15 seconds after the last one closes. Japanese lines go through misaki and OpenJTalk for phonemes. Audio plays through the OS player (SoundPlayer, afplay, paplay or aplay).

The mod installs with two commands and speaks recorded lines out of the box; full voice is an opt-in `/raphael setup` that fetches Kokoro (about 350 MB) and checks it by SHA-256. It is a fan project for the anime *That Time I Got Reincarnated as a Slime*, MIT licensed.

https://github.com/bhurn02/raphael-core

### X

**DRAFT post**

Raphael, the Wisdom King, now lives inside Claude.

An animated voice core that reads while Claude works and speaks a one-line report when the reply lands. Local Kokoro voice, English subtitles, Japanese by default.

Free, MIT: github.com/bhurn02/raphael-core

[video: `docs/demo/raphael-core-promo-16x9.mp4`]

**DRAFT thread**

1. (the post above, with the demo)
2. Two Skill Tiers: Raphael in gold ("Understood.") and Great Sage in teal ("Affirmative."). `/raphael tier great-sage` switches.
3. The voice runs on your machine: Kokoro through a small Python bridge. The one network call is the summary, made through Claude's own model.
4. While Claude searches and reads, Raphael calls it out: "Querying repository." then "Target located."
5. Install: `claude plugin marketplace add bhurn02/raphael-core`, then `claude plugin install raphael-core@raphael-core`. Next: a terminal version and session info in the HUD.

### The videos

Both cuts are the promo made with video-shotcraft (source in `docs/demo/promo/`), kept out of git; attach the file when posting.

| File | Size | Use on | Notes |
|---|---|---|---|
| `docs/demo/raphael-core-promo-16x9.mp4` | 1920x1080, 37 s, -14.5 LUFS | X, YouTube, Facebook profile, README, Show HN comment | Opens on "Claude works in silence.", HUD boot-up, the real app, work cues, the report, the Great Sage switch, end card with both install lines |
| `docs/demo/raphael-core-promo-9x16.mp4` | 1080x1920, 26.6 s, -14.3 LUFS | TikTok, Instagram Reels, YouTube Shorts, Threads, Facebook groups | Same story with large English captions for phones; the tier switch plays behind the end card |

Both have Raphael's real voice (Japanese) with English subtitles burned in, so no captions are needed in the app. The older `demo-x.mp4` and `demo-vertical.mp4` are silent and replaced by these.

### TikTok

**DRAFT**

**Video:** `docs/demo/raphael-core-promo-9x16.mp4`. It opens on "Claude works in silence." within the first half second, so no extra on-screen text is needed.

**Caption:**

I gave my AI coding assistant Raphael's voice core. It pulses while Claude works, then reports back in Japanese with English subtitles. Free and open source, link in bio: github.com/bhurn02/raphael-core

#tensura #raphael #claudeai #anime #coding

### Instagram Reel

**DRAFT** · video: `docs/demo/raphael-core-promo-9x16.mp4`

**Caption:**

Raphael now lives in the corner of my Claude app. The core pulses while Claude works, and when the reply lands Raphael reports back: "Report. Validation complete. All tests passed." Gold Raphael tier or teal Great Sage, Japanese voice with English subtitles.

Fan project with original art and a synthetic Kokoro voice, free and open source. Link in bio.

#tensura #tenseishitaraslimedattaken #raphael #claudeai #coding

### Threads

**DRAFT** · video: `docs/demo/raphael-core-promo-9x16.mp4`

I built Raphael from Tensura into the Claude desktop app. An animated voice core sits in the margin, pulses while Claude works, and speaks a one-line report when the reply lands, with English subtitles. The voice is Kokoro running on my machine.

Free, MIT: github.com/bhurn02/raphael-core

Topic tag: Claude AI

### Facebook

**DRAFT post** (your profile, with `docs/demo/raphael-core-promo-16x9.mp4`)

I made Raphael from That Time I Got Reincarnated as a Slime into a voice for the AI coding tool I use every day. A gold core pulses while it works, and when it finishes Raphael reports back in Japanese with English subtitles. Switch to Great Sage for the teal version. It is a free fan project with original art and a synthetic voice: github.com/bhurn02/raphael-core

**DRAFT group post** (Tensura fan groups that allow fan projects; read each group's rules first; with `docs/demo/raphael-core-promo-9x16.mp4`)

Fan project to share: Raphael as a voice core inside Claude, the AI app I code with. It says "Understood" when I send a task and reports back when the work is done, in Japanese with English subtitles, or the Great Sage version says "Affirmative." Original art and a synthetic voice, nothing taken from the anime. Free on GitHub if anyone wants to try it: github.com/bhurn02/raphael-core

### Dev.to outline (later)

**Title:** Giving Claude a voice: a local TTS mod in two days

First paragraph: On 2026-12-08 I turned my TV into Raphael's home screen. The next evening I wondered why Claude, where I do most of my work, had none of it. This is how the mod came together: a hooks module that draws the core, a Python bridge for Kokoro, and a persona that says the meaning while the subtitle shows the detail.

Sections: the mod API and the HUD band · glossary clips first, Haiku second · the file-queue bridge and one engine per machine · Japanese phonemes with misaki · what the owner check caught · what is next.
