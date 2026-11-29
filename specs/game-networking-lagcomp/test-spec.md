# GAME-NETWORKING-LAG-COMP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-LAG-COMP-R001 | Unit | Exercise the behaviour of: Rewind server state. | The case passes and the game state matches the row. | `tests/game/networking-lagcomp/rewind.test.ts::rewind_server_state` (planned) |
| T-1002 | GAME-NETWORKING-LAG-COMP-R002 | Unit | Exercise the behaviour of: Correct hit detection. | The case passes and the game state matches the row. | `tests/game/networking-lagcomp/hit.test.ts::correct_hit_detection` (planned) |
| T-1003 | GAME-NETWORKING-LAG-COMP-R003 | Unit | Exercise the behaviour of: Correct aim. | The case passes and the game state matches the row. | `tests/game/networking-lagcomp/aim.test.ts::correct_aim` (planned) |
| T-1004 | GAME-NETWORKING-LAG-COMP-R004 | Unit | Exercise the behaviour of: Store state history. | The case passes and the game state matches the row. | `tests/game/networking-lagcomp/history.test.ts::store_state_history` (planned) |
| T-1005 | GAME-NETWORKING-LAG-COMP-R005 | Unit | Exercise the behaviour of: Clear old state. | The case passes and the game state matches the row. | `tests/game/networking-lagcomp/clear.test.ts::clear_old_state` (planned) |
