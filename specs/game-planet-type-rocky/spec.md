# GAME-PLANET-TYPE-ROCKY — Rocky planet type definitions with gravity, atmosphere, and resources

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Rocky Type
Depends-on: [GAME-PLANET-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a rocky planet type. (Priority: P1)

The system rocky planet type: solid surface, mountains, craters..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define rocky planet type., **Then** the system defines a rocky planet type..
2. **Given** the system is initialized, **When** set rocky atmosphere., **Then** the system sets atmosphere for rocky planets..
3. **Given** the system is initialized, **When** set rocky gravity., **Then** the system sets surface gravity for rocky planets..
4. **Given** the system is initialized, **When** generate rocky topography., **Then** the system generates terrain for rocky planets..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define rocky planet type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set rocky atmosphere with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set rocky gravity with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to generate rocky topography with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define rocky planet type.. Rows: `GAME-PLANET-TYPE-ROCKY-R001`.
- **FR-002**: Set rocky atmosphere.. Rows: `GAME-PLANET-TYPE-ROCKY-R002`.
- **FR-003**: Set rocky gravity.. Rows: `GAME-PLANET-TYPE-ROCKY-R003`.
- **FR-004**: Generate rocky topography.. Rows: `GAME-PLANET-TYPE-ROCKY-R004`.
- **FR-005**: Set rocky resources.. Rows: `GAME-PLANET-TYPE-ROCKY-R005`.
- **FR-006**: Set rocky habitability.. Rows: `GAME-PLANET-TYPE-ROCKY-R006`.

## Success Criteria

- **SC-001**: Define rocky planet type.. Rows: `GAME-PLANET-TYPE-ROCKY-R001`.
- **SC-002**: Set rocky atmosphere.. Rows: `GAME-PLANET-TYPE-ROCKY-R002`.
- **SC-003**: Set rocky gravity.. Rows: `GAME-PLANET-TYPE-ROCKY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PLANET-TYPE-ROCKY capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: planet types and biomes bind to the planet type and biomes that follow the ontology domains present; the analogy row is `CITY-UNIVERSE-R003.3`.

Owned behavior: Rocky planet type: solid surface, mountains, craters..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLANET-TYPE-ROCKY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PLANET-TYPE-ROCKY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PLANET-TYPE-ROCKY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PLANET-TYPE-ROCKY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PLANET-TYPE-ROCKY-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PLANET-TYPE-ROCKY-R006 | Section 6 | T-1006 |  |
