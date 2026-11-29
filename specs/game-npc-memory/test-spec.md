# GAME-NPC-MEMORY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-MEMORY-R001 | Unit | Exercise the behaviour of: Store a memory. | The case passes and the game state matches the row. | `tests/game/npc-memory/index.test.ts::store_a_memory` (planned) |
| T-1002 | GAME-NPC-MEMORY-R002 | Unit | Exercise the behaviour of: Retrieve a memory. | The case passes and the game state matches the row. | `tests/game/npc-memory/retrieve.test.ts::retrieve_a_memory` (planned) |
| T-1003 | GAME-NPC-MEMORY-R003 | Unit | Exercise the behaviour of: Decay a memory. | The case passes and the game state matches the row. | `tests/game/npc-memory/decay.test.ts::decay_a_memory` (planned) |
| T-1004 | GAME-NPC-MEMORY-R004 | Unit | Exercise the behaviour of: Associate memories. | The case passes and the game state matches the row. | `tests/game/npc-memory/associate.test.ts::associate_memories` (planned) |
| T-1005 | GAME-NPC-MEMORY-R005 | Unit | Exercise the behaviour of: Modify behavior from memory. | The case passes and the game state matches the row. | `tests/game/npc-memory/modify.test.ts::modify_behavior_from_memory` (planned) |
| T-1006 | GAME-NPC-MEMORY-R006 | Unit | Exercise the behaviour of: Delete old memories. | The case passes and the game state matches the row. | `tests/game/npc-memory/delete.test.ts::delete_old_memories` (planned) |
