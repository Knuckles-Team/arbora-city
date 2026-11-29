# GAME-MULTIPLAYER-VOTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MULTIPLAYER-VOTING-R001 | Unit | Exercise the behaviour of: Create a vote. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/create.test.ts::create_a_vote` (planned) |
| T-1002 | GAME-MULTIPLAYER-VOTING-R002 | Unit | Exercise the behaviour of: Cast a vote. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/cast.test.ts::cast_a_vote` (planned) |
| T-1003 | GAME-MULTIPLAYER-VOTING-R003 | Unit | Exercise the behaviour of: Count votes. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/count.test.ts::count_votes` (planned) |
| T-1004 | GAME-MULTIPLAYER-VOTING-R004 | Unit | Exercise the behaviour of: Check vote threshold. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/threshold.test.ts::check_vote_threshold` (planned) |
| T-1005 | GAME-MULTIPLAYER-VOTING-R005 | Unit | Exercise the behaviour of: Execute vote result. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/execute.test.ts::execute_vote_result` (planned) |
| T-1006 | GAME-MULTIPLAYER-VOTING-R006 | Unit | Exercise the behaviour of: Show vote progress. | The case passes and the game state matches the row. | `tests/game/multiplayer-voting/progress.test.ts::show_vote_progress` (planned) |
