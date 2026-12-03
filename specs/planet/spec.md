# CITY-PLANET — Planet surfaces, climates and settlement sites

This domain owns body-fixed terrain, climate, resources and site suitability. CITY-COSMOS owns system catalogs and orbits. [The game design decisions](../../docs/vision-reconciliation.md) govern streamed surfaces and distinguish settlement suitability from orbital irradiance.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City planetary engine
Depends-on: CITY-WORLD-R004, CITY-WORLD-R039, CITY-KIT-R001, CITY-RUNTIME-R003.1, CITY-RENDER-R002.1, CITY-AVATAR-R001, CITY-MAPPING-R001, CITY-SOURCE-R004

## Outcome

A body descriptor identifies a seeded planetary surface in metres. Orbital and ground views resolve the same body-fixed terrain and settlement IDs. Solid terrain streams as stitched tiles with shared height samples. Settlement eligibility follows local gravity, atmosphere, hazards, resources and available construction technology. Eligible rocky worlds support surface or enclosed colonies. Later atmospheric platforms use explicit pressure layers and operating limits.

## User Scenarios & Testing

### User Story 1 - Generate a solar system from a seed (Priority: P1)

A player generates a solar system and sees planets ranging from dwarf worlds to gas giants. Every orbit, every planet type, every resource distribution is determined by the seed.

**Acceptance Scenarios**:

1. **Given** a starter seed, **When** the campaign generates its home system, **Then** it returns an eligible rocky body and dry candidate site with stable IDs.
2. **Given** a solid body, **When** the player opens its globe, **Then** the body covers its complete geographical extent and the camera can inspect any point. Gas giants provide atmosphere and orbit inspection and list eligible moons.
3. **Given** a generated body, **When** the player changes the atlas zoom, **Then** the selected body retains its physical radius, orbit and identity.

### User Story 2 - Colonize a dwarf world (Priority: P1)

A player starts a colony on a Pluto-sized icy world. The colony grows from initial ice mines to a self-sustaining dome network.

**Acceptance Scenarios**:

1. **Given** a dwarf world with ice deposits and thin nitrogen atmosphere, **When** the player establishes the first habitat dome, **Then** the colony shows a dome structure with life-support indicators, and the surface shows ice mining equipment and solar arrays.
2. **Given** a dwarf world colony, **When** the population grows to 100+, **Then** the colony expands with additional domes, a central processing hub, and a communication relay pointing at the home system's central star.
3. **Given** a dwarf world, **When** the player terraforms it for decades, **Then** the surface gradually changes: ice recedes, liquid water pools form at the lowest points, the atmosphere thickens, and vegetation zones appear.

### User Story 3 - Colonize a gas giant via floating platforms (Priority: P1)

A player establishes a colony on a gas giant. Since there is no solid surface, the colony consists of floating platforms at different atmospheric pressure layers, connected by tether lines.

**Acceptance Scenarios**:

1. **Given** a gas giant (radius 69911 km, no solid surface), **When** the player establishes the first floating platform at 1 bar pressure altitude, **Then** the platform renders as a floating structure at the correct atmospheric depth, with visible atmospheric conditions (cloud bands, storms, wind).
2. **Given** a gas giant colony, **When** the player builds additional platforms at different pressure levels, **Then** the platforms form a vertical chain connected by tethers, with each level optimized for its atmospheric conditions (harvesting hydrogen at low pressure, chemical processing at high pressure).
3. **Given** a gas giant colony with a platform network, **When** the player observes from orbital view, **Then** the platform chain is visible as a line of colored dots extending from orbit down through the atmosphere to the crushing depth limit.

### User Story 4 - Explore at 1:1 scale at any zoom level (Priority: P1)

A player zooms from orbital view down to the surface, across the full 1:1 scale map. The terrain, buildings, and world are consistent at every zoom level. As local detail streams in, silhouettes and geographical features align across levels of detail.

**Acceptance Scenarios**:

1. **Given** orbital view of an Earth-sized world, **When** the player zooms down to surface level, **Then** coastlines, landforms and built entities register to the same coordinates as the local mesh gains detail.
2. **Given** a colony on a dwarf world with circumference 7461 km, **When** the player zooms to the widest view, **Then** the entire world surface is visible on screen (the whole planet fits).
3. **Given** a colony on a gas giant with circumference 439264 km, **When** the player views the platform network, **Then** the visible portion is a zoomed window of the full atmospheric circumference, and the player can pan continuously in any direction around the planet.
4. **Given** a 1:1 scale map, **When** the player measures the distance between two points on the surface, **Then** the measured distance equals the real-world surface distance (geodesic distance along the sphere).

### User Story 5 - Multiple colonies on one world (Priority: P2)

Two players can establish colonies on the same procedurally generated world. Their colonies are separate but share the terrain, resources, and environment.

**Acceptance Scenarios**:

1. **Given** an Earth-sized world with two colonies, **When** one colony extracts a shared resource (e.g., rare minerals), **Then** the other colony sees the resource depletion and can negotiate access or find alternative sources.
2. **Given** two colonies on the same world, **When** one colony experiences a planetary event (volcanic eruption, meteor strike, climate shift), **Then** the other colony sees the consequences (atmospheric dust, temperature change, resource disruption).

### Edge Cases

- A planet smaller than 1000 km radius: the entire surface fits on screen at low zoom. No panning needed — the colony can be seen in full context.
- A tidal-locked planet: one hemisphere always faces the star (scorched desert), the other is frozen (ice cap). The habitable zone is the terminator line between day and night. The city must be built on the terminator.
- A planet with extreme gravity: high-gravity worlds (> 2g) affect avatar movement speed, vehicle performance, and building design. Low-gravity worlds (< 0.5g) affect locomotion, vehicle speeds, and atmospheric retention.
- A rogue planet: no star, completely dark. Colonies must be entirely self-powered (geothermal, nuclear). No terraforming path (no stellar heat). The sky is always stars.
- A planet with rings: ring shadows fall on the surface at specific latitudes and times. From orbital view, the ring system is prominent. From the surface, the ring appears as a bright band across the sky.
- A planet with no atmosphere: no sky, no weather, no sound propagation (vacuum). Colonies must be entirely enclosed (domes or underground). From the surface, the sky is always black (even during "day").
- A gas giant with no accessible pressure layers: if the habitable pressure band is too deep (crushing gravity, toxic chemistry), the planet is not colonizable and terraforming is impossible.

## Requirements

- **FR-001**: Planetary generation: dwarf worlds through gas giants, all procedurally generated from seed. Rows: `CITY-PLANET-R001.1`–`CITY-PLANET-R001.7`.
- **FR-002**: 1:1 scale planetary surface maps. Rows: `CITY-PLANET-R002.1`–`CITY-PLANET-R002.3`.
- **FR-003**: Colonization on solid planets (surface cities), gas/ice giants (floating platform colonies), and dwarf worlds (dome colonies). Rows: `CITY-PLANET-R003.1`–`CITY-PLANET-R003.5`.
- **FR-004**: Terraforming. Rows: `CITY-PLANET-R004.1`–`CITY-PLANET-R004.4`.
- **FR-005**: Multi-colony on one world. Rows: `CITY-PLANET-R005.1`, `CITY-PLANET-R005.2`.
- **FR-006**: Solar system generation. Rows: `CITY-PLANET-R006.1`–`CITY-PLANET-R006.3`.
- **FR-007**: Space view (orbital map). Rows: `CITY-PLANET-R007.1`–`CITY-PLANET-R007.3`.
- **FR-008**: Planet-to-surface transition. Rows: `CITY-PLANET-R008.1`, `CITY-PLANET-R008.2`.
- **FR-009**: Colony identity and persistence. Rows: `CITY-PLANET-R009.1`, `CITY-PLANET-R009.2`.
- **FR-010**: Each rollup has a served browser proof. Rows: `CITY-PLANET-R001.8`, `CITY-PLANET-R002.4`, `CITY-PLANET-R003.6`, `CITY-PLANET-R007.4`.
- **FR-011**: The solar system is 1:1 scale. Rows: `CITY-PLANET-R006.3`.

## Success Criteria

- **SC-001**: The fixture catalog includes dwarf, Earth-sized and giant bodies with gravity, atmosphere and terrain descriptors appropriate to each type. Rows: `CITY-PLANET-R001.9`.
- **SC-002**: A 1:1 scale map of an Earth-sized world renders continuously from orbital view to surface without pop-in or LOD artifacts. Rows: `CITY-PLANET-R002.5`.
- **SC-003**: Colonies on dwarf worlds, terrestrial planets, and gas giant floating platforms all render with distinct visual identities appropriate to their scale and environment. Rows: `CITY-PLANET-R003.6`.
- **SC-004**: A full planetary-scale pan (one circumference) on a dwarf world completes without rendering artifacts, and on an Earth-sized world the continuous surface renders at playable frame rate. Rows: `CITY-PLANET-R002.5`, `CITY-PERF-R001.1`.
- **SC-005**: A terraforming project on a dwarf world progresses visibly through the classification chain over decades of simulated time. Rows: `CITY-PLANET-R004.4`.

## Assumptions

- 1:1 scale means a distance of 1 meter in the simulation is 1 meter in the world. The rendering adapts: for large planets, the visible screen area is a zoomed window into the full surface grid. For dwarf planets, the full surface may fit at low zoom.
- Gas giants are colonized via floating platforms at chosen atmospheric pressure layers (typically 0.1–10 bar). These platforms are the colony's infrastructure. Colony is defined by the platform network, not ground structures.
- The city engine (CITY-WORLD) runs on a local area of the planet surface. The world boundary is the full planetary circumference.
- Multi-colony communication happens through the space network (CITY-SOURCE: Arbora events can include inter-colony signals).
- The solar system fits in the same render pipeline as the surface view but uses a different projection (2D top-down orbital map for space, 3D perspective for surface).
- The solar system distance scale is compressed for playability (not 1:1 astronomical distances — the solar system itself would be too large). But each individual planet's surface is 1:1.

## Why a new spec

The current city spec assumes one planet, one city, one scale. The vision requires a full planetary engine: 1:1 scale worlds from 1188 km radius (dwarf/Pluto-sized) to 69911 km radius (gas giant/Jupiter-sized), all procedurally generated, all colonizable (surface cities on solid planets, floating platforms on gas giants, dome networks on dwarf worlds), and supporting multi-colony interaction on the same world. This is a fundamentally larger simulation that sits above the city layer. The city becomes one colony on one point of a procedurally generated planet surface. No existing spec covers planetary generation, 1:1 scale maps, multi-colony dynamics, or floating platform colonization. This spec owns the planetary scale.

## Scope and interfaces

Owned: planetary generation (dwarf to gas giant, 1:1 scale), 1:1 scale surface maps, colonization (surface cities, floating platforms, dome networks), terraforming (atmosphere thickening, ice melting, green zone expansion), multi-colony sharing (resources, events, terrain), solar system generation, space view (orbital map), planet-to-surface transition, colony identity and persistence, atmospheric simulation for gas giants.
Not owned: the city simulation on a local area of the planet (CITY-WORLD), the avatar controls (CITY-AVATAR), the 3D renderer (CITY-RENDER), the asset pack (CITY-KIT), the governance simulation (CITY-EMPIRE), the space travel vehicle (CITY-SOURCE), the inter-colony communication protocol (CITY-SOURCE), the planetary climate simulation (CITY-WORLD), the solar system interplanetary distances (CITY-SOURCE).
