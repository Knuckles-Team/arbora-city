# GAME-WEAPONS-EMPTY-CLICK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-EMPTY-CLICK-R001 | Unit | Exercise the behaviour of: Detect empty magazine. | The case passes and the game state matches the row. | `tests/game/weapons-empty-click/detect.test.ts::detect_empty_magazine` (planned) |
| T-1002 | GAME-WEAPONS-EMPTY-CLICK-R002 | Unit | Exercise the behaviour of: Play empty click sound. | The case passes and the game state matches the row. | `tests/game/weapons-empty-click/click.test.ts::play_empty_click_sound` (planned) |
| T-1003 | GAME-WEAPONS-EMPTY-CLICK-R003 | Unit | Exercise the behaviour of: Prevent empty fire. | The case passes and the game state matches the row. | `tests/game/weapons-empty-click/prevent.test.ts::prevent_empty_fire` (planned) |
