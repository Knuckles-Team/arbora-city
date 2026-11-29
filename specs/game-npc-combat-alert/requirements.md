# GAME-NPC-COMBAT-ALERT — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NPC-COMBAT-ALERT-R001` | **Trigger combat alert.** The game triggers a combat alert from an NPC. Caller chain: `src/game/npc/npc/combat-alert/index.ts`. Shape: `src/game/npc/npc/combat-alert/index.ts`, `src/game/npc/npc/combat-alert/trigger.ts`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc/test-combat-alert.test.ts::Combat alert trigger should trigger a combat alert` (integration): the row holds when this case passes. |
| `GAME-NPC-COMBAT-ALERT-R002` | **Broadcast alert.** The game broadcasts the combat alert to nearby NPCs. Caller chain: `src/game/npc/npc/combat-alert/index.ts` -> `src/game/npc/npc/combat-alert/broadcast.ts` -> `broadcastAlert()`. Shape: `src/game/npc/npc/combat-alert/broadcast.ts` exports `BroadcastResult`, `broadcastAlert`, `broadcastAllAlerts`, `getNearbyNpcs`, `registerNpcPosition`; it reuses `getAllActiveAlerts` from `src/game/npc/npc/combat-alert/trigger.ts`. Depends: GAME-NPC-COMBAT-ALERT-R001. | `tests/game/npc/test-combat-alert.test.ts::Alert broadcast should broadcast to nearby NPCs` (integration): the row holds when this case passes. |
| `GAME-NPC-COMBAT-ALERT-R003` | **Respond to alert.** The game has an NPC respond to a combat alert. Caller chain: `src/game/npc/npc/combat-alert/index.ts` -> `src/game/npc/npc/combat-alert/respond.ts` -> `respondToAlert()`. Shape: `src/game/npc/npc/combat-alert/respond.ts` exports `ResponseAction`, `AlertResponse`, `ResponseConfig`, `respondToAlert`, `getResponse`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc/test-combat-alert.test.ts::Alert response should respond to alert with appropriate action` (integration): the row holds when this case passes. |
