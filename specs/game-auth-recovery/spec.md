# GAME-AUTH-RECOVERY — Account recovery, email verification, and security alerts

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Account Recovery
Depends-on: [GAME-AUTH](auth/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Request password reset (Priority: P1)

The system the game sends a password reset link to the player's verified email..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Review login history (Priority: P2)

The system the game shows the player's recent login history with device and location info..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!entry` is true, `reset.ts` takes the early exit `return false` and goes no further (R001).
- When `!entry` is true, `reset.ts` takes the early exit `return false` and goes no further (R002).
- When `!account` is true, `recovery.ts` takes the early exit `return false` and goes no further (R004).
- When `alerts.length === 0` is true, `alert.ts` takes the early exit `return true` and goes no further (R005).

## Requirements

- **FR-001**: Request password reset.. Rows: `GAME-AUTH-RECOVERY-R001`.
- **FR-002**: Process reset token.. Rows: `GAME-AUTH-RECOVERY-R002`.
- **FR-003**: Verify email address.. Rows: `GAME-AUTH-RECOVERY-R003`.
- **FR-004**: Add a recovery email.. Rows: `GAME-AUTH-RECOVERY-R004`.
- **FR-005**: Send security alert.. Rows: `GAME-AUTH-RECOVERY-R005`.
- **FR-006**: Review login history.. Rows: `GAME-AUTH-RECOVERY-R006`.
- **FR-007**: Revoke all sessions.. Rows: `GAME-AUTH-RECOVERY-R007`.
- **FR-008**: Delete an account.. Rows: `GAME-AUTH-RECOVERY-R008`.

## Success Criteria

- **SC-001**: Request password reset.. Rows: `GAME-AUTH-RECOVERY-R001`.
- **SC-002**: Process reset token.. Rows: `GAME-AUTH-RECOVERY-R002`.
- **SC-003**: Verify email address.. Rows: `GAME-AUTH-RECOVERY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-AUTH-RECOVERY capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: sign-in binds to admission as docking; the analogy row is `CITY-VOYAGE-R005`.

Owned behavior: Account recovery allows players to regain access to their account through email verification and security questions. The system sends security alerts for suspicious activity..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AUTH-RECOVERY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-AUTH-RECOVERY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-AUTH-RECOVERY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-AUTH-RECOVERY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-AUTH-RECOVERY-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-AUTH-RECOVERY-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-AUTH-RECOVERY-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-AUTH-RECOVERY-R008 | Section 8 | T-1008 |  |
