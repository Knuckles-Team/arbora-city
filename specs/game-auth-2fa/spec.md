# GAME-AUTH-2FA — Two-factor authentication, recovery codes, and device trust

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Two-Factor Auth
Depends-on: [GAME-AUTH](auth/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Enable two-factor authentication (Priority: P1)

The system the game enables two-factor authentication for a player account..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Revoke device trust (Priority: P2)

The system the game revokes trust from a previously trusted device..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!record` is true, `enable.ts` takes the early exit `return null` and goes no further (R001).
- When `!entries` is true, `recovery.ts` takes the early exit `return false` and goes no further (R003).
- When `!entries` is true, `recovery.ts` takes the early exit `return false` and goes no further (R004).
- When `devices.length >= MAX_DEVICES` is true, `devices.ts` takes the early exit `return false` and goes no further (R005).

## Requirements

- **FR-001**: Enable two-factor authentication.. Rows: `GAME-AUTH-2FA-R001`.
- **FR-002**: Verify a two-factor code.. Rows: `GAME-AUTH-2FA-R002`.
- **FR-003**: Generate recovery codes.. Rows: `GAME-AUTH-2FA-R003`.
- **FR-004**: Use a recovery code.. Rows: `GAME-AUTH-2FA-R004`.
- **FR-005**: Manage trusted devices.. Rows: `GAME-AUTH-2FA-R005`.
- **FR-006**: Revoke device trust.. Rows: `GAME-AUTH-2FA-R006`.
- **FR-007**: Disable two-factor authentication.. Rows: `GAME-AUTH-2FA-R007`.
- **FR-008**: Force re-authentication.. Rows: `GAME-AUTH-2FA-R008`.

## Success Criteria

- **SC-001**: Enable two-factor authentication.. Rows: `GAME-AUTH-2FA-R001`.
- **SC-002**: Verify a two-factor code.. Rows: `GAME-AUTH-2FA-R002`.
- **SC-003**: Generate recovery codes.. Rows: `GAME-AUTH-2FA-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-AUTH-2FA capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: sign-in binds to admission as docking; the analogy row is `CITY-VOYAGE-R005`.

Owned behavior: Two-factor authentication adds a second verification layer. The system supports time-based codes, recovery codes, and device trust management..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AUTH-2FA-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-AUTH-2FA-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-AUTH-2FA-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-AUTH-2FA-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-AUTH-2FA-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-AUTH-2FA-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-AUTH-2FA-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-AUTH-2FA-R008 | Section 8 | T-1008 |  |
