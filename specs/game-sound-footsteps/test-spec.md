# GAME-SOUND-FOOTSTEPS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-FOOTSTEPS-R001 | Unit | Exercise the behaviour of: Play footstep sound. | The case passes and the game state matches the row. | `tests/game/sound-footsteps/play.test.ts::play_footstep_sound` (planned) |
| T-1002 | GAME-SOUND-FOOTSTEPS-R002 | Unit | Exercise the behaviour of: Select surface sound. | The case passes and the game state matches the row. | `tests/game/sound-footsteps/surface.test.ts::select_surface_sound` (planned) |
| T-1003 | GAME-SOUND-FOOTSTEPS-R003 | Unit | Exercise the behaviour of: Scale by movement speed. | The case passes and the game state matches the row. | `tests/game/sound-footsteps/speed.test.ts::scale_by_movement_speed` (planned) |
| T-1004 | GAME-SOUND-FOOTSTEPS-R004 | Unit | Exercise the behaviour of: Play running steps. | The case passes and the game state matches the row. | `tests/game/sound-footsteps/run.test.ts::play_running_steps` (planned) |
| T-1005 | GAME-SOUND-FOOTSTEPS-R005 | Unit | Exercise the behaviour of: Play swimming sound. | The case passes and the game state matches the row. | `tests/game/sound-footsteps/swim.test.ts::play_swimming_sound` (planned) |
