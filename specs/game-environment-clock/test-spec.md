# GAME-ENVIRONMENT-CLOCK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-CLOCK-R001 | Unit | Exercise the behaviour of: Advance clock tick. | The case passes and the game state matches the row. | `tests/game/environment-clock/tick.test.ts::advance_clock_tick` (planned) |
| T-1002 | GAME-ENVIRONMENT-CLOCK-R002 | Unit | Exercise the behaviour of: Progress time. | The case passes and the game state matches the row. | `tests/game/environment-clock/progress.test.ts::progress_time` (planned) |
| T-1003 | GAME-ENVIRONMENT-CLOCK-R003 | Unit | Exercise the behaviour of: Trigger time event. | The case passes and the game state matches the row. | `tests/game/environment-clock/event.test.ts::trigger_time_event` (planned) |
