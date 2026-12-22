# CITY-MULTISCALE — Frames, travel and launch across seven scales

This domain owns frame and travel transitions, in-system flight, launch, orbit, transfer and landing. CITY-SHIPBUILD owns assembly and the compartment graph, CITY-WARP owns interstellar travel and its effects, and CITY-PLANET owns same-body zoom. [The game design decisions](../../docs/vision-reconciliation.md) define physical scale, the active simulation envelope and handoff acceptance.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City multi-scale universe
Part: city.game — Open-ended game
Depends-on: CITY-PLANET-R007, CITY-PLANET-R008, CITY-RENDER-R001, CITY-TRAFFIC-R001, CITY-AVATAR-R001, CITY-AVATAR-R009, CITY-KIT-R001, CITY-SHIPBUILD-R009, CITY-RUNTIME-R001

## Outcome

The game renders and simulates a continuous universe from the galaxy down to a room, on a true 1:1 scale where the numbers mean what they say. A player boards a ship that carries its occupants in its own frame, launches from a surface with fuel set by the rocket equation, flies a scheduled transfer at a chosen time compression, and lands within 50 m of a chosen site, with no loading screen and no identity change. Frame handoffs concern travel, boarding and relocation; zooming on one body is camera navigation under CITY-PLANET-R008.

## User Scenarios & Testing

### User Story 1 - Board a ship and move with it (Priority: P1)

A player steps through a ship hatch and stays on the deck as the ship moves, then steps out at the destination.

**Acceptance Scenarios**:

1. **Given** a ship moving at 100 m/s, **When** the player stands on its deck for 10 s, **Then** the player has moved 1000 m in the world and stays at the same deck position.
2. **Given** a hatch, **When** the player walks through it, **Then** the avatar changes frame in one tick and world position changes by under 1 cm.
3. **Given** a saved ship with occupants, **When** the save loads, **Then** the ship and occupants return at the same place.

### User Story 2 - Fly between planets at true scale (Priority: P1)

A player launches from a planet, flies a transfer to another and lands, with time compression making long distances playable.

**Acceptance Scenarios**:

1. **Given** a ship with speed S km/s, **When** the player travels from planet A to planet B, **Then** travel time is distance over S and the destination grows in the viewport with no loading screen.
2. **Given** 1x, 10x, 100x and 1000x compression, **When** the player switches, **Then** the journey clock scales, frame time stays at or under 16.7 ms and physics is unchanged.
3. **Given** a ship over a site, **When** it lands inside the limits, **Then** it touches down within 50 m with vertical speed under 3 m/s and keeps its identity.

### User Story 3 - Zoom from galaxy to room (Priority: P2)

A player moves the camera from the galaxy to a room interior in one continuous motion.

**Acceptance Scenarios**:

1. **Given** the galaxy map, **When** the player zooms in, **Then** stars become a system, a planet, a city, a building and a room with no gap.
2. **Given** any zoom level, **When** the camera moves, **Then** frame time stays within budget on the reference device.
3. **Given** a planet with gravity from 0.62 to 24.79 m/s2, **When** the player jumps, **Then** the height follows gravity and is always positive.

### User Story 4 - Render every scale in budget (Priority: P1)

The same renderer draws 10,000 stars, 10,000 buildings or one room at the stated frame rates.

**Acceptance Scenarios**:

1. **Given** 10,000 stars, **When** the camera pans, **Then** the frame rate stays at 60 fps or more.
2. **Given** 10,000 buildings at street level, **When** the player walks, **Then** the frame rate stays at 30 fps or more.
3. **Given** a room, **When** the player looks at a shelf, **Then** individual objects show at their real size.

### Edge Cases

- A ship leaves a frame while a journey is `in_progress`: the journey continues in the new parent frame.
- Boarding a ship that is itself docked to a station: the avatar joins the ship frame, which stays a child of the station frame.
- A launch with thrust-to-weight under 1.2 is refused with `INSUFFICIENT_THRUST`.
- A landing faster than 3 m/s damages the hull in proportion to the excess.
- A time compression above the ship maximum clamps to the maximum.
- A schematic distance on the atlas is labelled and never drives travel time.

## Requirements

- **FR-001**: Seven frames, each with its coordinate system, rendering approach and update rate. Rows: `CITY-MULTISCALE-R001`, `CITY-MULTISCALE-R001.1`–`CITY-MULTISCALE-R001.7`.
- **FR-002**: Ships are moving frames: boarding, doors, class envelope and persistence. Rows: `CITY-MULTISCALE-R002`, `CITY-MULTISCALE-R002.1`–`CITY-MULTISCALE-R002.5`.
- **FR-003**: Continuous in-system travel at real distances with time compression and an explicit journey machine. Rows: `CITY-MULTISCALE-R003`, `CITY-MULTISCALE-R003.1`–`CITY-MULTISCALE-R003.4`.
- **FR-004**: Frame transitions run without a loading screen. Rows: `CITY-MULTISCALE-R004`, `CITY-MULTISCALE-R004.1`–`CITY-MULTISCALE-R004.4`.
- **FR-005**: One renderer serves every scale at its budget. Rows: `CITY-MULTISCALE-R005`, `CITY-MULTISCALE-R005.1`–`CITY-MULTISCALE-R005.3`.
- **FR-006**: Gravity, vehicle limits and collision scale with the frame. Rows: `CITY-MULTISCALE-R006`, `CITY-MULTISCALE-R006.1`–`CITY-MULTISCALE-R006.3`.
- **FR-007**: Travel reads ships through one stats record. Rows: `CITY-MULTISCALE-R007`, `CITY-MULTISCALE-R007.1`–`CITY-MULTISCALE-R007.3`.
- **FR-008**: Launch, orbit, transfer, flyby, entry and landing. Rows: `CITY-MULTISCALE-R008`, `CITY-MULTISCALE-R008.1`–`CITY-MULTISCALE-R008.6`.
- **FR-009**: The travel loop is wired and proven in the served page. Rows: `CITY-MULTISCALE-R009`, `CITY-MULTISCALE-R009.1`–`CITY-MULTISCALE-R009.2`.
- **FR-010**: Hot-path proof: a descent from space to a street has no cut. Rows: `CITY-MULTISCALE-R004.5`.
- **FR-011**: A pilot flies the ship by hand low over the land. Rows: `CITY-MULTISCALE-R010`.

## Success Criteria

- **SC-001**: A player boards, launches, flies a transfer and lands with no loading screen and the same identities throughout. Rows: `CITY-MULTISCALE-R002.2`, `CITY-MULTISCALE-R003.1`, `CITY-MULTISCALE-R008.6`, `CITY-MULTISCALE-R009.2`.
- **SC-002**: A galaxy map with 10,000 stars holds 60 fps; a street with 10,000 buildings 30 fps; a room close-up 60 fps. Rows: `CITY-MULTISCALE-R005.1`–`CITY-MULTISCALE-R005.3`.
- **SC-003**: At 1x, 10x, 100x and 1000x a journey takes distance over speed divided by the factor. Rows: `CITY-MULTISCALE-R003.1`–`CITY-MULTISCALE-R003.2`.
- **SC-004**: A player zooms from galaxy to room continuously with frame time within budget. Rows: `CITY-MULTISCALE-R004.1`, `CITY-MULTISCALE-R001.1`–`CITY-MULTISCALE-R001.7`.

## Assumptions

- Physical routes use astronomical distances. The atlas can magnify markers and label schematic positions. Travel uses scheduled transfers and an explicit jump-drive state owned by CITY-WARP.
- The galaxy map draws a representative sample (10,000 to 100,000 stars on screen) positioned relative to the home system.
- Flight near a body is arcade: ships accelerate linearly, turn at a radius set by the ship, and use scheduled analytic transfers between bodies. Launch fuel, Hohmann transfers, flyby gains and re-entry heating are analytic formulas, not an N-body simulation.
- Time compression multiplies the journey clock; physics steps are unchanged.
- Ship parts come from the asset kit (CITY-KIT-R014.6); this domain reads ships only through `ShipStats` (CITY-SHIPBUILD-R009.8).
- The renderer is the one of CITY-RENDER; no separate renderer exists for any scale.
- Interior assets are at 1:1 scale relative to an avatar of 1.6 to 1.9 m.
- Colonies not in the active frame continue to simulate at their aggregate rate while the player travels, on the server tick.
- Several players may be in space at once; the authoritative server (CITY-RUNTIME-R003.1) resolves ship collisions and contested resources by tick order, then ship ID.

## Why a new spec

The domain specs handle single scales: CITY-PLANET the planet, CITY-TRAFFIC roads, CITY-RENDER rendering, CITY-AVATAR the player. None owns the transitions between scales, the frame a ship carries its people in, or the analytic launch, transfer and landing path. This spec adds them and keeps assembly, interstellar travel and same-body zoom with their owners.

## Scope and interfaces

- Owns the scale ladder (7 frames, each with coordinate system, rendering approach and update rate).
- Owns ship frames: boarding, doors and persistence of occupants.
- Owns in-system travel: continuous navigation, time compression, journeys and routes.
- Owns launch, orbit insertion, Hohmann transfer, flyby, atmospheric entry and landing.
- Owns seamless frame transitions and the multi-scale render selection.
- Owns scale-appropriate gravity and collision.
- Does not own ship assembly or catalog (CITY-SHIPBUILD) or interstellar travel and warp effects (CITY-WARP).
- Does not own the city simulation (CITY-WORLD) or planetary generation (CITY-PLANET), but interfaces with them for surface frames.
- Does not own avatar controls (CITY-AVATAR), but calls its mode machine at boarding.
- Does not own multiplayer authority (CITY-RUNTIME-R003.1).

## Planet physics reference

| Body | Gravity (m/s2) | Jump height (m) at 3.5 m/s | Terminal speed (km/h) |
|---|---|---|---|
| Pluto | 0.62 | 9.9 | 303 |
| Moon | 1.62 | 3.8 | 442 |
| Mars | 3.72 | 1.65 | 233 |
| Earth | 9.81 | 0.62 | 154 |
| Venus | 8.87 | 0.69 | 20 |
| Neptune | 11.15 | 0.55 | 143 |
| Jupiter | 24.79 | 0.25 | 87 |

## Data model

- **ShipFrame**: `shipId`, `parentFrameId`, `position`, `orientation`, `velocity`, `occupants[]`.
- **FrameState**: `kind` (S0 to S6), `position`, `velocity`, `cameraDistance`, `lodLevel`, `active`.
- **TravelJourney**: `id`, `shipId`, `origin`, `destination`, `distanceKm`, `speed`, `compression` (1, 10, 100, 1000), `elapsed`, `remaining`, `state` (`planned`, `in_progress`, `completed`, `aborted`).
- **LaunchPlan**: `deltaV`, `fuelUnits`, `trajectory`, `refusal` or none.
