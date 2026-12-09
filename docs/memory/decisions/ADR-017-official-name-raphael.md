# ADR-017: The official English name is RAPHAEL

**Date:** 2026-12-09 23:33:22 · **Status:** accepted (owner, 2026-12-09 23:33:22)

- **Context:** Early anime and manga adaptations romanized the name as Rafael; the official English name is RAPHAEL (owner, 2026-12-09 23:33:22).
- **Decision:** This project, its docs, the mod (plugin `raphael-core`), the bridge (`raphael_bridge.py`), the HUD text and the GitHub repo use Raphael / RAPHAEL. References to the separate launcher repo (`rafael-launcher`, its Java files and package) keep their names, since they name real files there.
- **Consequences:** The plugin name changed, so session state, stored settings and the data folder start fresh under `raphael-core`. The local folder `C:/System/rafael-core` is renamed by the owner outside a running session. The persona spec lives in `RAPHAEL_PERSONA.md` (BL-VOICE-004).
