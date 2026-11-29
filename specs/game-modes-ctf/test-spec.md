# GAME-MODES-CTF — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-CTF-R001 | Unit | Exercise the behaviour of: Start CTF mode. | The case passes and the game state matches the row. | `tests/game/modes-ctf/index.test.ts::start_ctf_mode` (planned) |
| T-1002 | GAME-MODES-CTF-R002 | Unit | Exercise the behaviour of: Place flags. | The case passes and the game state matches the row. | `tests/game/modes-ctf/place.test.ts::place_flags` (planned) |
| T-1003 | GAME-MODES-CTF-R003 | Unit | Exercise the behaviour of: Pick up a flag. | The case passes and the game state matches the row. | `tests/game/modes-ctf/pickup.test.ts::pick_up_a_flag` (planned) |
| T-1004 | GAME-MODES-CTF-R004 | Unit | Exercise the behaviour of: Carry a flag. | The case passes and the game state matches the row. | `tests/game/modes-ctf/carry.test.ts::carry_a_flag` (planned) |
| T-1005 | GAME-MODES-CTF-R005 | Unit | Exercise the behaviour of: Drop a flag. | The case passes and the game state matches the row. | `tests/game/modes-ctf/drop.test.ts::drop_a_flag` (planned) |
| T-1006 | GAME-MODES-CTF-R006 | Unit | Exercise the behaviour of: Return a flag. | The case passes and the game state matches the row. | `tests/game/modes-ctf/return.test.ts::return_a_flag` (planned) |
| T-1007 | GAME-MODES-CTF-R007 | Unit | Exercise the behaviour of: Reset flags. | The case passes and the game state matches the row. | `tests/game/modes-ctf/reset.test.ts::reset_flags` (planned) |
| T-1008 | GAME-MODES-CTF-R008 | Unit | Exercise the behaviour of: End CTF match. | The case passes and the game state matches the row. | `tests/game/modes-ctf/end.test.ts::end_ctf_match` (planned) |
