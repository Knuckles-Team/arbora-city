# GAME-NPC-PATROL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-PATROL-R001 | Unit | Exercise the behaviour of: Define a patrol route. | The case passes and the game state matches the row. | `tests/game/npc-patrol/define.test.ts::define_a_patrol_route` (planned) |
| T-1002 | GAME-NPC-PATROL-R002 | Unit | Exercise the behaviour of: Navigate patrol points. | The case passes and the game state matches the row. | `tests/game/npc-patrol/navigate.test.ts::navigate_patrol_points` (planned) |
| T-1003 | GAME-NPC-PATROL-R003 | Unit | Exercise the behaviour of: Pause at patrol point. | The case passes and the game state matches the row. | `tests/game/npc-patrol/pause.test.ts::pause_at_patrol_point` (planned) |
| T-1004 | GAME-NPC-PATROL-R004 | Unit | Exercise the behaviour of: Loop patrol route. | The case passes and the game state matches the row. | `tests/game/npc-patrol/loop.test.ts::loop_patrol_route` (planned) |
| T-1005 | GAME-NPC-PATROL-R005 | Unit | Exercise the behaviour of: Interrupt patrol. | The case passes and the game state matches the row. | `tests/game/npc-patrol/interrupt.test.ts::interrupt_patrol` (planned) |
