# GAME-NPC-VISIBILITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-VISIBILITY-R001 | Integration | Exercise the behaviour of: Set NPC draw distance. | The case passes and the game state matches the row. | `tests/game/npc/test-visibility.test.ts::NPC draw distance should return isVisible for close NPCs` |
| T-1002 | GAME-NPC-VISIBILITY-R002 | Integration | Exercise the behaviour of: Toggle NPC LOD visibility. | The case passes and the game state matches the row. | `tests/game/npc/test-visibility.test.ts::LOD visibility should toggle LOD visibility` |
| T-1003 | GAME-NPC-VISIBILITY-R003 | Integration | Exercise the behaviour of: Cull occluded NPCs. | The case passes and the game state matches the row. | `tests/game/npc/test-visibility.test.ts::Occlusion culling should cull NPCs behind obstacles` |
| T-1004 | GAME-NPC-VISIBILITY-R004 | Integration | Exercise the behaviour of: Optimize visibility. | The case passes and the game state matches the row. | `tests/game/npc/test-visibility.test.ts::NPC draw distance should cache visibility state` |
