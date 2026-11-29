# GAME-FPS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FPS-R001 | Contract | Exercise the behaviour of: Mouse capture. | The case passes and the game state matches the row. | `fps.test.ts::mouseLock` |
| T-1002 | GAME-FPS-R001.1 | Contract | Exercise the behaviour of: Mouse lock activation. | The case passes and the game state matches the row. | `fps.test.ts::lockActivation` |
| T-1003 | GAME-FPS-R002 | Contract | Exercise the behaviour of: Keyboard movement. | The case passes and the game state matches the row. | `fps.test.ts::keyboardMove` |
| T-1004 | GAME-FPS-R002.1 | Contract | Exercise the behaviour of: Configurable speed. | The case passes and the game state matches the row. | `fps.test.ts::configSpeed` |
| T-1005 | GAME-FPS-R003 | Contract | Exercise the behaviour of: Camera rotation. | The case passes and the game state matches the row. | `fps.test.ts::cameraRotate` |
| T-1006 | GAME-FPS-R003.1 | Contract | Exercise the behaviour of: Pitch clamp. | The case passes and the game state matches the row. | `fps.test.ts::pitchClamp` |
| T-1007 | GAME-FPS-R004 | Contract | Exercise the behaviour of: Sprint toggle. | The case passes and the game state matches the row. | `fps.test.ts::sprint` |
| T-1008 | GAME-FPS-R005 | Contract | Exercise the behaviour of: Raycast shoot. | The case passes and the game state matches the row. | `fps.test.ts::raycastHit` |
| T-1009 | GAME-FPS-R006 | Contract | Exercise the behaviour of: Jump physics. | The case passes and the game state matches the row. | `fps.test.ts::jump` |
