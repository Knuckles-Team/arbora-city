# GAME-SCALE-ARCHITECTURE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-ARCHITECTURE-R001 | Unit | Exercise the behaviour of: Mesh server nodes. | The case passes and the game state matches the row. | `tests/game/scale-architecture/mesh.test.ts::mesh_server_nodes` (planned) |
| T-1002 | GAME-SCALE-ARCHITECTURE-R002 | Unit | Exercise the behaviour of: Shard the city. | The case passes and the game state matches the row. | `tests/game/scale-architecture/shard.test.ts::shard_the_city` (planned) |
| T-1003 | GAME-SCALE-ARCHITECTURE-R003 | Unit | Exercise the behaviour of: Route player to shard. | The case passes and the game state matches the row. | `tests/game/scale-architecture/route.test.ts::route_player_to_shard` (planned) |
| T-1004 | GAME-SCALE-ARCHITECTURE-R004 | Unit | Exercise the behaviour of: Sync state between shards. | The case passes and the game state matches the row. | `tests/game/scale-architecture/sync.test.ts::sync_state_between_shards` (planned) |
| T-1005 | GAME-SCALE-ARCHITECTURE-R005 | Unit | Exercise the behaviour of: Handle player cross-shard. | The case passes and the game state matches the row. | `tests/game/scale-architecture/cross-shard.test.ts::handle_player_cross_shard` (planned) |
| T-1006 | GAME-SCALE-ARCHITECTURE-R006 | Unit | Exercise the behaviour of: Distribute NPCs across shards. | The case passes and the game state matches the row. | `tests/game/scale-architecture/npc-distribute.test.ts::distribute_npcs_across_shards` (planned) |
| T-1007 | GAME-SCALE-ARCHITECTURE-R007 | Unit | Exercise the behaviour of: Distribute AI players across shards. | The case passes and the game state matches the row. | `tests/game/scale-architecture/ai-distribute.test.ts::distribute_ai_players_across_shards` (planned) |
| T-1008 | GAME-SCALE-ARCHITECTURE-R008 | Unit | Exercise the behaviour of: Distribute human players across shards. | The case passes and the game state matches the row. | `tests/game/scale-architecture/human-distribute.test.ts::distribute_human_players_across_shards` (planned) |
| T-1009 | GAME-SCALE-ARCHITECTURE-R009 | Unit | Exercise the behaviour of: Mesh health monitoring. | The case passes and the game state matches the row. | `tests/game/scale-architecture/monitor.test.ts::mesh_health_monitoring` (planned) |
| T-1010 | GAME-SCALE-ARCHITECTURE-R010 | Unit | Exercise the behaviour of: Handle mesh failure. | The case passes and the game state matches the row. | `tests/game/scale-architecture/failover.test.ts::handle_mesh_failure` (planned) |
| T-1011 | GAME-SCALE-ARCHITECTURE-R011 | Unit | Exercise the behaviour of: Scale mesh dynamically. | The case passes and the game state matches the row. | `tests/game/scale-architecture/dynamic.test.ts::scale_mesh_dynamically` (planned) |
| T-1012 | GAME-SCALE-ARCHITECTURE-R012 | Unit | Exercise the behaviour of: Mesh message bus. | The case passes and the game state matches the row. | `tests/game/scale-architecture/mesh.test.ts::mesh_message_bus` (planned) |
