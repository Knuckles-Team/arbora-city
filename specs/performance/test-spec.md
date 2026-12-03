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
| T-010 | `CITY-PERF-R010` | Unit | The fixture named by the test. | `e2e/perf.browser.ts::pass_budgets_on_gpu`: the rollup holds when every child row holds. |  |
| T-011 | `CITY-PERF-R010.1` | Unit | The `passBudgetsMs` table; a spy renderer recording pass tags for one frame. | `tests/engine/perf/passBudgets.test.ts::budgets_sum_to_the_frame_target`: the 8 budgets sum to 8.3 ms; every pass the renderer issues carries one of the 8 names. |  |
| T-012 | `CITY-PERF-R010.2` | Unit | `configureShadows` at each tier; a tree at 80 m and a building at 50 m. | `tests/engine/perf/shadows.test.ts::cascades_per_tier_and_split_distances`: tier `medium` gives 2 cascades ending at 150 m with the lambda 0.7 split; `low` gives none; a tree at 80 m casts no shadow. |  |
| T-013 | `CITY-PERF-R010.3` | Unit | Stub adapters with and without `timestamp-query`, a stub WebGL2 context with and without the timer extension. | `tests/engine/perf/gpuTimer.test.ts::queries_then_extension_then_estimate`: a stub adapter with the feature reports pass times; without it the extension path runs; with neither the value is `estimated`; no frame awaits a query. |  |
| T-014 | `CITY-PERF-R010.4` | Unit | A memory fixture of 600 MB at tier `medium`, then 30 s at 70% under fake timers. | `tests/engine/perf/memory.test.ts::over_budget_shrinks_the_radius`: a depth target counts 4 bytes per texel when its format is unknown, and `medium` shadows read 8 MB and `high` read 48 MB; a 600 MB fixture at `medium` shrinks the radius once and emits one `perf.memory`; 30 s at 70% grows it back. |  |
| T-015 | `CITY-PERF-R010.5` | Unit | Spies on `passTimer`, `gpuTimer` and `applyTier` over one frame. | `tests/engine/perf/wiring.test.ts::every_pass_is_timed_and_feeds_the_tier`: one frame times all 8 passes; the tier controller receives the GPU p50. |  |
| T-016 | `CITY-PERF-R010.6` | Browser | The GPU runner at 1920 by 1080, tier `medium`, the 5 reference cameras for 10 s each. | `e2e/perf.browser.ts::pass_budgets_on_gpu`: every pass p50 is within 110% of its budget and the frame p50 is at or under 8.3 ms at each camera. |  |
| T-017 | `CITY-PERF-R011` | Unit | The fixture named by the test. | `e2e/perf.browser.ts::capture_a_frame_and_churn_without_leaks`: the rollup holds when every child row holds. |  |
| T-018 | `CITY-PERF-R011.1` | Unit | A `getPerf()` fixture with one pass over budget; the HUD open. | `tests/engine/perf/hud.test.ts::pass_breakdown_and_over_marker`: the HUD lists 8 passes with p50, budget and draw calls; a pass over budget shows `over`. |  |
| T-019 | `CITY-PERF-R011.2` | Unit | A mounted demo city; one `captureFrame` dispatch; a download stub. | `tests/engine/perf/frameCapture.test.ts::capture_lists_every_draw_call`: the JSON lists as many draw calls as `renderer.info.render.calls`; each names a pass; a PNG downloads. |  |
| T-020 | `CITY-PERF-R011.3` | Browser | The demo at seed 42; a camera path through 50 chunk cycles; 20 interior enters and exits. | `e2e/perf.browser.ts::churn_returns_to_baseline`: counts equal the baseline; heap growth is at or under 8 MB; no `perf.leak` event. |  |
| T-021 | `CITY-PERF-R011.4` | Unit | The built bundle; the HUD toggled once. | `tests/engine/perf/wiring.test.ts::debug_module_loads_lazily`: the main bundle holds no frame capture code; opening the HUD loads it once. |  |
| T-022 | `CITY-PERF-R011.5` | Browser | The demo at seed 42; one `F9` press; the churn helper. | `e2e/perf.browser.ts::capture_a_frame_and_churn_without_leaks`: one capture file parses and lists every pass; churn returns to baseline. |  |
| T-023 | `CITY-PERF-R012` | Unit | The fixture named by the test. | `e2e/perf.browser.ts::fly_across_the_island_within_budget`: the rollup holds when every child row holds. |  |
| T-024 | `CITY-PERF-R012.1` | Unit | Seed 42; chunks (0,0), (16,16) and (16,17); two calls each. | `tests/engine/worldgen/terrain.test.ts::seeded_coast_and_shared_edges`: two calls give equal bytes; shared edges match; the corner chunk is under sea level; the centre chunk is above it. |  |
| T-025 | `CITY-PERF-R012.2` | Unit | A stub worker; 10 requests; a camera jump of 2000 m. | `tests/engine/worldgen/queue.test.ts::nearest_first_two_in_flight_and_cancel`: 10 requests start nearest first; at most 2 run at once; a camera jump cancels requests beyond the radius plus 1. |  |
| T-026 | `CITY-PERF-R012.3` | Unit | 500 far buildings of 3 classes between 800 and 3100 m. | `tests/engine/perf/impostors.test.ts::one_draw_per_class_out_to_3000_m`: 500 far buildings of 3 classes give 3 draws; a building at 3100 m draws nothing; atlases bake once. |  |
| T-027 | `CITY-PERF-R012.4` | Unit | One far chunk built from the seed 42 heightfield. | `tests/engine/perf/terrainRings.test.ts::far_chunks_use_17_by_17`: a far chunk mesh has 289 vertices; its height at shared samples equals the full chunk. |  |
| T-028 | `CITY-PERF-R012.5` | Unit | A camera move that carries one chunk across the load radius. | `tests/engine/perf/wiring.test.ts::chunks_move_between_near_and_far`: a chunk crossing the radius moves from full to ring and impostor; no chunk is generated on the main thread. |  |
| T-029 | `CITY-PERF-R012.6` | Browser | The demo at seed 42; a coast-to-coast flight at 300 m and 120 m/s. | `e2e/perf.browser.ts::fly_across_the_island_within_budget`: draw calls stay at or under 300; memory stays within the `medium` budget; no frame waits on generation. |  |
| T-030 | `CITY-PERF-R011.6` | Unit | A runtime with the demo source, the `outage` scenario and a fake frame clock. | `tests/engine/perf/debug.test.ts::debug_sample_reports_rate_lag_tail_and_selected_mapping`: a 5 s run at 20 Hz reports 20 plus or minus 1 ticks per second; 25 events leave the newest 20; a selected building reports its class, role key and form id; the HUD values equal `getDebug()`; no attribute value appears; the governor panel shows 6 bars per settlement and a workforce split that sums to the citizen count. |  |
| T-031 | `CITY-PERF-R011.7` | Browser | The dev server, the `outage` scenario at speed 1, one selection. | `e2e/perf.browser.ts::debug_section_shows_live_values_for_a_selected_building`: the section shows a tick rate near 20, a finite worker lag, an event tail that ends with the newest alert, and the role key and form id of the selected building. |  |
| T-032 | `CITY-PERF-R013` | Browser | The fixture named by the test. | `e2e/perf.browser.ts::telemetry_report_matches_the_run`: the rollup holds when every child row holds. |  |
| T-033 | `CITY-PERF-R013.1` | Unit | 600 synthetic frame intervals with one spike. | `tests/engine/perf/telemetry.test.ts::ring_percentiles_and_hud_agreement`: 600 frames at 16.7 ms report p50 16.7 and 60 fps; one 100 ms frame moves p99 to 100; the report equals `getPerf()`. |  |
| T-034 | `CITY-PERF-R013.2` | Unit | Stub memory sources and a 20 MB climb. | `tests/engine/perf/telemetry.test.ts::memory_latency_null_and_leak_flag`: a stub without `performance.memory` reports geometry and texture counts and `heap: null`; 3601 samples keep 3600; a 20 MB climb raises `perf.leak`. |  |
| T-035 | `CITY-PERF-R013.3` | Unit | Scripted events across 3 minutes and one unknown category. | `tests/engine/perf/activity.test.ts::categories_buckets_unknown_and_duration`: 200 events over 3 minutes give 3 buckets with per-category counts; an unknown category lands in `system`; duration equals `Playing` time; no event holds chat text. |  |
| T-036 | `CITY-PERF-R013.4` | Unit | A one-hour synthetic run and a stub sink. | `tests/engine/perf/report.test.ts::report_size_export_and_opt_in_sink`: a one-hour run builds a report under 256 KiB; export creates one file; with sharing off the sink is called 0 times and with it on 1 time. |  |
| T-037 | `CITY-PERF-R013.5` | Integration | Spies and a 1 s run. | `tests/engine/perf/telemetryWiring.test.ts::loop_timer_and_dispatch_feed_telemetry`: 60 frames call `recordFrame` 60 times; 5 actions give 5 events; session end calls `buildReport` once. |  |
| T-038 | `CITY-PERF-R013.6` | Browser | The embed page at seed 42. | `e2e/perf.browser.ts::telemetry_report_matches_the_run`: the report holds 10 activity events; its frame p50 is within 1 ms of the HUD value; it holds no heap value of 0. |  |

## Negative and boundary cases

- More than 300 draw calls at any reference camera fails `perfBudget`.
- Heap growth above 16 MB after the 10-minute soak fails the soak.
- A `perf.leak` event during the soak fails the soak.
- A world-generation call on the main thread fails `worldgen.worker.test.ts`.
- An SSAO pass in the composer fails `lighting.test.ts`.
- A frame ring over 600 samples keeps the newest 600; a source that is absent reports `null`, never 0.
- A report over 256 KiB is truncated by dropping the oldest activity buckets and sets `truncated: true`.

## Quality and release proof

`pnpm test -- tests/engine/perf` and `pnpm run test:e2e -- perf` on the CI runner with software WebGL measure draw calls, triangles, geometry counts and heap. The 120 frames per second target is measured on integrated graphics by the fidelity harness `e2e/perf.browser.ts::frame_time_on_gpu`, which runs on a GPU runner and records p50 and p1 frame time.

