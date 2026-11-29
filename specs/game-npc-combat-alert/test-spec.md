# GAME-NPC-COMBAT-ALERT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-COMBAT-ALERT-R001 | Integration | Exercise the behaviour of: Trigger combat alert. | The case passes and the game state matches the row. | `tests/game/npc/test-combat-alert.test.ts::Combat alert trigger should trigger a combat alert` |
| T-1002 | GAME-NPC-COMBAT-ALERT-R002 | Integration | Exercise the behaviour of: Broadcast alert. | The case passes and the game state matches the row. | `tests/game/npc/test-combat-alert.test.ts::Alert broadcast should broadcast to nearby NPCs` |
| T-1003 | GAME-NPC-COMBAT-ALERT-R003 | Integration | Exercise the behaviour of: Respond to alert. | The case passes and the game state matches the row. | `tests/game/npc/test-combat-alert.test.ts::Alert response should respond to alert with appropriate action` |
