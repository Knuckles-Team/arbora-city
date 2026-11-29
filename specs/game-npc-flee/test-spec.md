# GAME-NPC-FLEE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-FLEE-R001 | Integration | Exercise the behaviour of: Trigger NPC flee. | The case passes and the game state matches the row. | `tests/game/npc/test-flee.test.ts::Flee trigger should trigger an NPC to flee` |
| T-1002 | GAME-NPC-FLEE-R002 | Integration | Exercise the behaviour of: Calculate flee path. | The case passes and the game state matches the row. | `tests/game/npc/test-flee.test.ts::Flee path calculation should calculate path away from threat` |
| T-1003 | GAME-NPC-FLEE-R003 | Integration | Exercise the behaviour of: Select flee destination. | The case passes and the game state matches the row. | `tests/game/npc/test-flee.test.ts::Safe destination selection should select a safe destination` |
| T-1004 | GAME-NPC-FLEE-R004 | Integration | Exercise the behaviour of: Stop flee on threat removed. | The case passes and the game state matches the row. | `tests/game/npc/test-flee.test.ts::Stop flee on threat removed should stop fleeing when threat is far enough` |
