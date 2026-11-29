# GAME-BUILDING-PIECES-UTILITY-GEN — Utility generation pieces: solar, wind, and generator

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Utility Generation
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player places a solar panel for power generation. (Priority: P1)

The system utility generation produces power, water, and air..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** place solar array., **Then** the system places a solar power generation array..
2. **Given** the system is initialized, **When** place wind turbine., **Then** the system places a wind power turbine..
3. **Given** the system is initialized, **When** place generator., **Then** the system places a fuel/chemical generator..
4. **Given** the system is initialized, **When** place oxygen generator., **Then** the system places an oxygen generation unit..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to place solar array with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to place wind turbine with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to place generator with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to place oxygen generator with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Place solar array.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R001`.
- **FR-002**: Place wind turbine.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R002`.
- **FR-003**: Place generator.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R003`.
- **FR-004**: Place oxygen generator.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R004`.
- **FR-005**: Place water pump.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R005`.
- **FR-006**: Place water purifier.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R006`.
- **FR-007**: Place air filter.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R007`.
- **FR-008**: Place power converter.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R008`.

## Success Criteria

- **SC-001**: Place solar array.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R001`.
- **SC-002**: Place wind turbine.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R002`.
- **SC-003**: Place generator.. Rows: `GAME-BUILDING-PIECES-UTILITY-GEN-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-PIECES-UTILITY-GEN capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Utility generation produces power, water, and air..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-PIECES-UTILITY-GEN-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-PIECES-UTILITY-GEN-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-PIECES-UTILITY-GEN-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-PIECES-UTILITY-GEN-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-PIECES-UTILITY-GEN-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-BUILDING-PIECES-UTILITY-GEN-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-BUILDING-PIECES-UTILITY-GEN-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-BUILDING-PIECES-UTILITY-GEN-R008 | Section 8 | T-1008 |  |
