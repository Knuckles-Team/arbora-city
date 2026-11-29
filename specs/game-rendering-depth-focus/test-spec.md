# GAME-RENDERING-DOF — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-DOF-R001 | Unit | Exercise the behaviour of: Set focal distance. | The case passes and the game state matches the row. | `tests/game/rendering-depth-focus/focal.test.ts::set_focal_distance` (planned) |
| T-1002 | GAME-RENDERING-DOF-R002 | Unit | Exercise the behaviour of: Set aperture. | The case passes and the game state matches the row. | `tests/game/rendering-depth-focus/aperture.test.ts::set_aperture` (planned) |
| T-1003 | GAME-RENDERING-DOF-R003 | Unit | Exercise the behaviour of: Blur based on depth. | The case passes and the game state matches the row. | `tests/game/rendering-depth-focus/blur.test.ts::blur_based_on_depth` (planned) |
