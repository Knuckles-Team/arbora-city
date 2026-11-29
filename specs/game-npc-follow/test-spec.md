# GAME-NPC-FOLLOW — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-FOLLOW-R001 | Integration | Exercise the behaviour of: Command follow. | The case passes and the game state matches the row. | `tests/game/npc/test-follow.test.ts::Follow command should command NPC to follow` |
| T-1002 | GAME-NPC-FOLLOW-R002 | Integration | Exercise the behaviour of: Set follow distance. | The case passes and the game state matches the row. | `tests/game/npc/test-follow.test.ts::Follow distance should set follow distance` |
| T-1003 | GAME-NPC-FOLLOW-R003 | Integration | Exercise the behaviour of: Stop following. | The case passes and the game state matches the row. | `tests/game/npc/test-follow.test.ts::Stop following should stop following` |
| T-1004 | GAME-NPC-FOLLOW-R004 | Integration | Exercise the behaviour of: Wait command. | The case passes and the game state matches the row. | `tests/game/npc/test-follow.test.ts::Wait command should command NPC to wait` |
| T-1005 | GAME-NPC-FOLLOW-R005 | Integration | Exercise the behaviour of: Stay at location. | The case passes and the game state matches the row. | `tests/game/npc/test-follow.test.ts::Stay at location should order NPC to stay` |
