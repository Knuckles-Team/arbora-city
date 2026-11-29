# GAME-HUD-MINIMAP-ROTATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-MINIMAP-ROTATION-R001 | Unit | Exercise the behaviour of: Toggle north-up mode. | The case passes and the game state matches the row. | `tests/game/hud-minimap-rotation/test-001.test.ts::Toggle north-up mode toggles north-up mode on` |
| T-1002 | GAME-HUD-MINIMAP-ROTATION-R002 | Unit | Exercise the behaviour of: Rotate map by heading. | The case passes and the game state matches the row. | `tests/game/hud-minimap-rotation/test-002.test.ts::Rotate map by heading rotates map by heading` |
| T-1003 | GAME-HUD-MINIMAP-ROTATION-R003 | Unit | Exercise the behaviour of: Animate map rotation. | The case passes and the game state matches the row. | `tests/game/hud-minimap-rotation/test-003.test.ts::Animate map rotation creates a rotation animation` |
