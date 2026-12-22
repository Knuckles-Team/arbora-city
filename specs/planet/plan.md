# CITY-PLANET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

CITY-COSMOS owns the catalog of systems and body IDs. The planet layer consumes a body descriptor and provides a repeatable body-fixed surface and candidate sites. Rendering and collision stream the same surface in different resolutions. Settlement types depend on solid ground, usable atmosphere, gravity and access; gas and ice giants are visited primarily through moons, orbit and later atmospheric platforms.

### Starter-world wiring

Run `pnpm exec vite --host 127.0.0.1` from the repository root and open `/universe-preview/?seed=42`. The page loads `src/embed/universe-preview.ts`, which calls `generateStarterSystem` once and reuses its home body and survey site throughout the zoom range. The globe and the ground sample one density field. `createSurfaceFrame` rebases from the body's fixed frame to a local east/up/south frame before mesh vertices are stored as floats.

The preview uses a single logarithmic zoom range with a persistent body-fixed focus. The system positions retain metre distances. At large distances a small display marker identifies the home body. A camera-relative render origin and view scale keep depth and positions usable down to ground level. The near surface refines from the same brick tree as the globe. The survey marker and local features use the same terrain sampler. Shade coastlines from body-fixed directions per fragment, so close-range terrain appearance is independent of the mesh grid. Drape the survey guides over the sampled spherical surface. The main preview browser test zooms all the way in and out through the system, hemisphere and ground without activating another scene.

The starter recipe supplies a fixed survey location for the camera proof. The complete milestone also requires interactive survey ranking, claiming, detailed roads, parcels, collision and a persistent city. Continuous ship flight is later delivery work.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; the density and weather kernel is first-party Rust built for native and WebAssembly
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: planet records, season state, weather revision and the world clock serialize with the city state (CITY-RUNTIME-R003.1)
- **Testing**: Vitest suites under `tests/engine/planet/` and `tests/game/weather/`; Playwright suite `e2e/planet.browser.ts`
- **Target Platform**: Evergreen browsers, including iPhone 14 and Galaxy S20 class mobile browsers, and a 4 GB server for shared worlds
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: the globe stays interactive through a full zoom; one weather tick costs under 1 ms of simulation time; biome lookup under 2 microseconds per cell
- **Constraints**: one body-fixed density field for every view; no unseeded random value in a simulation step; no raw shader material; quality settings never change weather or gameplay values
- **Scale/Scope**: bodies from 1188 km to 69911 km radius; 15 biomes; 10 archetypes; 0 to 4 moons per planet; 6 local weather types; 4 seasons

## Constitution Check

- R-I The engine shows; the host fetches: pass. Planet data comes from the seed and the Rust kernel; no row adds network code.
- R-II The city is a projection of classes: pass. Biomes, archetypes and weather types are catalog data, never name-keyed branches.
- R-III Live and demo never mix unlabelled: pass. No row reads live data.
- R-IV Generated assets are built, never committed: pass. Terrain, biome maps and moons are generated at run time from the seed.
- R-V Budgets are gates: pass. `R002.4` applies the device profiles of CITY-PERF on the reference route.
- R-VI Every lifecycle is an explicit machine: pass. The local edit (`R019.13`) and the brick (`R020.7`) have edge tables in the data model. `SeasonMachine` (`R013.1`), `StormCellMachine` (`R010.3`) and `CycloneMachine` (`R010.4`) have named states and edge tests; the weather type blend is a progress value with one target.
- R-VII Original identity: pass. Biome and archetype values are this platform's own tables.
- R-VIII Combat is play, never signal: pass. `R014.7` and `R014.12` only pass weather values to `CITY-COMBAT`, which acts on play characters.
- R-IX The city never decides; Arbora authorizes: pass. The edit log is written only under the confirmed grant of `CITY-SOURCE-R014.3`.
- R-X Demo is never a fallback: pass. A missing weather snapshot uses the seeded local schedule, which is labelled sandbox weather.
- R-XI The simulation is deterministic: pass. The random weather draw takes the seeded stream (`R014.3`); the current unseeded draw is replaced by the owning change.
- R-XII A world has one authoritative server, and it fails small: pass. The session server or the local worker orders the edits and steps the water of play (`R019.7`, `R016.10`).

## Project Structure

```text
src/engine/planet/biomes.ts, biomeCatalog.ts, biomeSurface.ts, life.ts   (new, R011)
src/engine/planet/archetypes.ts                                          (new, R012)
src/engine/planet/seasons.ts                                             (new, R013)
src/engine/planet/weatherEffects.ts, wind.ts, moons.ts                   (new, R014 and R001.9)
src/game/weather/weather/weather-manager.ts, precipitation/, lightning/, time/   (existing, R014)
src/engine/planet/starter-world.ts, spherical-terrain.ts, native-terrain.ts      (existing)
tests/engine/planet/, tests/game/weather/                                (suites per row)
e2e/planet.browser.ts                                                    (new scenarios)
src/engine/planet/planetScale.ts, brickKey.ts, brickSelect.ts, brickStore.ts, brickCache.ts, planetFrame.ts   (new, R020)
src/engine/planet/density-field.ts, planetEdits.ts, editAdmission.ts, editYield.ts, groundShapes.ts           (new, R002 and R019)
src/engine/planet/hexGrid.ts, claimCells.ts                              (new, R021)
src/engine/planet/drainage.ts, erosion.ts                                (existing, R016 and R017)
src/engine/planet/surveyTiers.ts, waterSim.ts, waterAuthority.ts         (new, R016)
src/engine/planet/generateBody.ts, rocks.ts, lava.ts, vents.ts, impact.ts, aircolumn.ts   (new, R022 and R018)
src/engine/render/hexOverlay.ts, snowLayer.ts                            (new, R021 and R024)
src/engine/planet/caveBiome.ts, underground.ts                           (new, R023)
src/engine/planet/snow.ts, ice.ts, climateStep.ts                        (new, R024)
planet-engine/src/refine.rs, planet-engine/src/geology/, planet-engine/src/graph/wgsl.rs   (new, R020, R022, R023)
```

## Phase 0: Research

The techniques and their primary sources are in [research.md](research.md). The biome thresholds, archetype bands and weather values are starting defaults; a measurement on the reference route replaces them. The local weather types already run in `src/game/weather/`, so the plan reuses that code and adds the missing wiring and seeded draw.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/planet/` owns body data, biomes, seasons and local weather values. CITY-RENDER owns their presentation and CITY-WATER owns water bodies.
2. **Cohesion.** Biome map, catalog and life change together. Archetype bands change with the classification. Weather types, wind and play effects change together. The day clock changes with the orbit and the season.
3. **Dependency direction.** Render, audio, driving and combat read planet outputs. Planet code reads the seed, the orbit and the climate only. No planet module imports a render module.
4. **Interface depth.** `foldEdits` has three call sites: the field, the replay and the compaction. `cellAt` has three: the biome map, the survey and the claims. `undergroundAt` has four: light, audio, weather and navigation. `selectBricks` has two: the frame loop and the session server. `sampleBiome`, `archetypeFor`, `SeasonMachine.step`, `weatherEffects`, `windAt`, `surveyDrainage`, `recomputeBasins`, `stepWaterWindow`. `sampleBiome` has two call sites: `src/engine/planet/claim.ts` and `src/engine/render/splatPlanet.ts`. `windAt` has two: the physics step in `src/engine/core/sim.ts` and the audio mixer in `src/engine/core/audio.ts`. `surveyDrainage` has two: the planet load and the survey event. `recomputeBasins` has one: the edit application. `stepWaterWindow` has one: the frame loop. `archetypeFor` and `weatherEffects` use concrete code with one caller each.
5. **Special cases.** A body with no atmosphere, no tilt or no moons takes the same code path with a zero result, so no branch names a planet.
6. **State.** The machines `local-edit` and `brick` of the data model. `SeasonMachine` (4 states, 4 edges), `StormCellMachine` (4 states), `CycloneMachine`, and the weather type with `transitionProgress`.
7. **Environment.** The sandbox and the scenario names are configuration; no environment variable changes a row.

## Phase 2: Task approach

Body data first (moons, archetypes, biome map and catalog), then life, resources and ground, then seasons and the day clock, then local weather, wind and play effects, then the scale, key and grid, then the field and its GPU form, then edits with admission and storage, then the hydrology tiers and windows, then geology, caves, snow and ice, then wiring and the browser proofs.

## Complexity Tracking

- R-VIII needs no exception since constitution 1.2.0: `R014.7` (lightning damage and ignition) and `R014.12` (weapon range in rain) feed play hazards owned by `CITY-COMBAT`.

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the `simDeterminism` block), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- e2e/planet.browser.ts`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). Biome and archetype tables are data records, and the test of each row checks the stated numbers.

## Production caller chain

`createCityRuntime` (`src/engine/core/runtime.ts`) -> `stepSimulation` (`src/engine/core/sim.ts`) -> `SeasonMachine.step`, `WeatherManager.tick`, `PrecipitationSystem.update`, `LightningSystem.update`, `TimeSystem.tick`. Generation: `generateStarterSystem` (`src/engine/planet/starter-world.ts`) -> `generateMoons`, `archetypeFor`, `generateBiomeMap`. Surface: `stepPlanet` -> `selectBricks` -> `planBricks` -> `generateBricks` -> `emitBrickSplats` -> `sampleBiome` -> `groundMaterial`. Edits: tool input -> `proposeEdit` -> `admitEdit` -> `assignSeq` -> `applyEdit` -> `flushEdits` -> `source.appendPlanetEdits`. Climate: `step` -> `stepClimate` -> `stepSnow`, `stepIce`. Events: `step` -> `stepLava`, `applyImpact`. Hydrology: planet load -> `surveyDrainage` (`src/engine/planet/drainage.ts`); edit -> `applyEdit` -> `recomputeBasins`; frame -> `stepWaterWindow` (`src/engine/planet/waterSim.ts`) -> the water pass of CITY-WATER. Play: `weatherEffects` -> driving, avatar, audio and combat.

## Cross-repo seams

none

### Layer Architecture

```
PLANET LAYER
├── Solar System Generation (seed → SolarSystemRecord[])
│   ├── generation.ts:  generateSolarSystem, generateStar, PlanetRecord
│   ├── classification.ts:  PlanetClass (Dwarf, Rocky, Terrestrial, etc.)
│   ├── orbits.ts:  generateOrbits, OrbitRecord, Kepler's laws
│   └── star.ts:  StarRecord (spectrum, luminosity, temperature)
├── 1:1 Scale Surface as One Density Field (brick tree)
│   ├── coordinates.ts:  geodesic distance, coordinate wrapping, zoom/pan
│   ├── terrain.ts:  generateTerrain (continents, oceans, mountains)
│   ├── resources.ts:  ResourceGrid (water, metals, organics, energy, rare minerals)
│   ├── atmosphere.ts:  AtmosphereRecord (composition, pressure, weather)
│   ├── gravity.ts:  surfaceGravity calculation (mass, radius)
│   ├── climate.ts:  ClimateRecord (zones, day/night, weather patterns)
│   └── render.ts:  coarse globe and streamed surface bricks
├── Colonization (sector claim → city/platform/dome)
│   ├── claim.ts:  claimSector, validation (colonizable, non-overlapping)
│   ├── colonization.ts:  generateSurfaceCity, generatePlatformColony, generateDomeColony
│   ├── city.ts:  surface city generation (zoning, infrastructure, citizens)
│   ├── platform.ts:  floating platform colony (pressure levels, tethers)
│   ├── dome.ts:  dome colony (habitats, ice mines, solar arrays)
│   └── colony.ts:  ColonyRecord, growth stages, visual identity
├── Terraforming (habitat score → visual changes)
│   ├── terraforming.ts:  habitatScore, terraform actions, class change
│   └── palette.ts:  planet-type palette, habitat-based color shifts
├── Space View (2D top-down orbital map)
│   ├── spaceView.ts:  renderOrbitalMap, renderStar, renderPlanet, renderOrbit
│   ├── spaceHover.ts:  planet cursor, tooltip rendering
│   ├── spaceCamera.ts:  pan, zoom, planet selection
│   └── spaceEffects.ts:  star-field, atmospheric entry, heat shield
├── Same-body exploration
│   └── camera.ts: geographic target, continuous zoom, pan and orbit
└── Colony Identity (save/load)
    └── planet.ts:  PlanetRecord, home planet, serialization
```

### Space View Render Pipeline

Space view is a 2D top-down orbital map rendered on the canvas 2D context (not WebGL):

```
renderOrbitalMap(canvas, solarSystem, homePlanetId, cursor)
├── clear canvas (black / starfield background)
├── render star (bright circle with glow)
├── for each planet:
│   ├── compute position from orbit + sim time
│   ├── render orbit line (ellipse with directional arrow)
│   └── render planet (colored circle, labeled with name/type)
├── highlight home planet with city icon
├── render colony markers on planets with colonies
└── render planet cursor ring and tooltip
```

Space view uses canvas 2D context for the orbital map. The planet surface continues rendering underneath (hidden by overlay) or is stopped entirely during space view.

### One camera from globe to city

The [atlas delivery plan](../cosmos/plan.md#build-order) wires the camera from the existing preview through the galaxy and system catalog to this body-fixed view.

Use one active perspective camera in the planetary exploration view. Its state is the body ID, ground target, heading, pitch, and logarithmic distance. Around a focused ground point, wheel and pinch scale distance smoothly. A pan moves the target along the curved terrain. Keep the same pose and gesture state through changes in renderer origin and near/far clipping. Zoom out far enough to frame the whole body, and zoom down to a point where roads, façades and entrances are recognizable. A free camera inspection leaves the avatar in place.

Use the brick tree of `CITY-PLANET-R020`. The coarse globe is always available. Refine by projected error, bias requests toward the focus and direction of movement, and keep a parent brick resident until replacement children fit and their splats blend. Reversing zoom or interrupting a request keeps the current view interactive. Atmosphere, horizon and perspective evolve with camera altitude. Preserve camera focus and apparent positions through origin rebases. No view activation, camera cut, fade or scripted animation occurs along the same-body zoom path.

Render roads and buildings at the claim's body-fixed anchor, with lower-detail instances or footprint proxies at distance. Keep their georeferenced positions through every LOD. Near the surface, local tangent frames offer metre precision. Sample spherical elevation for road vertices, foundations and collision so a local frame never substitutes a flat ground surface for the planet.

### Survey and recommendation pipeline

1. Build a coarse spherical surface and climate catalog from the density field. Derive drainage basins, downstream flow, outlets and coastline. Identify delta candidates where a river meets the coast and deposits sediment on a shallow, low-gradient shore with channels or distributaries. Evaluate flood exposure separately from delta quality.
2. Identify nearby relief, connections to elevated buildable ground and access corridors. Treat natural defensibility as a scoring signal for elevated buildable terrain with a limited number of approach routes. Keep accessibility, grade and transport cost visible as separate tradeoffs.
3. Summarize each candidate by body-fixed polygon, freshwater access, contiguous buildable area, flood exposure, access, resources, delta proximity and nearby defensible relief. Include non-delta sites, such as an inland river valley, upland basin or coastal terrace. Use stable IDs and deterministic tie-breaking.
4. Rank using the player's preference weights and return a score breakdown with alternatives. Default to favoring delta access and buildable high ground. Keep these inputs in the recommendation calculation alone. A manually picked site and a recommended site use the same physical feasibility check.
5. Resolve the player's clicked point against the rendered globe, refine within the candidate region, and preview the claim extent and buildable footprint. Accept a claim when sufficient connected terrain supports the selected construction technology and the claim does not overlap another. Commit the body ID, anchor, boundary, recipe version and colony ID to the save.

The preview delivers coastal and inland recommendations, direct globe picking, and one local settlement save per body. The first site feasibility check samples the entire padded building envelope for dry ground and grade. The founding layout uses connected streets with adjacent parcels. Its body-fixed footprint supplies both the ground geometry and the night-side light pattern. Close-range windows and lamp pools blend into an emissive planet-surface signal at orbital distance. The size of that signal is derived from the streets and parcels. Watershed-based delta classification and subsequent growth remain part of the full survey and city delivery.

### Native planet generation and shared delivery

Implements the terrain and shared-world work in `CITY-PLANET-R002.2`, `CITY-PLANET-R002.3`, `CITY-PLANET-R003.1`, `CITY-PLANET-R005.1`, and `CITY-PLANET-R009.1`.

The first-party Rust crate exposes a directional density function and compiles to native code and WebAssembly. The headed sandbox and the Node headless runner load the same WebAssembly artifact. Use the native crate in future hosted jobs and expose an offline terrain export command when brick products are available. Keep generation functions independent of storage, networking, browser APIs, and the renderer. Move expensive future browser generation to a Web Worker in batches. Keep the textured globe, atmosphere, spherical mesh refinement, camera, and settlement rendering in Three.js. Benchmark representative generation workloads before attributing any performance gain to the language.

#### Generation and surface contract

1. Introduce a body-fixed terrain sampler in `src/engine/planet/`. Replace direct density-function calls in the starter world, surface sampling, and settlement site with that interface. The first provider wraps the current recipe and must preserve its outputs, site anchors, and saved colonies. Each new solid body can then select a recipe independently. Existing saves retain their stored recipe, and pre-version saves resolve to the existing starter recipe.
2. Implement the first Rust hydrology pass over samples of the density field. Identify oceans and inland sinks, route downhill flow across the sphere, account for lake spill points, and accumulate runoff into drainage basins. Use stable cell IDs to resolve equal densities. Export river centre lines, lake levels, outlets, and discharge. Add rendered rivers and survey scoring only after this pass yields coherent basins. A river mouth qualifies for delta scoring when shallow coastal terrain and sediment deposition support it. Defensible nearby upland affects recommendations independently of claim eligibility.
3. Introduce a new tectonic recipe with seeded plate motion and boundary classes, erosion, and continuous regional detail. Recompute climate and drainage from the resulting elevations. Use rainfall, temperature, and drainage to drive biome and material selection. Add glaciation and soil effects where they change the terrain, visuals, or feasible settlement sites. Dry rocky planets use appropriate generation parameters. Gas giants use their atmosphere and moon pipelines.
4. Publish a versioned manifest and immutable brick data. The manifest carries the body ID, body seed, physical parameters, recipe and schema revisions, radius and sea level in metres, and content digests. Bricks carry the level and brick coordinates, signed density samples, water data, and material fields. River and coastline data share the same body-fixed coordinates. Border samples agree between neighbors and align with inherited parent samples. Keep tile geometry, shader shorelines, navigation, and claim validation tied to these samples. Fine shader detail can improve close-range visuals while authoritative elevation and water boundaries remain tied to the sampled surface.

#### Rust terrain source and spherical drainage

Maintain adapted source in Arbora. The first Rust recipe uses scalar noise primitives adapted from the reviewed 3D sampler. It evaluates continental shapes, ridges, and regional detail at body-fixed sample points, so no seam exists. The solid-body brick format and the splat renderer consume the field through the brick tree of `CITY-PLANET-R020`. Plate simulation, motion, and boundary classification belong in Arbora's generator and feed that directional field.

Port the licensed [spherical runoff code](https://github.com/Calandiel/SongsOfFOSS/blob/4c9f23e2568ca2f17892afa2c57b90fff11cd661/sote/libsote/hydrology/calculate-waterflow.lua) into Arbora's Rust crate. Route across a connected spherical cell graph with distances and catchment area in physical units. Oceans and valid basin outlets set drainage boundaries. Map resulting channels and water levels to body-fixed render bricks. The reviewed [planar drainage pass](https://github.com/danemadsen/nerthus/blob/b80c3e5e792d45832b517674a054df7d50928afa/crates/nerthus-erosion/src/hydro/drainage.rs#L272) seeds its flood from map borders. Running that pass on each face would create artificial outlets. Independently reviewed regional erosion kernels can detail bounded patches with overlapping samples and fixed boundary flows supplied by the global model.

Keep required license notices and source revisions alongside the adapted code. Maintain the generator, tile reader, and water shaders in this repository. The release and sandbox build from this repository's source and its standard toolchain.

A native feasibility probe loaded the upstream noise source and evaluated 25,350 samples across all six Arbora-oriented faces. Shared border and inherited LOD samples matched bit for bit on that host, repeated seed inputs matched, and a second seed produced different terrain. A separate coarse, 7,682-cell resample ran through the reference runoff pass with test weather inputs. This establishes compatible elevation inputs and runoff computation. The playable path still needs terrain streaming, actual river routing and rendering, and visual checks.

#### Water rendering

Apply `CITY-PLANET-R002.6` inside the existing view. Treat the seabed depth from the density field and the water surface height as separate values, and use shared body coordinates for shoreline classification, river flow, navigable depth, and placement. Start with depth tint, a broad stellar reflection, animated near-surface normals, and a foam band on shallow banks. Carry river direction and discharge into the river material once the watershed output exists. Blend detail according to projected size and distance so river mouths and coves retain their positions during zoom and origin rebasing.

Adapt the Fresnel reflection logic and local ripple shader in first-party code. The first material approximates reflection with the local sky and has no scene-color refraction buffer. Add a bounded near-water refraction pass when underwater scenery warrants it. Apply caustics to submerged terrain and nearby meshes where sunlit, clear, and shallow enough for them to read. Use a low-cost projected pattern as the baseline and reserve a depth-aware caustic pass for a higher quality profile. Client-only ripple and caustic effects use the visual clock and require no network replication. Surface height, flow, vessel depth, and collisions remain world data.

Check the same coast from orbit, above the delta, and at street or vessel height, with day/night and an antimeridian crossing. Use the reference device budgets before enabling any extra full-scene render pass. Keep the visual effects optional where a graphics profile or reduced-motion preference calls for it.

#### Atmosphere and evolving weather

The weather model implements `CITY-PLANET-R010.1`–`CITY-PLANET-R010.5`. The renderer consumes its geographic fields through `CITY-RENDER-R004`.

Use the first-party Rust backend to maintain the atmosphere profile, the initial climate, and evolving weather. Compute winds, temperature, moisture, pressure and precipitation on the spherical simulation grid. Sample local conditions by body-fixed direction, altitude in metres and world time. Give atmosphere settings, regional snapshots and storm records separate lifetimes. A snapshot contains the body and world instance IDs, timestamp, monotonic revision, cloud coverage and vertical bounds, visibility, precipitation rate, wind vector, and active storm and lightning records. Local consumers sample the same fields for forecast displays, wind and visibility in flight, and harbor exposure.

Start with one terrestrial atmosphere and controlled scenarios. Clear-air lighting establishes the orbit-to-ground path. Then add a growing thunderstorm with a ground shadow, lightning and a precipitation footprint. Add a hurricane with an identifiable offshore eye, eyewall, outer bands, and weakening after landfall. Storm centers, tracks and footprints use body-fixed coordinates across seams and poles. Keep the forecast envelope distinct from the later observed path. Model a possible coastal surge using wind, pressure, tide and local bathymetry when the water model can supply them. The early sandbox exposes conditions and notifications without requiring a full damage or flood model.

Advance weather on the game clock in the sandbox and on the authoritative world clock in hosted sessions. Local playtests can pause, step, and place the named storm scenarios through the same command path used by headless tests. Preserve active storm IDs, lifecycle stage and clock in saves. Stream coarse weather across the visible globe and interval-based regional data around players. Interpolate between revisions in the client, recover from missed updates with a fresh snapshot, and retain uncertainty in forecast regions. Particles, cloud sampling noise and other visual detail stay client-side.

Render from that data through the [Three.js atmosphere and storm pipeline](../render/plan.md#planetary-sky-clouds-and-storms). The existing terrain-tinted clouds are the starting visual proof. The replacement draws clouds at their physical altitudes above the terrain, including dense columns and upper-level outflow. Keep cloud LOD and weather update intervals independent so camera movement cannot advance the world's weather.

#### Development instances and concurrent players

Use the same manifest and brick interface for local and hosted sessions. The headed sandbox loads generated terrain through the host. The headless sandbox reads the same products and can exercise survey, placement, and economic playtests without rendering. A seed and recipe select the starting geography. Each development instance owns its own saved city, avatar, and economy. Hosted clients joining one shared world receive that world's authoritative state. Terrain data can be reused across worlds that share the same generation inputs.

On the host, deduplicate cold generation jobs by recipe, body identity, seed, and physical parameters. Bound worker concurrency, stage artifacts before publishing a verified manifest, and retry failed work without replacing a published tile with different content. Keep the coarse globe available while finer terrain arrives. Generate planet-wide drainage before serving affected regional tiles so neighboring requests agree on watershed boundaries. Stream the resulting immutable tiles through ordinary HTTP caches or a CDN with bounded prefetch and eviction in the client. The renderer consumes the same tile formats in a local sandbox.

Keep claims, construction, terraforming, vehicles, economy, and player presence in the authoritative world service. Address changes using body-fixed region IDs plus revision numbers. Subscribe clients to nearby detailed updates, with lower-rate city and atlas summaries for distant activity. Validate simultaneous claims against one committed world state and one terrain revision. Cache keys for base geography exclude active world state. World-specific terrain edits use versioned overlays when present.

#### Proof and performance

- In the existing preview, generate a rocky planet from seed, identify a river mouth from orbit, zoom continuously to the shoreline, found a settlement, and walk its streets. Return to orbit and back to the same body-fixed anchor. Repeat for an inland site, a second seed, an antimeridian crossing, and delayed brick delivery. An existing starter save must retain its original geography and settlement pose.
- Test drainage across the antimeridian, basins with and without outlets, and ties on flat terrain. Verify stable starting products for the same seed and recipe and different geography for different seeds. If a WebAssembly build serves authoritative data, compare quantized products and digests with the native build. Compare mesh, shader, and gameplay samples at common points and record geometric and quantization error.
- Load test cold exploration of distinct planets, many clients sharing a warm planet, and concentrated play in one settlement. Record generation CPU time and peak memory, duplicate work, cache hit rate and bytes per player, time to the first usable globe and walkable tile, frame time under the existing device profiles, and live update latency. Size the generator for distinct cold planets and size the world service for active player density and update rates. Establish capacity from those measurements at the intended concurrency.

### Density field and editable planet

Implements the `CITY-PLANET-R002` family, `CITY-PLANET-R019` and `CITY-PLANET-R020`. The whole planet is ONE continuous density field: a scalar per body-fixed point, 1.0 solid rock to 0.0 void, the ground where it crosses 0.5. The field is stored as bricks of 16x16x16 cells in the tree of `CITY-PLANET-R020`. The splat renderer of CITY-RENDER draws it; there are no ground triangles, no per-splat sort and no tile grids.

#### Porting the reference techniques

The owner standard is based on an MIT-licensed reference engine. Its techniques are ported into this code base and it is never a dependency. Attribution goes in THIRD-PARTY-NOTICES at implementation time (task `T107` in `tasks.md`, plus the matching CITY-RENDER task).

#### One field at every scale

1. The committed graphs give the macro field: wavelengths of 64 m and more, in 32-bit arithmetic on directions. The relief step of geology corrects it.
2. `refineField` adds one octave for each level from integer lattice noise, then landforms, strata, caves and dripstone. A child starts from its interpolated parent, so a level change never moves the ground by more than its own detail.
3. `foldEdits` applies the entries that cross the brick.
4. The Rust kernel and the generated WGSL pass run the same three steps. The kernel is the authority for collision, the survey and the server.

| Size on screen | What draws | Source |
|---|---|---|
| macro cell under 1.5 pixels | marched far field | macro field, survey textures, crown cover |
| from there to the leaf | splats of bricks | refined field with edits |
| volumes | marcher | weather and volume records |

#### Edit path

1. A tool makes a `proposed` entry and shows it at once.
2. The world authority admits it, gives it a sequence and sends it to all clients.
3. Each client marks the loaded bricks inside the bounds as stale. Other bricks fold the entry when they load.
4. The survey, the plants, the roads, the settlement tiles, the structures and the navigation tiles get the same bounds.
5. The authority writes batches through the source. It folds crowded bricks into snapshots.

An entry is small: about 100 bytes for a dig and at most 32 KiB for a `smooth`. A snapshot brick is about 1 to 4 KiB after compression. So the log and not the bricks is the usual form of an edit. One player who digs 2 entries each second for 8 hours writes about 6 MiB.

#### Renderer seam and platform requirement

The planet view needs the device gate of `CITY-RENDER-R019.6`. The class table of `CITY-PERF-R019.7` says what other devices get.

### Planetary hydrology

Implements `CITY-PLANET-R016`. The survey is a pure function of the field, the sea level and the climate on the hexagon grid of `CITY-PLANET-R021`. It has three tiers, and each finer tier takes its border flow from the coarser one. Two water simulations exist for two purposes. The authority steps a coarse window on the CPU, and play reads only that. The GPU window adds detail near the camera and is pulled toward the authority. The water of an open cave uses the table level. The water pass of CITY-WATER draws all of it as one dedicated surface.

### Geology, caves, snow and ice

Implements `CITY-PLANET-R022` to `CITY-PLANET-R024`. Generation runs in this order: relief, survey, climate, biomes, strata and ore, caves. The relief solver runs in the Rust kernel on the hexagon cells. Landforms, strata and caves are functions of a point and need no stored grid finer than level 10. Lava uses the pipe solver of the water authority with other constants. Snow and ice are values for each cell, stepped once for each simulated hour.

### Colonization Growth Pipeline

```
claimSector(lat, lon, area)
├── validate: colonizable surface, no overlap, minimum size
├── generate: CityRecord (surface) OR PlatformNetworkRecord (gas giant) OR DomeNetworkRecord (dwarf)
└── store: PlanetRecord.colonies[] → PlanetRecord.colonyCount++

growColony(colonyId, population)
├── growth stage = calculateGrowthStage(population)
├── visual changes: initial → growing → established → thriving
└── notification: growth stage changed
```

### Terraforming Pipeline

```
applyTerraforming(planetId, action)
├── validate: planet colonizable, not Gas Giant, action available
├── apply: habitatScore += action.effect
├── check classification: Barren → Fringe → Goldilocks → Paradise
├── update visuals: atmosphere color, green zones, sky, water
└── notify: habitatScore change, classification change
```

### File Structure

| File | Purpose |
|---|---|
| `src/engine/planet/generation.ts` | Solar system generation: `generateSolarSystem`, `PlanetRecord`, star generation, gravity calc |
| `src/engine/planet/classification.ts` | Planet type classification: `PlanetClass` (Dwarf, Rocky, Terrestrial, etc.) |
| `src/engine/planet/orbits.ts` | Orbital layout: `generateOrbits`, `OrbitRecord`, Kepler's laws |
| `src/engine/planet/star.ts` | Star generation: `StarRecord`, binary systems |
| `src/engine/planet/coordinates.ts` | Spherical coordinates: geodesic distance, wrapping, zoom/pan |
| `src/engine/planet/terrain.ts` | Terrain generation: `generateTerrain`, continents/oceans/mountains |
| `src/engine/planet/resources.ts` | Resource generation: `ResourceGrid`, water/metals/organics/energy/rare minerals |
| `src/engine/planet/atmosphere.ts` | Atmosphere simulation: `AtmosphereRecord`, composition, pressure profile |
| `src/engine/planet/climate.ts` | Climate simulation: `ClimateRecord`, zones, day/night, weather patterns |
| `src/engine/planet/claim.ts` | Sector claiming: `claimSector`, validation (colonizable, non-overlapping) |
| `src/engine/planet/colonization.ts` | Colony generation: `generateSurfaceCity`, `generatePlatformColony`, `generateDomeColony` |
| `src/engine/planet/city.ts` | Surface city generation: zoning, infrastructure, citizens |
| `src/engine/planet/platform.ts` | Floating platform colony: pressure levels, tethers, harvesters |
| `src/engine/planet/dome.ts` | Dome colony: habitat domes, ice mines, solar arrays, growth |
| `src/engine/planet/colony.ts` | `ColonyRecord`, growth stages, visual identity |
| `src/engine/planet/terraforming.ts` | Terraforming: `habitatScore`, terraform actions, classification change |
| `src/engine/planet/palette.ts` | Planet-type palettes, habitat-based color shifts |
| `src/engine/planet/spaceView.ts` | Space view rendering: `renderOrbitalMap`, `renderStar`, `renderPlanet`, `renderOrbit`, tooltips |
| `src/engine/planet/spaceHover.ts` | Planet cursor, hover detection, tooltips |
| `src/engine/planet/spaceCamera.ts` | Space view camera: pan, zoom, planet selection |
| `src/engine/planet/spaceEffects.ts` | Visual effects: star-field, atmospheric entry, heat shield |
| `src/engine/planet/camera.ts` | Continuous same-body camera, geographic anchors and rebases |
| `src/engine/planet/shared.ts` | Multi-colony shared state: `sharedTerrain`, `sharedResources`, `sharedClimate` |
| `tests/engine/planet/generation.test.ts` | Solar system generation, deterministic, planet types |
| `tests/engine/planet/classification.test.ts` | Planet classification rules |
| `tests/engine/planet/orbits.test.ts` | Orbital layout, Kepler's laws |
| `tests/engine/planet/star.test.ts` | Star generation, binary systems |
| `tests/engine/planet/coordinates.test.ts` | Geodesic distance, coordinate wrapping |
| `tests/engine/planet/terrain.test.ts` | Terrain generation by planet type |
| `tests/engine/planet/resources.test.ts` | Resource distribution 1:1 scale grids |
| `tests/engine/planet/atmosphere.test.ts` | Atmosphere records, pressure profiles |
| `tests/engine/planet/grav.test.ts` | Gravity simulation, effects on movement |
| `tests/engine/planet/climate.test.ts` | Climate zones, day/night cycles |
| `tests/engine/planet/claim.test.ts` | Sector claiming, validation |
| `tests/engine/planet/colonization.test.ts` | Surface cities, platform colonies, dome colonies, growth stages |
| `tests/engine/planet/terraforming.test.ts` | Habitat score, terraforming actions, classification change, visual changes |
| `tests/engine/planet/scale.test.ts` | 1:1 scale continuous rendering, circumference boundary |
| `tests/engine/planet/spaceView.test.ts` | Space view rendering, tooltips, pan/zoom |
| `tests/engine/planet/camera.test.ts` | Camera focus and gesture continuity during a rebase |
| `tests/engine/planet/identity.test.ts` | Planet record, serialization, home planet |
| `tests/engine/planet/multicolony.test.ts` | Multi-colony shared world, visibility |
| `e2e/planet.browser.ts` | Full integration: boot, space view, claim, generate, terraform, journey |

### CITY-PLANET-R016 • Planetary drainage

The first survey samples a closed spherical grid. Flood from the ocean, resolve depressions, then accumulate upstream runoff in reverse drainage order. No ocean uses the global minimum as the terminal basin. Conserve equal cell inputs. A ready overlay toggles off and on, hides below orbital scale and disposes on system change. Mark major rivers, mouths and lakes schematically and report sampled catchments.
Reduce cloud cover during drainage inspection. Trace each sample to its outlet and report the largest catchment in contributing land samples. Smooth the schematic paths between sample centres.

### CITY-PLANET-R017 • Hydraulic terrain evolution

Survey exposes an accelerated geomorphic experiment on the active globe. From baseline advance through weathering to evolved relief and reset. Route entrained material in topological order. Limit removal by available relief, deposit excess at low gradients and account for sediment exported to the ocean. Recompute drainage after each pass. Render the resulting elevations as a displaced relief surface with an incision and deposition legend. Do not invalidate georeferenced claims.

### CITY-PLANET-R018 • Planetary atmosphere profiles

Derive gravity from bulk density and radius, insolation from luminosity and distance, temperature from absorbed flux, and scale height from molecular mass, gravity and temperature. Model pressure, density, composition, cloud decks, troposphere, stratosphere, mesosphere and thermosphere, with an overlapping ionosphere. Render optical layers and night emission. Distinguish schematic thickness from kilometres. Generate stellar activity, rotation, magnetic shielding and directional exposure. Permit inspection and return without changing the home planet.
