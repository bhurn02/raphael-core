# ADR-021: The voice bridge lives only while a session uses it

**Date:** 2026-12-10 18:10:00 · **Status:** accepted

- **Context:** Owner, first fix: the bridge kept running after Claude closed or the mod was turned off, until 30 idle minutes, and two sessions starting together left two bridges (about 1 GB). The mod hears `session.end` on exit, `/clear` and `unload` (turned off), but not when Claude is killed. The bridge is shared by every session through one queue folder.
- **Decision:** One bridge per queue: `owner.json` is created exclusively before Kokoro loads, and a second start exits at once (a dead owner's file is taken over). Each session writes `clients/<session id>.json` with `CLAUDE_PID` before starting the bridge and removes it in `session.end`; the bridge drops clients whose pid is gone and exits 15 s after the last one leaves. Idle exit 600 s; poll 0.05 s for 30 s after a request, then 0.5 s. The mod retries a start that ends at once (a bridge still stopping holds the lock).
- **Rejected:** Writing `stop` at session end (kills the bridge another open session still uses); the bridge watching its parent pid only (a shared bridge's parent may be a session that already closed); a shorter idle alone (still runs after close).
- **Consequences:** Closing Claude or turning the mod off stops the bridge within about 17 s (live check: 17 s); a killed Claude is caught by the pid check. A session started while no bridge runs pays the cold start again (about 2 s).
