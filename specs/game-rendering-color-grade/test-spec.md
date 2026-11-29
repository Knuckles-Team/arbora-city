# GAME-RENDERING-COLOR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-COLOR-R001 | Unit | Exercise the behaviour of: Apply color LUT. | The case passes and the game state matches the row. | `tests/game/rendering-color-grade/lut.test.ts::apply_color_lut` (planned) |
| T-1002 | GAME-RENDERING-COLOR-R002 | Unit | Exercise the behaviour of: Adjust color intensity. | The case passes and the game state matches the row. | `tests/game/rendering-color-grade/intensity.test.ts::adjust_color_intensity` (planned) |
| T-1003 | GAME-RENDERING-COLOR-R003 | Unit | Exercise the behaviour of: Set scene color. | The case passes and the game state matches the row. | `tests/game/rendering-color-grade/scene.test.ts::set_scene_color` (planned) |
