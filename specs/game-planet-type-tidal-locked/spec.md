# GAME-PLANET-TYPE-TIDAL-LOCKED — Tidally Locked planet type definitions with gravity, atmosphere, and resources

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Tidally Locked Type
Depends-on: [GAME-PLANET-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a tidally locked planet type. (Priority: P1)

The system tidally locked planet type: permanent day and night sides..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define tidally locked planet type., **Then** the system defines a tidally locked planet type..
2. **Given** the system is initialized, **When** set tidally locked atmosphere., **Then** the system sets atmosphere for tidally locked planets..
3. **Given** the system is initialized, **When** set tidally locked gravity., **Then** the system sets surface gravity for tidally locked planets..
4. **Given** the system is initialized, **When** generate tidally locked topography., **Then** the system generates terrain for tidally locked planets..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define tidally locked planet type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set tidally locked atmosphere with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set tidally locked gravity with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to generate tidally locked topography with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define tidally locked planet type.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R001`.
- **FR-002**: Set tidally locked atmosphere.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R002`.
- **FR-003**: Set tidally locked gravity.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R003`.
- **FR-004**: Generate tidally locked topography.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R004`.
- **FR-005**: Set tidally locked resources.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R005`.
- **FR-006**: Set tidally locked habitability.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R006`.

## Success Criteria

- **SC-001**: Define tidally locked planet type.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R001`.
- **SC-002**: Set tidally locked atmosphere.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R002`.
- **SC-003**: Set tidally locked gravity.. Rows: `GAME-PLANET-TYPE-TIDAL-LOCKED-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PLANET-TYPE-TIDAL-LOCKED capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: planet types and biomes bind to the planet type and biomes that follow the ontology domains present; the analogy row is `CITY-UNIVERSE-R003.3`.

Owned behavior: Tidally Locked planet type: permanent day and night sides..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLANET-TYPE-TIDAL-LOCKED-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PLANET-TYPE-TIDAL-LOCKED-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PLANET-TYPE-TIDAL-LOCKED-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PLANET-TYPE-TIDAL-LOCKED-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PLANET-TYPE-TIDAL-LOCKED-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PLANET-TYPE-TIDAL-LOCKED-R006 | Section 6 | T-1006 |  |
