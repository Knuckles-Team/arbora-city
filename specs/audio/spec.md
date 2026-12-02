# CITY-AUDIO — City sound: spatial, synthesized beds, engines, sirens and interface cues

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City audio
Depends-on: CITY-RUNTIME-R002.3, CITY-CONTROL-R003.3

## Outcome

The city sounds like the place the camera is in and the hour it is. Districts have their own ambient beds by time of day. Vehicles carry engine sound that follows their speed. Fires, police, ambulances and the alert level have sirens, and control steps have short interface cues. Every sound is synthesized at run time, so no recording ships. A person sets each bus volume or mutes the city, and the choice persists.

## User Scenarios & Testing

### User Story 1 - The city sounds like where you are (Priority: P1)

A viewer drops from the overview to the port at night and hears the change.

**Acceptance Scenarios**:

1. **Given** the camera at 300 m, **When** it descends to 10 m in the port, **Then** the wind and hum fade and the street bed of the port rises.
2. **Given** the clock at 22:00, **When** the viewer stands in a district, **Then** its night bed plays.

### User Story 2 - Events are audible (Priority: P1)

An operator hears an alert before they see it.

**Acceptance Scenarios**:

1. **Given** a firing alert, **When** the truck leaves the fire station, **Then** its siren plays from its position with a Doppler shift.
2. **Given** the alert level rises to 3, **When** the HUD updates, **Then** the civil siren plays once.

### User Story 3 - A person controls the sound (Priority: P2)

A person lowers vehicle volume and mutes the city; the choice persists.

**Acceptance Scenarios**:

1. **Given** a set vehicle volume of 0.3, **When** the page reloads, **Then** the vehicle bus is at 0.3.

### Edge Cases

- No audio context exists before the first gesture in the city.
- A source beyond 120 m never starts.
- A 25th spatial voice replaces the voice with the lowest priority.
- A recorded audio file in the tree fails CI.

## Requirements

- **FR-001**: One engine with buses, volume, mute and persisted settings, started by a gesture. Rows: `CITY-AUDIO-R001.1`.
- **FR-002**: Spatial voices with a cap and a range. Rows: `CITY-AUDIO-R001.2`.
- **FR-003**: Ambient beds per district category, period and camera height. Rows: `CITY-AUDIO-R001.3`.
- **FR-004**: Engines, sirens, event cues and interface cues. Rows: `CITY-AUDIO-R001.4`, `CITY-AUDIO-R001.5`, `CITY-AUDIO-R001.6`.
- **FR-005**: Every sound is synthesized and wired to the frame and the events. Rows: `CITY-AUDIO-R001.7`, `CITY-AUDIO-R001.8`.
- **FR-006**: A served browser proof records the mix. Rows: `CITY-AUDIO-R001.9`.

## Success Criteria

- **SC-001**: Zero tracked audio files. Rows: `CITY-AUDIO-R001.7`.
- **SC-002**: At most 24 spatial voices at any time. Rows: `CITY-AUDIO-R001.2`.
- **SC-003**: Every cue has a caption key. Rows: `CITY-AUDIO-R001.5`, `CITY-AUDIO-R001.6`.

## Assumptions

- Every target browser implements Web Audio with HRTF panning and `OfflineAudioContext`.
- The district category of each role is the catalog `district` field.
- Web Audio supports 200+ concurrent sources. Validated via `tests/arch-proto-browser/arch-proto.test.ts` (3 tests): 200 AudioBufferSourceNodes create in < 100ms; RAM budget is 0.34 MB; bandwidth is 7.15 GB/s.
- Integrated graphics (WebGL1/OpenGL ES 2.0) supports Web Audio and WebGL simultaneously. Validated via `tests/arch-proto-browser/gpu-integrated.test.ts` (25 tests): 10K triangle draws in < 5s, 600 frames in < 10s.

## Why a new spec

The search `git grep -n "audio\|sound\|siren" -- specs` found no owner in this repository. In overstory, `OVERSTORY-CITY-R042` describes sound that changes with zoom on the main-thread engine; the supersede table in the `CITY-PACKAGE` plan maps it here.

## Scope and interfaces

Owned: the audio engine, buses, settings, spatial voices, beds, engines, sirens, cues and patches. Not owned: captions (`CITY-ACCESS-R001.3`), the events (`CITY-SOURCE`), the alert level (`CITY-CONTROL-R003.3`).
