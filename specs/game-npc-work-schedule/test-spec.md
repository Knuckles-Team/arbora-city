# GAME-NPC-SCHEDULE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SCHEDULE-R001 | Unit | Exercise the behaviour of: Define an NPC schedule. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/define.test.ts::define_an_npc_schedule` (planned) |
| T-1002 | GAME-NPC-SCHEDULE-R002 | Unit | Exercise the behaviour of: Assign work location. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/work.test.ts::assign_work_location` (planned) |
| T-1003 | GAME-NPC-SCHEDULE-R003 | Unit | Exercise the behaviour of: Navigate to schedule. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/navigate.test.ts::navigate_to_schedule` (planned) |
| T-1004 | GAME-NPC-SCHEDULE-R004 | Unit | Exercise the behaviour of: Follow schedule time. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/time.test.ts::follow_schedule_time` (planned) |
| T-1005 | GAME-NPC-SCHEDULE-R005 | Unit | Exercise the behaviour of: Skip broken schedule. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/skip.test.ts::skip_broken_schedule` (planned) |
| T-1006 | GAME-NPC-SCHEDULE-R006 | Unit | Exercise the behaviour of: Randomize schedule. | The case passes and the game state matches the row. | `tests/game/npc-work-schedule/randomize.test.ts::randomize_schedule` (planned) |
