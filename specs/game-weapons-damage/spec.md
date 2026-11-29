# GAME-WEAPONS-DAMAGE — Damage system, health, armor, hit zones, and death

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Damage System
Depends-on: [GAME-WEAPONS-BALLISTICS](weapons-ballistics/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Apply damage to a target (Priority: P1)

The system the game applies damage to a target based on weapon damage and hit zone..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Trigger death (Priority: P2)

The system the game triggers death when a target's health reaches zero..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to apply damage to a target with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to reduce health by damage with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to mitigate damage with armor with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to reduce armor by damage with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Apply damage to a target.. Rows: `GAME-WEAPONS-DAMAGE-R001`.
- **FR-002**: Reduce health by damage.. Rows: `GAME-WEAPONS-DAMAGE-R002`.
- **FR-003**: Mitigate damage with armor.. Rows: `GAME-WEAPONS-DAMAGE-R003`.
- **FR-004**: Reduce armor by damage.. Rows: `GAME-WEAPONS-DAMAGE-R004`.
- **FR-005**: Calculate hit zone multiplier.. Rows: `GAME-WEAPONS-DAMAGE-R005`.
- **FR-006**: Trigger death.. Rows: `GAME-WEAPONS-DAMAGE-R006`.
- **FR-007**: Track damage source.. Rows: `GAME-WEAPONS-DAMAGE-R007`.
- **FR-008**: Damage type handling.. Rows: `GAME-WEAPONS-DAMAGE-R008`.

## Success Criteria

- **SC-001**: Apply damage to a target.. Rows: `GAME-WEAPONS-DAMAGE-R001`.
- **SC-002**: Reduce health by damage.. Rows: `GAME-WEAPONS-DAMAGE-R002`.
- **SC-003**: Mitigate damage with armor.. Rows: `GAME-WEAPONS-DAMAGE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-DAMAGE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Damage system manages all damage types, health, armor, hit zones, and death for all entities. The system handles damage calculation, health reduction, armor mitigation, and death state..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-DAMAGE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-DAMAGE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-DAMAGE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-DAMAGE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-WEAPONS-DAMAGE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-WEAPONS-DAMAGE-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-WEAPONS-DAMAGE-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-WEAPONS-DAMAGE-R008 | Section 8 | T-1008 |  |
