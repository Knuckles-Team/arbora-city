# GAME-NPC-CALL-HELP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-CALL-HELP-R001 | Integration | Exercise the behaviour of: Play call for help. | The case passes and the game state matches the row. | `tests/game/npc/test-call-help.test.ts::Distress call should play a distress call` |
| T-1002 | GAME-NPC-CALL-HELP-R002 | Integration | Exercise the behaviour of: Target nearby NPCs. | The case passes and the game state matches the row. | `tests/game/npc/test-call-help.test.ts::Target nearby NPCs should target nearby NPCs to distress call` |
| T-1003 | GAME-NPC-CALL-HELP-R003 | Integration | Exercise the behaviour of: Spawn reinforcements. | The case passes and the game state matches the row. | `tests/game/npc/test-call-help.test.ts::Reinforcement spawn should spawn reinforcements` |
