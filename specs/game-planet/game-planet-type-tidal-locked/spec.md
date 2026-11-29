# GAME_PLANET_TYPE_TIDAL_LOCKED — Tidally Locked planet type definitions with gravity, atmosphere, and resources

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

## Requirements

- **FR-001**: Define tidally locked planet type.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R001`.
- **FR-002**: Set tidally locked atmosphere.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R002`.
- **FR-003**: Set tidally locked gravity.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R003`.
- **FR-004**: Generate tidally locked topography.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R004`.
- **FR-005**: Set tidally locked resources.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R005`.
- **FR-006**: Set tidally locked habitability.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R006`.

## Success Criteria

- **SC-001**: Define tidally locked planet type.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R001.1`.
- **SC-002**: Set tidally locked atmosphere.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R002.1`.
- **SC-003**: Set tidally locked gravity.. Rows: `GAME-PLANET-TYPE-TIDAL_LOCKED-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-PLANET-TYPE-TIDAL_LOCKED capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Tidally Locked planet type: permanent day and night sides..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLANET-TYPE-TIDAL_LOCKED-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-PLANET-TYPE-TIDAL_LOCKED-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-PLANET-TYPE-TIDAL_LOCKED-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-PLANET-TYPE-TIDAL_LOCKED-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-PLANET-TYPE-TIDAL_LOCKED-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-PLANET-TYPE-TIDAL_LOCKED-R006 | Section 6 | T-1006 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
