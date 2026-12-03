# CITY-PLANET — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Starter-world verification

| Rows | Proof |
| --- | --- |
| CITY-PLANET-R001.1, R002.1 | `tests/engine/planet/starter-world.test.ts` exercises body ordering and identity, dry ground, shared elevations and centimetre offsets across the local frame. |
| CITY-PLANET-R002.1–R002.2 | `e2e/universe-preview.browser.ts` enters the actual preview and checks that atlas, globe and ground show the same body. Full streamed surface acceptance still includes the tests below. |
| CITY-PLANET-R002.5 | `cargo test --locked` in `planet-engine` verifies repeat and alternate seeds and shared face and LOD samples. `pnpm run planet:build` followed by `pnpm run playtest:headless --settlement --terrain rust-v1 --seed 42 --ticks 30` exercises the packaged kernel and economy. |
| CITY-PLANET-R002.5, R002.6 | After building the module, run `ARBORA_NATIVE_PLANET=1 pnpm exec playwright test -c e2e/universe-preview.config.ts --grep @native-planet`. The desktop and touch cases survey a coast, found and walk a colony, return to orbit, reload its save, and check for shader errors. Full water acceptance adds image and frame-time checks for a river mouth, shallow and deep water, submerged caustics, and matched shoreline coordinates across neighboring tiles. |

## Unit Tests

### `tests/engine/planet/generation.test.ts`
- General catalogs support systems with zero or more bodies. Starter catalogs place an eligible home world and valid adjacent orbits.
- Same seed produces identical solar system (deterministic)
- System has at least 1 dwarf (1188–2376 km), at least 1 Earth-sized (5000–8000 km), at least 1 gas giant (≥ 50000 km)
- Planets have correct intermediate types: Moon (1737 km), Mars (3390 km), Super-Earth (8000–12000 km), Neptune (24622 km), Saturn (58232 km)
- Generation completes within 500 ms

### `tests/engine/planet/classification.test.ts`
- Dwarf: radius 1188–2376 km → classified `Dwarf`
- Rocky: radius 2376–3390 km, no atmosphere → classified `Rocky`
- Terrestrial: radius 3390–5000 km, thin/moderate atmosphere → classified `Terrestrial`
- Super-Earth: radius 5000–12000 km, N2/O2 atmosphere → classified `Super-Earth`
- Ice Giant: radius 24000–60000 km, no solid surface → classified `Ice Giant`
- Gas Giant: radius ≥ 50000 km, thick H2/He → classified `Gas Giant`
- Rogue: no star proximity → classified `Rogue`
- Tidal-Locked: very close to star → classified `Tidal-Locked`
- Ringed: has ring system → classified `Ringed`

### `tests/engine/planet/orbits.test.ts`
- `generateOrbits(count)` returns closed elliptical orbits
- Orbits use Kepler's laws for period and distance
- Orbital arrows show direction of motion
- Planet positions computed from orbit parameters + simulation time
- Positions are deterministic

### `tests/engine/planet/star.test.ts`
- `generateStar(seed)` creates StarRecord with spectrum (O, B, A, F, G, K, M)
- Binary star system generated (two stars, mutual orbit)
- Star position at (0, 0) in orbital map
- Star renders with glow in space view

### `tests/engine/planet/coordinates.test.ts`
- `surfaceDistance(lat1, lon1, lat2, lon2, radius)` returns correct geodesic distance
- Earth: distance between (0, 0) and (0, 90) = 10,019 km (quarter circumference)
- Pluto: circumference 7461 km, small planet distances match
- Coordinate wrapping: longitude 361° wraps to 1°
- Full sphere coverage: any lat/lon combination valid

### `tests/engine/planet/terrain.test.ts`
- Solid planets (Dwarf, Rocky, Terrestrial, Super-Earth) generate terrain: continents, oceans (if habitable), mountains, plains, ice caps (if cold)
- Gas/ice giants generate atmospheric layers: pressure profile, cloud bands, storms
- Same seed produces identical terrain
- Terrain grid matches planet circumference (1:1 scale)

### `tests/engine/planet/resources.test.ts`
- `generateResources(planet)` returns ResourceGrid (water, metals, organics, energy, rare minerals)
- Water concentrated in habitable zones
- Metals in rocky planets
- Organics in Terrestrial planets
- Resource grids are 1:1 scale matching planet circumference

### `tests/engine/planet/atmosphere.test.ts`
- Every planet has AtmosphereRecord
- Gas giants: thick H2/He atmosphere
- Dwarf worlds: thin N2 atmosphere
- Terrestrial: N2/O2 atmosphere
- Atmosphere affects movement, rendering, and terrain

### `tests/engine/planet/grav.test.ts`
- `getGravity(radius, mass)` returns correct surface gravity
- Earth: 9.81 m/s²
- Pluto: ~0.62 m/s²
- High gravity (> 2g) slows avatar by 50%
- Low gravity (< 0.5g) increases jump height by 200%

### `tests/engine/planet/climate.test.ts`
- `calculateClimate(planet)` returns ClimateRecord
- Climate zones: tropical, temperate, polar, terminator (tidal-locked)
- Day/night cycle from rotation period and star distance
- Weather patterns from temperature differences
- Same seed produces identical climate

### `tests/engine/planet/scale.test.ts`
- Continuous surface rendering from orbital view to surface (no pop-in, no LOD seams)
- Dwarf world surface fits on screen at low zoom
- Earth-sized world shows zoomed window of 40,075 km circumference
- Gas giant shows zoomed window of 439,264 km atmospheric circumference
- Geodesic distance matches expected values
- Full circumference pan completes with ≤ 16.7 ms avg frame time

### `tests/engine/planet/claim.test.ts`
- `claimSector(lat, lon, area)` accepts valid sectors
- Overlapping claims are refused
- Sector too small is refused
- Ocean sectors refused for surface cities
- Sector size validated against planet circumference

### `tests/engine/planet/colonization.test.ts`
- Surface city generates on solid planet: zoning, infrastructure (roads, power, water, transit), citizens placed
- City adapts to planet type: dome on dwarf, standard on Earth-sized
- Platform colony on gas giant: platforms at correct pressure altitudes, tethers connect, infrastructure on each platform
- Dome colony on dwarf: domes with life support, ice mines, solar arrays
- Growth stages: Initial → Growing (100+) → Established (1000+) → Thriving (10000+)
- Colony renders at ≥ 30 fps with full surface detail

### `tests/engine/planet/terraforming.test.ts`
- `applyTerraforming(planetId, action)` updates habitatScore
- Atmosphere processor: +0.05/tick
- Vegetation planting: +0.03/tick
- Ice drilling: +0.08/tick
- Geothermal plant: +0.04/tick
- Gas Giant refuses terraforming
- Classification: Barren (0–0.2) → Fringe (0.2–0.5) → Goldilocks (0.5–0.8) → Paradise (0.8–1.0)
- Goldilocks (0.5) allows surface cities without domes
- Visual changes: atmosphere color shifts (pink→blue), green zones expand from outpost markers, sky lightens, water appears
- Changes visible from both surface and orbital views

### `tests/engine/planet/spaceView.test.ts`
- `renderOrbitalMap()` renders star with glow, planets at orbital positions, orbit lines as ellipses with arrows
- Planets colored by type (blue=habitable, red=lava, gray=ice, orange=fringe, brown=gas giant)
- Planet sizes scale with radius (clamped to fit viewport)
- Planet labels show name and type
- Hover highlights with ring and shows tooltip (name, type, radius, atmosphere, habitability, home planet, actions)
- Zoom changes orbital map scale
- Pan moves viewport
- Space view renders at ≥ 60 fps with 50 planets

### `tests/engine/planet/camera.test.ts`

- Rebase while zooming over a known site near the antimeridian and verify the same body-fixed camera target and heading.
- Reverse wheel or pinch direction at intermediate zoom and verify distance responds without switching view or losing focus.

### `e2e/planet.browser.ts`

- `choose_and_found` surveys a fixed delta seed with elevated buildable land, reads the recommendation breakdown and claims a valid inland alternative using the same validation path. A second seed has no viable delta and still offers buildable choices. Changing weights reorders candidates without changing land or claim coordinates.
- `continuous_1to1_render` generates the selected settlement and places city hall. Starting at the streets, zoom to a fully framed globe, reverse while panning across a tile boundary, and return to city hall. Repeat with a throttled terrain or building detail request. Check for continuous input, persistent frame targets, no blank frames, and road/terrain registration. Reload and verify body, claim, parcel and building IDs and positions.
- Run the same route with mouse and touch. Record frames and frame intervals on target devices as specified by CITY-PERF.

### `tests/engine/planet/identity.test.ts`
- `PlanetRecord` has all fields: id, name, type, radius, atmosphere, habitatScore, isHomePlanet, terraformingProgress, colonies
- Serialization round-trips correctly
- Home planet flag persists across save/load
- Terraforming progress persists
- Space view highlights home planet with city icon
- Colony markers shown on planets with colonies
- Growth stage displayed on markers
- Default landing destination is home planet

### `tests/engine/planet/multicolony.test.ts`
- Two colonies on same planet share terrain
- Resource extraction by one colony affects resource levels visible to both
- Planetary events (volcanic eruption, meteor strike, climate shift) affect both colonies
- Both colonies sample the same body-fixed surface with matching tile-edge elevations
- Orbital view shows all colonies on planet
- Neighboring colony infrastructure visible from surface
- Colony borders marked on map

## Browser Tests

### `e2e/planet.browser.ts`
- Mount the city on a procedurally generated Goldilocks planet
- Open space view → star, all planets, orbit lines, colony markers visible
- Hover a planet → ring highlight, tooltip with name/type/radius/atmosphere/habitability
- Click a planet → select as destination
- Launch spacecraft → stages display in HUD
- Complete journey → surface shows new planet environment
- Claim a sector on an Earth-sized world → sector highlighted on map
- Generate city on claimed sector → city renders with zoning, infrastructure, citizens
- Observe city at 1:1 scale → zoom from orbital to surface seamless, no LOD seams
- Pan around full circumference → continuous surface, no pop-in
- Open terraforming panel → habitatScore increases with actions
- Observe visual changes: atmosphere color shifts, green zones expand
- habitatScore reaches 0.5 → planet reclassified as Goldilocks
- Save city → planet records persist across reload
- Space view remains responsive (≥ 60 fps) during journey
- Surface city renders at ≥ 30 fps on Earth-sized planet
- Platform colony renders at ≥ 30 fps on gas giant
- Colony growth stages visible: Initial → Growing → Established → Thriving
- Multi-colony: claim second sector on same world → both colonies visible, shared resources, planetary events affect both

## Atmosphere and weather acceptance

- **R010.1** Compare pressure, density and scattering at a common altitude across different directions. Verify continuous altitude sampling, thin air and vacuum, and compare day and night stellar angles against the world clock.
- **R010.2** Request the same direction from neighboring faces and confirm matching wind and cloud boundaries. Save mid-storm, advance another instance with the same world seed independently, and reload both. Two clients in one shared world must agree on weather revision and storm IDs after a reconnect.
- **R010.3** Step a storm cell through every legal lifecycle edge. Verify its moving precipitation footprint and stable lightning event ID, including an event crossing a tile seam.
- **R010.4** Exercise formation, intensification, eye development, landfall, weakening and dissipation. Compare eyewall and eye winds, both hemispheres, and dry, cool and high-shear controls. Check a forecast revision against the observed path as the storm progresses.
- **R010.5** Start matching headed and headless sandbox scenarios. Step to first coastal alert and landfall. Compare weather revision, forecast area, visibility, rainfall and wind at the same point and time. Pausing the game clock pauses authoritative progression.
