# Spec: Raphael's voice follows the persona

**Updated:** 2026-12-10 10:25:00 · **Decision:** ADR-018 (queued) · **Backlog:** BL-VOICE-004 · **Plan:** Phase 4A in `02-delivery-plan.md`
**Source of wording:** `RAPHAEL_PERSONA.md` (repo root). This spec says how the mod applies it; where they differ on wording, the persona wins.

## 1. Goal

Every line Raphael shows or says reads like the persona: a single-word status prefix with a period, then a short factual statement, calm, with no filler, apologies or exclamations. Fixed moments use the persona's own lines. Replies made up by Haiku follow the same rules.

Owner choices (2026-12-10): persona lines replace the launcher clips at fixed moments; Tip is dropped; work cues show as captions and are spoken, with a setting to turn their voice off. The launcher lines are kept as a switchable pack (section 7).

## 2. Tags and prefixes

Seven tags. The caption shows `《Tag》 line`; the spoken line starts with the prefix.

| Tag | Use | Spoken EN | Caption JA | Spoken JA (sent to Kokoro) |
|---|---|---|---|---|
| Notice | Unprompted updates, background completion, boot | `Notice.` | `告。` | `こく。` |
| Answer | Answering a question, presenting results | `Answer.` | `解。` | `かい。` |
| Affirmative | Validating a command, a condition is true | `Affirmative.` | `是。` | `ぜ。` |
| Negative | Invalid request, failed check, missing file | `Negative.` | `否。` | `ひ。` |
| Understood | Accepting a task before work begins | `Understood.` | `了解。` | `りょうかい。` |
| Report | Summary of finished multi-step work, commits, cleanups | `Report.` | `報告。` | `ほうこく。` |
| Warning | Usage limits, destructive actions, errors | `Warning.` | `警告。` | `けいこく。` |

- One variant each: 是 (not 肯定) and 了解 (not 了) are fixed, since one-kanji 了 is hard to hear.
- Tip is gone. Advice becomes Answer. An old stored or parsed `Tip` maps to Answer.
- The caption tag word stays English in both modes (`《Report》`), as now.

## 3. Caption and voice split

Each reply line has two forms:

- **Subtitle** (HUD, English, ADR-019): the line heard, in English, shown when the sound starts: the English spoken line, or the translation of the Japanese one, address included, without the prefix (the `《Tag》` shows it). Example: `《Report》 Validation complete. All checks passed, Sensei.` Haiku's `caption` field (technical detail) is kept in the JSON but not shown.
- **Spoken line:** the prefix plus the semantic summary, up to 10 words after the prefix in English, up to 30 characters in Japanese. Example: `Report. All checks passed.` or `報告。検証完了、全テスト正常です、先生。`

Address: with Call me Sensei on, the voice is Japanese and addresses the owner; with it off, the voice is English and neutral (no "Master").

- **Address word** (owner, 2026-12-10): setting `address`, `sensei` (先生, default) or `emperor` (陛下, read へいか). It changes what the Japanese voice says aloud, not only the caption: Haiku lines get the chosen word added by the mod, and every fixed clip that addresses the owner has a take per word (section 4).
- **One address per turn** (owner audit, 2026-12-10): a turn runs from a prompt sent to its reply spoken. The owner is addressed at most once in it, so chained lines never repeat the word. The send line (`ack`) carries it; the reply line in the same turn does not. A line also never says it twice. Haiku writes the Japanese line without any address; the mod strips 先生 or 陛下 if one slips in, and adds `、<word>。` at the end only when the turn has not addressed the owner yet (for example, voice turned on after the send line). Boot is its own turn and addresses once.

English spoken lines write small numbers as words ("twenty of twenty"); Japanese lines may use digits (`97パーセント`).

## 4. Fixed lines (pre-rendered clips)

Rendered once with the same Kokoro voices (`af_heart`, `jf_alpha`) by `tools/make_persona_clips.py` from `tools/persona-lines.json`, checked with Whisper, and shipped in `mod/assets/voice/` with envelopes, as the launcher clips are now. Each line has an English take and a Japanese take; the Japanese take is the Sensei one.

| Id | Moment | Caption | EN take | JA take (Sensei) |
|---|---|---|---|---|
| `boot` | Session start | 《Notice》 System initialized. Ready for instructions. | Notice. System initialized. Ready for instructions. | 告。システム起動。おかえりなさい、先生。 |
| `ack` | Prompt sent | 《Understood》 Understood. | Understood. | 了解しました、先生。 (rendered fresh, so its 陛下 take matches it) |
| `nominal` | Reply says nothing is wrong | 《Answer》 No issues detected. All systems nominal. | Answer. No issues detected. All systems nominal. | 解。問題ありません。全システム正常です。 |
| `pushed` | Reply reports a commit and push | 《Report》 Changes committed and pushed. | Report. Changes committed and pushed. | 報告。変更をコミットし、プッシュしました。 |
| `not_heard` | Dictation came back empty | 《Negative》 Input not recognized. Please repeat. | Negative. Input not recognized. Please repeat. | 否。入力を認識できません。もう一度お願いします。 |

- The glossary (ADR-005) matches these lines first, then the persona's sample sentences in section 4 of `RAPHAEL_PERSONA.md`; everything else goes to Haiku.
- `report` ("Here is the current system status.") has no persona use and leaves the active pack.
- Clips that address the owner (`boot`, `ack`) have a 陛下 take beside the 先生 one (`boot_ja_emperor`, `ack_ja_emperor`), rendered the same way with へいか in the text sent to Kokoro. `nominal`, `pushed` and `not_heard` say no address, so one take serves both words.

## 5. Haiku reply lines

One call per unmatched reply, as now (ADR-005). The system prompt carries the section 1 tone rules, the tag table with its uses, the section 3 split, and the persona's section 4 samples as examples. It returns JSON:

```json
{"tag": "Report", "caption": "Build succeeded: 20 of 20 tests passed.", "say": "All checks passed.", "ja": "検証完了。全テスト正常です。"}
```

- `say` and `ja` come without the prefix; the mod adds it, so a line can never start with the wrong prefix or none.
- `ja` comes without an address; the mod adds the chosen word under the one-address rule (section 3).
- Clean-up as now: no dashes, markdown, code or paths; exclamation marks and apology words are dropped.
- Fallback (no answer or bad JSON): tag Answer, caption from the reply's first sentence, spoken `Answer.` plus the same sentence cut to 10 words.

## 6. Work cues while Claude works

Caption and voice, with the voice switchable (owner, 2026-12-10). During READING, `tool.call` sets the HUD caption and, with the `cues` setting on, plays the cue's pre-rendered clip.

Captions stay English in both modes (section 2); the Japanese column is what the Japanese voice says.

| Tool | Caption | Spoken JA (Sensei) |
|---|---|---|
| Grep, Glob, search MCP tools | 《Notice》 Searching... | 《告》 検索中…… |
| Read, Bash, others | 《Notice》 Analyzing... | 《告》 解析中…… |
| Agent (subagent) | 《Notice》 Accelerating processing. Evaluating optimal solution. | 《告》 思考加速を実行。最適解を演算します。 |

- The caption changes at most once every 2 s, so it does not flicker.
- Spoken cues are pre-rendered clips per pack (`cue_search`, `cue_analysis`, `cue_accel`, EN and JA takes). A cue plays only when its kind changes, never over another line, and at most once every 6 s, so the voice does not chatter. A new prompt or the reply cuts it.
- Setting `cues`: `on` (default) speaks them, `off` keeps the captions silent; in `$.store`, `/raphael cues on|off`, and a toggle in the RAPHAEL // CONFIG pane. Voice off silences cues too.
- When the reply arrives, its own line replaces the cue (the "Target located." / "Analysis complete." endings are caption text only).
- Usage-limit warnings (persona section 4) need a usage value the mod can read; checked in task 4A.5, otherwise backlog.

## 7. Voice packs

The persona lines ship as a pack beside the launcher lines, so the owner can switch back at any time.

- Setting `pack`: `persona` (default) or `launcher`, in `$.store` with the others; `/raphael pack persona|launcher` and a picker in the RAPHAEL // CONFIG pane. Applies at once.
- Setting `address`: `sensei` (default) or `emperor`; `/raphael address sensei|emperor` and a picker in the pane. It applies to both packs; the launcher pack has no 陛下 takes, so there its fixed clips keep 先生 while Haiku lines use the chosen word.
- `launcher` restores the clips, glossary and summary prompt saved in `voice-packs/launcher-v1/` (git tag `voice-launcher-v1`), including the Tip tag.
- Clip files are named per pack: `mod/assets/voice/<pack>/<id>.wav`.

## 7A. Evolution tiers and palettes

`RAPHAEL_PERSONA.md` section 6 (the SSOT, not edited here) names three tiers. In the mod, the tier colors map to the existing palettes (owner, 2026-12-10):

| Persona tier | Persona color | Mod palette |
|---|---|---|
| Tier 1: Great Sage | blue | `teal` (Great Sage (teal)) |
| Tier 2: Wisdom King Raphael (default) | gold | `gold` (Raphael (gold), default) |
| Tier 3: Ciel | not set | none yet |

No new color is added, so rule 3.4 (no blue glows) holds.

## 8. Japanese TTS rule

Kokoro never gets a bare kanji prefix (告 can be read つげ). Before a Japanese line reaches misaki, the bridge swaps a leading prefix from section 2 for its hiragana and keeps the `。` pause. The caption keeps the kanji. The swap lives in the bridge (rule 1.1: only the bridge touches Kokoro and misaki) and has a unittest per prefix; each fixed clip is checked with Whisper.

## 9. Checks

- Unit: tag parsing (seven tags, Tip maps to Answer), prefix added once, address added once per turn and stripped from Haiku lines, the 陛下 take picked with `emperor`, caption and spoken length caps, fallback shape, pack switch, prefix swap per kanji.
- In the app: boot, send, a matched line, an unmatched reply (Sensei on and off), a search-heavy turn, the pack switch.
- Ear check: each fixed clip played once and confirmed by the owner.
