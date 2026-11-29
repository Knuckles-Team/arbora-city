# GAME-TELEMETRY-PROFILING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TELEMETRY-PROFILING-R001 | Unit | Exercise the behaviour of: Track FPS. | The case passes and the game state matches the row. | `tests/game/telemetry-performance/index.test.ts::track_fps` (planned) |
| T-1002 | GAME-TELEMETRY-PROFILING-R002 | Unit | Exercise the behaviour of: Track frame time. | The case passes and the game state matches the row. | `tests/game/telemetry-performance/frametime.test.ts::track_frame_time` (planned) |
| T-1003 | GAME-TELEMETRY-PROFILING-R003 | Unit | Exercise the behaviour of: Track memory usage. | The case passes and the game state matches the row. | `tests/game/telemetry-performance/memory.test.ts::track_memory_usage` (planned) |
