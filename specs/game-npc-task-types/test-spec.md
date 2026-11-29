# GAME-NPC-TASK-TYPES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-TASK-TYPES-R001 | Unit | Exercise the behaviour of: Define task type. | The case passes and the game state matches the row. | `tests/game/npc-task-types/define.test.ts::define_task_type` (planned) |
| T-1002 | GAME-NPC-TASK-TYPES-R002 | Unit | Exercise the behaviour of: Assign task to NPC. | The case passes and the game state matches the row. | `tests/game/npc-task-types/assign.test.ts::assign_task_to_npc` (planned) |
| T-1003 | GAME-NPC-TASK-TYPES-R003 | Unit | Exercise the behaviour of: Track task completion. | The case passes and the game state matches the row. | `tests/game/npc-task-types/track.test.ts::track_task_completion` (planned) |
