# GAME-RENDERING-BLOOM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-BLOOM-R001 | Unit | Exercise the behaviour of: Set bloom intensity. | The case passes and the game state matches the row. | `tests/game/rendering-bloom/intensity.test.ts::set_bloom_intensity` (planned) |
| T-1002 | GAME-RENDERING-BLOOM-R002 | Unit | Exercise the behaviour of: Set bloom threshold. | The case passes and the game state matches the row. | `tests/game/rendering-bloom/threshold.test.ts::set_bloom_threshold` (planned) |
| T-1003 | GAME-RENDERING-BLOOM-R003 | Unit | Exercise the behaviour of: Set bloom color. | The case passes and the game state matches the row. | `tests/game/rendering-bloom/color.test.ts::set_bloom_color` (planned) |
| T-1004 | GAME-RENDERING-BLOOM-R004 | Unit | Exercise the behaviour of: Calculate bloom area. | The case passes and the game state matches the row. | `tests/game/rendering-bloom/area.test.ts::calculate_bloom_area` (planned) |
