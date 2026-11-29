# GAME-NPC-TASKS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-TASKS-R001 | Unit | Exercise the behaviour of: Assign a task. | The case passes and the game state matches the row. | `tests/game/npc-task/assign.test.ts::assign_a_task` (planned) |
| T-1002 | GAME-NPC-TASKS-R002 | Unit | Exercise the behaviour of: Execute a task. | The case passes and the game state matches the row. | `tests/game/npc-task/execute.test.ts::execute_a_task` (planned) |
| T-1003 | GAME-NPC-TASKS-R003 | Unit | Exercise the behaviour of: Complete a task. | The case passes and the game state matches the row. | `tests/game/npc-task/complete.test.ts::complete_a_task` (planned) |
| T-1004 | GAME-NPC-TASKS-R004 | Unit | Exercise the behaviour of: Fail a task. | The case passes and the game state matches the row. | `tests/game/npc-task/fail.test.ts::fail_a_task` (planned) |
| T-1005 | GAME-NPC-TASKS-R005 | Unit | Exercise the behaviour of: Prioritize tasks. | The case passes and the game state matches the row. | `tests/game/npc-task/prioritize.test.ts::prioritize_tasks` (planned) |
| T-1006 | GAME-NPC-TASKS-R006 | Unit | Exercise the behaviour of: Interrupt a task. | The case passes and the game state matches the row. | `tests/game/npc-task/interrupt.test.ts::interrupt_a_task` (planned) |
