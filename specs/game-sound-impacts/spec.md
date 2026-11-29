# GAME-SOUND-IMPACTS — Impact sounds, surface-specific sounds, and impact volume

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Impact Sounds
Depends-on: [GAME-SOUND-SPATIAL](sound-spatial/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Play surface impact (Priority: P1)

The system the game plays a surface-specific impact sound..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to play surface impact with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to select sound by material with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to scale impact volume with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to play bullet impact with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Play surface impact.. Rows: `GAME-SOUND-IMPACTS-R001`.
- **FR-002**: Select sound by material.. Rows: `GAME-SOUND-IMPACTS-R002`.
- **FR-003**: Scale impact volume.. Rows: `GAME-SOUND-IMPACTS-R003`.
- **FR-004**: Play bullet impact.. Rows: `GAME-SOUND-IMPACTS-R004`.
- **FR-005**: Play vehicle impact.. Rows: `GAME-SOUND-IMPACTS-R005`.

## Success Criteria

- **SC-001**: Play surface impact.. Rows: `GAME-SOUND-IMPACTS-R001`.
- **SC-002**: Select sound by material.. Rows: `GAME-SOUND-IMPACTS-R002`.
- **SC-003**: Scale impact volume.. Rows: `GAME-SOUND-IMPACTS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SOUND-IMPACTS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Impact sound system manages impact audio. The system handles surface-specific sounds, impact volume based on force, and impact audio type selection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SOUND-IMPACTS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SOUND-IMPACTS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SOUND-IMPACTS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SOUND-IMPACTS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SOUND-IMPACTS-R005 | Section 5 | T-1005 |  |
