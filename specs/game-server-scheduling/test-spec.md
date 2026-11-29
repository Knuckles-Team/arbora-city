# GAME-SERVER-SCHEDULING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-SCHEDULING-R001 | Unit | Exercise the behaviour of: Create a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/index.test.ts::create_a_scheduled_task` (planned) |
| T-1002 | GAME-SERVER-SCHEDULING-R002 | Unit | Exercise the behaviour of: Delete a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::delete_a_scheduled_task` (planned) |
| T-1003 | GAME-SERVER-SCHEDULING-R003 | Unit | Exercise the behaviour of: Edit a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::edit_a_scheduled_task` (planned) |
| T-1004 | GAME-SERVER-SCHEDULING-R004 | Unit | Exercise the behaviour of: List scheduled tasks. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::list_scheduled_tasks` (planned) |
| T-1005 | GAME-SERVER-SCHEDULING-R005 | Unit | Exercise the behaviour of: Execute a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::execute_a_scheduled_task` (planned) |
| T-1006 | GAME-SERVER-SCHEDULING-R006 | Unit | Exercise the behaviour of: Pause a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::pause_a_scheduled_task` (planned) |
| T-1007 | GAME-SERVER-SCHEDULING-R007 | Unit | Exercise the behaviour of: Resume a scheduled task. | The case passes and the game state matches the row. | `tests/game/server-scheduling/scheduler.test.ts::resume_a_scheduled_task` (planned) |
| T-1008 | GAME-SERVER-SCHEDULING-R008 | Unit | Exercise the behaviour of: Task history. | The case passes and the game state matches the row. | `tests/game/server-scheduling/history.test.ts::task_history` (planned) |
