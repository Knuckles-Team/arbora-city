# CITY-AVATAR — Avatar and vehicle controls

Owner: arbora-city. Cross-repo IDs: `ARBORA-OPS-R915.1` (presence heartbeat, through `CITY-SOURCE-R007`).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City avatar
Part: city.avatar — Avatars

## Outcome

An operator drops from the overview to the street, walks in first person, enters buildings and drives, flies or sails vehicles, with keyboard, gamepad or touch. Data-driven vehicles stay data-driven.

## User Scenarios & Testing

### User Story 1 - An operator walks the street (Priority: P1)

An operator zooms from the overview to street level and walks in first person.

**Acceptance Scenarios**:

1. **Given** the overview, **When** they zoom in, **Then** the camera tweens to street level in 1.0 s.
2. **Given** street level, **When** they toggle first person, **Then** the eye sits at 1.75 m.

### User Story 2 - An operator drives a vehicle (Priority: P2)

An operator enters a parked car, a plane or a boat and controls it.

**Acceptance Scenarios**:

1. **Given** a parked car within 3 m, **When** they press interact, **Then** the mode becomes `Vehicle`.
2. **Given** an ambulance on a remediation, **When** they press interact, **Then** entry is refused with `VEHICLE_NOT_ENTERABLE`.

### User Story 3 - Hosts and other inputs control the avatar (Priority: P3)

A host tool or a gamepad drives the same paths as the keyboard.

**Acceptance Scenarios**:

1. **Given** a host dispatching `enterVehicle`, **When** it runs, **Then** the snapshot equals the keyboard path.

### User Story 4 - Characters move and the camera feels right (Priority: P2)

A person sees the colonist walk, run, jump, crouch, swim, aim and interact with matching animation, and a camera that widens with speed and shakes a little on impact.

**Acceptance Scenarios**:

1. **Given** the colonist at 3 m/s, **When** the clip blend runs, **Then** idle and walk weigh 0.5 each.
2. **Given** a collision, **When** reduced motion is on, **Then** the camera does not shake.

### User Story 5 - The body and controls respond precisely (Priority: P2)

A person crouches, rolls, uses a gamepad and feels gravity, collisions and impacts behave consistently on a planet and in orbit.

**Acceptance Scenarios**:

1. **Given** a low ledge, **When** the person tries to stand, **Then** the stance is refused with `STANCE_BLOCKED`.
2. **Given** a body in orbit, **When** gravity is below 0.01 m/s2, **Then** it floats and keeps its velocity.

### User Story 6 - The game remembers what the person did (Priority: P3)

A person opens a profile and sees distance travelled, play time, derived ratios and how much of a world they have explored.

**Acceptance Scenarios**:

1. **Given** 8 wins and 2 losses, **When** the profile opens, **Then** the win rate reads 0.8.
2. **Given** a 300 m walk, **When** the coverage updates, **Then** 3 to 4 cells are marked visited.

### User Story 7 - Motion arrives from a library or a generator and obeys the contract (Priority: P2)

A maintainer imports a CC0 walk cycle and generates a wave clip for the avatar.

**Acceptance Scenarios**:

1. **Given** a committed clip manifest, **When** the import runs, **Then** every clip carries its author, its source and its licence, and a byte that differs from the manifest refuses.
2. **Given** a generated or imported clip, **When** it enters the avatar, **Then** it conforms to the 22-bone, 50-frame contract with its `footstep` events, and a clip that breaks a clause refuses by name.

### Edge Cases

- A transition request during a tween queues.
- A gamepad disconnect falls back to keyboard.
- A refused pointer lock falls back to drag look.
- A key already bound refuses `BINDING_CONFLICT`.
- The caller's own presence entity never draws as a remote avatar.

## Requirements

- **FR-001**: Avatar mode is an explicit machine with smooth transitions. Rows: `CITY-AVATAR-R001`, `CITY-AVATAR-R002`.
- **FR-002**: Walking and vehicles obey their numbers and media. Rows: `CITY-AVATAR-R003`, `CITY-AVATAR-R004`.
- **FR-003**: Vehicle occupancy is an explicit machine; data vehicles refuse entry. Rows: `CITY-AVATAR-R005`.
- **FR-004**: All inputs and host actions share one path; position publishes as presence. Rows: `CITY-AVATAR-R006`, `CITY-AVATAR-R007`, `CITY-AVATAR-R008`.
- **FR-005**: A physics layer over the Jolt engine moves people, cars, boats and aircraft and fires triggers. Rows: `CITY-AVATAR-R009.9`, `CITY-AVATAR-R009.1`, `CITY-AVATAR-R009.2`, `CITY-AVATAR-R009.3`, `CITY-AVATAR-R009.4`, `CITY-AVATAR-R009.5`, `CITY-AVATAR-R009.6`, `CITY-AVATAR-R009.7`, `CITY-AVATAR-R009.8`.
- **FR-006**: Camera modes cover planning, street, chase, cockpit and cinematic views. Rows: `CITY-AVATAR-R010.1`, `CITY-AVATAR-R010.2`, `CITY-AVATAR-R010.3`, `CITY-AVATAR-R010.4`, `CITY-AVATAR-R010.5`, `CITY-AVATAR-R010.6`.
- **FR-007**: Other people's avatars and vehicles appear at a bounded rate. Rows: `CITY-AVATAR-R011.1`, `CITY-AVATAR-R011.2`, `CITY-AVATAR-R011.3`.
- **FR-008**: Pointer lock and a full rebinding table. Rows: `CITY-AVATAR-R012`, `CITY-AVATAR-R013`.
- **FR-009**: Character animation plays from the avatar state through one clip player, blend trees, layers and events. Rows: `CITY-AVATAR-R014`, `CITY-AVATAR-R014.1`, `CITY-AVATAR-R014.2`, `CITY-AVATAR-R014.3`, `CITY-AVATAR-R014.4`, `CITY-AVATAR-R014.5`, `CITY-AVATAR-R014.6`, `CITY-AVATAR-R014.7`, `CITY-AVATAR-R014.8`.
- **FR-010**: Camera feel: speed-based field of view, bounded shake and clamped, smoothed look. Rows: `CITY-AVATAR-R015`, `CITY-AVATAR-R016`, `CITY-AVATAR-R017`.
- **FR-011**: Stances, a per-frame input snapshot, gamepad devices and vibration. Rows: `CITY-AVATAR-R018`, `CITY-AVATAR-R019`, `CITY-AVATAR-R020`, `CITY-AVATAR-R021`.
- **FR-012**: Physics layers and contacts, gravity that follows the body, ragdoll and one spring law. Rows: `CITY-AVATAR-R022`, `CITY-AVATAR-R023`, `CITY-AVATAR-R024`, `CITY-AVATAR-R025`.
- **FR-013**: Dodge roll and health regeneration as play actions on top of stamina. Rows: `CITY-AVATAR-R026`, `CITY-AVATAR-R027`.
- **FR-014**: A statistics ledger with derived values, summaries and exploration coverage. Rows: `CITY-AVATAR-R028`, `CITY-AVATAR-R029`, `CITY-AVATAR-R030`, `CITY-AVATAR-R031`.
- **FR-015**: A lamp in the hand turns on and off for everyone to see. Rows: `CITY-AVATAR-R032`.
- **FR-016**: Motion content conformed to the clip contract enters the avatar by import or by a gated generation stage. Rows: `CITY-AVATAR-R038`.
- **FR-017**: A cargo plane, an airliner and a small jet can be flown. Rows: `CITY-AVATAR-R039`.

## Success Criteria

- **SC-001**: Every illegal mode pair is refused. Rows: `CITY-AVATAR-R001`.
- **SC-002**: No camera jump above the tween bound. Rows: `CITY-AVATAR-R002`.
- **SC-003**: The avatar never passes through a building box. Rows: `CITY-AVATAR-R009.8`.
- **SC-004**: No camera position inside a building box. Rows: `CITY-AVATAR-R010.6`.
- **SC-005**: No joint passes its limit by more than 0.5 degrees at any step (settled poses within 0.01 degrees) and at most 4 ragdolls are active on a phone. Rows: `CITY-AVATAR-R024`.
- **SC-006**: Derived statistics are computed from the counters and never saved. Rows: `CITY-AVATAR-R029`.
- **SC-007**: Camera shake and field-of-view widening are zero with reduced motion. Rows: `CITY-AVATAR-R015`, `CITY-AVATAR-R016`.
- **SC-008**: Every clip the avatar plays names its provenance and conforms to `CITY-AVATAR-R014.2`. Rows: `CITY-AVATAR-R038`.

## Assumptions

- The kept work-in-progress modules (`controller.ts`, `inputSystem.ts`, `walkController.ts`, `vehiclePhysics.ts`, `interiorNav.ts`) are the starting point; they do not type-check and the first task makes them type-check.

## Why a new spec

No row in overstory or this repository owns avatar modes, vehicles or input. The work in progress carried unlanded rows; this spec owns them with new IDs.

## Scope and interfaces

Owned: modes, camera, walking, vehicles, occupancy, input, actions and the avatar presence branch. Not owned: interiors (`CITY-INTERIORS`), the heartbeat operation (arbora).
