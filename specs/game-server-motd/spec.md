# GAME-SERVER-MOTD — Message of the day display, MOTD persistence, and MOTB daily rotation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Server MOTD
Depends-on: [GAME-SERVER-MANAGEMENT](server-management/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Display MOTD (Priority: P1)

The system the game displays the message of the day to connecting players..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!entry` is true, `index.ts` takes the early exit `return false` and goes no further (R001).
- When `!entry` is true, `index.ts` takes the early exit `return false` and goes no further (R002).
- When `!entry` is true, `index.ts` takes the early exit `return false` and goes no further (R003).
- A request to display motd with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Display MOTD.. Rows: `GAME-SERVER-MOTD-R001`.
- **FR-002**: Persist MOTD.. Rows: `GAME-SERVER-MOTD-R002`.
- **FR-003**: Rotate MOTD daily.. Rows: `GAME-SERVER-MOTD-R003`.

## Success Criteria

- **SC-001**: Display MOTD.. Rows: `GAME-SERVER-MOTD-R001`.
- **SC-002**: Persist MOTD.. Rows: `GAME-SERVER-MOTD-R002`.
- **SC-003**: Rotate MOTD daily.. Rows: `GAME-SERVER-MOTD-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SERVER-MOTD capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: MOTD system manages the message of the day. The system handles MOTD display to connecting players, MOTD persistence across server restarts, and daily MOTB rotation..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SERVER-MOTD-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SERVER-MOTD-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SERVER-MOTD-R003 | Section 3 | T-1003 |  |
