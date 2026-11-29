# GAME-WEAPONS-KILLSTREAK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-KILLSTREAK-R001 | Unit | Exercise the behaviour of: Count consecutive kill. | The case passes and the game state matches the row. | `tests/game/weapons-killstreak/count.test.ts::count_consecutive_kill` (planned) |
| T-1002 | GAME-WEAPONS-KILLSTREAK-R002 | Unit | Exercise the behaviour of: Apply killstreak multiplier. | The case passes and the game state matches the row. | `tests/game/weapons-killstreak/count.test.ts::apply_killstreak_multiplier` (planned) |
| T-1003 | GAME-WEAPONS-KILLSTREAK-R003 | Unit | Exercise the behaviour of: Grant killstreak reward. | The case passes and the game state matches the row. | `tests/game/weapons-killstreak/count.test.ts::grant_killstreak_reward` (planned) |
