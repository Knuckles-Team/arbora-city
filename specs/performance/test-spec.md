# CITY-PERF — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-PERF-R001` | Unit | A chunk with 120 static pieces over 5 material classes. | `tests/engine/perf/batching.test.ts::one_batch_per_material_set_per_chunk`: the chunk adds 5 draw calls for static pieces. |  |
| T-002 | `CITY-PERF-R002` | Unit | A chunk with 40 trees of one family and 12 cars. | `tests/engine/perf/batching.test.ts::repeats_become_instances`: the trees add 1 draw call per visible LOD and the cars 1 per visible LOD. |  |
| T-003 | `CITY-PERF-R003` | Unit | Fly the camera 2 km in a straight line at tier `medium`. | `tests/engine/perf/chunks.test.ts::load_radius_and_dispose_on_unload`: at most 49 chunks are loaded at once; each unloaded chunk leaves 0 geometries behind. |  |
| T-004 | `CITY-PERF-R004` | Unit | A building at 150 m at each tier. | `tests/engine/perf/lod.test.ts::switch_distances_scale_with_tier`: `low` shows LOD1, `medium` LOD1, `high` LOD0 for a `building-small` family. |  |
| T-005 | `CITY-PERF-R005` | Unit | A spy on `generateWorld` in the main module graph. | `tests/engine/perf/worldgen.worker.test.ts::generation_runs_off_the_main_thread`: the spy records 0 main-thread calls; the worker result equals a direct call for seed 42. |  |
| T-006 | `CITY-PERF-R006` | Unit | Build the scene at each tier; feed a 14 ms frame series to `auto`. | `tests/engine/perf/lighting.test.ts::no_ssao_and_tier_shadows`: no SSAO pass; shadow map sizes 0, 1024 and 2048; `auto` steps down once. |  |
| T-007 | `CITY-PERF-R007` | Unit | Mount with `?hud=perf` for 3 s. | `tests/engine/perf/hud.test.ts::hud_and_handle_report_the_same_sample`: the HUD values equal `getPerf()` for the same frame. |  |
| T-008 | `CITY-PERF-R008` | Browser | Software WebGL, seed 42, 5 reference cameras, then a 10-minute soak. | `e2e/perf.browser.ts::draw_calls_and_triangles_at_reference_cameras` and `e2e/perf.browser.ts::ten_minute_soak_heap_growth`: each camera is at or under 300 draw calls and 1.5 million triangles; heap growth is at or under 16 MB; no `perf.leak` event. |  |
| T-009 | `CITY-PERF-R009` | Unit | Unload a chunk with one geometry kept by a test hook. | `tests/engine/perf/leaks.test.ts::a_kept_geometry_raises_perf_leak`: one `perf.leak` event with a geometry difference of 1. |  |

## Negative and boundary cases

- More than 300 draw calls at any reference camera fails `perfBudget`.
- Heap growth above 16 MB after the 10-minute soak fails the soak.
- A `perf.leak` event during the soak fails the soak.
- A world-generation call on the main thread fails `worldgen.worker.test.ts`.
- An SSAO pass in the composer fails `lighting.test.ts`.

## Quality and release proof

`pnpm test -- tests/engine/perf` and `pnpm run test:e2e -- perf` on the CI runner with software WebGL measure draw calls, triangles, geometry counts and heap. The 120 frames per second target is measured on integrated graphics by the fidelity harness `e2e/perf.browser.ts::frame_time_on_gpu`, which runs on a GPU runner and records p50 and p1 frame time.

