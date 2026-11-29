# GAME-CRAFTING-ENGINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CRAFTING-ENGINE-R001 | Unit | Exercise the behaviour of: Start crafting. | The case passes and the game state matches the row. | `tests/game/crafting-engine/start.test.ts::start_crafting` (planned) |
| T-1002 | GAME-CRAFTING-ENGINE-R002 | Unit | Exercise the behaviour of: Track craft progress. | The case passes and the game state matches the row. | `tests/game/crafting-engine/progress.test.ts::track_craft_progress` (planned) |
| T-1003 | GAME-CRAFTING-ENGINE-R003 | Unit | Exercise the behaviour of: Complete crafting. | The case passes and the game state matches the row. | `tests/game/crafting-engine/complete.test.ts::complete_crafting` (planned) |
| T-1004 | GAME-CRAFTING-ENGINE-R004 | Unit | Exercise the behaviour of: Cancel crafting. | The case passes and the game state matches the row. | `tests/game/crafting-engine/cancel.test.ts::cancel_crafting` (planned) |
| T-1005 | GAME-CRAFTING-ENGINE-R005 | Unit | Exercise the behaviour of: Batch craft. | The case passes and the game state matches the row. | `tests/game/crafting-engine/batch.test.ts::batch_craft` (planned) |
| T-1006 | GAME-CRAFTING-ENGINE-R006 | Unit | Exercise the behaviour of: Consume ingredients. | The case passes and the game state matches the row. | `tests/game/crafting-engine/consume.test.ts::consume_ingredients` (planned) |
| T-1007 | GAME-CRAFTING-ENGINE-R007 | Unit | Exercise the behaviour of: Craft at station. | The case passes and the game state matches the row. | `tests/game/crafting-engine/station.test.ts::craft_at_station` (planned) |
| T-1008 | GAME-CRAFTING-ENGINE-R008 | Unit | Exercise the behaviour of: Accelerate craft. | The case passes and the game state matches the row. | `tests/game/crafting-engine/accelerate.test.ts::accelerate_craft` (planned) |
