# GAME-ANTICHEAT-BEHAVIOR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANTICHEAT-BEHAVIOR-R001 | Unit | Exercise the behaviour of: Track player behavior. | The case passes and the game state matches the row. | `tests/game/anticheat-behavior/track.test.ts::track_player_behavior` (planned) |
| T-1002 | GAME-ANTICHEAT-BEHAVIOR-R002 | Unit | Exercise the behaviour of: Check behavior thresholds. | The case passes and the game state matches the row. | `tests/game/anticheat-behavior/check.test.ts::check_behavior_thresholds` (planned) |
| T-1003 | GAME-ANTICHEAT-BEHAVIOR-R003 | Unit | Exercise the behaviour of: Flag suspicious behavior. | The case passes and the game state matches the row. | `tests/game/anticheat-behavior/flag.test.ts::flag_suspicious_behavior` (planned) |
| T-1004 | GAME-ANTICHEAT-BEHAVIOR-R004 | Unit | Exercise the behaviour of: Review behavior. | The case passes and the game state matches the row. | `tests/game/anticheat-behavior/review.test.ts::review_behavior` (planned) |
