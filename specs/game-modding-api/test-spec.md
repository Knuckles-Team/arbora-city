# GAME-MODDING-API — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODDING-API-R001 | Unit | Exercise the behaviour of: Define API hooks. | The case passes and the game state matches the row. | `tests/game/modding-api/hooks.test.ts::define_api_hooks` (planned) |
| T-1002 | GAME-MODDING-API-R002 | Unit | Exercise the behaviour of: Execute mod code. | The case passes and the game state matches the row. | `tests/game/modding-api/execute.test.ts::execute_mod_code` (planned) |
| T-1003 | GAME-MODDING-API-R003 | Unit | Exercise the behaviour of: Grant data access. | The case passes and the game state matches the row. | `tests/game/modding-api/access.test.ts::grant_data_access` (planned) |
| T-1004 | GAME-MODDING-API-R004 | Unit | Exercise the behaviour of: Emit mod events. | The case passes and the game state matches the row. | `tests/game/modding-api/events.test.ts::emit_mod_events` (planned) |
