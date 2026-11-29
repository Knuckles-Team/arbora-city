# GAME-SETTINGS-AUDIO — Volume sliders, audio channels, and audio presets

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Audio Settings
Depends-on: [GAME-AUDIO](audio/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set master volume (Priority: P1)

The system the game sets the master audio volume..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Save audio settings (Priority: P2)

The system the game saves audio settings to player preferences..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!raw` is true, `load.ts` takes the early exit `return null` and goes no further (R007).
- When `!values` is true, `preset.ts` takes the early exit `throw new Error(`Unknown audio preset: ${preset}`)` and goes no further (R008).
- A request to set master volume with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set music volume with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Set master volume.. Rows: `GAME-SETTINGS-AUDIO-R001`.
- **FR-002**: Set music volume.. Rows: `GAME-SETTINGS-AUDIO-R002`.
- **FR-003**: Set SFX volume.. Rows: `GAME-SETTINGS-AUDIO-R003`.
- **FR-004**: Set voice volume.. Rows: `GAME-SETTINGS-AUDIO-R004`.
- **FR-005**: Toggle audio mute.. Rows: `GAME-SETTINGS-AUDIO-R005`.
- **FR-006**: Save audio settings.. Rows: `GAME-SETTINGS-AUDIO-R006`.
- **FR-007**: Load audio settings.. Rows: `GAME-SETTINGS-AUDIO-R007`.
- **FR-008**: Apply audio preset.. Rows: `GAME-SETTINGS-AUDIO-R008`.

## Success Criteria

- **SC-001**: Set master volume.. Rows: `GAME-SETTINGS-AUDIO-R001`.
- **SC-002**: Set music volume.. Rows: `GAME-SETTINGS-AUDIO-R002`.
- **SC-003**: Set SFX volume.. Rows: `GAME-SETTINGS-AUDIO-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-SETTINGS-AUDIO capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Audio settings system manages all audio options. The system handles master volume, music volume, SFX volume, voice volume, and audio presets..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-SETTINGS-AUDIO-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-SETTINGS-AUDIO-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-SETTINGS-AUDIO-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-SETTINGS-AUDIO-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-SETTINGS-AUDIO-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-SETTINGS-AUDIO-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-SETTINGS-AUDIO-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-SETTINGS-AUDIO-R008 | Section 8 | T-1008 |  |
