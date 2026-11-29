# GAME-PLANET-TYPE-VOLCANIC — Volcanic World planet type definitions with gravity, atmosphere, and resources

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Volcanic World Type
Depends-on: [GAME-PLANET-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — the game defines a volcanic world planet type. (Priority: P1)

The system volcanic world planet type: active volcanoes, lava flows..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define volcanic world planet type., **Then** the system defines a volcanic world planet type..
2. **Given** the system is initialized, **When** set volcanic world atmosphere., **Then** the system sets atmosphere for volcanic world planets..
3. **Given** the system is initialized, **When** set volcanic world gravity., **Then** the system sets surface gravity for volcanic world planets..
4. **Given** the system is initialized, **When** generate volcanic world topography., **Then** the system generates terrain for volcanic world planets..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to define volcanic world planet type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set volcanic world atmosphere with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set volcanic world gravity with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to generate volcanic world topography with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Define volcanic world planet type.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R001`.
- **FR-002**: Set volcanic world atmosphere.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R002`.
- **FR-003**: Set volcanic world gravity.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R003`.
- **FR-004**: Generate volcanic world topography.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R004`.
- **FR-005**: Set volcanic world resources.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R005`.
- **FR-006**: Set volcanic world habitability.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R006`.

## Success Criteria

- **SC-001**: Define volcanic world planet type.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R001`.
- **SC-002**: Set volcanic world atmosphere.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R002`.
- **SC-003**: Set volcanic world gravity.. Rows: `GAME-PLANET-TYPE-VOLCANIC-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PLANET-TYPE-VOLCANIC capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: planet types and biomes bind to the planet type and biomes that follow the ontology domains present; the analogy row is `CITY-UNIVERSE-R003.3`.

Owned behavior: Volcanic World planet type: active volcanoes, lava flows..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLANET-TYPE-VOLCANIC-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PLANET-TYPE-VOLCANIC-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PLANET-TYPE-VOLCANIC-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PLANET-TYPE-VOLCANIC-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PLANET-TYPE-VOLCANIC-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PLANET-TYPE-VOLCANIC-R006 | Section 6 | T-1006 |  |
