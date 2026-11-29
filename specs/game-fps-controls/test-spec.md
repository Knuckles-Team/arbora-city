# GAME-FPS-CONTROLS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FPS-CONTROLS-R001 | Unit | Exercise the behaviour of: Move with WASD keys. | The case passes and the game state matches the row. | `tests/game/fps-controls/movement.test.ts::move_with_wasd_keys` (planned) |
| T-1002 | GAME-FPS-CONTROLS-R002 | Unit | Exercise the behaviour of: Sprint while moving. | The case passes and the game state matches the row. | `tests/game/fps-controls/sprint.test.ts::sprint_while_moving` (planned) |
| T-1003 | GAME-FPS-CONTROLS-R003 | Unit | Exercise the behaviour of: Jump. | The case passes and the game state matches the row. | `tests/game/fps-controls/jump.test.ts::jump` (planned) |
| T-1004 | GAME-FPS-CONTROLS-R004 | Unit | Exercise the behaviour of: Crouch. | The case passes and the game state matches the row. | `tests/game/fps-controls/crouch.test.ts::crouch` (planned) |
| T-1005 | GAME-FPS-CONTROLS-R005 | Unit | Exercise the behaviour of: Look around with mouse. | The case passes and the game state matches the row. | `tests/game/fps-controls/look.test.ts::look_around_with_mouse` (planned) |
| T-1006 | GAME-FPS-CONTROLS-R006 | Unit | Exercise the behaviour of: Enable pointer lock. | The case passes and the game state matches the row. | `tests/game/fps-controls/pointer.test.ts::enable_pointer_lock` (planned) |
| T-1007 | GAME-FPS-CONTROLS-R007 | Unit | Exercise the behaviour of: Prone position. | The case passes and the game state matches the row. | `tests/game/fps-controls/prone.test.ts::prone_position` (planned) |
| T-1008 | GAME-FPS-CONTROLS-R008 | Unit | Exercise the behaviour of: Apply gravity. | The case passes and the game state matches the row. | `tests/game/fps-controls/gravity.test.ts::apply_gravity` (planned) |
| T-1009 | GAME-FPS-CONTROLS-R009 | Unit | Exercise the behaviour of: Detect collisions. | The case passes and the game state matches the row. | `tests/game/fps-controls/collision.test.ts::detect_collisions` (planned) |
| T-1010 | GAME-FPS-CONTROLS-R010 | Unit | Exercise the behaviour of: Slide on slopes. | The case passes and the game state matches the row. | `tests/game/fps-controls/slide.test.ts::slide_on_slopes` (planned) |
