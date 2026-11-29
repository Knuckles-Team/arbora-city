# GAME-BUILDING-PIECES-ROOF — Roof panel pieces with slope and skylight variants

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Roof Panels
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player places a roof panel. (Priority: P1)

The system roof panel system defines all roof piece types..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** place flat roof panel., **Then** the system places a flat roof panel..
2. **Given** the system is initialized, **When** place sloped roof panel., **Then** the system places a sloped roof panel..
3. **Given** the system is initialized, **When** place skylight., **Then** the system places a skylight roof panel..
4. **Given** the system is initialized, **When** place inverted floor as roof., **Then** the system uses floor panels as roof..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to place flat roof panel with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to place sloped roof panel with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to place skylight with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to place inverted floor as roof with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Place flat roof panel.. Rows: `GAME-BUILDING-PIECES-ROOF-R001`.
- **FR-002**: Place sloped roof panel.. Rows: `GAME-BUILDING-PIECES-ROOF-R002`.
- **FR-003**: Place skylight.. Rows: `GAME-BUILDING-PIECES-ROOF-R003`.
- **FR-004**: Place inverted floor as roof.. Rows: `GAME-BUILDING-PIECES-ROOF-R004`.

## Success Criteria

- **SC-001**: Place flat roof panel.. Rows: `GAME-BUILDING-PIECES-ROOF-R001`.
- **SC-002**: Place sloped roof panel.. Rows: `GAME-BUILDING-PIECES-ROOF-R002`.
- **SC-003**: Place skylight.. Rows: `GAME-BUILDING-PIECES-ROOF-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-ROOF capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Roof panel system defines all roof piece types..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-ROOF-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-ROOF-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-ROOF-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-ROOF-R004 | Section 4 | T-1004 |  |
