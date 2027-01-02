# CITY-RENDER — Rendering: two GPU backends, node materials, sky, weather, water, night lights and photo mode

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City rendering
Part: city.engine — City engine
Depends-on: CITY-RUNTIME-R001.5, CITY-KIT-R001

## Outcome

The city renders through one renderer on the WebGPU backend, or on the WebGL2 backend where WebGPU is absent, and both are tested. Every material is one node description that compiles for either backend. The sky, the sun and the street lights follow the clock. The city scenery mode schedules rain and fog by seed. Planetary weather uses the active world weather snapshot across all view scales. One water surface carries waves and shoreline foam. A viewer can stop the city and save a photo.

## User Scenarios & Testing

### User Story 1 - The city renders on any capable device (Priority: P1)

A viewer opens the city on a device with WebGPU, and another on a device with only WebGL2. Both see the same city.

**Acceptance Scenarios**:

1. **Given** a WebGPU device, **When** the city mounts, **Then** `getPerf().backend` is `webgpu`.
2. **Given** a device without WebGPU, **When** the city mounts, **Then** the backend is `webgl2` and each reference camera differs by under 2% of pixels.

### User Story 2 - The city has a day, weather and a sea (Priority: P2)

A viewer watches the city through dawn, a rain shower and nightfall, with waves breaking on the coast.

**Acceptance Scenarios**:

1. **Given** the clock at 21:00, **When** the viewer looks at a street, **Then** the lamps are lit.
2. **Given** a seed, **When** two cities run with it, **Then** both show the same weather sequence.

### User Story 3 - A viewer takes a photo (Priority: P3)

A viewer pauses the city, frames a view and saves it.

**Acceptance Scenarios**:

1. **Given** photo mode, **When** the viewer captures at scale 2, **Then** one PNG downloads with its long side at most 4096 px.

### User Story 5 - The scene has lights, shadows, fog and a finished image (Priority: P2)

A viewer sees street lamps switch on at dusk, shadows lengthen toward evening, fog roll in at dawn and a tone-mapped, graded image with bloom around the lamps. A phone shows the same scene with fewer effects.

**Acceptance Scenarios**:

1. **Given** the clock at dusk, **When** the viewer looks at a street, **Then** the sky, lamps, shadows and fog agree with the time and the weather.
2. **Given** a low-tier phone, **When** the same street renders, **Then** the pipeline runs 2 passes (tone mapping and FXAA) and holds its pass budget.
3. **Given** a camera that moves from 10 m to 800 m, **When** buildings change level, **Then** no frame between levels differs by more than 3 percent of pixels.

### Edge Cases

- A forced backend that the device lacks refuses `BACKEND_UNAVAILABLE` and mounts the schematic.
- A device with no GPU context mounts the 2D schematic through `RenderHostMachine`.
- A demo photo always carries the `DEMO` badge.
- Weather never reacts to platform data.
- The camera stands inside a cloud, a cave or smoke: the march starts at the camera and the depth order holds. Rows: `CITY-RENDER-R004.9`, `CITY-RENDER-R020.3`.
- A planet has no air: the sky is the space sky by day too, and no scattering pass runs. Rows: `CITY-RENDER-R004.5`.
- The device loses its context during a descent: the view makes a new device, and the bricks load again from the cache. Rows: `CITY-RENDER-R019.6`.

### User Story 4 - Descend through a living atmosphere

The player sees a lit atmospheric rim and cloud systems from orbit, giant towers and shadows during descent, and local wind, rain and lightning at street level. The ground itself is a density-field planet drawn as Gaussian splats, requiring a compute device; without it the player keeps the non-planet views and is handed the planet in the understory app. The renderer follows the same weather data as the forecast. The player's reduced-flash and graphics settings change the presentation while preserving storm readability.

### User Story 6 - Explore a dark cave with a lamp (Priority: P2)

A player goes under the ground. Without a lamp it is dark. A lamp, a crystal wall or an opening lights the room with bounce light.

**Acceptance Scenarios**:

1. **Given** a closed chamber and no lamp, **When** the eyes adapt, **Then** the room stays black.
2. **Given** a lamp and a red wall, **When** the player turns to the wall, **Then** the other side of the room turns slightly red.
3. **Given** a chamber with an opening, **When** the sun stands over it, **Then** light falls in through the air.

### User Story 7 - Look up at the sky of space (Priority: P2)

A player on a moon sees the ringed planet, the stars of the catalog and an eclipse at the time that the orbits give.

**Acceptance Scenarios**:

1. **Given** a ringed giant above the horizon, **When** its rings cross the sun, **Then** their shadow falls on the clouds of the planet.
2. **Given** the clock at a new moon in line, **When** the moon covers the sun, **Then** the ground darkens and stars appear.

### User Story 8 - See the whole planet without a border (Priority: P1)

A player climbs from a hill to orbit. The ground, the horizon, the fog in the valley and the smoke of a chimney belong to one picture.

**Acceptance Scenarios**:

1. **Given** a hill over a coast, **When** the camera climbs to orbit, **Then** no line shows where the far field starts.
2. **Given** fog in a valley, **When** the camera flies through it, **Then** ground, trees and water fade in the fog by depth.

### User Story 9 - Dig and see the inside (Priority: P2)

A player digs a shaft and looks at its walls from close up.

**Acceptance Scenarios**:

1. **Given** a shaft through soil and rock, **When** the player looks at a corner, **Then** each layer meets on both walls.
2. **Given** a broken brick wall, **When** the player looks at the break, **Then** brick and mortar show inside and no picture is stretched over it.

### User Story 10 - The renderer names its implementation by measurement (Priority: P2)

A maintainer weighs a candidate renderer and a candidate atmosphere against the first party on the bench scenes.

**Acceptance Scenarios**:

1. **Given** the planet bench scene, **When** the splat trial runs with and without the candidate flag, **Then** both renderers record draw calls, VRAM and frame share, and the verdict names the implementation.
2. **Given** one planet profile with air, **When** the atmosphere trial runs, **Then** the four tables and the cloud pass are measured against the design values, and the verdict names the implementation.

## Requirements

- **FR-001**: One renderer chooses its backend once at startup, and every material is a node material. Rows: `CITY-RENDER-R001.1`, `CITY-RENDER-R001.2`, `CITY-RENDER-R001.3`.
- **FR-002**: Sky, light cycle, weather, water and night lights follow the clock and the seed. Rows: `CITY-RENDER-R002.1`, `CITY-RENDER-R002.2`, `CITY-RENDER-R002.3`, `CITY-RENDER-R002.4`, `CITY-RENDER-R002.5`, `CITY-RENDER-R002.6`.
- **FR-003**: Photo mode is an explicit machine that saves a PNG. Rows: `CITY-RENDER-R003.1`, `CITY-RENDER-R003.2`, `CITY-RENDER-R003.3`.
- **FR-004**: Each rollup has a served browser proof on both backends. Rows: `CITY-RENDER-R001.4`, `CITY-RENDER-R002.7`, `CITY-RENDER-R003.4`.

- **FR-005**: Continuous planetary sky, cloud volumes and storm presentation. Scattering tables, twilight, marched clouds, their light, shadows and rain shafts serve every planet with air. Rows: `CITY-RENDER-R004.1`–`CITY-RENDER-R004.12`.
- **FR-006**: The light registry, sky state, fog, reflections, ambient occlusion and debris follow the clock and the weather. Rows: `CITY-RENDER-R005.1`–`CITY-RENDER-R005.6`.
- **FR-007**: Cascaded shadows with explicit casters and receivers. Rows: `CITY-RENDER-R006.1`–`CITY-RENDER-R006.3`.
- **FR-008**: One ordered post-processing pipeline with a tier gate. Rows: `CITY-RENDER-R007.1`–`CITY-RENDER-R007.9`.
- **FR-009**: Level of detail with hysteresis and fades. Rows: `CITY-RENDER-R008.1`–`CITY-RENDER-R008.3`.
- **FR-010**: One batched particle system. Rows: `CITY-RENDER-R009.1`–`CITY-RENDER-R009.4`.
- **FR-011**: Wind and seasonal visuals read the planet outputs. Rows: `CITY-RENDER-R010.1`, `CITY-RENDER-R010.2`.
- **FR-012**: Each new rollup has a wiring row and a served browser proof. Rows: `CITY-RENDER-R005.7`, `CITY-RENDER-R005.8`, `CITY-RENDER-R006.4`, `CITY-RENDER-R006.5`, `CITY-RENDER-R007.10`, `CITY-RENDER-R007.11`, `CITY-RENDER-R008.4`, `CITY-RENDER-R008.5`, `CITY-RENDER-R009.5`, `CITY-RENDER-R009.6`, `CITY-RENDER-R010.3`, `CITY-RENDER-R010.4`.
- **FR-014**: Meshlet cluster culling trims large static meshes on WebGPU once it proves its gain. Rows: `CITY-RENDER-R012`.
- **FR-015**: The ground of a solid planet draws as Gaussian splats of the density field with a physical atmosphere, day cycle, upscaler and a WebGPU gate. Rows: `CITY-RENDER-R019.1`–`CITY-RENDER-R019.6`.
- **FR-016**: The far planet and all volumes are marched and meet the splats without a border. Rows: `CITY-RENDER-R020.1`–`CITY-RENDER-R020.5`.
- **FR-017**: Light under the ground comes only from openings, lamps and glowing things. Rows: `CITY-RENDER-R021.1`–`CITY-RENDER-R021.5`.
- **FR-018**: Stars, moons, rings and eclipses follow the catalog and the orbits. Rows: `CITY-RENDER-R022.1`–`CITY-RENDER-R022.6`.
- **FR-019**: Entry shows heat, shock and thickening air around the ship. Rows: `CITY-RENDER-R023`.
- **FR-020**: The ground shows no repeated picture at any height. Rows: `CITY-RENDER-R024`.
- **FR-021**: A cut, dug or broken surface shows what is inside the body. Rows: `CITY-RENDER-R025`.
- **FR-022**: A candidate renderer or atmosphere implementation is adopted only by a recorded trial. Rows: `CITY-RENDER-R028`, `CITY-RENDER-R029`.
- **FR-023**: Light follows from the place on the planet and the time. Rows: `CITY-RENDER-R032`.

## Success Criteria

- **SC-001**: Under 2% differing pixels between backends at each reference camera. Rows: `CITY-RENDER-R001.4`.
- **SC-002**: Zero raw shader materials in `src/engine/`. Rows: `CITY-RENDER-R001.2`.
- **SC-003**: CPU and GPU wave heights agree within 0.02 m. Rows: `CITY-RENDER-R002.4`.
- **SC-004**: The effect chain holds 2 passes on the low tier, 5 on the mid tier and 8 on the high tier inside the pass budgets. Rows: `CITY-RENDER-R007.1`, `CITY-RENDER-R007.11`.
- **SC-005**: Particle draw calls never exceed the number of particle types, and the live count stays under the tier cap. Rows: `CITY-RENDER-R009.3`, `CITY-RENDER-R009.6`.
- **SC-006**: The splat planet draws from orbit to street with no tile grid, and without WebGPU the hand-off panel appears. Rows: `CITY-RENDER-R019`, `CITY-RENDER-R019.6`.
- **SC-007**: A climb from a hill to orbit shows no seam between the splats and the far field. Rows: `CITY-RENDER-R020.2`, `CITY-RENDER-R020.5`.
- **SC-008**: A descent through a storm keeps clouds, shadows, rain and light in agreement and within the cloud share of the frame. Rows: `CITY-RENDER-R004.9`, `CITY-RENDER-R004.12`.
- **SC-009**: A closed cave without a lamp is black, and a lamp lights it with one bounce. Rows: `CITY-RENDER-R021.1`, `CITY-RENDER-R021.2`.
- **SC-010**: An eclipse covers the share of the sun that the two orbits give. Rows: `CITY-RENDER-R022.4`.
- **SC-011**: The walls of a dug shaft show the same layers at every corner and use no texture memory. Rows: `CITY-RENDER-R025.1`, `CITY-RENDER-R025.5`.
- **SC-012**: Every adopted upstream renderer implementation carries measured numbers in `specs/arch/research.md`. Rows: `CITY-RENDER-R028`, `CITY-RENDER-R029`.

## Assumptions

- The pinned `three` release ships `three/webgpu`, the node material classes, the sky mesh and the tiled lighting node.
- The CI browser runs WebGPU on a software adapter; frame time is measured only on the GPU runner (`CITY-PERF-R010.6`).

## Why a new spec

The search `git grep -n "renderer\|WebGPU\|sky\|weather\|water\|photo" -- specs` found `CITY-PERF-R006` (baked lighting and shadow tiers) and `CITY-PACKAGE-R001.4` (the 2D fallback on a failed context). Neither owns backend selection, materials, sky, the light cycle, weather, water, night lights or photo mode. In overstory, `OVERSTORY-CITY-R009` (day and night) and `OVERSTORY-CITY-R041` (the WebGPU renderer among generated assets) state these goals; the supersede table in the `CITY-PACKAGE` plan maps them here.

## Scope and interfaces

Owned: the backend choice, the renderer construction, node materials, sky, light cycle, weather, water, night lights, photo mode, the light registry, fog, reflections, ambient occlusion, debris, shadows, the post-processing pipeline, level of detail, particles, and wind and season visuals. Not owned: frame-time budgets, shadows and tiers (`CITY-PERF`), the render thread (`CITY-RUNTIME`), asset meshes (`CITY-KIT`).

## First Settlement scenery

Given a claimed planet, the mayor can inspect the same district from orbit, the street and city hall.
Daylight must show the direction of the sun. After dark, lighting must mark roads and occupied buildings.
The mayor can hide the interface for a photograph and restore it without changing the simulation.

## Cosmic sky

From a planet to a galaxy, the sky shows luminous clouds, dark dust and a faint false-colour microwave background. This is an artistic field, not measured survey data.

## Climate architecture

Regional house forms and materials vary with latitude, elevation, humidity and local coast exposure.

## Settlement waterways

A local river, sandy lake margins, a bridge and shoreline destinations belong to the same walking and rendering coordinates.

## Street life

Traffic follows lanes, residents visit places and commissioned buildings rise on their lots.

## Local seasons and weather

Sky, visibility, precipitation, light and foliage change with the calendar.
