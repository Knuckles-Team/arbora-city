# CITY-INTERIORS — Interiors: a modular kit and checkable look rules

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City interiors
Part: city.world — World and interiors

## Outcome

Every enterable landmark has a furnished, cutaway interior built from one modular kit, with checkable look rules and live data on its props.

## User Scenarios & Testing

### User Story 1 - An operator steps inside a landmark (Priority: P1)

An operator enters the police headquarters and sees a furnished cutaway room with a signed front desk.

**Acceptance Scenarios**:

1. **Given** the police headquarters, **When** they enter, **Then** the fade runs and a cutaway interior shows a desk signed with the form label.

### User Story 2 - Interior props show the building's data (Priority: P2)

An operator reads recent security events on the police bulletin board.

**Acceptance Scenarios**:

1. **Given** 3 audit events, **When** they look at the board, **Then** 3 cards show.
2. **Given** a failed read, **When** they look again, **Then** the board shows the empty state.

### User Story 3 - Doors open, lock, jam and break (Priority: P2)

An operator walks to a locked door, uses a key, passes and the door closes behind.

**Acceptance Scenarios**:

1. **Given** a locked door and the matching key, **When** the player interacts within 2 m, **Then** the door unlocks, opens in 0.6 s and auto-closes after 5 s.
2. **Given** a jammed door, **When** the player interacts, **Then** the door refuses until a 3 s repair finishes.

### User Story 4 - Rooms are furnished, lit and occupied (Priority: P2)

An operator walks through connected rooms, uses a terminal, takes the stairs or the elevator and sees occupants.

**Acceptance Scenarios**:

1. **Given** a 4-floor building, **When** the player calls an elevator, **Then** the nearest car arrives and rides to the target floor.
2. **Given** a room with a dark parcel, **When** the player enters, **Then** its lights are off.

### Edge Cases

- A small footprint yields the front room only.
- A building with no template shows `No entry`.

## Requirements

- **FR-001**: One modular kit and one template per enterable form. Rows: `CITY-INTERIORS-R001`, `CITY-INTERIORS-R002`.
- **FR-002**: The cutaway look is a set of checkable rules. Rows: `CITY-INTERIORS-R003`.
- **FR-003**: Deterministic generation, navigation and an entry machine. Rows: `CITY-INTERIORS-R004`, `CITY-INTERIORS-R005`, `CITY-INTERIORS-R007`.
- **FR-004**: Props show live data with empty states. Rows: `CITY-INTERIORS-R006`.

- **FR-005**: Rooms generate from templates and furnish with sockets, navigate between rooms, and join floors by stairs and elevators. Rows: `CITY-INTERIORS-R004.1`, `CITY-INTERIORS-R004.2`, `CITY-INTERIORS-R005.1`, `CITY-INTERIORS-R005.2`, `CITY-INTERIORS-R005.3`, `CITY-INTERIORS-R005.4`, `CITY-INTERIORS-R005.5`, `CITY-INTERIORS-R005.6`, `CITY-INTERIORS-R005.7`.
- **FR-006**: Doors open, close, lock, unlock, jam, break, auto-close and sound. Rows: `CITY-INTERIORS-R008`, `CITY-INTERIORS-R008.1`, `CITY-INTERIORS-R008.2`, `CITY-INTERIORS-R008.3`, `CITY-INTERIORS-R008.4`, `CITY-INTERIORS-R008.5`, `CITY-INTERIORS-R008.6`, `CITY-INTERIORS-R008.7`, `CITY-INTERIORS-R008.8`, `CITY-INTERIORS-R008.9`, `CITY-INTERIORS-R008.10`.
- **FR-007**: Rooms have types, connect by rule, hold objects, decoration, light and occupants, and answer sight. Rows: `CITY-INTERIORS-R009`, `CITY-INTERIORS-R009.1`, `CITY-INTERIORS-R009.2`, `CITY-INTERIORS-R009.3`, `CITY-INTERIORS-R009.4`, `CITY-INTERIORS-R009.5`, `CITY-INTERIORS-R009.6`, `CITY-INTERIORS-R009.7`, `CITY-INTERIORS-R009.8`, `CITY-INTERIORS-R009.9`, `CITY-INTERIORS-R009.10`, `CITY-INTERIORS-R009.11`.
- **FR-008**: Every role and every core project has an interior of its own. Rows: `CITY-INTERIORS-R010`.

## Success Criteria

- **SC-001**: Every template passes the density, overlap and walkway checks. Rows: `CITY-INTERIORS-R003`.

- **SC-002**: A door in any state gates the room graph and the entry machine exactly once. Rows: `CITY-INTERIORS-R008.9`.
- **SC-003**: An interior with rooms, light and occupants generates identically from one seed. Rows: `CITY-INTERIORS-R009.10`.

## Assumptions

- The look rules derive from the reference screenshots held by the owner; the rows state them as numbers.

## Why a new spec

Overstory's `OVERSTORY-CITY-R019` and `R058` name enterable buildings but state no kit or look rule. This spec owns them; the supersede table maps those rows here.

## Scope and interfaces

Owned: interior kit, templates, look rules, generation, rooms, navigation, stairs and elevators, doors, interior objects, light, occupants, data props and entry. Not owned: avatar modes (`CITY-AVATAR`).
