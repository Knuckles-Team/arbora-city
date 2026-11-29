# GAME-WEAPONS-KILLFEED-TEXT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-KILLFEED-TEXT-R001 | Unit | Exercise the behaviour of: Set custom kill text. | The case passes and the game state matches the row. | `tests/game/weapons-killfeed-text/text.test.ts::set_custom_kill_text` (planned) |
| T-1002 | GAME-WEAPONS-KILLFEED-TEXT-R002 | Unit | Exercise the behaviour of: Show killfeed icon. | The case passes and the game state matches the row. | `tests/game/weapons-killfeed-text/icon.test.ts::show_killfeed_icon` (planned) |
| T-1003 | GAME-WEAPONS-KILLFEED-TEXT-R003 | Unit | Exercise the behaviour of: Color code killfeed. | The case passes and the game state matches the row. | `tests/game/weapons-killfeed-text/color.test.ts::color_code_killfeed` (planned) |
