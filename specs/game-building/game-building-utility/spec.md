# GAME_BUILDING_UTILITY — Power, water, air, and data utility network routing

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Utility Networks
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player connects power to a building. (Priority: P1)

The system utility networks connect power, water, air, and data pieces..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** define utility types., **Then** the system defines power, water, air, and data utility types..
2. **Given** the system is initialized, **When** auto-connect utilities., **Then** the system auto-connects adjacent utility pieces..
3. **Given** the system is initialized, **When** track utility flow., **Then** the system tracks utility flow through the network..
4. **Given** the system is initialized, **When** enforce utility requirements., **Then** the system requires powered pieces to have a power source..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

## Requirements

- **FR-001**: Define utility types.. Rows: `GAME-BUILDING-UTILITY-R001`.
- **FR-002**: Auto-connect utilities.. Rows: `GAME-BUILDING-UTILITY-R002`.
- **FR-003**: Track utility flow.. Rows: `GAME-BUILDING-UTILITY-R003`.
- **FR-004**: Enforce utility requirements.. Rows: `GAME-BUILDING-UTILITY-R004`.
- **FR-005**: Display utility status.. Rows: `GAME-BUILDING-UTILITY-R005`.

## Success Criteria

- **SC-001**: Define utility types.. Rows: `GAME-BUILDING-UTILITY-R001.1`.
- **SC-002**: Auto-connect utilities.. Rows: `GAME-BUILDING-UTILITY-R002.1`.
- **SC-003**: Track utility flow.. Rows: `GAME-BUILDING-UTILITY-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-UTILITY capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Utility networks connect power, water, air, and data pieces..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-UTILITY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-UTILITY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-UTILITY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-UTILITY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-BUILDING-UTILITY-R005 | Section 5 | T-1005 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
