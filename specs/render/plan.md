# CITY-RENDER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`selectBackend` picks WebGPU or WebGL2 once, and one `WebGPURenderer` serves both. `materials.ts` builds node materials from the style file, so each material compiles for either backend. `frameEnvironment` updates sky, light cycle, weather, night lights, water, the light registry, fog, the probe, AO, debris, shadows, wind and foliage each frame. Photo mode pauses the clock and saves a PNG. A light registry, fog, one reflection probe, cascaded shadows, one post-processing chain, four-level LOD, one batched particle system and wind and foliage uniforms complete the scene.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer) with `three/webgpu`, `three/tsl` and `three/addons`; dev: `vitest` 5, `@playwright/test` 1.64, `pixelmatch`
- **Storage**: N/A
- **Testing**: Vitest suites under `tests/engine/render/`; Playwright projects `webgpu` and `webgl2` running `e2e/render.browser.ts` and `e2e/photo.browser.ts`
- **Target Platform**: Evergreen browsers with WebGPU or WebGL2, in a worker or on the main thread
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: the pass budgets of `CITY-PERF-R010.1`; sky, fog and environment under 0.3 ms; water under 0.8 ms
- **Constraints**: no raw shader source; no planar or screen-space reflection; city scenery weather uses its local schedule; planetary weather follows CITY-PLANET-R010
- **Scale/Scope**: 2 backends, about 10 material classes, 4 weather states, up to 1024 lights in view

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Materials come from material classes; weather and sky are scenery.
- R-III Live and demo never mix unlabelled: pass. Demo photos carry the badge.
- R-IV Generated assets are built, never committed: pass. Shaders are built from node code at run time.
- R-V Budgets are gates: pass. Each pass has a budget in `CITY-PERF-R010.1`.
- R-VI Every lifecycle is an explicit machine: pass. `WeatherMachine` and `PhotoModeMachine` have edge tests.
- R-VII Original identity: pass. Colours come from the style file and the rows.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. A missing backend mounts the schematic, not demo data.
- R-XI The city scenery weather state lives in `SimState` and follows the seed. Planetary weather is persisted per world instance in CITY-PLANET-R010.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/render/backend.ts     (new)
src/engine/render/materials.ts   (new)
src/engine/render/scene.ts       (new)
src/engine/render/sky.ts         (new)
src/engine/render/lightCycle.ts  (new)
src/engine/render/weather.ts     (new)
src/engine/render/water.ts       (new)
src/engine/render/nightLights.ts (new)
src/engine/render/photo.ts       (new)
src/engine/render/lights.ts, fog.ts, probe.ts, ao.ts, debris.ts   (new, R005)
src/engine/render/shadowDistance.ts   (new, R006)
src/engine/render/postPipeline.ts, bloom.ts, colorGrade.ts, depthOfField.ts, antiAlias.ts, aberration.ts   (new, R007)
src/engine/render/windVisuals.ts, foliage.ts   (new, R010)
src/game/environment/, src/game/rendering/   (existing sky, shadows, tone, motion blur, vignette, LOD, particles)
src/engine/core/waves.ts         (new)
playwright.config.ts             (new projects webgpu and webgl2)
tests/engine/render/             (new)
e2e/render.browser.ts, e2e/photo.browser.ts (new)
```

## Phase 0: Research

No unknowns. The pinned `three` release provides one renderer with both backends and a node material system that emits WGSL and GLSL from one description, so no command interception layer and no shader language of our own is needed. The wave set and the light-cycle curve are starting defaults; a measurement on the reference camera replaces them.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/render/` owns every rendering concern except budgets.
2. **Cohesion.** Sky, light cycle and night lights change together with the clock; water changes with the wave table; photo mode changes alone.
3. **Dependency direction.** Render modules depend on the style, the clock state and `three`; the simulation depends only on `waves.ts`, which depends on nothing.
4. **Interface depth.** `selectBackend`, `createRenderer`, `buildScene`, `frameEnvironment` and `capturePhoto`. `buildScene` and `frameEnvironment` have two call sites: `src/engine/core/render3d.ts` and `src/engine/runtime/render.worker.ts`. `runPostPipeline` has two: `src/engine/core/render3d.ts` and `src/engine/runtime/render.worker.ts`. `LightRegistry.apply` has two: `frameEnvironment` and the night lights of `R002.5`. `waveHeight` has two: `src/engine/render/water.ts` (the GPU parameters) and `src/engine/physics/boat.ts`.
5. **Special cases.** Both backends run one renderer and one material set; the only backend branch is the light path in `nightLights.ts`, which the WebGL2 limit forces.
6. **State.** `WeatherMachine` (`R002.3`, 4 states, 8 edges) and `PhotoModeMachine` (`R003.1`, 3 states, 4 edges).
7. **Environment.** The backend override is the query `?renderer=`; no environment variable exists.

## Phase 2: Task approach

Backend and materials first, then the scene builder and its proof, then sky, light cycle, weather, water and night lights, then photo mode.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the `nodeMaterialsOnly` block), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- --project=webgpu --project=webgl2 render photo`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). Backend parity is under 2% differing pixels at threshold 0.1.

## Production caller chain

`createCityRuntime` (`src/engine/core/runtime.ts`) -> `startRenderHost` (`src/engine/runtime/renderHost.ts`) -> `selectBackend` and `createRenderer` (`src/engine/render/backend.ts`) -> `buildScene` (`src/engine/render/scene.ts`) -> each frame `interpolateInto` then `frameEnvironment` -> `updateSky`, `applyLightCycle`, `renderWeather`, `updateNightLights`, the water uniform. `CityHandle.dispatch({ type: 'photoMode' })` -> `src/engine/core/actions.ts` -> `PhotoModeMachine` -> `capturePhoto`. Obsolete path deleted: the `new THREE.WebGLRenderer` call in `render3d.ts`.

## Cross-repo seams

none

### Planetary sky, clouds and storms

This pipeline implements `CITY-RENDER-R004.1`–`CITY-RENDER-R004.4` using the state contract in `CITY-PLANET-R010`.

Keep one Three.js camera and body-fixed weather address from high orbit through the atmosphere to the streets. Use the atmosphere profile, view altitude, and star direction to shade the limb and horizon, with distance-dependent extinction into the sky color. Share the same aerial perspective with terrain, lit clouds, and night lights. Use the sky lighting for the water response.

Start at distance with a curved cloud layer driven by global coverage and storm footprints. Near a cloud, sample bounded density volumes or a stepped approximation over the same footprint and altitude range. Show sunlit edges, mottled interiors, dark bases, and cloud shadows over terrain and ocean. Render large cumulonimbus towers and anvils above shallow cloud layers. Advect detail with the supplied wind and blend on projected size. Maintain depth ordering for terrain, clouds and the camera inside clouds. Keep volume sampling stable through floating-origin changes and abrupt zoom reversals. Lower graphics tiers retain cloud silhouettes and occlusion using coarse layers.

A hurricane uses the storm center and axes to place its eye, eyewall and bands. Local precipitation, gusts, surface roughness and cloud shadows follow the same fields. Render lightning at the event position and time. Delay thunder according to distance and sound propagation where an atmosphere supports it. Route accessible warnings and captions through the HUD. Provide a reduced-flash presentation and a camera-shake toggle independent of storm intensity.

Instrument atmospheric and weather passes with the existing pass timers. Limit sample count, resolution, and the number of local cloud volumes to the device tier. Reuse valid temporal samples and discard history from disoccluded or rebased views when necessary. Test both graphics backends on the clear and dense-cloud routes. Keep the global cloud layer available while local details load, and verify that a graphics-tier change retains the same weather revision and geographical forecast.

### Density-field splat planet renderer

Implements `CITY-RENDER-R019`. The ground of a solid planet is the CITY-PLANET density field drawn as Gaussian splats; there are no ground triangles, no per-splat sort and no tile grids.

Port the reference techniques rather than depend on them. The owner standard is based on an MIT-licensed reference engine; it is an app, not a library, so it is never a dependency and never named in the specs. Port into this code base and keep it first-party: no upstream package import and no upstream type in `src/game/`, `SimState` or a save (constitution R-XIII). Record the attribution in `THIRD-PARTY-NOTICES` at implementation time (task `T082`).

The pipeline runs about 60 compute passes per frame:

1. **Emission and surface pull** (`src/engine/render/splatPlanet.ts`). Each loaded brick emits one Gaussian splat per covered surface cell. Each frame one pass steps every splat along the field gradient two gradient steps toward the density-0.5 isosurface, so splats sit on the ground and follow an edit the frame the edit rebuilds the brick.
2. **Brick refinement** (`src/engine/render/splatPlanet.ts`). The 29-level brick tree: level 0 covers the planet bounding cube of edge 2R, each level halves the brick edge, and at a radius of 6371 km the deepest brick edge is 4.75 cm. Siblings open together and a parent/child splat blend cross-fades the levels so no edge pops.
3. **Nearest-splat depth** (`src/engine/render/splatDepth.ts`). One 64-bit atomic write per splat packs the depth and the splat index; the nearest splat wins and ties break by index, with no sort and no draw-order dependence.
4. **Nested surface charts** (`src/engine/render/surfaceCharts.ts`). Each surface patch shades per pixel from its chart's sun shadow, sky light and bounce terms, so the ground reads self-shadowing, sky occlusion and bounce colour without a light probe per splat.
5. **Atmosphere, day cycle and upscaler** (`src/engine/render/splatAtmosphere.ts`, `src/engine/render/upscaler.ts`). A physical atmosphere scatters starlight through the body profile and the sun angle of the day clock; an upscaler renders at a reduced scale and reconstructs the full frame.

The frame requires WebGPU. The gate reads the backend of `CITY-RENDER-R001.1`; a browser or phone without WebGPU keeps its non-planet views, refuses the planet view `RENDER_WEBGPU_REQUIRED`, shows the hand-off panel with a static globe preview of the same seed and offers the planet in the understory app with the same seed and save (`src/embed/planet-handoff.ts`). The frame budgets (2560x1440 and 4K p95) and the ground-cache budget are rows of CITY-PERF, judged by the planet bench command; this plan states the mechanics, not the numbers.

### CITY-RENDER-R013 • First Settlement scenery

Use kilometric atmosphere cues outside the district and metre-scale paving, groves and cast shadows inside it.
Keep the hall entrance clear. Draw no forest within 126 metres of either side of the central square.
Use a seed derived from the claim. Limit the outer grove to 620 trees.
Batch static kit geometry by family and keep the district below 150 draws and 250000 visible triangles at seed 42.
The session view starts in controls. Toggle moves controls to photograph and photograph to controls.
Escape returns photograph to controls. Escape in controls belongs to walking. Other view events refuse.
The view machine must never change a save. Measure rendered frames and test restoration in a browser.

### CITY-RENDER-R014 • Cosmic sky

Any scale can seek to any other. Below 180 km use the atmospheric state. Beyond that use local space until 1000 light years, then deep space. Reject nonpositive or nonfinite distance. Fade local emission and foreground stars smoothly over logarithmic distance from 0.1 to 1000 light years. Keep the background radiation independent of local extinction and camera translation. Refine the seeded low resolution sky off the main thread.
At atlas scale, diffuse starlight follows the same projected stars as the picker. Fade it in between 500 and 12000 light years. Keep the warm core distinct from the cooler outer arms.

### CITY-RENDER-R015 • Climate architecture

Survey classifies the site as alpine, maritime, dry or temperate. Apply its roof, masonry, tree mix and dwelling preferences to the same saved lots. Never change collision footprints.

### CITY-RENDER-R016 • Settlement waterways

Derive a catchment from the terrain and seed. Route a channel through the reserved western corridor into a lake or a coastal inlet. Generate beach margins and quays. Foot travel stays on land or the bridge. Preserve earlier saves.
For coastal surveys bracket the sea level crossing and back away until the complete claim passes terrain validation. If no such crossing is found keep the highest ranked dry site.

### CITY-RENDER-R017 • Street life

Vehicles travel, stop and resume. Pedestrians visit occupied lots, wait and return. Construction advances from foundation through frame to occupied. Animate new orders only, restore finished structures on reload, respect reduced motion. These visual transitions do not revise economic results.

### CITY-RENDER-R018 • Local seasons and weather

Cycle spring, summer, autumn and winter every 30 settlement days. Derive clear, fog, rain or snow from the day, region and seed. Provide session overrides and automatic reset. Limit particles to 2400. Suppress motion for reduced motion and hide local effects in orbit.
