# GAME-ANIMATIONS-CHARACTER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANIMATIONS-CHARACTER-R001 | Unit | Exercise the behaviour of: Play walk animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-001.test.ts::T-1001: playWalk should play walk animation with direction` |
| T-1002 | GAME-ANIMATIONS-CHARACTER-R002 | Unit | Exercise the behaviour of: Play run animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-002.test.ts::T-1002: playRun should play run animation above speed threshold` |
| T-1003 | GAME-ANIMATIONS-CHARACTER-R003 | Unit | Exercise the behaviour of: Play jump animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-003.test.ts::T-1003: playJump should play jump animation` |
| T-1004 | GAME-ANIMATIONS-CHARACTER-R004 | Unit | Exercise the behaviour of: Play crouch animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-004.test.ts::T-1004: playCrouch should play crouch animation` |
| T-1005 | GAME-ANIMATIONS-CHARACTER-R005 | Unit | Exercise the behaviour of: Play swim animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-005.test.ts::T-1005: playSwim should play swim animation` |
| T-1006 | GAME-ANIMATIONS-CHARACTER-R006 | Unit | Exercise the behaviour of: Play prone animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-006.test.ts::T-1006: playProne should play prone animation` |
| T-1007 | GAME-ANIMATIONS-CHARACTER-R007 | Unit | Exercise the behaviour of: Play aim animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-007.test.ts::T-1007: playAim should play aim animation` |
| T-1008 | GAME-ANIMATIONS-CHARACTER-R008 | Unit | Exercise the behaviour of: Play interact animation. | The case passes and the game state matches the row. | `tests/game/animations-character/test-008.test.ts::T-1008: playInteract should play interact animation` |
