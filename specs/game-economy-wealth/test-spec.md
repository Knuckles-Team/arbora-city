# GAME-ECONOMY-WEALTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-WEALTH-R001 | Unit | Exercise the behaviour of: Calculate net worth. | The case passes and the game state matches the row. | `tests/game/economy-wealth/calc.test.ts::calculate_net_worth` (planned) |
| T-1002 | GAME-ECONOMY-WEALTH-R002 | Unit | Exercise the behaviour of: Track assets. | The case passes and the game state matches the row. | `tests/game/economy-wealth/assets.test.ts::track_assets` (planned) |
| T-1003 | GAME-ECONOMY-WEALTH-R003 | Unit | Exercise the behaviour of: Track liabilities. | The case passes and the game state matches the row. | `tests/game/economy-wealth/liabilities.test.ts::track_liabilities` (planned) |
| T-1004 | GAME-ECONOMY-WEALTH-R004 | Unit | Exercise the behaviour of: Display net worth. | The case passes and the game state matches the row. | `tests/game/economy-wealth/display.test.ts::display_net_worth` (planned) |
