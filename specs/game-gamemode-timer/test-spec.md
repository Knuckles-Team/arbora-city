# GAME-GAMEMODE-TIMER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-TIMER-R001 | Unit | Exercise the behaviour of: Start match timer. | The case passes and the game state matches the row. | `tests/game/gamemode-timer/index.test.ts::start_match_timer` (planned) |
| T-1002 | GAME-GAMEMODE-TIMER-R002 | Unit | Exercise the behaviour of: Update timer display. | The case passes and the game state matches the row. | `tests/game/gamemode-timer/display.test.ts::update_timer_display` (planned) |
| T-1003 | GAME-GAMEMODE-TIMER-R003 | Unit | Exercise the behaviour of: Trigger time event. | The case passes and the game state matches the row. | `tests/game/gamemode-timer/event.test.ts::trigger_time_event` (planned) |
| T-1004 | GAME-GAMEMODE-TIMER-R004 | Unit | Exercise the behaviour of: End match on timer. | The case passes and the game state matches the row. | `tests/game/gamemode-timer/end.test.ts::end_match_on_timer` (planned) |
