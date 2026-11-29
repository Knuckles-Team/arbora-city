# GAME-ENVIRONMENT-CLOCK — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ENVIRONMENT-CLOCK-R001` | **Advance clock tick.** The game advances the clock by one tick. Caller chain: `src/game/environment/clock/index.ts` -> `src/game/environment/clock/tick.ts` -> `getClockTickController()`. Shape: `src/game/environment/clock/tick.ts` exports `ClockConfig`, `ClockTickController`, `getClockTickController`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/environment-clock/tick.test.ts::advance_clock_tick` (planned, unit): the row holds when this case passes. |
| `GAME-ENVIRONMENT-CLOCK-R002` | **Progress time.** The game progresses the in-game time. Caller chain: `src/game/environment/clock/index.ts` -> `src/game/environment/clock/progress.ts` -> `progressTime()`. Shape: `src/game/environment/clock/progress.ts` exports `progressTime`, `getTimeOfDay`, `isInTimeRange`; it reuses `getClockTickController` from `src/game/environment/clock/tick.ts`. Depends: GAME-ENVIRONMENT-CLOCK-R001. | `tests/game/environment-clock/progress.test.ts::progress_time` (planned, unit): the row holds when this case passes. |
| `GAME-ENVIRONMENT-CLOCK-R003` | **Trigger time event.** The game triggers an event at a specific clock time. Caller chain: `src/game/environment/clock/index.ts` -> `src/game/environment/clock/event.ts` -> `getClockEventManager()`. Shape: `src/game/environment/clock/event.ts` exports `ClockEvent`, `ClockEventManager`, `getClockEventManager`; it reuses `getClockTickController` from `src/game/environment/clock/tick.ts`. Depends: GAME-ENVIRONMENT-CLOCK-R001, GAME-ENVIRONMENT-CLOCK-R002. | `tests/game/environment-clock/event.test.ts::trigger_time_event` (planned, unit): the row holds when this case passes. |
