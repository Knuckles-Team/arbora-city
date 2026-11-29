# GAME-ENVIRONMENT-AO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-AO-R001 | Unit | Exercise the behaviour of: Set AO type. | The case passes and the game state matches the row. | `tests/game/environment-ao/type.test.ts::set_ao_type` (planned) |
| T-1002 | GAME-ENVIRONMENT-AO-R002 | Unit | Exercise the behaviour of: Set AO strength. | The case passes and the game state matches the row. | `tests/game/environment-ao/strength.test.ts::set_ao_strength` (planned) |
| T-1003 | GAME-ENVIRONMENT-AO-R003 | Unit | Exercise the behaviour of: Update AO each frame. | The case passes and the game state matches the row. | `tests/game/environment-ao/update.test.ts::update_ao_each_frame` (planned) |
