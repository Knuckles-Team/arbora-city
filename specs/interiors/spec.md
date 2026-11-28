# CITY-INTERIORS — Interiors: a modular kit and checkable look rules

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City interiors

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

### Edge Cases

- A small footprint yields the front room only.
- A building with no template shows `No entry`.

## Requirements

- **FR-001**: One modular kit and one template per enterable form. Rows: `CITY-INTERIORS-R001`, `CITY-INTERIORS-R002`.
- **FR-002**: The cutaway look is a set of checkable rules. Rows: `CITY-INTERIORS-R003`.
- **FR-003**: Deterministic generation, navigation and an entry machine. Rows: `CITY-INTERIORS-R004`, `CITY-INTERIORS-R005`, `CITY-INTERIORS-R007`.
- **FR-004**: Props show live data with empty states. Rows: `CITY-INTERIORS-R006`.

## Success Criteria

- **SC-001**: Every template passes the density, overlap and walkway checks. Rows: `CITY-INTERIORS-R003`.

## Assumptions

- The look rules derive from the reference screenshots held by the owner; the rows state them as numbers.

## Why a new spec

Overstory's `OVERSTORY-CITY-R019` and `R058` name enterable buildings but state no kit or look rule. This spec owns them; the supersede table maps those rows here.

## Scope and interfaces

Owned: interior kit, templates, look rules, generation, navigation, data props and entry. Not owned: avatar modes (`CITY-AVATAR`).

