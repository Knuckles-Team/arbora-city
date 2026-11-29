# GAME-CAMERA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CAMERA-R001 | Unit | Exercise the behaviour of: Set first-person view. | The case passes and the game state matches the row. | `tests/game/camera/fpv.test.ts::set_first_person_view` (planned) |
| T-1002 | GAME-CAMERA-R002 | Unit | Exercise the behaviour of: Set third-person view. | The case passes and the game state matches the row. | `tests/game/camera/tpv.test.ts::set_third_person_view` (planned) |
| T-1003 | GAME-CAMERA-R003 | Unit | Exercise the behaviour of: Adjust field of view. | The case passes and the game state matches the row. | `tests/game/camera/fov.test.ts::adjust_field_of_view` (planned) |
| T-1004 | GAME-CAMERA-R004 | Unit | Exercise the behaviour of: Apply camera shake. | The case passes and the game state matches the row. | `tests/game/camera/shake.test.ts::apply_camera_shake` (planned) |
| T-1005 | GAME-CAMERA-R005 | Unit | Exercise the behaviour of: Smooth camera rotation. | The case passes and the game state matches the row. | `tests/game/camera/smooth.test.ts::smooth_camera_rotation` (planned) |
| T-1006 | GAME-CAMERA-R006 | Unit | Exercise the behaviour of: Set camera target. | The case passes and the game state matches the row. | `tests/game/camera/target.test.ts::set_camera_target` (planned) |
| T-1007 | GAME-CAMERA-R007 | Unit | Exercise the behaviour of: Clamp camera angles. | The case passes and the game state matches the row. | `tests/game/camera/clamp.test.ts::clamp_camera_angles` (planned) |
| T-1008 | GAME-CAMERA-R008 | Unit | Exercise the behaviour of: Transition view modes. | The case passes and the game state matches the row. | `tests/game/camera/transition.test.ts::transition_view_modes` (planned) |
