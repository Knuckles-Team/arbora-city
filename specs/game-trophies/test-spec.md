# GAME-TROPHIES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TROPHIES-R001 | Unit | Exercise the behaviour of: Unlock a trophy. | The case passes and the game state matches the row. | `tests/game/trophies/unlock.test.ts::unlock_a_trophy` (planned) |
| T-1002 | GAME-TROPHIES-R002 | Unit | Exercise the behaviour of: Display unlocked trophies. | The case passes and the game state matches the row. | `tests/game/trophies/display.test.ts::display_unlocked_trophies` (planned) |
| T-1003 | GAME-TROPHIES-R003 | Unit | Exercise the behaviour of: Sync trophies across platforms. | The case passes and the game state matches the row. | `tests/game/trophies/sync.test.ts::sync_trophies_across_platforms` (planned) |
| T-1004 | GAME-TROPHIES-R004 | Unit | Exercise the behaviour of: Check trophy status. | The case passes and the game state matches the row. | `tests/game/trophies/status.test.ts::check_trophy_status` (planned) |
| T-1005 | GAME-TROPHIES-R005 | Unit | Exercise the behaviour of: Earn a trophy. | The case passes and the game state matches the row. | `tests/game/trophies/earn.test.ts::earn_a_trophy` (planned) |
| T-1006 | GAME-TROPHIES-R006 | Unit | Exercise the behaviour of: Show trophy rarity. | The case passes and the game state matches the row. | `tests/game/trophies/rarity.test.ts::show_trophy_rarity` (planned) |
