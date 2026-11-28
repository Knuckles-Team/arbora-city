# CITY-AVATAR — Avatar and vehicle controls

Owner: arbora-city. Cross-repo IDs: `ARBORA-OPS-R915.1` (presence heartbeat, through `CITY-SOURCE-R007`).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City avatar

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
- **FR-005**: A bounded kinematic physics layer moves people, cars, boats and aircraft and fires triggers. Rows: `CITY-AVATAR-R009.1`, `CITY-AVATAR-R009.2`, `CITY-AVATAR-R009.3`, `CITY-AVATAR-R009.4`, `CITY-AVATAR-R009.5`, `CITY-AVATAR-R009.6`, `CITY-AVATAR-R009.7`, `CITY-AVATAR-R009.8`.
- **FR-006**: Camera modes cover planning, street, chase, cockpit and cinematic views. Rows: `CITY-AVATAR-R010.1`, `CITY-AVATAR-R010.2`, `CITY-AVATAR-R010.3`, `CITY-AVATAR-R010.4`, `CITY-AVATAR-R010.5`, `CITY-AVATAR-R010.6`.
- **FR-007**: Other people's avatars and vehicles appear at a bounded rate. Rows: `CITY-AVATAR-R011.1`, `CITY-AVATAR-R011.2`, `CITY-AVATAR-R011.3`.
- **FR-008**: Pointer lock and a full rebinding table. Rows: `CITY-AVATAR-R012`, `CITY-AVATAR-R013`.

## Success Criteria

- **SC-001**: Every illegal mode pair is refused. Rows: `CITY-AVATAR-R001`.
- **SC-002**: No camera jump above the tween bound. Rows: `CITY-AVATAR-R002`.
- **SC-003**: The avatar never passes through a building box. Rows: `CITY-AVATAR-R009.8`.
- **SC-004**: No camera position inside a building box. Rows: `CITY-AVATAR-R010.6`.

## Assumptions

- The kept work-in-progress modules (`controller.ts`, `inputSystem.ts`, `walkController.ts`, `vehiclePhysics.ts`, `interiorNav.ts`) are the starting point; they do not type-check and the first task makes them type-check.

## Why a new spec

No row in overstory or this repository owns avatar modes, vehicles or input. The work in progress carried unlanded rows; this spec owns them with new IDs.

## Scope and interfaces

Owned: modes, camera, walking, vehicles, occupancy, input, actions and the avatar presence branch. Not owned: interiors (`CITY-INTERIORS`), the heartbeat operation (arbora).

