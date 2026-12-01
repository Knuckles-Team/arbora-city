# CITY-PLANET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The planetary layer is a separate simulation and render layer that sits above the city layer. Solar system generation is computed from a seed and stored as `SolarSystemRecord[]`. 1:1 scale planetary surface maps use a spherical coordinate system with geodesic distance calculation. Colonization adapts to planet type: surface cities on solid planets, floating platform colonies on gas giants, dome colonies on dwarf worlds. Terraforming improves habitability over decades of simulated time. The space view is a 2D top-down orbital map rendered on the canvas 2D context.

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
│   └── render.ts:  continuous surface mesh (entire planet)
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
├── Planet-to-Surface Transition
│   └── transition.ts:  camera animation (2–5 s), fade, streaking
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

## 1:1 Scale Surface Rendering

The planet surface is rendered as a continuous sphere/ellipsoid mesh. For large planets (Earth-sized+), the visible screen area is a zoomed window into the full surface grid. For dwarf planets, the full surface may fit on screen at low zoom.

```
renderPlanetSurface(canvas, planet, viewLat, viewLon, zoom)
├── compute visible area from viewLat, viewLon, zoom, canvas size
├── generate terrain mesh for visible area (continuous)
├── apply planet-type palette (Terrestrial, Barren, Lava, Ice, etc.)
├── render city/platfom/dome on claim sector if present
└── render neighboring colonies if visible
```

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
| `src/engine/planet/transition.ts` | Planet-to-surface transition: camera animation (2–5 s), fade, streaking |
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
| `tests/engine/planet/transition.test.ts` | Planet-to-surface transition, planet surface rendering by type |
| `tests/engine/planet/identity.test.ts` | Planet record, serialization, home planet |
| `tests/engine/planet/multicolony.test.ts` | Multi-colony shared world, visibility |
| `e2e/planet.browser.ts` | Full integration: boot, space view, claim, generate, terraform, journey |
