# CITY-COSMOS — The procedural universe: galaxies, star systems, planets, and oceans

This domain owns galaxy and system catalogs, orbital records and atlas presentation. Planet terrain belongs to CITY-PLANET. The CITY-WATER spec owns water rendering. [The game design decisions](../../docs/vision-reconciliation.md) establish starter-world selection, sparse generation and mobile gates.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City galaxy and planetary engine
Part: city.universe — Universe
Depends-on: CITY-WORLD-R004, CITY-KIT-R001, CITY-RENDER-R002.1, CITY-AVATAR-R001, CITY-PERF-R001, CITY-RUNTIME-R003.1, CITY-CAPTURE-R001, CITY-PLANET-R001.5

## Outcome

The engine generates a complete procedural universe from galactic scale down to the city surface. A procedurally generated galaxy (spiral, barred-spiral, elliptical, lenticular, double-spiral, four-arm, six-arm, eight-arm, or irregular) contains thousands of stars with realistic IMF distribution and a supermassive black hole at center with accretion disk, relativistic jets, and gravitational lensing. Star systems orbit the galaxy center; each system has 0–30 planets with Keplerian orbital mechanics, axial tilt, and moon systems. Goldilocks planets in the habitable zone (year 100–900 days) feature dynamic ocean rendering with GPU wave simulation, caustics, Fresnel reflections, refractions, and specular sun glints. Terrain is procedurally generated with continents, islands, polar ice caps, and biome zones. Every element is seeded, deterministic, and explorable at 1:1 scale.

The optional cinematic tour is an authored presentation. Interactive zoom within one planet follows CITY-PLANET-R008 and uses a continuous camera.

## User Scenarios & Testing

### User Story 1 - View a procedurally generated galaxy (Priority: P1)

A player opens the galaxy view and sees a beautiful spiral galaxy with thousands of stars, a glowing central bulge, spiral arms, and a supermassive black hole at center.

**Acceptance Scenarios**:

1. **Given** a seed, **When** the player opens the galaxy view, **Then** the galaxy renders with correct type (spiral, elliptical, etc.), proper star density, visible central black hole with accretion disk, and at least 50K stars.
2. **Given** the galaxy view, **When** the player orbits the camera around the galaxy center, **Then** the supermassive black hole remains visible at center with accretion disk glow, relativistic jets, and gravitational lensing of background stars.
3. **Given** the galaxy view, **When** the player zooms out, **Then** the galaxy glow and halo are visible; at maximum zoom, the background star field fills the view.
4. **Given** two different seeds, **When** the player compares the two galaxy views, **Then** they are visually distinct: different star positions, different arm configurations, different black hole mass, different nebula patterns.

### User Story 2 - Generate a star system around a habitable star (Priority: P1)

A player selects a G-type star in the galaxy and sees its planetary system with rocky, ocean, gas giant, and ice planets in their correct orbital positions.

**Acceptance Scenarios**:

1. **Given** a G-type star (yellow, ~1 M☉), **When** the player views the system, **Then** the system has 5–20 planets at various orbital distances, with a habitable zone planet (year 100–900 days) in the goldilocks zone.
2. **Given** the system view, **When** the player clicks on a planet, **Then** the inspector shows: type, radius, mass, atmosphere, water coverage, orbital period, axial tilt, moon count, and habitability score.
3. **Given** a system with 0–30 planets, **When** the player opens the orbital map, **Then** every orbit is drawn as an ellipse with correct eccentricity, and planets are positioned according to their orbital phase.
4. **Given** a rocky planet with moons, **When** the player zooms into the moon system, **Then** the moons orbit the planet with correct relative sizes and orbital periods.

### User Story 3 - Land on an ocean planet and see dynamic waves (Priority: P1)

A player zooms through the cinematic (galaxy → star system → planet → atmospheric entry → surface) and lands on a planet covered in procedurally generated oceans. The water shows real-time animated waves, caustics, and reflections.

**Acceptance Scenarios**:

1. **Given** a planet with 90% ocean coverage, **When** the player flies over the surface, **Then** the ocean shows animated Gerstner waves, specular sun glints, Fresnel reflections of the sky, and caustic light patterns projected on the ocean floor (visible through shallow areas).
2. **Given** the ocean view, **When** the camera moves, **Then** the caustic patterns shift naturally with the wave field (differential area method), and the Fresnel reflection angle changes correctly.
3. **Given** an ocean planet, **When** the player compares to a Pangea-style planet (0% water), **Then** the ocean planet has continuous water surface with wave animation; the Pangea planet shows only land terrain with no water shader.
4. **Given** a planet with 50% ocean coverage, **When** the player pans across the surface, **Then** the water covers the ocean areas with animated waves and transparency is applied to land areas (terrain visible).

### User Story 4 - Explore planet terrain (Priority: P2)

A player explores a procedurally generated planet with continents, islands, polar ice caps, and biome zones.

**Acceptance Scenarios**:

1. **Given** a terrestrial planet, **When** the player flies over the surface, **Then** the terrain shows: continents with natural coastlines, mountain ranges, polar ice caps at high latitudes, and biome coloration (green for temperate, brown for desert, white for tundra).
2. **Given** the terrain view, **When** the player zooms in to city scale, **Then** the terrain features remain visible: no LOD pop-in, no procedural patching seams.
3. **Given** two seeds, **When** the player generates two planets, **Then** the terrain is visually distinct: different continent configurations, different mountain placements, different ice cap extent.

### User Story 5 - Cinematic tour from galaxy to surface (Priority: P1)

A player triggers the cinematic that zooms from the full galaxy, through the star system, to a specific planet, atmospheric entry, and finally the city surface.

**Acceptance Scenarios**:

1. **Given** a galaxy seed, **When** the cinematic starts, **Then** stage 1 shows the full galaxy with spiral arms, central black hole, and star field.
2. **Given** the cinematic is playing, **When** the transition from galaxy to star system occurs, **Then** the camera smoothly zooms toward one star system with crossfade (no hard cut).
3. **Given** the cinematic, **When** the player presses skip, **Then** the cinematic stops at the current stage and the player can freely navigate from that point.
4. **Given** the same seed, **When** the player runs the cinematic twice, **Then** the same star system, same planet, and same atmospheric entry sequence occurs each time (deterministic).

### User Story 6 - Judge a world before settling it (Priority: P1)

A player picks a planet in a system and reads whether it can hold a city: habitable zone, goldilocks class, atmosphere, liquid water and an overall score, with the reason for the lowest terms.

**Acceptance Scenarios**:

1. **Given** a G-type star, **When** the player opens a planet inspector, **Then** the report shows the zone edges in AU, the goldilocks class, atmosphere class, water flag, year length and a score from 0 to 1.
2. **Given** a planet at the zone edge with no atmosphere, **When** the report is read, **Then** the score is under 0.2 and the three lowest terms are named.
3. **Given** a tidally locked planet, **When** the report is read, **Then** the locked flag is set and the hemisphere split is described.

### Edge Cases

- An elliptical galaxy with no spiral arms: the view should show a smooth, featureless ellipsoidal star distribution with no arm patterns — only the central bulge and halo glow.
- A star system with 0 planets: the view shows only the star (and its accretion disk if a black hole star) with no orbital markers or planet models.
- A tidally locked planet: one hemisphere always faces the star (scorched desert surface), the other is frozen (ice cap). The city must be built on the terminator.
- An ice giant with no surface: the planet has a thick atmosphere with no solid surface; the view shows atmospheric bands, storms, and wind.
- A galaxy viewed edge-on: the disk appears as a thin line; dust lanes are highly visible; the central bulge appears as a bright knot.
- A star system viewed from above: all orbital planes appear as concentric circles/ellipses with planets at their orbital positions.
- A planet with extreme axial tilt (45°): the poles receive more direct sunlight than the equator; seasons are extreme.

## Requirements

- **FR-001**: Nine galaxy types, each fixed by its seed. Rows: `CITY-COSMOS-R001`, `CITY-COSMOS-R001.1`–`CITY-COSMOS-R001.9`.
- **FR-002**: A black hole at every galaxy centre with disk, jets, lensing and beaming. Rows: `CITY-COSMOS-R002`, `CITY-COSMOS-R002.1`–`CITY-COSMOS-R002.6`.
- **FR-003**: Eight stellar classes with temperature, colour, luminosity, radiation, lifespan, companions and a lazy 10K to 200K star catalog. Rows: `CITY-COSMOS-R003`, `CITY-COSMOS-R003.1`–`CITY-COSMOS-R003.16`.
- **FR-004**: Star systems with planets, orbits, moons, belts and stable record IDs. Rows: `CITY-COSMOS-R004`, `CITY-COSMOS-R004.1`–`CITY-COSMOS-R004.10`.
- **FR-005**: Habitable zone, goldilocks class, habitability score, atmosphere and water assessment and a report. Rows: `CITY-COSMOS-R005`, `CITY-COSMOS-R005.1`–`CITY-COSMOS-R005.8`.
- **FR-006**: Planet-scale ocean coverage and the far-field ocean sphere. Rows: `CITY-COSMOS-R006`, `CITY-COSMOS-R006.1`–`CITY-COSMOS-R006.15`.
- **FR-007**: Terrain: continents, islands, ice, biomes, elevation and mountains. Rows: `CITY-COSMOS-R007`, `CITY-COSMOS-R007.1`–`CITY-COSMOS-R007.7`.
- **FR-008**: Orbital mechanics, tilt, rotation, moons, tides and seasons. Rows: `CITY-COSMOS-R008`, `CITY-COSMOS-R008.1`–`CITY-COSMOS-R008.7`.
- **FR-009**: Galaxy rendering at 500 draw calls. Rows: `CITY-COSMOS-R009`, `CITY-COSMOS-R009.1`–`CITY-COSMOS-R009.7`.
- **FR-010**: The optional five-stage cinematic tour. Rows: `CITY-COSMOS-R010`, `CITY-COSMOS-R010.1`–`CITY-COSMOS-R010.6`.
- **FR-011**: Planets are explorable places with a continuous surface. Rows: `CITY-COSMOS-R011`, `CITY-COSMOS-R011.1`–`CITY-COSMOS-R011.6`.
- **FR-012**: Every capability is wired to the atlas and proven in a served browser run. Rows: `CITY-COSMOS-R012`, `CITY-COSMOS-R012.1`–`CITY-COSMOS-R012.2`.
- **FR-013**: The universe is a lazy deterministic catalog of sectors, systems and neighbour links. Rows: `CITY-COSMOS-R013`, `CITY-COSMOS-R013.1`–`CITY-COSMOS-R013.3`.

## Success Criteria

- **SC-001**: A seeded galaxy generates at least 50K stars with the right class distribution, a visible black hole and one of the 9 types. Rows: `CITY-COSMOS-R001.1`–`CITY-COSMOS-R002.6`, `CITY-COSMOS-R003.1`–`CITY-COSMOS-R003.16`.
- **SC-002**: A planet with ocean coverage shows waves, caustics, reflections and highlights at a playable frame rate on the far-field sphere. Rows: `CITY-COSMOS-R006.1`–`CITY-COSMOS-R006.15`.
- **SC-003**: The 5-stage tour plays from any seed and can be skipped at any point. Rows: `CITY-COSMOS-R010.1`–`CITY-COSMOS-R010.6`.
- **SC-004**: Planet terrain renders continuously from orbit to surface with no seams. Rows: `CITY-COSMOS-R007.1`–`CITY-COSMOS-R007.7`, `CITY-COSMOS-R011.2`.
- **SC-005**: Every planet report names its zone, class, score and limiting terms, and the same seed always gives the same system. Rows: `CITY-COSMOS-R005.1`–`CITY-COSMOS-R005.8`, `CITY-COSMOS-R004.8`.
- **SC-006**: One served browser run proves the seeded route from galaxy to surface and back. Rows: `CITY-COSMOS-R012.1`–`CITY-COSMOS-R012.2`.

## Assumptions

- World state preserves astronomical distances. The atlas may magnify markers or display schematic views with a label. Transfers and jump travel control journey duration.
- The ocean sphere shader covers water areas only; land areas remain terrain.
- All generation is seeded and deterministic: same seed → same galaxy, same system, same planet, same terrain.
- CITY-PLANET owns the surface model that the atlas reads. CITY-WATER owns near-field water presentation.

## Why a new spec

The current planet spec (CITY-PLANET) covers individual planets but has no galaxy context. This spec adds the galactic context: a procedurally generated universe of galaxies → star systems → planets → surfaces. Every element is seeded, deterministic, and explorable. The city is one colony on one point of a procedurally generated planet, which orbits a star in a procedurally generated galaxy. No existing spec covers galactic rendering, stellar population, supermassive black holes, or the ocean rendering engine. This spec bridges the gap between the cosmos and the city.

## Scope and interfaces

**Owned:** galactic rendering (9 galaxy types, star field, nebula, black hole), stellar population (IMF spectral classes with temperature, radiation, lifespan, companions), star system generation (0–30 planets, orbits, moons, asteroid and Kuiper belts, stable system records), habitable zone (goldilocks class, habitability score, atmosphere and water assessment, report), far-field ocean generation and sphere presentation, terrain generation (continents, islands, biomes), cinematic integration (5-stage zoom), planet exploration, the lazy sector catalog and neighbour links.

**Not owned:** discovery, survey and mining play (CITY-EXPLORE), interstellar travel (CITY-WARP), ship flight (CITY-MULTISCALE), near-field water (CITY-WATER), the city simulation on a local area (CITY-WORLD), the avatar controls (CITY-AVATAR), the governance simulation (CITY-EMPIRE), the asset pack (CITY-KIT), the inter-colony communication (CITY-SOURCE).
### CITY-COSMOS-R014 • Starter systems
A returning player must see the same planet size and address after inspecting other stars.
