# GAME-NPC-GOSSIPS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-GOSSIPS-R001 | Unit | Exercise the behaviour of: Generate gossip. | The case passes and the game state matches the row. | `tests/game/npc-gossip/generate.test.ts::generate_gossip` (planned) |
| T-1002 | GAME-NPC-GOSSIPS-R002 | Unit | Exercise the behaviour of: Distribute gossip. | The case passes and the game state matches the row. | `tests/game/npc-gossip/distribute.test.ts::distribute_gossip` (planned) |
| T-1003 | GAME-NPC-GOSSIPS-R003 | Unit | Exercise the behaviour of: Modify reputation on gossip. | The case passes and the game state matches the row. | `tests/game/npc-gossip/reputation.test.ts::modify_reputation_on_gossip` (planned) |
| T-1004 | GAME-NPC-GOSSIPS-R004 | Unit | Exercise the behaviour of: Decay gossip. | The case passes and the game state matches the row. | `tests/game/npc-gossip/decay.test.ts::decay_gossip` (planned) |
