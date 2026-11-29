# GAME-NPC-FACTION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-FACTION-R001 | Unit | Exercise the behaviour of: Define a faction. | The case passes and the game state matches the row. | `tests/game/npc-faction/define.test.ts::define_a_faction` (planned) |
| T-1002 | GAME-NPC-FACTION-R002 | Unit | Exercise the behaviour of: Assign NPC to faction. | The case passes and the game state matches the row. | `tests/game/npc-faction/assign.test.ts::assign_npc_to_faction` (planned) |
| T-1003 | GAME-NPC-FACTION-R003 | Unit | Exercise the behaviour of: Check faction relationship. | The case passes and the game state matches the row. | `tests/game/npc-faction/relationship.test.ts::check_faction_relationship` (planned) |
| T-1004 | GAME-NPC-FACTION-R004 | Unit | Exercise the behaviour of: Execute faction conflict. | The case passes and the game state matches the row. | `tests/game/npc-faction/conflict.test.ts::execute_faction_conflict` (planned) |
| T-1005 | GAME-NPC-FACTION-R005 | Unit | Exercise the behaviour of: Join a faction. | The case passes and the game state matches the row. | `tests/game/npc-faction/join.test.ts::join_a_faction` (planned) |
