# GAME-TELEMETRY-PROFILING — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-TELEMETRY-PROFILING-R001` | **Track FPS.** The game tracks frames per second. Caller chain: `src/game/telemetry/index.ts` -> `src/game/telemetry/performance/index.ts` -> `PerformanceProfiler`. Shape: `src/game/telemetry/performance/index.ts` exports `PerformanceProfiler`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/telemetry-performance/index.test.ts::track_fps` (planned, unit): the row holds when this case passes. |
| `GAME-TELEMETRY-PROFILING-R002` | **Track frame time.** The game tracks the time per frame. Caller chain: `src/game/telemetry/performance/index.ts` -> `src/game/telemetry/performance/frametime.ts` (planned). Shape: `src/game/telemetry/performance/frametime.ts` (planned); it exports one function for this row, `track_frame_time`, and reuses the shared helpers in `src/game/telemetry/performance/` that exist when the owning change lands. Depends: none. | `tests/game/telemetry-performance/frametime.test.ts::track_frame_time` (planned, unit): the row holds when this case passes. |
| `GAME-TELEMETRY-PROFILING-R003` | **Track memory usage.** The game tracks memory usage. Caller chain: `src/game/telemetry/performance/index.ts` -> `src/game/telemetry/performance/memory.ts` (planned). Shape: `src/game/telemetry/performance/memory.ts` (planned); it exports one function for this row, `track_memory_usage`, and reuses the shared helpers in `src/game/telemetry/performance/` that exist when the owning change lands. Depends: none. | `tests/game/telemetry-performance/memory.test.ts::track_memory_usage` (planned, unit): the row holds when this case passes. |
