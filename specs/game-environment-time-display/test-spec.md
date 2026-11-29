# GAME-ENVIRONMENT-TIME-DISPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-TIME-DISPLAY-R001 | Unit | Exercise the behaviour of: Display clock time. | The case passes and the game state matches the row. | `tests/game/environment/time-display.test.ts::Clock display should display time` |
| T-1002 | GAME-ENVIRONMENT-TIME-DISPLAY-R002 | Unit | Exercise the behaviour of: Set clock format. | The case passes and the game state matches the row. | `tests/game/environment/time-display.test.ts::Clock format should display 12-hour format` |
| T-1003 | GAME-ENVIRONMENT-TIME-DISPLAY-R003 | Unit | Exercise the behaviour of: Place clock on minimap. | The case passes and the game state matches the row. | `tests/game/environment/time-display.test.ts::Clock placement should place clock on minimap` |
