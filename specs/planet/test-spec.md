# CITY-PLANET — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Unit Tests

### `tests/engine/planet/generation.test.ts`
- `generatePlanets(seed, recipe)` produces ≥ 1 Goldilocks, ≥ 1 Gas Giant, ≥ 1 other type
- Same seed produces identical planet list
- Planet radius 500–10000 km
- Orbit distance 0.5–30 AU
- Surface temperature 50–3000 K
- Atmosphere types: none, thin, moderate, thick, gas giant

### `tests/engine/planet/classification.test.ts`
- Goldilocks = temp 273–323 K + N2/O2 + liquid water → classified Goldilocks
- No atmosphere → Barren
- H2S atmosphere → Toxic
- Thick H2/He, no solid surface → Gas Giant
- Surface < 200 K + ice caps → Ice World
- Surface > 600 K + volcanic → Lava World
- Close but missing one factor → Fringe

### `tests/engine/planet/orbits.test.ts`
- `updateOrbitalPositions(time)` returns positions on closed elliptical paths
- Positions consistent with Kepler's laws
- Positions are deterministic from orbit parameters

### `tests/engine/planet/planet.test.ts`
- `PlanetRecord` has all fields: id, name, type, radius, atmosphere, habitatScore, isHomePlanet, terraformingProgress, terraformingActions
- Serialization round-trips correctly
- Home planet flag persists across save/load

### `tests/engine/planet/terraforming.test.ts`
- Atmosphere processor: habitatScore += 0.05/tick
- Vegetation: habitatScore += 0.03/tick
- Ice drilling: habitatScore += 0.08/tick
- Gas Giant refuses terraforming
- Lava World refuses terraforming
- habitatScore ≥ 0.8 reclassifies to Goldilocks
- habitatScore < 0.8 does not reclassify

### `tests/engine/planet/spaceView.test.ts`
- `renderOrbitalMap()` renders star with glow
- Renders all planets as colored circles
- Renders orbit lines as ellipses with directional arrows
- Planet size scales with radius
- Planet color matches type

### `tests/engine/planet/spaceHover.test.ts`
- Hovering planet shows ring highlight
- Tooltip shows name, type, radius, atmosphere, habitability
- Tooltip shows home planet flag
- Click selects planet as destination

### `tests/engine/planet/transition.test.ts`
- Transition from space view to surface takes 2–5 seconds
- Star field fades during transition
- Atmospheric streaking plays during entry
- Surface renders with correct planet-type palette
- Gas Giant refuses landing (NO_SURFACE)

### `tests/engine/planet/launch.test.ts`
- Launch sequence: ignition → ascent → orbit → transit (30 s)
- Transit time proportional to orbital distance (1 AU ≈ 60 s)
- Abort returns to current planet's orbit
- Landing: entry → braking → descent → touchdown (15 s)
- HUD shows stages, altitude, speed, progress

### `tests/engine/planet/identity.test.ts`
- Home planet highlighted in space view
- Non-home planets unlabeled until selected
- Home planet can be renamed
- Default landing destination is home planet

## Browser Tests

### `e2e/planet.browser.ts`
- Mount the city on a Goldilocks planet
- Open space view → star, all planets, orbit lines visible
- Hover a planet → ring highlight, tooltip with name/type/radius/atmosphere
- Click a planet → select as destination
- Launch spacecraft → stages display in HUD
- Complete journey → surface shows new planet environment
- Open terraforming panel → habitatScore increases with actions
- Observe visual changes: sky color shifts, green zones expand
- habitatScore reaches 0.8 → planet reclassified as Goldilocks
- Save city → planet records persist across reload
- Space view remains responsive (60+ fps) during journey
