# GAME-NPC-ROUTINES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-ROUTINES-R001 | Unit | Exercise the behaviour of: Define daily routine. | The case passes and the game state matches the row. | `tests/game/npc-routines/index.test.ts::define_daily_routine` (planned) |
| T-1002 | GAME-NPC-ROUTINES-R002 | Unit | Exercise the behaviour of: Execute routine. | The case passes and the game state matches the row. | `tests/game/npc-routines/execute.test.ts::execute_routine` (planned) |
| T-1003 | GAME-NPC-ROUTINES-R003 | Unit | Exercise the behaviour of: Schedule routine time. | The case passes and the game state matches the row. | `tests/game/npc-routines/schedule.test.ts::schedule_routine_time` (planned) |
| T-1004 | GAME-NPC-ROUTINES-R004 | Unit | Exercise the behaviour of: Randomize routine. | The case passes and the game state matches the row. | `tests/game/npc-routines/randomize.test.ts::randomize_routine` (planned) |
| T-1005 | GAME-NPC-ROUTINES-R005 | Unit | Exercise the behaviour of: Break routine. | The case passes and the game state matches the row. | `tests/game/npc-routines/break.test.ts::break_routine` (planned) |
