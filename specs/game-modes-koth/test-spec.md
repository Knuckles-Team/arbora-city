# GAME-MODES-KING-OF-HILL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-KING-OF-HILL-R001 | Unit | Exercise the behaviour of: Start KOTH mode. | The case passes and the game state matches the row. | `tests/game/modes-koth/index.test.ts::start_koth_mode` (planned) |
| T-1002 | GAME-MODES-KING-OF-HILL-R002 | Unit | Exercise the behaviour of: Define a hill. | The case passes and the game state matches the row. | `tests/game/modes-koth/hill.test.ts::define_a_hill` (planned) |
| T-1003 | GAME-MODES-KING-OF-HILL-R003 | Unit | Exercise the behaviour of: Capture a hill. | The case passes and the game state matches the row. | `tests/game/modes-koth/capture.test.ts::capture_a_hill` (planned) |
| T-1004 | GAME-MODES-KING-OF-HILL-R004 | Unit | Exercise the behaviour of: Hold a hill. | The case passes and the game state matches the row. | `tests/game/modes-koth/hold.test.ts::hold_a_hill` (planned) |
| T-1005 | GAME-MODES-KING-OF-HILL-R005 | Unit | Exercise the behaviour of: Score for holding. | The case passes and the game state matches the row. | `tests/game/modes-koth/score.test.ts::score_for_holding` (planned) |
| T-1006 | GAME-MODES-KING-OF-HILL-R006 | Unit | Exercise the behaviour of: Switch hills. | The case passes and the game state matches the row. | `tests/game/modes-koth/switch.test.ts::switch_hills` (planned) |
| T-1007 | GAME-MODES-KING-OF-HILL-R007 | Unit | Exercise the behaviour of: End KOTH match. | The case passes and the game state matches the row. | `tests/game/modes-koth/end.test.ts::end_koth_match` (planned) |
