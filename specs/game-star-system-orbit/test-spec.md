# GAME-STAR-SYSTEM-ORBIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-STAR-SYSTEM-ORBIT-R001 | Unit | Exercise the behaviour of: Generate star-system-orbit data. | The case passes and the game state matches the row. | `tests/game/star-system-orbit/generate-star-system.test.ts::generate_star_system_orbit_data` (planned) |
| T-1002 | GAME-STAR-SYSTEM-ORBIT-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/star-system-orbit/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-STAR-SYSTEM-ORBIT-R003 | Unit | Exercise the behaviour of: Store on system. | The case passes and the game state matches the row. | `tests/game/star-system-orbit/store-system.test.ts::store_on_system` (planned) |
| T-1004 | GAME-STAR-SYSTEM-ORBIT-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/star-system-orbit/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-STAR-SYSTEM-ORBIT-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/star-system-orbit/handle-errors.test.ts::handle_errors` (planned) |
