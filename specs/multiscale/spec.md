# CITY-MULTISCALE — Multi-scale universe architecture

This domain owns frame and travel transitions. CITY-SHIPBUILD owns the assembly and compartment graph. [The game design decisions](../../docs/vision-reconciliation.md) define physical scale, the active simulation envelope and handoff acceptance.

**Owner:** arbora-city. Coordinates rendering, simulation, physics, and travel across 7 spatial scales from galactic to interior. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Arbora City multi-scale universe
Depends-on: CITY-PLANET-R007 (space view), CITY-PLANET-R008 (planet-to-surface), CITY-RENDER-R001, CITY-TRAFFIC-R001, CITY-AVATAR-R001, CITY-AVATAR-R003 (vehicle system), CITY-KIT-R001 (asset kit)
References: [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)
Code: TODO

## Outcome

The game renders and simulates a continuous universe from galactic scale (millions of stars, billions of light years) down to the interior of a single building (room-level, centimeter accuracy) — all on a true 1:1 scale where the numbers mean what they say. A player can build a spaceship the size of a motorcycle and fly it from colony to colony, or build a kilometer-wide mothership and use it to travel between star systems. The space between planets is not a loading screen — it is traversable space rendered at continuous scale, with time-compression (warp) as a gameplay mechanic, not a technical hack. Travel between scale levels (space view → surface → interior) is seamless. The same rendering, physics, and simulation systems work at every scale.

## User Scenarios & Testing

### User Story 1 - Build anything from pieces (Priority: P1)

A player can construct a spaceship from modular components. The components range from a motorcycle-sized scout to a kilometer-wide mothership. Each component is a modular piece (metaphorically LEGO): engine, hull, cockpit, weapons, cargo bay, life support, shield, solar array, sensor. The player selects components from a catalog and assembles them. The ship's physics (acceleration, top speed, fuel consumption, turning radius) derive from the assembled parts. The ship renders at whatever scale it is built.

**Acceptance scenarios**

1. Given a component catalog with engine, hull, cockpit, weapons, cargo, life support, shield, solar array, and sensor families, When a player selects one of each and assembles, Then the ship has a defined scale (motorcycle/small/medium/large/mothership), derived physics, and a renderable model.
2. Given an assembled ship, When the player changes a component (replaces engine), Then the physics update immediately and the model updates.
3. Given a mothership (≥100m), When the player builds it, Then it has interior compartments visible from the outside and from the cockpit view.

### User Story 2 - Fly between planets at true scale (Priority: P1)

A player pilots a ship from one planet to another across real interplanetary distances. The space between planets is continuous and navigable. Time compression (warp) makes long distances traversable in reasonable real time without being a cutscene. At 1x speed, the journey takes real time proportional to distance (e.g., Earth to Mars ≈ 15 minutes at 1x, 1.5 minutes at 10x, 9 seconds at 100x).

**Acceptance scenarios**

1. Given a ship with max speed S (km/s), When the player travels from planet A to planet B, Then the travel time = distance / S, and the player sees continuous space with the star field, the destination planet growing in the viewport.
2. Given 1x, 10x, and 100x warp, When the player switches warp, Then the visual flow speed changes proportionally, the frame time is maintained at ≤16.7ms, and no loading screen occurs.
3. Given a journey, When the ship reaches the destination planet, Then a smooth transition occurs from space view to planetary orbit (R008 of CITY-PLANET).

### User Story 3 - 1:1 scale from galaxy to interior (Priority: P2)

Same-body globe-to-city zoom is continuous camera navigation under CITY-PLANET-R008. Frame handoffs in this spec concern travel, boarding and other changes of the avatar’s physical reference frame.

A player can view the galaxy at map scale (millions of stars), zoom into a solar system (planets at correct distances), zoom to a planet (surface at 1m resolution), walk on the surface, enter a building, and see room details at 1:1 scale. Every transition is seamless — no loading screens, no seam artifacts.

**Acceptance scenarios**

1. Given the galaxy map view, When the player zooms into a solar system, Then the transition is continuous — stars become planets, the sun is rendered, planetary orbits are visible.
2. Given a planet at surface view, When the player enters a building, Then the transition is continuous — the building's interior is rendered with correct scale (doors, rooms, furniture all at real-world proportions).
3. Given any zoom level, When the player moves the camera, Then frame time stays ≤16.7ms on the reference device.

### User Story 4 - Multi-scale rendering (Priority: P1)

The renderer handles everything from a galaxy with billions of stars to a room with individual books on a shelf. The same rendering pipeline is used at all scales.

**Acceptance scenarios**

1. Given a galaxy map with 10,000 rendered stars, When the camera pans, Then frame rate stays ≥60fps.
2. Given a city at street level, When rendering 10,000 buildings with full detail, Then frame rate stays ≥30fps.
3. Given a room interior, When rendering at close-up, Then individual objects (books, lamps, chairs) are visible at correct scale.

## Requirements

- **FR-001**: The scale ladder defines 7 spatial scales, each with its own coordinate system, rendering approach, simulation tick rate, and level of detail. Rows: `CITY-MULTISCALE-R001.1`–`CITY-MULTISCALE-R001.7`.
- **FR-002**: Spaceship assembly system. A modular component catalog with physics derivation, scale classification, and catalog management. Rows: `CITY-MULTISCALE-R002.1`–`CITY-MULTISCALE-R002.5`.
- **FR-003**: Interplanetary travel at 1:1 scale with time compression. Continuous space navigation, warp speed modes, and journey management. Rows: `CITY-MULTISCALE-R003.1`–`CITY-MULTISCALE-R003.4`.
- **FR-004**: Seamless scale transitions. Transition from any scale to any other scale without loading screens. Rows: `CITY-MULTISCALE-R004.1`–`CITY-MULTISCALE-R004.4`.
- **FR-005**: Multi-scale rendering pipeline. The rendering system handles galaxy through interior at correct performance targets. Rows: `CITY-MULTISCALE-R005.1`–`CITY-MULTISCALE-R005.3`.
- **FR-006**: Multi-scale physics and collision. Physics simulation at every scale with correct scale-appropriate behavior. Rows: `CITY-MULTISCALE-R006.1`–`CITY-MULTISCALE-R006.3`.
- **FR-007**: Spaceship customization and catalog. Component catalog management, modular assembly, and scale classification. Rows: `CITY-MULTISCALE-R007.1`–`CITY-MULTISCALE-R007.3`.

## Success Criteria

- **SC-001**: A player can build a ship from modular parts, fly it between planets, and land it — all at continuous scale with no loading screens. Rows: `CITY-MULTISCALE-R002`, `CITY-MULTISCALE-R003`, `CITY-MULTISCALE-R004`.
- **SC-002**: Galaxy map with 10,000 stars at ≥60fps. City at street level with 10,000 buildings at ≥30fps. Room interior at close-up at ≥60fps. Rows: `CITY-MULTISCALE-R005`.
- **SC-003**: Warp travel between planets: 1x = real time, 10x = 1/10 real time, 100x = 1/100 real time, 1000x = 1/1000 real time. No loading screens between planets. Rows: `CITY-MULTISCALE-R003`, `CITY-MULTISCALE-R004`.
- **SC-004**: A player can zoom from galaxy view to interior view continuously — no loading screens, no seam artifacts, frame time stays within budget at every zoom level. Rows: `CITY-MULTISCALE-R004`, `CITY-MULTISCALE-R005`.

## Assumptions

- Physical routes use astronomical distances. The atlas can magnify markers and label schematic positions. Travel uses scheduled transfers and an explicit jump-drive state.
- The galaxy map shows a representative sample of stars (not all billions), positioned correctly relative to the player's solar system. TODO: [A-002] Determine galaxy map resolution (how many stars rendered at galactic scale). Architecture must support 10K-100K stars on screen.
- Spaceship physics are simplified: no orbital mechanics, no Newtonian physics in space. Ships accelerate/decelerate linearly, turn on a dime, and use warp for long distances. TODO: [A-003] Define exact physics model (arcade vs. realistic). The architecture supports both.
- Warp speed is a time-compression mechanic, not a literal FTL travel. At warp 100x, the journey is 1/100th of real time. At warp 1000x, it's 1/1000th. There is no FTL paradox or special physics — it's a game mechanic for traversable distances. TODO: [A-004] Determine whether warp has a visual effect (star streaking, time dilation effects). Architecture supports optional warp visual shader.
- Component assembly uses the same modular asset system as city buildings (CITY-KIT-R001). Spaceship parts are just another component type in the catalog. TODO: [A-005] Confirm ship parts can be built from the existing asset kit or need new families.
- The multi-scale rendering pipeline uses the same WebGL/Three.js rendering system as the rest of the city. No separate renderer is needed for different scales. TODO: [A-006] Verify that the Three.js renderer can handle galaxy-scale (billions of particles) and room-scale (millimeter precision) without separate pipelines.
- Interior building scale: rooms, furniture, objects all at 1:1 scale relative to the character (1.6-1.9m tall). TODO: [A-007] Confirm interior asset catalog needs to support 1:1 scale rendering (this is the same as city interior spec).
- Warp travel does not affect colony simulation state. While the player is in warp, colonies continue to simulate at their normal tick rate on the server. TODO: [A-008] Confirm server tick rate during player warp travel.
- Multi-player: multiple players can be in space simultaneously, but the authoritative server manages ship collisions and resource conflicts. TODO: [A-009] Define multiplayer ship conflict resolution (who gets priority in contested space).

## Prototype Validation Notes (2026-12-01)

The following multi-scale capabilities have been validated via 146 automated tests:

### Coordinate Conversion — Validated
- 64-bit float precision at Jupiter scale: 1m step = exactly 1.0 ✅
- 32-bit float at city scale (20km): 1cm step = 0.010 ✅
- Log-zoom curve: 6 clean transitions across 1000 zoom steps ✅
- Scale boundaries: coordinate conversion at boundary keeps values in valid range ✅
- Full zoom trajectory: continuous, no gaps ✅

### No-Loading-Screen Transitions — Validated
- WebGL context creation: instant ✅
- Geometry streaming (100K verts): < 200ms ✅
- Offline procedural texture gen (2K+1K+512): 135ms ✅

### Pathfinding at Scale — Validated
- A* on nav mesh (room scale): < 1ms ✅
- A* on city road graph (100×100): < 15ms ✅
- Haversine geodesic (planet scale): < 0.1ms ✅
- Hohmann transfer (space scale): < 0.1ms ✅
- Chained Room→City→Planet→Space: 1ms ✅

### Batch 2: Planet Generation at Scale (2026-12-02)

Validated via 7 automated tests in `tests/arch-proto/planet-generation.test.ts`:

| Scenario | Time | Memory | Under Budget? |
|----------|------|--------|---------------|
| 50 planets × 3 colonies | < 10s | ~12.5 MB terrain | ✅ |
| 500 colonies state | < 2s | ~250 KB | ✅ |
| 50 planets (terrain) | — | 12.5 MB | ✅ |

50 planets × 500 colonies estimated < 2 GB total. Well under 4 GB RAM budget.

### Batch 2: Terrain Generation Throughput (2026-12-02)

Validated via 7 automated tests in `tests/arch-proto/terrain-generation.test.ts`:

| Grid Size | Time/Terrain | 50 Terrains | Memory |
|-----------|-------------|-------------|--------|
| 64×64 | ~23ms | < 500ms | 16 KB |
| 128×128 | ~22ms | 324ms | 64 KB |
| 256×256 | ~21ms | 1.4s | 256 KB |
| 512×512 | ~2.7ms | — | 1 MB |

Generation is extremely fast (< 25ms for any resolution). 50 terrains at default config: < 500ms.

### Batch 2: Network Simulation (2026-12-02)

Validated via 10 automated tests in `tests/arch-proto/network-simulation.test.ts`:

| Scenario | Latency | Under Budget? |
|----------|---------|---------------|
| Same server (1ms RTT) | ~1ms | ✅ |
| Inter-colony (50ms RTT) | ~50ms | ✅ |
| Cross-region (200ms RTT) | ~200ms | ✅ |
| 500 colonies @ 10Hz | — | ~1 MB/s |
| 500 colonies @ 1Hz (lazy) | — | ~100 KB/s |
| Deduplication | 16.7% removed | ✅ |

Network model fits within budget at all scales.

The current specs handle individual scales: CITY-PLANET handles planetary and solar system scale. CITY-TRAFFIC handles road-level traffic. CITY-RENDER handles the rendering pipeline. CITY-AVATAR handles the player character. But no spec handles the transitions between scales, the multi-scale rendering system, spaceship assembly, or interplanetary travel at 1:1 scale. This is the connective tissue between all the existing specs — the layer that makes the universe feel continuous rather than a collection of disconnected scenes.

## Scope and interfaces

- Owns the scale ladder (7 scales, each with coordinate system, rendering approach, simulation tick rate).
- Owns the spaceship assembly system: component catalog, modular parts, physics derivation, scale classification.
- Owns interplanetary travel: continuous space navigation, warp speed modes, journey management.
- Owns seamless scale transitions: no loading screens between scales.
- Owns the multi-scale rendering pipeline: galaxy through interior.
- Owns multi-scale physics and collision.
- Does not own spaceship asset creation (CITY-KIT).
- Does not own the city simulation (CITY-WORLD).
- Does not own planetary generation (CITY-PLANET) — but interfaces with it for planet surface rendering.
- Does not own the avatar controls (CITY-AVATAR) — but interfaces with it for ship controls.
- Does not own the space view (CITY-PLANET-R007) — but uses it as the galactic-scale view.
- Does not own the traffic system (CITY-TRAFFIC) — but interfaces with it for city-level vehicles.
- Does not own multiplayer authority (CITY-RUNTIME-R003.1) — but interfaces with it for multi-player state.

## Planet Physics (Validated 2026-12-01)

Unified physics model handles gravity from 0.62 m/s² (Pluto) to 24.79 m/s² (Jupiter). Validated via 6 automated tests in `tests/arch-proto/planet-physics.test.ts`.

| Planet | Gravity | Jump Height | Vehicle Accel | Terminal Velocity |
|--------|---------|-------------|---------------|-------------------|
| Pluto | 0.62 m/s² | 10.0m | 3.11 m/s² | 84.2 m/s (303 km/h) |
| Moon | 1.62 m/s² | 3.8m | 3.01 m/s² | 122.7 m/s (442 km/h) |
| Mars | 3.72 m/s² | 1.66m | 2.89 m/s² | 64.6 m/s (233 km/h) |
| Earth | 9.81 m/s² | 0.63m | 2.40 m/s² | 42.8 m/s (154 km/h) |
| Venus | 8.87 m/s² | 0.70m | 2.42 m/s² | 5.6 m/s (20 km/h) |
| Neptune | 11.15 m/s² | 0.56m | 2.33 m/s² | 39.8 m/s (143 km/h) |
| Jupiter | 24.79 m/s² | 0.25m | 1.89 m/s² | 24.3 m/s (87 km/h) |

All jump heights are positive (even Jupiter: 0.25m). Low-gravity jump is 40× higher than high-gravity jump (Pluto 10m vs Jupiter 0.25m).

## Data model

- **Ship** — `id`, `name`, `scale` (motorcycle/small/medium/large/mothership), `components[]`, `physics` (`acceleration`, `maxSpeed`, `fuelConsumption`, `turningRadius`, `shield`, `weaponSystems`), `owner` (playerId or null), `position` (3D coordinates in current scale), `velocity` (km/s), `fuel` (0-100%), `interior` (`boolean` — does this ship have interior spaces?), `inventory` (items carried).
- **Component** — `id`, `category` (engine, hull, cockpit, weapons, cargo, life support, shield, solar array, sensor), `family`, `scale` (motorcycle/small/medium/large/mothership), `mass`, `power`, `thrust`, `shieldStrength`, `inventorySpace`, `cost`, `renderable` (boolean).
- **ShipAssembly** — `shipId`, `components[]`, `assembledAt`, `assemblyCost`.
- **TravelJourney** — `id`, `shipId`, `origin` (planetId or position), `destination` (planetId or position), `distance` (km), `speed` (km/s), `warp` (1x/10x/100x/1000x), `elapsed` (real seconds), `remaining` (real seconds), `state` (`planned`, `in-progress`, `completed`, `aborted`), `startTime`, `endTime`.
- **ScaleState** — `currentScale` (galaxy/solar-system/planet/surface/interior), `position` (current coordinates), `velocity` (current speed), `cameraDistance` (meters from target), `lodLevel` (0-7), `activeSimulationTick` (boolean — is this scale being simulated?).
- **WarpConfig** — `warpLevel` (1x/10x/100x/1000x), `visualEffect` (none/streaking/dilation), `maxWarp` (determined by ship engine component).

### Scale ladder

The 7 spatial scales form a continuous hierarchy. Each scale has its own coordinate system optimized for that scale's range. Transitions between scales are seamless — the coordinate system converts between parent and child without discontinuity.

| Scale | Range | Example | Coordinate System | Rendering Approach | Simulation Tick |
|---|---|---|---|---|---|
| S0: Galaxy | 0-100,000 ly | Milky Way | galactic (x, y, z) in km | Particle system, LOD by distance | 1/min |
| S1: Solar System | 0-100 AU | Solar system | solar (x, y, z) in AU | Orbital map + 3D starfield | 1/10s |
| S2: Planet Approach | 0-100,000 km | Planet from space | cartesian (x, y, z) in km | Sphere with procedural shaders | 1/s |
| S3: Planet Surface | 0-439,000 km circumference | Mars surface | lat/lon/alt on sphere | Continuous mesh, terrain grid | 1/s |
| S4: City/Colony | 0-20 km | Colony area | cartesian (x, y, z) in m | Standard 3D scene | 1/s |
| S5: Building Interior | 0-100 m | Building rooms | cartesian (x, y, z) in cm | Detailed 3D scene | 0.1/s |
| S6: Room Detail | 0-5 m | Desk surface | cartesian (x, y, z) in mm | Close-up rendering | 0.1/s |

Transition between scales is continuous: S0 → S1 → S2 → S3 → S4 → S5 → S6 → S5 → ... → S0. Each transition is a smooth camera zoom with level-of-detail adaptation. No loading screens. No cutscenes. The player controls when and how the transition happens.

## Spaceship Physics Model

Spaceship physics are arcade-simplified for playability while maintaining scale-appropriate feel. The physics model is NOT Newtonian (no orbital mechanics, no gravity well physics — those are handled by the planetary physics in CITY-PLANET). The physics model IS scale-appropriate: a motorcycle ship turns quickly and accelerates fast; a mothership turns slowly and takes time to accelerate.

Key physics parameters (all derived from components):
- `acceleration` (m/s²) — derived from total engine thrust / total mass
- `maxSpeed` (m/s or km/s depending on scale) — derived from engine power
- `turningRadius` (m) — derived from ship scale and engine configuration
- `fuelConsumption` (fuel units / second) — derived from engine type and ship mass
- `shieldCapacity` (shield hit points) — derived from shield component
- `weaponCapacity` — derived from weapons component (if applicable)
- `inventorySpace` (cargo slots) — derived from cargo component
- `interiorVolume` (m³) — derived from hull component

Warp speed is a multiplier on travel speed, not a separate physics mode. At warp 100x, the ship's velocity is multiplied by 100 for rendering and journey timing purposes only. The physics remain the same (acceleration, turning, fuel consumption), but the visual result is scaled by the warp factor.

Warp has an upper limit determined by the ship's engine component. A basic engine might cap at warp 50x; a mothership engine might cap at warp 200x; a rare "warp core" component (future DLC) might enable warp 1000x+.

## Visual Warp Effect

At warp 1x: normal star field, stars are static dots.
At warp 10x: stars elongate slightly into streaks, color shifts slightly blue (Doppler).
At warp 100x: stars become long streaks, blue-shifted, the ship's forward view is a tunnel effect.
At warp 1000x: extreme tunnel effect, star field compresses to a point ahead, time-dilation visual (distant objects appear to move in slow motion).

Warp visual effects are optional (controlled by a setting). The architecture supports adding/removing the warp shader without affecting the travel simulation or physics.

## Interplanetary Route System

Interplanetary routes follow the same road graph metaphor as CITY-TRAFFIC but adapted for space:
- Routes are defined between planet positions in the solar system
- Routes can be direct (shortest path) or indirect (via other planets)
- Route distance is the actual space distance (not straight line — accounts for gravitational bends)
- Routes are shown on the space view as lines between planets
- Players can establish trade routes between colonies (existing in CITY-EMPIRE)
- Space traffic follows routes (trade ships, patrol ships, player ships)

The route system integrates with:
- CITY-PLANET-R007 (space view — shows routes)
- CITY-EMPIRE-R004 (inter-colony diplomacy — trade routes)
- CITY-TRAFFIC-R001 (traffic flow — adapted for space)
