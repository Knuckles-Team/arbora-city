# GAME-HUD-MINIMAP-ENTITIES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-MINIMAP-ENTITIES-R001 | Unit | Exercise the behaviour of: Show player on minimap. | The case passes and the game state matches the row. | `tests/game/hud-minimap-entities/test-001.test.ts::Show player on minimap creates a player entity` |
| T-1002 | GAME-HUD-MINIMAP-ENTITIES-R002 | Unit | Exercise the behaviour of: Show NPCs on minimap. | The case passes and the game state matches the row. | `tests/game/hud-minimap-entities/test-002.test.ts::Show NPCs on minimap creates NPC entities` |
| T-1003 | GAME-HUD-MINIMAP-ENTITIES-R003 | Unit | Exercise the behaviour of: Show vehicles on minimap. | The case passes and the game state matches the row. | `tests/game/hud-minimap-entities/test-003.test.ts::Show vehicles on minimap creates vehicle entities` |
| T-1004 | GAME-HUD-MINIMAP-ENTITIES-R004 | Unit | Exercise the behaviour of: Filter minimap entities. | The case passes and the game state matches the row. | `tests/game/hud-minimap-entities/test-004.test.ts::Filter minimap entities filters by type` |
| T-1005 | GAME-HUD-MINIMAP-ENTITIES-R005 | Unit | Exercise the behaviour of: Change minimap zoom. | The case passes and the game state matches the row. | `tests/game/hud-minimap-entities/test-005.test.ts::Change minimap zoom changes zoom level` |
