# CITY-RENDER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-RENDER-R001` | Unit | The fixture named by the test. | `e2e/render.browser.ts::both_backends_render_the_reference_cameras`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-RENDER-R001.1` | Unit | Navigator and canvas stubs: a capable adapter, a null adapter, no context, and `?renderer=webgpu` with no adapter. | `tests/engine/render/backend.test.ts::selection_order_and_forced_backend`: a stub with a capable adapter selects `webgpu`; a null adapter selects `webgl2`; no context selects `none`; a forced unavailable backend refuses `BACKEND_UNAVAILABLE`. |  |
| T-003 | `CITY-RENDER-R001.2` | Unit | The style file's material classes; ESLint `Linter` API over a fixture with `new ShaderMaterial()` under `src/engine/`. | `tests/engine/render/materials.test.ts::one_node_material_per_class_and_no_raw_shader`: each material class maps to one node material; a fixture with `new ShaderMaterial()` under `src/engine/` reports one lint error. |  |
| T-004 | `CITY-RENDER-R001.3` | Unit | Spies on `buildScene` from both render threads; a source scan of `src/engine/` for the `WebGLRenderer` constructor. | `tests/engine/render/wiring.test.ts::one_scene_builder_for_both_threads`: `render3d.ts` and `render.worker.ts` call `buildScene`; no `WebGLRenderer` constructor remains in `src/engine/`. |  |
| T-005 | `CITY-RENDER-R001.4` | Browser | The embed page at seed 42 on the `webgpu` and `webgl2` projects; the 5 cameras of `e2e/cameras.json`. | `e2e/render.browser.ts::both_backends_render_the_reference_cameras`: each project reports its backend in `getPerf()`; for each camera fewer than 2% of pixels differ between the two backends at a per-pixel threshold of 0.1. |  |
| T-006 | `CITY-RENDER-R002` | Unit | The fixture named by the test. | `e2e/render.browser.ts::a_day_of_sky_weather_and_water`: the rollup holds when every child row holds. |  |
| T-007 | `CITY-RENDER-R002.1` | Unit | The sky module driven through each weather state and 60 game minutes of clock. | `tests/engine/render/sky.test.ts::turbidity_fog_and_env_bake_follow_weather_and_time`: each weather sets its turbidity and fog density; 60 game minutes bake the environment 4 times. |  |
| T-008 | `CITY-RENDER-R002.2` | Unit | Minutes of day 0, 360, 720, 1080 and the minutes where elevation crosses minus 2 and 4 degrees. | `tests/engine/render/lightCycle.test.ts::elevation_intensity_and_light_switches`: noon elevation is 70 degrees; midnight uses the moon light; windows switch on at minus 2 degrees and lamps at 4 degrees. |  |
| T-009 | `CITY-RENDER-R002.3` | Unit | Drive each of the 16 state and target pairs; two schedules at seed 42; rain at each tier. | `tests/engine/render/weather.test.ts::every_edge_seeded_schedule_and_rain_tiers`: the 8 legal edges hold; the 8 other pairs raise `IllegalWeatherTransition`; seed 42 gives the same 10 changes twice; rain streak counts follow the tier. |  |
| T-010 | `CITY-RENDER-R002.4` | Integration | A 64 by 64 water patch rendered in the browser runner and read back at 16 points at t = 12.5 s; depths 2.0 m and 0.5 m. | `tests/engine/render/water.test.ts::cpu_and_gpu_waves_agree_and_foam_follows_depth`: GPU readback heights equal `waveHeight` within 0.02 m at 16 sample points; foam is 0 at 2 m depth and above 0 at 0.5 m. |  |
| T-011 | `CITY-RENDER-R002.5` | Unit | 3000 lamp positions around the camera on each backend and at tier `low`; the clock at 12:00 and 22:00. | `tests/engine/render/nightLights.test.ts::tiled_on_webgpu_nearest_eight_on_webgl2`: 3000 lamps keep 1024 lights on `webgpu` and 8 on `webgl2`; tier `low` keeps 0 dynamic lights; lights are off at noon. |  |
| T-012 | `CITY-RENDER-R002.6` | Unit | Spies on the five update functions over one frame. | `tests/engine/render/wiring.test.ts::frame_environment_runs_once_per_frame_in_order`: one frame calls the five functions once each in order. |  |
| T-013 | `CITY-RENDER-R002.7` | Browser | The embed page at seed 42, speed 4, `?weather=sequence`; captures of the coast reference camera every 3 game hours. | `e2e/render.browser.ts::a_day_of_sky_weather_and_water`: the noon frame is brighter than the midnight frame by mean luminance; lamps are lit at 21:00; the rain frame holds streak instances; foam pixels appear along the coast. |  |
| T-014 | `CITY-RENDER-R003` | Unit | The fixture named by the test. | `e2e/photo.browser.ts::photo_mode_composes_and_saves_a_png`: the rollup holds when every child row holds. |  |
| T-015 | `CITY-RENDER-R003.1` | Unit | Drive each of the 12 state and event pairs; move the camera 200 m; enter with the clock running. | `tests/engine/render/photo.test.ts::every_edge_camera_bound_and_clock_restore`: 4 edges hold and 8 pairs raise; the camera stops at 150 m; exit restores a running clock to `Running`. |  |
| T-016 | `CITY-RENDER-R003.2` | Unit | A 2560 by 1440 canvas at scale 2; one demo and one live capture. | `tests/engine/render/photo.test.ts::capture_size_cap_and_demo_badge`: scale 2 of a 2560 px canvas gives 4096 px; a demo capture holds the badge pixels; a live capture does not. |  |
| T-017 | `CITY-RENDER-R003.3` | Unit | One key press of `P` and one `photoMode` dispatch on two fresh runtimes. | `tests/engine/render/wiring.test.ts::photo_action_and_key_share_one_path`: the key and the action reach the same machine state. |  |
| T-018 | `CITY-RENDER-R003.4` | Browser | The embed page with the demo source; photo mode entered, camera moved 200 m, capture at scale 2, exit. | `e2e/photo.browser.ts::photo_mode_composes_and_saves_a_png`: one PNG downloads with the expected size; the camera stopped at 150 m; the clock runs again after exit. |  |

## Negative and boundary cases

- A forced backend that the device lacks refuses `BACKEND_UNAVAILABLE` and mounts the schematic.
- A `ShaderMaterial`, `RawShaderMaterial` or `onBeforeCompile` under `src/engine/` fails `pnpm run lint`.
- Every illegal weather and photo pair raises its named error and leaves the state unchanged.
- Tier `low` draws no rain streak and no dynamic night light.
- A photo camera cannot pass 150 m from its entry pose or go below 1 m over the terrain.

## Quality and release proof

`pnpm test -- tests/engine/render` and `pnpm run test:e2e -- --project=webgpu --project=webgl2 render photo` pass. The parity proof is the pixel comparison of `e2e/render.browser.ts::both_backends_render_the_reference_cameras`.

## Planetary sky and weather acceptance

| Row | Proof |
| --- | --- |
| `CITY-RENDER-R004.1` | On a served terrestrial body, capture the limb, sky and horizon on one orbit-to-street sunrise route. Repeat in vacuum and at night and compare attenuation over a lit settlement. |
| `CITY-RENDER-R004.2` | Follow the same cloud tower above, inside and below the cloud. Reverse zoom, rebase, cross a tile boundary, and delay a detail request. Compare the storm ID, cloud base and top, camera anchor, and ground shadow placement before and after each transition. |
| `CITY-RENDER-R004.3` | Compare offshore hurricane eye and bands from orbit to the local rain, gust and wave response. Verify that a shared lightning event appears at the correct position and that the reduced-flash presentation preserves its warning and caption. |
| `CITY-RENDER-R004.4` | Capture pass times and memory on the existing desktop and touch reference profiles for clear air and a dense eyewall. Repeat with quality changes and camera reversals. Verify stable storm position and weather revision, bounded allocation and no missing cloud during detail changes. |
