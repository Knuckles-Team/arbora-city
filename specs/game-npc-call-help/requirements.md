# GAME-NPC-CALL-HELP — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NPC-CALL-HELP-R001` | **Play call for help.** The game plays a distress sound. Caller chain: `src/game/npc/npc/call-help/index.ts`. Shape: `src/game/npc/npc/call-help/index.ts`, `src/game/npc/npc/call-help/play.ts`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc/test-call-help.test.ts::Distress call should play a distress call` (integration): the row holds when this case passes. |
| `GAME-NPC-CALL-HELP-R002` | **Target nearby NPCs.** The game targets nearby NPCs to respond. Caller chain: `src/game/npc/npc/call-help/index.ts` -> `src/game/npc/npc/call-help/target.ts` -> `targetNearbyNpcs()`. Shape: `src/game/npc/npc/call-help/target.ts` exports `TargetResult`, `targetNearbyNpcs`, `findClosestNpc`, `findAllNearby`; it reuses `getActiveCall` from `src/game/npc/npc/call-help/play.ts`. Depends: GAME-NPC-CALL-HELP-R001. | `tests/game/npc/test-call-help.test.ts::Target nearby NPCs should target nearby NPCs to distress call` (integration): the row holds when this case passes. |
| `GAME-NPC-CALL-HELP-R003` | **Spawn reinforcements.** The game spawns reinforcement NPCs. Caller chain: `src/game/npc/npc/call-help/index.ts` -> `src/game/npc/npc/call-help/spawn.ts` -> `spawnReinforcements()`. Shape: `src/game/npc/npc/call-help/spawn.ts` exports `ReinforcementSpawnConfig`, `ReinforcementSpawn`, `spawnReinforcements`, `addReinforcementSpawned`, `getReinforcementStatus`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc/test-call-help.test.ts::Reinforcement spawn should spawn reinforcements` (integration): the row holds when this case passes. |
