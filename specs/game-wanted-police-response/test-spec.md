# GAME-WANTED-POLICE-RESPONSE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WANTED-POLICE-RESPONSE-R001 | Unit | Exercise the behaviour of: Deploy police barricade. | The case passes and the game state matches the row. | `tests/game/wanted-police-response/barricade.test.ts::deploy_police_barricade` (planned) |
| T-1002 | GAME-WANTED-POLICE-RESPONSE-R002 | Unit | Exercise the behaviour of: Deploy SWAT team. | The case passes and the game state matches the row. | `tests/game/wanted-police-response/swat.test.ts::deploy_swat_team` (planned) |
| T-1003 | GAME-WANTED-POLICE-RESPONSE-R003 | Unit | Exercise the behaviour of: Deploy helicopter. | The case passes and the game state matches the row. | `tests/game/wanted-police-response/heli.test.ts::deploy_helicopter` (planned) |
| T-1004 | GAME-WANTED-POLICE-RESPONSE-R004 | Unit | Exercise the behaviour of: Block escape routes. | The case passes and the game state matches the row. | `tests/game/wanted-police-response/block.test.ts::block_escape_routes` (planned) |
