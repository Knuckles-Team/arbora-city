# GAME-HAZARDS-FIRE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HAZARDS-FIRE-R001 | Unit | Exercise the behaviour of: Place fire. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Fire placement should place a fire` |
| T-1002 | GAME-HAZARDS-FIRE-R002 | Unit | Exercise the behaviour of: Spread fire. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Fire spread should spread fire` |
| T-1003 | GAME-HAZARDS-FIRE-R003 | Unit | Exercise the behaviour of: Damage entities by fire. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Fire damage should damage entities near fire` |
| T-1004 | GAME-HAZARDS-FIRE-R004 | Unit | Exercise the behaviour of: Burn objects. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Burn objects should burn objects` |
| T-1005 | GAME-HAZARDS-FIRE-R005 | Unit | Exercise the behaviour of: Extinguish fire. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Extinguish fire should extinguish a fire` |
| T-1006 | GAME-HAZARDS-FIRE-R006 | Unit | Exercise the behaviour of: Render fire effect. | The case passes and the game state matches the row. | `tests/game/hazards/fire.test.ts::Fire rendering should provide render data` |
