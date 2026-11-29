# GAME-RENDERING-MOTIONBLUR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-MOTIONBLUR-R001 | Unit | Exercise the behaviour of: Set motion blur intensity. | The case passes and the game state matches the row. | `tests/game/rendering-motion-blur/test-001.test.ts::Intensity should set motion blur intensity` |
| T-1002 | GAME-RENDERING-MOTIONBLUR-R002 | Unit | Exercise the behaviour of: Calculate motion vector. | The case passes and the game state matches the row. | `tests/game/rendering-motion-blur/test-002.test.ts::Motion vectors should calculate motion vectors for a frame` |
| T-1003 | GAME-RENDERING-MOTIONBLUR-R003 | Unit | Exercise the behaviour of: Render motion blur. | The case passes and the game state matches the row. | `tests/game/rendering-motion-blur/test-003.test.ts::Rendering should render motion blur to buffer` |
