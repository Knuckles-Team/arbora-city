# GAME-RENDERING-FX — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-FX-R001 | Unit | Exercise the behaviour of: Apply bloom effect. | The case passes and the game state matches the row. | `tests/game/rendering-fx/bloom.test.ts::apply_bloom_effect` (planned) |
| T-1002 | GAME-RENDERING-FX-R002 | Unit | Exercise the behaviour of: Apply motion blur. | The case passes and the game state matches the row. | `tests/game/rendering-fx/test-002.test.ts::Motion blur should apply motion blur with velocity > 0` |
| T-1003 | GAME-RENDERING-FX-R003 | Unit | Exercise the behaviour of: Apply depth of field. | The case passes and the game state matches the row. | `tests/game/rendering-fx/dof.test.ts::apply_depth_of_field` (planned) |
| T-1004 | GAME-RENDERING-FX-R004 | Unit | Exercise the behaviour of: Apply color grading. | The case passes and the game state matches the row. | `tests/game/rendering-fx/grading.test.ts::apply_color_grading` (planned) |
| T-1005 | GAME-RENDERING-FX-R005 | Unit | Exercise the behaviour of: Apply vignette. | The case passes and the game state matches the row. | `tests/game/rendering-fx/test-005.test.ts::Vignette effect should apply vignette darkening to edge pixels` |
| T-1006 | GAME-RENDERING-FX-R006 | Unit | Exercise the behaviour of: Apply chromatic aberration. | The case passes and the game state matches the row. | `tests/game/rendering-fx/aberration.test.ts::apply_chromatic_aberration` (planned) |
| T-1007 | GAME-RENDERING-FX-R007 | Unit | Exercise the behaviour of: Combine all effects. | The case passes and the game state matches the row. | `tests/game/rendering-fx/combine.test.ts::combine_all_effects` (planned) |
| T-1008 | GAME-RENDERING-FX-R008 | Unit | Exercise the behaviour of: Toggle effects. | The case passes and the game state matches the row. | `tests/game/rendering-fx/toggle.test.ts::toggle_effects` (planned) |
