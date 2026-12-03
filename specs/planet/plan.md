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
