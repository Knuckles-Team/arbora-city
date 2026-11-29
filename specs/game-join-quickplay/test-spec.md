# GAME-JOIN-QUICKPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-QUICKPLAY-R001 | Unit | Exercise the behaviour of: Start quick play. | The case passes and the game state matches the row. | `tests/game/join-quickplay/start.test.ts::start_quick_play` (planned) |
| T-1002 | GAME-JOIN-QUICKPLAY-R002 | Unit | Exercise the behaviour of: Select best server. | The case passes and the game state matches the row. | `tests/game/join-quickplay/select.test.ts::select_best_server` (planned) |
| T-1003 | GAME-JOIN-QUICKPLAY-R003 | Unit | Exercise the behaviour of: Connect to best server. | The case passes and the game state matches the row. | `tests/game/join-quickplay/connect.test.ts::connect_to_best_server` (planned) |
| T-1004 | GAME-JOIN-QUICKPLAY-R004 | Unit | Exercise the behaviour of: Fallback if no server. | The case passes and the game state matches the row. | `tests/game/join-quickplay/fallback.test.ts::fallback_if_no_server` (planned) |
| T-1005 | GAME-JOIN-QUICKPLAY-R005 | Unit | Exercise the behaviour of: Show server info. | The case passes and the game state matches the row. | `tests/game/join-quickplay/info.test.ts::show_server_info` (planned) |
| T-1006 | GAME-JOIN-QUICKPLAY-R006 | Unit | Exercise the behaviour of: Cancel quick play. | The case passes and the game state matches the row. | `tests/game/join-quickplay/cancel.test.ts::cancel_quick_play` (planned) |
