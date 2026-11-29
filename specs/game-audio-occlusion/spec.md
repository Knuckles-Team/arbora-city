# GAME-AUDIO-OCCLUSION — Sound occlusion, sound obstruction, and audio attenuation through walls

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Audio Occlusion
Depends-on: [GAME-AUDIO-SPATIAL](audio-spatial/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect occlusion (Priority: P1)

The system the game detects occlusion between a sound and listener..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `hit` is true, `attenuate.ts` takes the early exit `return 1.0 - hit.occlusion` and goes no further (R002).
- When `!hit` is true, `muffle.ts` takes the early exit `return { ok: true }` and goes no further (R003).
- A request to detect occlusion with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to apply occlusion attenuation with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Detect occlusion.. Rows: `GAME-AUDIO-OCCLUSION-R001`.
- **FR-002**: Apply occlusion attenuation.. Rows: `GAME-AUDIO-OCCLUSION-R002`.
- **FR-003**: Apply occlusion muffling.. Rows: `GAME-AUDIO-OCCLUSION-R003`.

## Success Criteria

- **SC-001**: Detect occlusion.. Rows: `GAME-AUDIO-OCCLUSION-R001`.
- **SC-002**: Apply occlusion attenuation.. Rows: `GAME-AUDIO-OCCLUSION-R002`.
- **SC-003**: Apply occlusion muffling.. Rows: `GAME-AUDIO-OCCLUSION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-AUDIO-OCCLUSION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Occlusion system manages how sound is blocked or muffled. The system handles occlusion detection, sound attenuation through walls, and audio occlusion quality..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AUDIO-OCCLUSION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-AUDIO-OCCLUSION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-AUDIO-OCCLUSION-R003 | Section 3 | T-1003 |  |
