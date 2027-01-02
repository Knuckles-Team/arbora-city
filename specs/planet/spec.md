# CITY-PLANET — Planet surfaces, climates and settlement sites

This domain owns body-fixed terrain, climate, resources and site suitability. CITY-COSMOS owns system catalogs and orbits. [The game design decisions](../../docs/vision-reconciliation.md) govern streamed surfaces and distinguish settlement suitability from orbital irradiance.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City planetary engine
Part: city.game.space — Space and planets
Depends-on: CITY-WORLD-R004, CITY-WORLD-R039, CITY-KIT-R001, CITY-RUNTIME-R003.1, CITY-RENDER-R002.1, CITY-AVATAR-R001, CITY-MAPPING-R001, CITY-SOURCE-R004

## Outcome

A body descriptor identifies a seeded planetary surface as one continuous density field in metres of rock per void. Orbital and ground views resolve the same body-fixed terrain and settlement IDs. The ground streams as bricks of a tree whose level count follows the planet size drawn as Gaussian splats with shared surface samples, so coastline, placement and collision agree at every scale. The ground is editable: CSG operations rebuild only their bricks, persist as an append-only log and replay deterministically. Settlement eligibility follows local gravity, atmosphere, hazards, resources and available construction technology. Eligible rocky worlds support surface or enclosed colonies. Later atmospheric platforms use explicit pressure layers and operating limits.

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

### User Story 4 - Zoom between the globe and a 3D settlement (Priority: P1)

The player uses one interactive 3D camera to explore from the whole spherical planet down to settlement streets. Zoom anchors to the selected ground point or to the ground under the gesture. Scroll, pinch, pan and orbit remain available across the range, including when the player reverses direction before reaching either end.

1. **Given** a placed city hall, **when** the player zooms out until the whole globe fits and reverses zoom, **then** the same city hall returns on the same parcel, with coastlines, roads and terrain aligned throughout. The view remains interactive and visible throughout the gesture.
2. **Given** delayed city or terrain detail, **when** the player zooms or pans, **then** compatible coarse geometry stays visible in the same location until ready detail replaces it. The camera retains focus, heading and gesture continuity.
3. **Given** a player who pans across the antimeridian before zooming in, **then** the ground follows the same spherical topology and the terrain stays aligned across brick boundaries.

### User Story 5 - Choose where to found the settlement (Priority: P1)

The player can inspect and claim a site anywhere on a procedurally generated solid planet where current settlement technology permits a contiguous buildable footprint. Recommendations rank coastal river deltas with adjacent defensible high ground by default. The player can change priorities, inspect why a site scored well, or choose any valid site by pointing at the globe.

1. A delta recommendation shows the generated river and coast, usable elevated land, flood risk and access routes. Low floodplain and steep slopes constrain the proposed streets and parcels.
2. A viable inland river valley, coastal terrace or plateau can be claimed with the default preferences active. A seed with no viable delta still offers other valid recommendations.
3. Claiming stores a planet ID and geographic boundary. Changing recommendation preferences leaves committed claims and geography intact.

### User Story 6 - Multiple colonies on one world (Priority: P2)

Two players can establish colonies on the same procedurally generated world. Their colonies are separate but share the terrain, resources, and environment.

**Acceptance Scenarios**:

1. **Given** an Earth-sized world with two colonies, **When** one colony extracts a shared resource (e.g., rare minerals), **Then** the other colony sees the resource depletion and can negotiate access or find alternative sources.
2. **Given** two colonies on the same world, **When** one colony experiences a planetary event (volcanic eruption, meteor strike, climate shift), **Then** the other colony sees the consequences (atmospheric dust, temperature change, resource disruption).

### User Story 7 - Follow a storm from orbit to the waterfront (Priority: P2)

From orbit, a player sees weather as part of the planet's geography. They can identify a mature hurricane by its eye and spiral bands, inspect its likely track, and descend through a nearby bank of towering clouds to the settlement observing the same weather.

1. **Given** a clear Earth-like atmosphere, **when** the player zooms through sunrise, **then** a lit atmospheric rim, shifting horizon color, and ground haze form one continuous view. Dense clouds cast shadows, and clear gaps reveal the geography beneath.
2. **Given** a mature thunderstorm, **when** the player descends past its anvil and into the rain below, **then** cloud shape, lightning position, rain shafts, and wind agree with the cell visible from orbit. Nearby settlements can receive different conditions under the same storm.
3. **Given** a hurricane forecast near the chosen coast, **when** the player compares a harbor with an inland site, **then** local alerts distinguish wind, rainfall, visibility, and coastal exposure. As the eyewall arrives, its conditions differ from those inside the calmer eye. Both views follow the same advancing storm and world clock.
4. **Given** two saved development instances with the same starting seed, **when** they advance independently, **then** each resumes its own weather upon reload. Players who join one shared world see its current authoritative storm state and timestamp.

### User Story 8 - Arrive on a world that feels different (Priority: P2)

A player flies to a jungle world, a lava world and an ocean world and finds different air, gravity, relief, resources, life and ground on each. Inside one world, the biome changes with latitude, height and water.

**Acceptance Scenarios**:

1. **Given** a generated system, **When** the player opens each solid world, **Then** each shows one of 10 archetypes with its own atmosphere band, gravity band and base habitability.
2. **Given** a coastal site, **When** the player walks inland and uphill to 3000 m, **Then** the ground, flora and fauna change at each biome border without a seam.
3. **Given** a desert cell and a rainforest cell on one planet, **When** the player compares their resources, **Then** the desert holds twice the metals and the rainforest 2.0 times the organics.

### User Story 9 - Live through seasons and weather (Priority: P2)

A mayor sees the year turn. Winter snow slows the roads, a summer storm brings lightning and rain, and citizens keep to their day. The effects are values the player can read before a decision.

**Acceptance Scenarios**:

1. **Given** a world with a 23 degree axial tilt, **When** a year passes, **Then** the season machine visits spring, summer, autumn and winter in order and the temperature swings by 15 C.
2. **Given** a Rain type, **When** the player drives, **Then** traction reads 0.7 and falls to 0.4 in a Storm.
3. **Given** a storm at dusk, **When** lightning strikes, **Then** thunder arrives after distance divided by 343 m/s and the reduced-flash setting shows a caption.
4. **Given** the clock at midday and at 02:00, **When** citizens choose activity, **Then** the activity levels are 1.0 and 0.2.

### User Story 10 - A designer shapes terrain in a node editor (Priority: P2)

A designer builds a terrain noise graph in the node editor, copies its encoded tree into the repository and sees the same terrain in the game on any CPU.

**Acceptance Scenarios**:

1. **Given** a committed graph, **When** `pnpm run planet:graphs:verify` runs, **Then** our evaluator agrees with the reference library within 1e-4 of the output range.
2. **Given** a graph with an unsupported node, **When** `pnpm run planet:build` runs, **Then** the build fails with `NOISE_GRAPH_UNSUPPORTED` and the node name.
3. **Given** seed 42, **When** a browser and Node sample 1000 directions, **Then** the heights are equal in bits.

### User Story 11 - Shape the ground and keep it (Priority: P2)

A player digs a pit, fills a ramp, flattens a plateau and paints material; the ground changes, walking follows the change, and the edit survives reload and other players.

**Acceptance Scenarios**:

1. **Given** a settled world, **When** the player digs with a 2 m brush, **Then** the pit appears within 50 ms, the avatar falls into it, and only the covered bricks rebuilt.
2. **Given** an edit, **When** the player reloads the page, **Then** the edit log folds the same field and the pit is still there.
3. **Given** two players editing one planet, **When** both dig, **Then** the world authority gives one total order and both clients show the same field.
4. **Given** a claim of another player, **When** a stranger digs inside it, **Then** the dig is refused and nothing changes on any client.
5. **Given** a dig in rock, **When** the player undoes it, **Then** the ground returns, the rock leaves the inventory and later digs of others stay.

### User Story 12 - Fall from orbit onto a planet of any size (Priority: P1)

A player falls from orbit to the ground of a dwarf world, an Earth-size world or a giant solid world. The ground sharpens to centimetres each time, and the view has no fixed end.

**Acceptance Scenarios**:

1. **Given** a planet with a radius of 6371 km, **When** the player falls to 2 m of height, **Then** the finest cell is 1 cm and the tree has 28 levels.
2. **Given** a planet twice that size, **When** the player does the same, **Then** the tree has one level more and the brick count stays about equal.
3. **Given** a mountain of 8000 m at 300 km, **When** the player looks to the horizon at sea level, **Then** the top shows and the ground behind the horizon is not loaded.

### User Story 13 - Plan on a map of hexagons (Priority: P2)

A mayor opens the strategy map from orbit, reads biomes and claims in cells, picks a cell and stands in it.

**Acceptance Scenarios**:

1. **Given** the globe in view, **When** the mayor opens the map, **Then** cells of a readable size cover the globe at every zoom.
2. **Given** a free group of cells, **When** the mayor claims it, **Then** the claim has one outline and no cell of another owner.
3. **Given** a pentagon cell on the way, **When** the player walks over it, **Then** nothing breaks.

### User Story 14 - Read the history of the ground (Priority: P2)

A player digs and finds soil, layers of rock and ore in the order that the surface promised. Volcanoes and meteors add to that history.

**Acceptance Scenarios**:

1. **Given** a hill with a cliff, **When** the player digs beside it, **Then** the shaft shows the layers of the cliff.
2. **Given** an eruption, **When** the lava cools, **Then** the flow is walkable rock and stays after a reload.
3. **Given** a meteor event, **When** it hits the ground, **Then** a crater with a rim and ejecta of the scaled size remains.

### User Story 15 - Explore a cave (Priority: P2)

A player finds an entrance, walks through passages to chambers with their own life and digs a new way out.

**Acceptance Scenarios**:

1. **Given** an entrance on a slope, **When** the player walks in, **Then** the way to the first chamber needs no jump.
2. **Given** a chamber below the water table, **When** the player opens it, **Then** it floods to the level of the table.
3. **Given** a deep chamber, **When** the player digs to the surface, **Then** daylight falls in.

### User Story 16 - Live through snow and ice (Priority: P2)

Winter covers the land, closes the lake with ice that can carry people, and spring clears it.

**Acceptance Scenarios**:

1. **Given** a cold and wet week, **When** snow falls, **Then** flat ground is white and steep rock stays bare.
2. **Given** ice of 12 cm on a lake, **When** a person walks on it, **Then** it holds, and a truck breaks it.
3. **Given** spring, **When** the snow melts, **Then** the river carries more water.

### Edge Cases

- A planet smaller than 1000 km radius: the entire surface fits on screen at low zoom. No panning needed — the colony can be seen in full context.
- A tidal-locked planet: one hemisphere always faces the star (scorched desert), the other is frozen (ice cap). The habitable zone is the terminator line between day and night. The city must be built on the terminator.
- A planet with extreme gravity: high-gravity worlds (> 2g) affect avatar movement speed, vehicle performance, and building design. Low-gravity worlds (< 0.5g) affect locomotion, vehicle speeds, and atmospheric retention.
- A rogue planet: no star, completely dark. Colonies must be entirely self-powered (geothermal, nuclear). No terraforming path (no stellar heat). The sky is always stars.
- A planet with rings: ring shadows fall on the surface at specific latitudes and times. From orbital view, the ring system is prominent. From the surface, the ring appears as a bright band across the sky.
- A planet with no atmosphere: no sky, no weather, no sound propagation (vacuum). Colonies must be entirely enclosed (domes or underground). From the surface, the sky is always black (even during "day").
- A gas giant with no accessible pressure layers: if the habitable pressure band is too deep (crushing gravity, toxic chemistry), the planet is not colonizable and terraforming is impossible.
- Two players dig the same place in the same tick: the authority orders them and both see one hole. Rows: `CITY-PLANET-R019.7`.
- A player digs under their own feet while the brick still builds: the avatar follows the field and never the old shape. Rows: `CITY-PLANET-R019.11`.
- A brush crosses a brick border, a level border and a root octant at once: all sides get equal cells. Rows: `CITY-PLANET-R019.2`, `CITY-PLANET-R020.2`.
- A camera dives below the sea floor or into a deep mine: the horizon test turns off. Rows: `CITY-PLANET-R020.5`.
- The disk cache is full or not allowed: the view is complete and only slower. Rows: `CITY-PLANET-R020.6`.
- A dug channel joins two basins: the survey moves the change up to the tier that sees both. Rows: `CITY-PLANET-R016.9`.
- A body has no air, no water or no heat: the steps for them give an empty result on the same path. Rows: `CITY-PLANET-R022.8`, `CITY-PLANET-R024.5`.
- A solid body as large as a star: the same formula gives 35 levels and the 128-bit key still holds. Rows: `CITY-PLANET-R020.1`.

## Requirements

- **FR-001**: Planetary generation: dwarf worlds through gas giants, all procedurally generated from seed. Rows: `CITY-PLANET-R001.1`–`CITY-PLANET-R001.7`.
- **FR-002**: 1:1 scale planetary surface as one continuous density field, sampled by first-party Rust generation and drawn as Gaussian splats. Rows: `CITY-PLANET-R002.1`–`CITY-PLANET-R002.6`.
- **FR-003**: Colonization on solid planets (surface cities), gas/ice giants (floating platform colonies), and dwarf worlds (dome colonies). Rows: `CITY-PLANET-R003.1`–`CITY-PLANET-R003.5`.
- **FR-004**: Terraforming. Rows: `CITY-PLANET-R004.1`–`CITY-PLANET-R004.4`.
- **FR-005**: Multi-colony on one world. Rows: `CITY-PLANET-R005.1`, `CITY-PLANET-R005.2`.
- **FR-006**: Solar system generation. Rows: `CITY-PLANET-R006.1`–`CITY-PLANET-R006.3`.
- **FR-007**: Space view (orbital map). Rows: `CITY-PLANET-R007.1`–`CITY-PLANET-R007.3`.
- **FR-008**: Continuous same-planet exploration camera. Rows: `CITY-PLANET-R008.1`, `CITY-PLANET-R008.2`.
- **FR-009**: Colony identity and persistence. Rows: `CITY-PLANET-R009.1`, `CITY-PLANET-R009.2`.
- **FR-010**: Each rollup has a served browser proof. Rows: `CITY-PLANET-R001.8`, `CITY-PLANET-R002.4`, `CITY-PLANET-R003.6`, `CITY-PLANET-R007.4`.
- **FR-011**: The solar system is 1:1 scale. Rows: `CITY-PLANET-R006.3`.
- **FR-012**: A body-fixed atmosphere and evolving planetary weather support continuous viewing, forecasts, gameplay inputs, and sandbox control. CITY-RENDER presents them in its own rows. Rows: `CITY-PLANET-R010.1`–`CITY-PLANET-R010.5`.
- **FR-013**: Biomes: a 15-biome map, catalog, procedural life, resource bias and ground appearance. Rows: `CITY-PLANET-R011.1`–`CITY-PLANET-R011.5`.
- **FR-014**: Ten planet archetypes with atmosphere, gravity, relief, resources and habitability. Rows: `CITY-PLANET-R012.1`–`CITY-PLANET-R012.4`.
- **FR-015**: Seasons as an explicit four-state machine with blended effects. Rows: `CITY-PLANET-R013.1`–`CITY-PLANET-R013.3`.
- **FR-016**: Local weather types, precipitation, lightning, the day clock, wind outputs and play effects. Rows: `CITY-PLANET-R014.1`–`CITY-PLANET-R014.12`.
- **FR-017**: Moons and satellites of each planet. Rows: `CITY-PLANET-R001.9`.
- **FR-018**: Each new rollup has a wiring row and a served browser proof. Rows: `CITY-PLANET-R011.6`, `CITY-PLANET-R011.7`, `CITY-PLANET-R012.5`, `CITY-PLANET-R012.6`, `CITY-PLANET-R013.4`, `CITY-PLANET-R013.5`, `CITY-PLANET-R014.13`, `CITY-PLANET-R014.14`.
- **FR-019**: Terrain recipes are committed noise graphs, decoded and evaluated in scalar Rust inside `planet-engine` and verified against the reference library. Rows: `CITY-PLANET-R015`.
- **FR-020**: The ground is editable: shape operations on the density field rebuild only their bricks, collision walks the same field, undo and redo revoke and restore entries of an append-only log, persistence and deterministic replay go through the city data contract, and players merge under one total order. Admission, material yield, physics shapes and compaction complete it. Rows: `CITY-PLANET-R019.1`–`CITY-PLANET-R019.13`.
- **FR-021**: Planetary hydrology: one deterministic survey on the hexagon grid derives oceans, seas, rivers, lakes, springs and subsurface water from the density field, sea level and climate; an edit recomputes only the basins it touches; a bounded simulated window carries transient water near the player and hands it back to the survey without seams. Finer survey tiers and one authoritative water state serve play. Rows: `CITY-PLANET-R016.1`–`CITY-PLANET-R016.10`.
- **FR-022**: Planets of any size work through one derived brick tree, one key, exact positions, screen-error refinement, occlusion, bounded memory and bounded streaming. Rows: `CITY-PLANET-R020.1`–`CITY-PLANET-R020.11`.
- **FR-023**: One icosahedral hexagon grid carries biomes, the survey, claims, settlement tiles and the strategy map. Rows: `CITY-PLANET-R021.1`–`CITY-PLANET-R021.6`.
- **FR-024**: Geology shapes relief, landforms, strata, ore, lava, vents and craters. Rows: `CITY-PLANET-R022.1`–`CITY-PLANET-R022.9`.
- **FR-025**: Cave networks have entrances, dripstone, biomes and one underground query. Rows: `CITY-PLANET-R023.1`–`CITY-PLANET-R023.6`.
- **FR-026**: Snow, lake ice and sea ice follow the climate and the season. Rows: `CITY-PLANET-R024.1`–`CITY-PLANET-R024.6`.
- **FR-027**: The preview offers regional erosion and vertical air profiles. Rows: `CITY-PLANET-R017`, `CITY-PLANET-R018`.
- **FR-028**: Great rivers cross their continents. Rows: `CITY-PLANET-R016.11`.
- **FR-029**: Canyons cut deep into layered rock. Rows: `CITY-PLANET-R022.10`.
- **FR-030**: Some bodies carry rings that their gravity allows. Rows: `CITY-PLANET-R025`.
- **FR-031**: Hot-path proof: one density field carries the whole planet surface. Rows: `CITY-PLANET-R002.7`.
- **FR-032**: The kernel serves densities and no heights. Rows: `CITY-PLANET-R015.8`.
- **FR-033**: Weather is one moving state of the whole planet, with warm and cold fronts. Rows: `CITY-PLANET-R026`.
- **FR-034**: Earth events are explicit machines with phases, warnings and a setting per world. Rows: `CITY-PLANET-R027`.
- **FR-035**: Earthquakes start where the ground is under stress, and their waves run outward. Rows: `CITY-PLANET-R028`.
- **FR-036**: A quake under the sea raises a tsunami. Rows: `CITY-PLANET-R029`.
- **FR-037**: A volcano erupts with an ash column, lava and falling ash. Rows: `CITY-PLANET-R030`.
- **FR-038**: Rain and melting snow make rivers rise and flood low land. Rows: `CITY-PLANET-R031`.

## Success Criteria

- **SC-001**: The fixture catalog includes dwarf, Earth-sized and giant bodies with gravity, atmosphere and terrain descriptors appropriate to each type. Rows: `CITY-PLANET-R001.2`, `CITY-PLANET-R001.9`.
- **SC-002**: A 1:1 scale map of an Earth-sized world renders continuously from orbital view to surface without pop-in or LOD artifacts. Rows: `CITY-PLANET-R002.4`.
- **SC-003**: Colonies on dwarf worlds, terrestrial planets, and gas giant floating platforms all render with distinct visual identities appropriate to their scale and environment. Rows: `CITY-PLANET-R003.6`.
- **SC-004**: A full planetary-scale pan (one circumference) on a dwarf world completes without rendering artifacts, and on an Earth-sized world the continuous surface renders at playable frame rate. Rows: `CITY-PLANET-R002.3`. CITY-PERF owns the frame-rate budget.
- **SC-005**: A terraforming project on a dwarf world progresses visibly through the classification chain over decades of simulated time. Rows: `CITY-PLANET-R004.4`.
- **SC-006**: An orbital coastline, nearby shore, survey boundary, and walkable terrain agree at common body-fixed points. Detail changes with view scale and the same seed and recipe recreate the starting geography. Rows: `CITY-PLANET-R002.5`, `CITY-PLANET-R002.6`.
- **SC-007**: No seam wider than 2 percent of pixels appears on the coast-to-mountain biome route, and the final cell is alpine at or above 2500 m. Rows: `CITY-PLANET-R011.7`.
- **SC-008**: All 10 archetypes appear in 50 generated systems with gravity and pressure inside their bands. Rows: `CITY-PLANET-R012.2`, `CITY-PLANET-R012.6`.
- **SC-010**: Every committed noise graph matches the reference within 1e-4 of its range, and browser and Node densities are equal in bits. Rows: `CITY-PLANET-R015`.
- **SC-011**: A local edit is visible in at most 50 ms, a 1 km brush converges in at most 5 s, and after reload the edit log folds the same field. Rows: `CITY-PLANET-R019.2`, `CITY-PLANET-R019.5`, `CITY-PLANET-R019.6`.
- **SC-012**: Two clients editing one planet fold one total order and show the same field. Rows: `CITY-PLANET-R019.7`.
- **SC-009**: A 365-day year shows four seasons in order and the weather values change driving traction to 0.7 in rain and 0.4 in a storm. Rows: `CITY-PLANET-R013.1`, `CITY-PLANET-R014.12`.
- **SC-013**: Every river of a seeded planet reaches a lake or the ocean with width and depth from its discharge, a 1 km brush edit recomputes its basins in at most 5 s, a replay of the same seed and log is bit-identical, and the transient window conserves the planet's water volume across its handoff band. Rows: `CITY-PLANET-R016.2`, `CITY-PLANET-R016.3`, `CITY-PLANET-R016.5`, `CITY-PLANET-R016.6`, `CITY-PLANET-R016.8`.
- **SC-014**: A solid body of any radius from 1188 to 696340 km shows 1 cm ground at 2 m of height, and the brick count at that height differs by at most 20 percent between sizes. Rows: `CITY-PLANET-R020.1`, `CITY-PLANET-R020.11`.
- **SC-015**: Positions keep an error of at most 1 mm at every supported radius. Rows: `CITY-PLANET-R020.3`.
- **SC-016**: A local edit shows in at most 50 ms, a 1 km brush settles in view in at most 5 s and a 50 km brush in at most 10 s. Rows: `CITY-PLANET-R019.2`.
- **SC-017**: A channel 1 m deep reroutes a stream, and the regional outflow equals the global value within 1 percent. Rows: `CITY-PLANET-R016.9`.
- **SC-018**: An impact crater has the scaled diameter within 1 percent, and the erupted lava volume is kept within 1 percent. Rows: `CITY-PLANET-R022.5`, `CITY-PLANET-R022.7`.
- **SC-019**: Every cave entrance of 200 seeded systems has a walkable way to its first chamber. Rows: `CITY-PLANET-R023.2`.
- **SC-020**: Fallen snow equals stored plus melted water within 0.1 percent. Rows: `CITY-PLANET-R024.1`.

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

Owned: planetary generation (dwarf to gas giant, 1:1 scale), the density-field surface model and its editable layer, colonization (surface cities, floating platforms, dome networks), terraforming (atmosphere thickening, ice melting, green zone expansion), multi-colony sharing (resources, events, terrain), solar system generation, space view (orbital map), planet-to-surface transition, colony identity and persistence, atmospheric simulation for gas giants, a 15-biome map with procedural life and resources, ten planet archetypes, moons, seasons, and the local weather layer with its day clock and play effects.
CITY-PLANET owns the planetary weather model and publishes local conditions to CITY-WORLD and other gameplay consumers. CITY-RENDER owns the splat renderer, atmosphere, cloud and storm presentation. The city simulation, avatar controls, assets, governance, and host transport remain with their respective domains. Persistence of the edit log goes through the city data contract (CITY-SOURCE) and is stored by the backend the host injects.

## Planetary hydrology

Sea level splits the density field into wet and dry. One deterministic survey on the hexagon grid derives every ocean, sea, river, lake, spring and subsurface water body from the field, the sea level and the climate precipitation; an edit recomputes only the basins it touches; a bounded simulated window carries transient water near the player and hands it back to the survey without seams. CITY-WATER draws the water bodies this survey defines.

## Hydraulic terrain evolution

Upstream discharge and bed slope drive measurable incision and downstream deposition.

## Planetary atmosphere profiles

Each generated planet has an inspectable vertical atmospheric profile linked to its star.
