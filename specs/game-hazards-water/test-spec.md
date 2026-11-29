# GAME-HAZARDS-WATER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HAZARDS-WATER-R001 | Unit | Exercise the behaviour of: Define water zone. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Water zone definition should define a water zone` |
| T-1002 | GAME-HAZARDS-WATER-R002 | Unit | Exercise the behaviour of: Track drowning. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Drowning tracking should track drowning state` |
| T-1003 | GAME-HAZARDS-WATER-R003 | Unit | Exercise the behaviour of: Apply drowning damage. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Drowning damage should apply damage when drowning` |
| T-1004 | GAME-HAZARDS-WATER-R004 | Unit | Exercise the behaviour of: Exhaust swimming. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Water zone definition should define a water zone` |
| T-1005 | GAME-HAZARDS-WATER-R005 | Unit | Exercise the behaviour of: Enter water. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Water zone definition should define a water zone` |
| T-1006 | GAME-HAZARDS-WATER-R006 | Unit | Exercise the behaviour of: Render water surface. | The case passes and the game state matches the row. | `tests/game/hazards/water.test.ts::Water surface rendering should provide render data` |
