# GAME-TELEMETRY-ACTIVITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TELEMETRY-ACTIVITY-R001 | Unit | Exercise the behaviour of: Capture activity event. | The case passes and the game state matches the row. | `tests/game/telemetry-activity/index.test.ts::capture_activity_event` (planned) |
| T-1002 | GAME-TELEMETRY-ACTIVITY-R002 | Unit | Exercise the behaviour of: Categorize event. | The case passes and the game state matches the row. | `tests/game/telemetry-activity/categorize.test.ts::categorize_event` (planned) |
| T-1003 | GAME-TELEMETRY-ACTIVITY-R003 | Unit | Exercise the behaviour of: Aggregate activity. | The case passes and the game state matches the row. | `tests/game/telemetry-activity/aggregate.test.ts::aggregate_activity` (planned) |
