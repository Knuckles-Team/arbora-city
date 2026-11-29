# GAME-TELEMETRY-ACTIVITY — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-TELEMETRY-ACTIVITY-R001` | **Capture activity event.** The game captures a player activity event. Caller chain: `src/game/telemetry/index.ts` -> `src/game/telemetry/activity/index.ts` -> `categorizeActivity()`. Shape: `src/game/telemetry/activity/index.ts` exports `ActivityCategory`, `ActivityEvent`, `categorizeActivity`, `ActivityTracker`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/telemetry-activity/index.test.ts::capture_activity_event` (planned, unit): the row holds when this case passes. |
| `GAME-TELEMETRY-ACTIVITY-R002` | **Categorize event.** The game categorizes an activity event. Caller chain: `src/game/telemetry/activity/index.ts` -> `src/game/telemetry/activity/categorize.ts` (planned). Shape: `src/game/telemetry/activity/categorize.ts` (planned); it exports one function for this row, `categorize_event`, and reuses the shared helpers in `src/game/telemetry/activity/` that exist when the owning change lands. Depends: none. | `tests/game/telemetry-activity/categorize.test.ts::categorize_event` (planned, unit): the row holds when this case passes. |
| `GAME-TELEMETRY-ACTIVITY-R003` | **Aggregate activity.** The game aggregates activity data over time. Caller chain: `src/game/telemetry/activity/index.ts` -> `src/game/telemetry/activity/aggregate.ts` (planned). Shape: `src/game/telemetry/activity/aggregate.ts` (planned); it exports one function for this row, `aggregate_activity`, and reuses the shared helpers in `src/game/telemetry/activity/` that exist when the owning change lands. Depends: none. | `tests/game/telemetry-activity/aggregate.test.ts::aggregate_activity` (planned, unit): the row holds when this case passes. |
