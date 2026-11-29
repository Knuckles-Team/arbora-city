# GAME-AUDIO — City ambience, combat audio, and vehicle sounds

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Audio System
Depends-on: [GAME-MECHANICS](../game-mechanics/spec.md) R002 (hostile action), R005 (vehicle entry).
References: [GAME-PLATFORM](../platform/spec.md), [GAME-UI](../ui/spec.md)

## User Scenarios & Testing

### User Story 1 - The player hears city ambience (Priority: P2)

The player starts the game. The game plays a continuous city ambience track.

**Acceptance Scenarios**:

1. **Given** the game has loaded, **When** the game starts, **Then** an ambience audio track plays at the configured volume.

### User Story 2 - The player hears a gunshot (Priority: P2)

The player fires a weapon. The game plays a gunshot sound effect at the player position.

**Acceptance Scenarios**:

1. **Given** the player fires a weapon, **When** the raycast hits, **Then** a gunshot sound plays at the camera position.

### Edge Cases

- When `!ambientPlaying` is true, `ambient.ts` takes the early exit `return 0` and goes no further (R002).
- When `!ambientPlaying` is true, `ambient.ts` takes the early exit `return 0` and goes no further (R002.1).
- A request to audio initialization with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to missing assets with a missing or invalid input is refused and leaves the game state unchanged (R001.1).

## Requirements

- **FR-001**: The engine loads audio files from the assets directory on startup. Rows: `GAME-AUDIO-R001`.
- **FR-002**: The engine plays a city ambience track on loop at the configured volume. Rows: `GAME-AUDIO-R002`.
- **FR-003**: The engine plays a gunshot sound effect on a hostile action event. The sound plays at the camera position. Rows: `GAME-AUDIO-R003`.
- **FR-004**: The engine plays a vehicle engine sound when the player enters a vehicle. The engine sound volume scales with vehicle speed. Rows: `GAME-AUDIO-R004`.
- **FR-005**: The engine supports a mute toggle. When muted, no audio plays. Rows: `GAME-AUDIO-R005`.

## Success Criteria

- **SC-001**: The city ambience starts playing within two seconds of game load. Rows: `GAME-AUDIO-R002.1`.
- **SC-002**: The mute toggle stops all audio immediately. Rows: `GAME-AUDIO-R005.1`.

## Assumptions

- Audio files are stored as WAV or OGG in the assets directory.
- The engine uses the Web Audio API for playback.

## Why a new spec

No existing spec owns audio loading, ambient tracks, sound effects, or the mute toggle. The platform spec owns module bootstrapping only. This spec owns the entire audio layer of the game.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: audio file loading, ambient track playback, sound effect playback, vehicle engine sound, and the mute toggle.
Dependencies: hostile actions (GAME-MECHANICS-R002) trigger gunshot sounds. Vehicle entry (GAME-MECHANICS-R005) triggers engine sounds.
Non-goals: 3D spatial audio (future), music transitions, voice acting, audio mixing.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AUDIO-R001 | Section 3 | T-401 |  |
| FR-002 | GAME-AUDIO-R002 | Section 4 | T-402 |  |
| FR-003 | GAME-AUDIO-R003 | Section 5 | T-403 |  |
| FR-004 | GAME-AUDIO-R004 | Section 6 | T-404 |  |
| FR-005 | GAME-AUDIO-R005 | Section 7 | T-405 |  |
