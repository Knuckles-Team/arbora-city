# GAME-HUD-KILLFEED — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-KILLFEED-R001 | Unit | Exercise the behaviour of: Create kill feed entry. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-KILLFEED-R002 | Unit | Exercise the behaviour of: Display kill feed. | The case passes and the game state matches the row. | `tests/game/hud-killfeed/display.test.ts::display_kill_feed` (planned) |
| T-1003 | GAME-HUD-KILLFEED-R003 | Unit | Exercise the behaviour of: Fade kill feed entry. | The case passes and the game state matches the row. | `tests/game/hud-killfeed/fade.test.ts::fade_kill_feed_entry` (planned) |
| T-1004 | GAME-HUD-KILLFEED-R004 | Unit | Exercise the behaviour of: Remove killed entry. | The case passes and the game state matches the row. | `tests/game/hud-killfeed/remove.test.ts::remove_killed_entry` (planned) |
