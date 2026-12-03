# CITY-PLANET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

CITY-COSMOS owns the catalog of systems and body IDs. The planet layer consumes a body descriptor and provides a repeatable body-fixed surface and candidate sites. Rendering and collision stream the same surface in different resolutions. Settlement types depend on solid ground, usable atmosphere, gravity and access; gas and ice giants are visited primarily through moons, orbit and later atmospheric platforms.

### Starter-world wiring

Run `pnpm exec vite --host 127.0.0.1` from the repository root and open `/universe-preview/?seed=42`. The page loads `src/embed/universe-preview.ts`, which calls `generateStarterSystem` once and reuses its home body and survey site throughout the zoom range. The globe and ground tiles sample the same directional height function. `createSurfaceFrame` rebases from the body's fixed frame to a local east/up/south frame before mesh vertices are stored as floats.

The preview uses a single logarithmic zoom range with a persistent body-fixed focus. The system positions retain metre distances. At large distances a small display marker identifies the home body. A camera-relative render origin and view scale keep depth and positions usable down to ground level. The near surface refines from the same spherical tile hierarchy as the globe. The survey marker and local features use the same terrain sampler. Shade coastlines from body-fixed directions per fragment, so close-range terrain appearance is independent of the mesh grid. Drape the survey guides over the sampled spherical surface. The main preview browser test zooms all the way in and out through the system, hemisphere and ground without activating another scene.

The starter recipe supplies a fixed survey location for the camera proof. The complete milestone also requires interactive survey ranking, claiming, detailed roads, parcels, collision and a persistent city. Continuous ship flight is later delivery work.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: planet records serialize with the city state (CITY-RUNTIME-R003.1)
- **Testing**: Vitest suites under `tests/engine/planet/`; Playwright suite `e2e/planet.browser.ts`
- **Target Platform**: Evergreen browsers

## Layer Architecture

```
PLANET LAYER
├── Solar System Generation (seed → SolarSystemRecord[])
│   ├── generation.ts:  generateSolarSystem, generateStar, PlanetRecord
│   ├── classification.ts:  PlanetClass (Dwarf, Rocky, Terrestrial, etc.)
│   ├── orbits.ts:  generateOrbits, OrbitRecord, Kepler's laws
│   └── star.ts:  StarRecord (spectrum, luminosity, temperature)
├── 1:1 Scale Surface Maps (spherical coordinate system)
│   ├── coordinates.ts:  geodesic distance, coordinate wrapping, zoom/pan
│   ├── terrain.ts:  generateTerrain (continents, oceans, mountains)
│   ├── resources.ts:  ResourceGrid (water, metals, organics, energy, rare minerals)
│   ├── atmosphere.ts:  AtmosphereRecord (composition, pressure, weather)
│   ├── gravity.ts:  surfaceGravity calculation (mass, radius)
│   ├── climate.ts:  ClimateRecord (zones, day/night, weather patterns)
│   └── render.ts:  coarse globe and streamed surface tiles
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

## Space View Render Pipeline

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

## One camera from globe to city

The [atlas delivery plan](../cosmos/plan.md#build-order) wires the camera from the existing preview through the galaxy and system catalog to this body-fixed view.

Use one active perspective camera in the planetary exploration view. Its state is the body ID, ground target, heading, pitch, and logarithmic distance. Around a focused ground point, wheel and pinch scale distance smoothly. A pan moves the target along the curved terrain. Keep the same pose and gesture state through changes in renderer origin and near/far clipping. Zoom out far enough to frame the whole body, and zoom down to a point where roads, façades and entrances are recognizable. A free camera inspection leaves the avatar in place.

Use a bounded cube-sphere tile hierarchy. The coarse globe is always available. Refine by projected error, bias requests toward the focus and direction of movement, and keep a parent tile resident until replacement children fit and their edges stitch. Reversing zoom or interrupting a request keeps the current view interactive. Atmosphere, horizon and perspective evolve with camera altitude. Preserve camera focus and apparent positions through origin rebases. No view activation, camera cut, fade or scripted animation occurs along the same-body zoom path.

Render roads and buildings at the claim's body-fixed anchor, with lower-detail instances or footprint proxies at distance. Keep their georeferenced positions through every LOD. Near the surface, local tangent frames offer metre precision. Sample spherical elevation for road vertices, foundations and collision so a local frame never substitutes a flat ground surface for the planet.

## Survey and recommendation pipeline

1. Build a coarse spherical elevation and climate catalog. Derive drainage basins, downstream flow, outlets and coastline. Identify delta candidates where a river meets the coast and deposits sediment on a shallow, low-gradient shore with channels or distributaries. Evaluate flood exposure separately from delta quality.
2. Identify nearby relief, connections to elevated buildable ground and access corridors. Treat natural defensibility as a scoring signal for elevated buildable terrain with a limited number of approach routes. Keep accessibility, grade and transport cost visible as separate tradeoffs.
3. Summarize each candidate by body-fixed polygon, freshwater access, contiguous buildable area, flood exposure, access, resources, delta proximity and nearby defensible relief. Include non-delta sites, such as an inland river valley, upland basin or coastal terrace. Use stable IDs and deterministic tie-breaking.
4. Rank using the player's preference weights and return a score breakdown with alternatives. Default to favoring delta access and buildable high ground. Keep these inputs in the recommendation calculation alone. A manually picked site and a recommended site use the same physical feasibility check.
5. Resolve the player's clicked point against the rendered globe, refine within the candidate region, and preview the claim extent and buildable footprint. Accept a claim when sufficient connected terrain supports the selected construction technology and the claim does not overlap another. Commit the body ID, anchor, boundary, recipe version and colony ID to the save.

The preview delivers coastal and inland recommendations, direct globe picking, and one local settlement save per body. The first site feasibility check samples the entire padded building envelope for dry ground and grade. The founding layout uses connected streets with adjacent parcels. Its body-fixed footprint supplies both the ground geometry and the night-side light pattern. Close-range windows and lamp pools blend into an emissive planet-surface signal at orbital distance. The size of that signal is derived from the streets and parcels. Watershed-based delta classification and subsequent growth remain part of the full survey and city delivery.

## Native planet generation and shared delivery

Implements the terrain and shared-world work in `CITY-PLANET-R002.2`, `CITY-PLANET-R002.3`, `CITY-PLANET-R003.1`, `CITY-PLANET-R005.1`, and `CITY-PLANET-R009.1`.

The first-party Rust crate exposes a directional elevation function and compiles to native code and WebAssembly. The headed Three.js sandbox and Node headless economy runner load the same WebAssembly artifact. Use the native crate in future hosted jobs and expose an offline terrain export command when tile products are available. Keep generation functions independent of storage, networking, browser APIs, and the renderer. Move expensive future browser generation to a Web Worker in batches. Keep the textured globe, atmosphere, spherical mesh refinement, camera, and settlement rendering in Three.js. Benchmark representative generation workloads before attributing any performance gain to the language.

### Generation and surface contract

1. Introduce a body-fixed terrain sampler in `src/engine/planet/`. Replace direct height-function calls in the starter world, spherical mesh, and settlement site with that interface. The first provider wraps the current recipe and must preserve its outputs, site anchors, and saved colonies. Each new solid body can then select a recipe independently. Existing saves retain their stored recipe, and pre-version saves resolve to the existing starter recipe.
2. Implement the first Rust hydrology pass over samples of the current spherical elevation field. Identify oceans and inland sinks, route downhill flow across face boundaries, account for lake spill points, and accumulate runoff into drainage basins. Use stable cell IDs to resolve equal elevations. Export river centre lines, lake levels, outlets, and discharge. Add rendered rivers and survey scoring only after this pass yields coherent basins. A river mouth qualifies for delta scoring when shallow coastal terrain and sediment deposition support it. Defensible nearby upland affects recommendations independently of claim eligibility.
3. Introduce a new tectonic recipe with seeded plate motion and boundary classes, erosion, and continuous regional detail. Recompute climate and drainage from the resulting elevations. Use rainfall, temperature, and drainage to drive biome and material selection. Add glaciation and soil effects where they change the terrain, visuals, or feasible settlement sites. Dry rocky planets use appropriate generation parameters. Gas giants use their atmosphere and moon pipelines.
4. Publish a versioned manifest and immutable tile data. The manifest carries the body ID, body seed, physical parameters, recipe and schema revisions, radius and sea level in metres, and content digests. Tiles carry the face, level, and tile coordinates, signed elevation samples, water data, and material fields. River and coastline data share the same body-fixed coordinates. Border samples agree between neighbors and align with inherited parent samples. Keep tile geometry, shader shorelines, navigation, and claim validation tied to these samples. Fine shader detail can improve close-range visuals while authoritative elevation and water boundaries remain tied to the sampled surface.

### Rust terrain source and spherical drainage

Maintain adapted source in Arbora. The first Rust recipe uses scalar noise primitives adapted from the reviewed 3D sampler. It evaluates continental shapes, ridges, and regional detail from the same unit direction on every face. Assign shared cube-face edges and corners canonical sample addresses. The solid-body tile format and Three.js renderer continue to use Arbora's cube-sphere hierarchy. Plate simulation, motion, and boundary classification belong in Arbora's generator and feed that directional field.

Port the licensed [spherical runoff code](https://github.com/Calandiel/SongsOfFOSS/blob/4c9f23e2568ca2f17892afa2c57b90fff11cd661/sote/libsote/hydrology/calculate-waterflow.lua) into Arbora's Rust crate. Route across a connected spherical cell graph with distances and catchment area in physical units. Oceans and valid basin outlets set drainage boundaries. Map resulting channels and water levels to body-fixed cube-sphere render tiles. The reviewed [planar drainage pass](https://github.com/danemadsen/nerthus/blob/b80c3e5e792d45832b517674a054df7d50928afa/crates/nerthus-erosion/src/hydro/drainage.rs#L272) seeds its flood from map borders. Running that pass on each face would create artificial outlets. Independently reviewed regional erosion kernels can detail bounded patches with overlapping samples and fixed boundary flows supplied by the global model.

Keep required license notices and source revisions alongside the adapted code. Maintain the generator, tile reader, and water shaders in this repository. The release and sandbox build from this repository's source and its standard toolchain.

A native feasibility probe loaded the upstream noise source and evaluated 25,350 samples across all six Arbora-oriented faces. Shared border and inherited LOD samples matched bit for bit on that host, repeated seed inputs matched, and a second seed produced different terrain. A separate coarse, 7,682-cell resample ran through the reference runoff pass with test weather inputs. This establishes compatible elevation inputs and runoff computation. The playable path still needs terrain streaming, actual river routing and rendering, and visual checks.

### Water rendering

Apply `CITY-PLANET-R002.6` inside the existing Three.js view. Treat signed seabed elevation and water surface height as separate values, and use shared body coordinates for shoreline classification, river flow, navigable depth, and placement. Start with depth tint, a broad stellar reflection, animated near-surface normals, and a foam band on shallow banks. Carry river direction and discharge into the river material once the watershed output exists. Blend detail according to projected size and distance so river mouths and coves retain their positions during zoom and origin rebasing.

Adapt the Fresnel reflection logic and local ripple shader in first-party code. The first material approximates reflection with the local sky and has no scene-color refraction buffer. Add a bounded near-water refraction pass when underwater scenery warrants it. Apply caustics to submerged terrain and nearby meshes where sunlit, clear, and shallow enough for them to read. Use a low-cost projected pattern as the baseline and reserve a depth-aware caustic pass for a higher quality profile. Client-only ripple and caustic effects use the visual clock and require no network replication. Surface height, flow, vessel depth, and collisions remain world data.

Check the same coast from orbit, above the delta, and at street or vessel height, with day/night and a tile-boundary crossing. Use the reference device budgets before enabling any extra full-scene render pass. Keep the visual effects optional where a graphics profile or reduced-motion preference calls for it.

### Atmosphere and evolving weather

The weather model implements `CITY-PLANET-R010.1`–`CITY-PLANET-R010.5`. The renderer consumes its geographic fields through `CITY-RENDER-R004`.

Use the first-party Rust backend to maintain the atmosphere profile, the initial climate, and evolving weather. Compute winds, temperature, moisture, pressure and precipitation on the spherical simulation grid. Sample local conditions by body-fixed direction, altitude in metres and world time. Give atmosphere settings, regional snapshots and storm records separate lifetimes. A snapshot contains the body and world instance IDs, timestamp, monotonic revision, cloud coverage and vertical bounds, visibility, precipitation rate, wind vector, and active storm and lightning records. Local consumers sample the same fields for forecast displays, wind and visibility in flight, and harbor exposure.

Start with one terrestrial atmosphere and controlled scenarios. Clear-air lighting establishes the orbit-to-ground path. Then add a growing thunderstorm with a ground shadow, lightning and a precipitation footprint. Add a hurricane with an identifiable offshore eye, eyewall, outer bands, and weakening after landfall. Storm centers, tracks and footprints use body-fixed coordinates across seams and poles. Keep the forecast envelope distinct from the later observed path. Model a possible coastal surge using wind, pressure, tide and local bathymetry when the water model can supply them. The early sandbox exposes conditions and notifications without requiring a full damage or flood model.

Advance weather on the game clock in the sandbox and on the authoritative world clock in hosted sessions. Local playtests can pause, step, and place the named storm scenarios through the same command path used by headless tests. Preserve active storm IDs, lifecycle stage and clock in saves. Stream coarse weather across the visible globe and interval-based regional data around players. Interpolate between revisions in the client, recover from missed updates with a fresh snapshot, and retain uncertainty in forecast regions. Particles, cloud sampling noise and other visual detail stay client-side.

Render from that data through the [Three.js atmosphere and storm pipeline](../render/plan.md#planetary-sky-clouds-and-storms). The existing terrain-tinted clouds are the starting visual proof. The replacement draws clouds at their physical altitudes above the terrain, including dense columns and upper-level outflow. Keep cloud LOD and weather update intervals independent so camera movement cannot advance the world's weather.

### Development instances and concurrent players

Use the same manifest and tile interface for local and hosted sessions. The headed sandbox loads generated terrain through the host. The headless sandbox reads the same products and can exercise survey, placement, and economic playtests without rendering. A seed and recipe select the starting geography. Each development instance owns its own saved city, avatar, and economy. Hosted clients joining one shared world receive that world's authoritative state. Terrain data can be reused across worlds that share the same generation inputs.

On the host, deduplicate cold generation jobs by recipe, body identity, seed, and physical parameters. Bound worker concurrency, stage artifacts before publishing a verified manifest, and retry failed work without replacing a published tile with different content. Keep the coarse globe available while finer terrain arrives. Generate planet-wide drainage before serving affected regional tiles so neighboring requests agree on watershed boundaries. Stream the resulting immutable tiles through ordinary HTTP caches or a CDN with bounded prefetch and eviction in the client. The renderer consumes the same tile formats in a local sandbox.

Keep claims, construction, terraforming, vehicles, economy, and player presence in the authoritative world service. Address changes using body-fixed region IDs plus revision numbers. Subscribe clients to nearby detailed updates, with lower-rate city and atlas summaries for distant activity. Validate simultaneous claims against one committed world state and one terrain revision. Cache keys for base geography exclude active world state. World-specific terrain edits use versioned overlays when present.

### Proof and performance

- In the existing preview, generate a rocky planet from seed, identify a river mouth from orbit, zoom continuously to the shoreline, found a settlement, and walk its streets. Return to orbit and back to the same body-fixed anchor. Repeat for an inland site, a second seed, a face boundary, and delayed tile delivery. An existing starter save must retain its original geography and settlement pose.
- Test drainage across cube faces, basins with and without outlets, and ties on flat terrain. Verify stable starting products for the same seed and recipe and different geography for different seeds. If a WebAssembly build serves authoritative data, compare quantized products and digests with the native build. Compare mesh, shader, and gameplay samples at common points and record geometric and quantization error.
- Load test cold exploration of distinct planets, many clients sharing a warm planet, and concentrated play in one settlement. Record generation CPU time and peak memory, duplicate work, cache hit rate and bytes per player, time to the first usable globe and walkable tile, frame time under the existing device profiles, and live update latency. Size the generator for distinct cold planets and size the world service for active player density and update rates. Establish capacity from those measurements at the intended concurrency.

## Colonization Growth Pipeline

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

## Terraforming Pipeline

```
applyTerraforming(planetId, action)
├── validate: planet colonizable, not Gas Giant, action available
├── apply: habitatScore += action.effect
├── check classification: Barren → Fringe → Goldilocks → Paradise
├── update visuals: atmosphere color, green zones, sky, water
└── notify: habitatScore change, classification change
```

## File Structure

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
