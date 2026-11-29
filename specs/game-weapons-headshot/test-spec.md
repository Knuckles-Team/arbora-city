# GAME-WEAPONS-HEADSHOT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-HEADSHOT-R001 | Unit | Exercise the behaviour of: Detect headshot hit. | The case passes and the game state matches the row. | `tests/game/weapons-headshot/detect.test.ts::detect_headshot_hit` (planned) |
| T-1002 | GAME-WEAPONS-HEADSHOT-R002 | Unit | Exercise the behaviour of: Apply headshot multiplier. | The case passes and the game state matches the row. | `tests/game/weapons-headshot/multiplier.test.ts::apply_headshot_multiplier` (planned) |
| T-1003 | GAME-WEAPONS-HEADSHOT-R003 | Unit | Exercise the behaviour of: Show headshot marker. | The case passes and the game state matches the row. | `tests/game/weapons-headshot/marker.test.ts::show_headshot_marker` (planned) |
