# CITY-SHIPBUILD — Modular ships, stations docking, drones, EVA and rovers

**Owner:** arbora-city. Owns the component catalog, modular assembly, ship classes, customization, ship physics, build save and load, ship interiors, docking, drones, EVA and the surface rover. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Modular spaceship assembly for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-RENDER-R001, CITY-PERF-R001, CITY-KIT-R014, CITY-INTERIORS-R001, CITY-AUDIO-R001, CITY-RUNTIME-R003, CITY-AVATAR-R001

## Outcome

Players assemble spaceships from nine component families at sockets, from a one-seat skiff to a kilometre-long capital ship, and read the stats that other systems use: thrust, mass, fuel, shields, cargo, crew, sensor range, cruise speed and maximum warp. Interiors generate from the hull and can be walked. Ships can be painted, saved, loaded and browsed. Seven role presets give a quick start. Ships dock at stations with velocity matching, launch drones, send crew out on EVA and, on a surface, a modular rover drives, mines and houses a crew. Everything renders in a mobile budget.

## User Scenarios & Testing

### User Story 1 - Browse and select components (Priority: P1)

A player opens the catalog, filters by family and adds parts to a ship.

**Acceptance Scenarios**:

1. **Given** the catalog is open, **When** the player browses, **Then** each part shows its name, family, stats and a 3D preview.
2. **Given** the player adds an engine, **When** it is placed, **Then** total thrust, mass and fuel update.
3. **Given** 50 or more parts, **When** the player filters by family, **Then** only that family shows.

### User Story 2 - Assemble a ship (Priority: P1)

A player attaches parts at the hull sockets.

**Acceptance Scenarios**:

1. **Given** 5 parts, **When** the player assembles, **Then** the engine is at the rear, the cockpit at the front and cargo bays at the sides.
2. **Given** 3 engines of 1000 N, **When** the ship is active, **Then** thrust is 3000 N.
3. **Given** a ship with thrust-to-weight under 1.2, **When** it tries to launch, **Then** it is refused with `INSUFFICIENT_THRUST`.
4. **Given** a ship with a cockpit, **When** the player enters, **Then** the view switches to the cockpit and controls are available.

### User Story 3 - Ship scale progression (Priority: P1)

Ships grow from scout to mothership with more engines, rooms and weapons.

**Acceptance Scenarios**:

1. **Given** a scout, **When** assembled, **Then** it is 5 to 15 m long with 1 to 3 engines and 1 cockpit.
2. **Given** a corvette, **When** assembled, **Then** it is 50 to 100 m long with a living quarter.
3. **Given** a mothership, **When** assembled, **Then** it is 1000 to 5000 m long with 3 to 5 cockpits and a command centre.

### User Story 4 - Customize a ship (Priority: P2)

A player paints and marks the hull and adds antennas.

**Acceptance Scenarios**:

1. **Given** the paint menu, **When** the player picks a colour, **Then** the hull changes at once from 20 or more colours.
2. **Given** an antenna, **When** added, **Then** scan strength rises per 2 antennas to a maximum of 3.

### User Story 5 - Fly by the numbers (Priority: P2)

Thrust, fuel, shields and cargo decide how a ship flies.

**Acceptance Scenarios**:

1. **Given** 3000 N and 1000 kg, **When** the ship accelerates, **Then** acceleration is 3.0 m/s2 with no pop.
2. **Given** 500 fuel units, **When** the ship cruises 1000 km, **Then** 400 remain.
3. **Given** 200 shield units, **When** 50 damage lands, **Then** 150 remain and a hit effect plays.
4. **Given** a full cargo load, **When** the ship turns, **Then** the radius is 20% larger.

### User Story 6 - Save, load and browse builds (Priority: P2)

A player saves a build, loads it and browses saved builds with thumbnails.

**Acceptance Scenarios**:

1. **Given** a build, **When** saved, **Then** it appears in the catalog with name, class and thumbnail.
2. **Given** a saved build, **When** loaded, **Then** the ship assembles with the same parts and paint.

### User Story 7 - Walk through the ship (Priority: P2)

Interiors generate from the hull and render in budget on a phone.

**Acceptance Scenarios**:

1. **Given** a corvette, **When** it generates, **Then** corridors join the cockpit to the living quarter and medical bay.
2. **Given** a mothership, **When** the player walks from cockpit to cargo bay, **Then** the walk takes 30 to 60 s through 3 to 5 rooms with no loading screen.
3. **Given** a scout, **When** drawn, **Then** it uses at most 5000 triangles and 12 draw calls.

### User Story 8 - Pick a preset and dock (Priority: P1)

A player starts from a role preset and docks at a station.

**Acceptance Scenarios**:

1. **Given** the freighter preset, **When** assembled, **Then** its mass is 20 to 200 tonnes with 50 to 500 cargo slots.
2. **Given** a ship at 0.4 m/s with 0.2 m offset, **When** it reaches the port, **Then** it soft-captures and hard-docks.
3. **Given** a ship at 0.6 m/s, **When** it reaches the port, **Then** it bounces with `DOCK_TOO_FAST`.

### User Story 9 - Drones, EVA and rovers (Priority: P2)

A player launches a mining drone, steps out on EVA and drives a rover.

**Acceptance Scenarios**:

1. **Given** a mining drone at a body, **When** it works, **Then** it extracts 2 kg of ore per second.
2. **Given** a suit with 480 oxygen units, **When** 8 hours pass, **Then** the warning fires at 20% and the tank empties at 8 hours.
3. **Given** a rover with a mining arm, **When** a deposit is within 3 m, **Then** it extracts 1 kg per second.

### Edge Cases

- A component larger than its socket class is refused with `COMPONENT_MISMATCH`.
- An over-thrusted ship takes 10% hull damage on launch until thrust is reduced.
- A ship with no cockpit cannot launch (`NO_COCKPIT`).
- Scrapping a ship with occupants is refused (`SHIP_OCCUPIED`).
- A ninth drone on one ship or a 65th in the world is refused (`DRONE_CAP`).
- The airlock outer and inner doors never open together.

## Requirements

- **FR-001**: Nine component families with stats, previews and sockets. Rows: `CITY-SHIPBUILD-R001`, `CITY-SHIPBUILD-R001.1`–`CITY-SHIPBUILD-R001.9`.
- **FR-002**: Parts attach at sockets, add up, stay in structural limits and gate launch. Rows: `CITY-SHIPBUILD-R002`, `CITY-SHIPBUILD-R002.1`–`CITY-SHIPBUILD-R002.4`.
- **FR-003**: Four size classes from scout to mothership. Rows: `CITY-SHIPBUILD-R003`, `CITY-SHIPBUILD-R003.1`–`CITY-SHIPBUILD-R003.4`.
- **FR-004**: Paint, markings, antennas and attached parts. Rows: `CITY-SHIPBUILD-R004`, `CITY-SHIPBUILD-R004.1`–`CITY-SHIPBUILD-R004.4`.
- **FR-005**: Arcade ship physics from component stats. Rows: `CITY-SHIPBUILD-R005`, `CITY-SHIPBUILD-R005.1`–`CITY-SHIPBUILD-R005.4`.
- **FR-006**: Build save, load, browse and edit. Rows: `CITY-SHIPBUILD-R006`, `CITY-SHIPBUILD-R006.1`–`CITY-SHIPBUILD-R006.4`.
- **FR-007**: Ship interior generation from the hull. Rows: `CITY-SHIPBUILD-R007`, `CITY-SHIPBUILD-R007.1`–`CITY-SHIPBUILD-R007.4`.
- **FR-008**: Mobile geometry, shader and draw-call budgets. Rows: `CITY-SHIPBUILD-R008`, `CITY-SHIPBUILD-R008.1`–`CITY-SHIPBUILD-R008.3`.
- **FR-009**: Seven role presets and the one stats record. Rows: `CITY-SHIPBUILD-R009`, `CITY-SHIPBUILD-R009.1`–`CITY-SHIPBUILD-R009.8`.
- **FR-010**: Docking. Rows: `CITY-SHIPBUILD-R010`, `CITY-SHIPBUILD-R010.1`–`CITY-SHIPBUILD-R010.3`.
- **FR-011**: Drones. Rows: `CITY-SHIPBUILD-R011`, `CITY-SHIPBUILD-R011.1`–`CITY-SHIPBUILD-R011.3`.
- **FR-012**: EVA suit and airlock. Rows: `CITY-SHIPBUILD-R012`, `CITY-SHIPBUILD-R012.1`–`CITY-SHIPBUILD-R012.3`.
- **FR-013**: Surface rover. Rows: `CITY-SHIPBUILD-R013`, `CITY-SHIPBUILD-R013.1`–`CITY-SHIPBUILD-R013.4`.
- **FR-014**: Everything wired and proven in the served page. Rows: `CITY-SHIPBUILD-R014`, `CITY-SHIPBUILD-R014.1`–`CITY-SHIPBUILD-R014.2`.

## Success Criteria

- **SC-001**: A full catalog of 9 families assembles into ships whose physics derive from the parts. Rows: `CITY-SHIPBUILD-R001.1`–`CITY-SHIPBUILD-R002.4`, `CITY-SHIPBUILD-R005.1`–`CITY-SHIPBUILD-R005.4`.
- **SC-002**: Ships range from scout to mothership with generated interiors that can be walked without a load. Rows: `CITY-SHIPBUILD-R003.1`–`CITY-SHIPBUILD-R003.4`, `CITY-SHIPBUILD-R007.1`–`CITY-SHIPBUILD-R007.4`.
- **SC-003**: Customization, build save and load, and mobile budgets hold. Rows: `CITY-SHIPBUILD-R004.1`–`CITY-SHIPBUILD-R004.4`, `CITY-SHIPBUILD-R006.1`–`CITY-SHIPBUILD-R006.4`, `CITY-SHIPBUILD-R008.1`–`CITY-SHIPBUILD-R008.3`.
- **SC-004**: Every preset assembles inside its mass, cargo and crew ranges and publishes one stats record. Rows: `CITY-SHIPBUILD-R009.1`–`CITY-SHIPBUILD-R009.8`.
- **SC-005**: A ship docks inside the 0.5 m/s window and drones, EVA and rovers obey their caps and rates. Rows: `CITY-SHIPBUILD-R010.1`–`CITY-SHIPBUILD-R013.4`.

## Assumptions

- Assembly uses predefined sockets on the hull; the player does not place parts freely. Freeform construction pieces belong to the crafting domain.
- Ship physics are arcade: thrust, fuel and shields derive from component stats, with no rigid-body simulation.
- Interiors generate automatically from the hull; the player does not lay out rooms.
- Ship models come from the asset kit (CITY-KIT-R014.6) and kit scripts, with no hand-made models.
- Mobile target: scout at most 5000 triangles, mothership at most 50000 with distance levels, at most 12 draw calls per ship.
- Weapon and combat-drone rows hold data only (damage and rate); the harm action itself belongs to CITY-COMBAT.
- Role presets are play content and need no ecosystem analogy.

## Why a new spec

The vision calls for buildable ships from small to massive, walkable inside and flyable between worlds. No other spec owns the parts, sockets, stats record, interiors or the docking, drone, EVA and rover play around them. This spec adds them and gives every other module one stats record to read.

## Scope and interfaces

- Owns the component catalog, assembly, size classes, role presets and the `ShipStats` record.
- Owns customization, ship physics, build save and load, and ship interior generation.
- Owns docking, drones, the EVA suit and airlock, and the surface rover.
- Does not own frames, boarding, journeys, launch or landing (CITY-MULTISCALE) or interstellar travel (CITY-WARP).
- Does not own vehicle physics of road vehicles (CITY-DRIVING) or avatar physics (CITY-AVATAR).
- Does not own combat rules (CITY-COMBAT) or crafting and inventory (CITY-CRAFT).
- Does not own mining formulas (CITY-EXPLORE-R005), which drones and rovers call.
