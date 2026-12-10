# CITY-WATER — Water surfaces, underwater view and swimming

CITY-PLANET owns drainage, flood extents and water levels. This spec owns visible surface effects, the underwater view, their [rendering tiers](../../docs/vision-reconciliation.md#streets-assets-and-progression), and the play rules for swimming and floating.

**Owner:** arbora-city. Coordinates water surface rendering, wave simulation, caustics, reflections, shore effects and swimming. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Water rendering and swimming for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-RENDER-R001, CITY-RENDER-R002.4, CITY-PERF-R010.1, CITY-PLANET-R002.5, CITY-PLANET-R002.6, CITY-AUDIO-R001, CITY-KIT-R001

## Outcome

All water bodies on generated planets render as one node material with per-body parameters, on both graphics backends. Oceans, lakes, rivers and waterfalls share it. The surface uses 4 wind-driven Gerstner waves, Fresnel reflection, sun glint, depth colour, foam and tide. Rivers follow the planet drainage with a visible current and end in deltas. Under water, baked caustics, a visibility table and a bright surface window show depth. Water reflects the single environment probe and bends submerged objects on the mid and high tiers. The water pass costs at most 0.8 ms on the reference touch profile. Play rules give zones, buoyancy, drag, breath and drowning that read the same surface the shader draws.

## User Scenarios & Testing

### User Story 1 - Ocean rendering at planet scale (Priority: P1)

A player views a planet from orbit and from the beach. The ocean has waves, reflections and colour that follow depth and wind.

**Acceptance Scenarios**:

1. **Given** a planet with 60 percent water, **When** viewed from orbit, **Then** the ocean is one continuous surface with subtle waves, deep blue that turns teal in the shallows, and a sun glint.
2. **Given** a planet with water, **When** viewed from the surface, **Then** the ocean reaches the horizon and the haze matches the planet atmosphere.
3. **Given** the wind rises from factor 1 to 3, **When** waves respond, **Then** wave height grows from 0.5 m to 1.5 m to 3 m and the wave direction matches the wind.
4. **Given** no wind, **When** the player looks at the water, **Then** only ripples show and reflections are mirror-clear.

### User Story 2 - Rivers and lakes along the terrain (Priority: P1)

A player follows a river from the hills to the sea and visits lakes in warm and cold climates.

**Acceptance Scenarios**:

1. **Given** a generated planet, **When** rivers render, **Then** they follow valleys from high ground to a lake or the sea with width that grows with flow.
2. **Given** a river in a canyon, **When** the width halves, **Then** the current speed doubles and flow lines show it.
3. **Given** a river mouth, **When** the river enters the sea, **Then** it fans into 2 to 5 channels with a visible fresh and salt water boundary.
4. **Given** a lake, **When** the mean temperature stays under -2 C, **Then** the lake renders as opaque ice. A dry basin shows its bed.

### User Story 3 - Caustics and the underwater view (Priority: P2)

A player dives and sees light patterns on the sea floor, colour that deepens, and a bright window above.

**Acceptance Scenarios**:

1. **Given** water shallower than 10 m, **When** the player looks at the floor, **Then** caustic patterns move with the sun and wind.
2. **Given** clear water, **When** the player looks 100 m ahead, **Then** visibility is 10 percent and the colour is deep blue.
3. **Given** the player below the surface, **When** the player looks up, **Then** a bright window with wave distortion shows.
4. **Given** a waterfall, **When** water strikes the pool, **Then** splash particles, mist and doubled caustics show.

### User Story 4 - Reflection and refraction (Priority: P2)

A player sees buildings and clouds in calm water, and a broken image in a rough sea.

**Acceptance Scenarios**:

1. **Given** calm water near a building, **When** viewed at an angle, **Then** the building appears in the water with little distortion.
2. **Given** a rough sea, **When** viewed at the same angle, **Then** the reflection breaks into wave facets.
3. **Given** a pole at the waterline, **When** viewed on the high tier, **Then** the pole appears bent at the surface.

### User Story 5 - Shore and tide (Priority: P2)

A player watches waves break, foam run up the beach and the tide move the shoreline.

**Acceptance Scenarios**:

1. **Given** waves reaching depth under 2 m, **When** they break, **Then** foam spreads up to 1 m up the beach and fades over 5 s.
2. **Given** a body with a moon, **When** the clock runs, **Then** the shoreline moves with a tide that has the moon orbital period.
3. **Given** a cliff, **When** waves strike its base, **Then** spray and splash marks show.

### User Story 6 - Water on a phone (Priority: P2)

A player on a phone sees a lake district and a long river without a drop in frame rate.

**Acceptance Scenarios**:

1. **Given** the reference touch profile and 120 lakes in view, **When** water renders, **Then** the pass costs at most 0.8 ms and makes at most 4 draw calls.
2. **Given** the low tier, **When** water renders, **Then** refraction, building reflections and caustics are off and the water still reads as water.

### User Story 7 - Swim, float and drown (Priority: P3)

A player swims, floats a crate and surfaces for air before drowning.

**Acceptance Scenarios**:

1. **Given** the player in water of depth 4, **When** a tick passes, **Then** breath falls by 2.
2. **Given** breath at 0, **When** a tick passes, **Then** drowning damage grows by the depth.
3. **Given** a crate of density 500 kg/m3, **When** it enters water, **Then** it floats and rides the waves.

### Edge Cases

- **Drying lake**: a lake dries when its water level reaches the bed, and the bed shows.
- **Sea level change**: a global sea level change moves every coastline at once.
- **Underwater structures**: structures placed under water render with the underwater fog and caustics.
- **Many water bodies**: a planet with 100 or more lakes in range draws them in one instanced call.
- **No atmosphere**: an airless body renders no ocean and no tide without a moon.

## Requirements

- **FR-001**: Wind-driven Gerstner waves with distance bands. Rows: `CITY-WATER-R001.1`, `CITY-WATER-R001.2`.
- **FR-002**: Ocean colour, glint and horizon at planet scale. Rows: `CITY-WATER-R002.1`, `CITY-WATER-R002.2`.
- **FR-003**: Rivers, current, deltas and lakes. Rows: `CITY-WATER-R003.1`, `CITY-WATER-R003.2`, `CITY-WATER-R003.3`, `CITY-WATER-R003.4`.
- **FR-004**: Foam, tide and cliff spray. Rows: `CITY-WATER-R004.1`, `CITY-WATER-R004.2`, `CITY-WATER-R004.3`.
- **FR-005**: Caustics, underwater visibility, the surface window and waterfalls. Rows: `CITY-WATER-R005.1`, `CITY-WATER-R005.2`, `CITY-WATER-R005.3`, `CITY-WATER-R005.4`.
- **FR-006**: Reflection and refraction. Rows: `CITY-WATER-R006.1`, `CITY-WATER-R006.2`.
- **FR-007**: Pass budget, tier features and lake instancing. Rows: `CITY-WATER-R007.1`, `CITY-WATER-R007.2`, `CITY-WATER-R007.3`.
- **FR-008**: Zones, buoyancy, drag, breath and drowning. Rows: `CITY-WATER-R008.1`, `CITY-WATER-R008.2`, `CITY-WATER-R008.3`.
- **FR-009**: Each rollup has a wiring row and a served browser proof. Rows: `CITY-WATER-R001.3`, `CITY-WATER-R001.4`, `CITY-WATER-R002.3`, `CITY-WATER-R002.4`, `CITY-WATER-R003.5`, `CITY-WATER-R003.6`, `CITY-WATER-R004.4`, `CITY-WATER-R004.5`, `CITY-WATER-R005.5`, `CITY-WATER-R005.6`, `CITY-WATER-R006.3`, `CITY-WATER-R006.4`, `CITY-WATER-R007.4`, `CITY-WATER-R007.5`, `CITY-WATER-R008.4`, `CITY-WATER-R008.5`.

## Success Criteria

- **SC-001**: Wave height reads 0.02, 0.5, 1.5 and 3.0 m at wind factors 0 to 3 within 0.05 m, and CPU and GPU heights agree within 0.02 m. Rows: `CITY-WATER-R001.1`, `CITY-WATER-R001.4`.
- **SC-002**: A river followed from the hills widens, shows a delta of 2 to 5 channels and leaves no gap at a tile edge. Rows: `CITY-WATER-R003.1`, `CITY-WATER-R003.6`.
- **SC-003**: Underwater visibility reads 50, 10 and 2 percent at 50, 100 and 200 m of view distance. Rows: `CITY-WATER-R005.2`, `CITY-WATER-R005.6`.
- **SC-004**: The water pass stays at or under 0.8 ms with at most 4 draw calls on the reference touch profile with 120 lakes. Rows: `CITY-WATER-R007.1`, `CITY-WATER-R007.5`.
- **SC-005**: Breath falls by 0.5 times the zone depth per tick and recovers 5 per tick on land. Rows: `CITY-WATER-R008.3`, `CITY-WATER-R008.5`.

## Assumptions

- Water is one node material of `CITY-RENDER-R001.2` that compiles for the WebGPU and WebGL2 backends. No raw shader source is used.
- Caustics are a pre-baked tileable texture projected onto the floor. No real-time caustic simulation runs.
- Reflections sample the one environment probe of `CITY-RENDER-R005.4`. No planar or screen-space reflection is added.
- River flow is a 1-D flow along the river path, not a 2-D fluid.
- The tide is one sine wave of the world clock with the period of the first moon.
- The mobile target is the iPhone 14 and Galaxy S20 class touch profile of `CITY-PERF-R010.1`.

## Why a new spec

The search `git grep -n "water\|ocean\|river\|tide\|caustic" -- specs` found `CITY-PLANET-R002.6` (water appearance from one elevation and sea level), `CITY-PLANET-R002.5` (drainage) and `CITY-RENDER-R002.4` (one water surface with waves and foam). None owns river and lake bodies, the tide, caustics, the underwater view, reflection and refraction rules, the water budget or the swimming rules. This spec extends those rows and does not replace them. Planets without a water layer render as dry spheres with a flat blue colour, which contradicts the vision of coasts and river deltas.

## Scope and interfaces

Owned: the wave set, ocean, river, lake and waterfall rendering, shore effects and tide, the underwater view and caustics, water reflection and refraction, the water budget, and the swimming, buoyancy and drowning rules. Not owned: drainage, lake basins and sea level (`CITY-PLANET`), the probe and the pass timers (`CITY-RENDER`, `CITY-PERF`), the particle batch (`CITY-RENDER-R009`), water sounds (`CITY-AUDIO`) and the boat physics (`CITY-RENDER-R002.4`).
