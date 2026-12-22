# CITY-AUDIO — City sound: spatial, synthesized beds, engines, sirens and interface cues

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City audio
Part: city.audio — Audio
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

### User Story 4 - The game starts and plays its own sounds (Priority: P2)

A player loads the game and hears the city bed within two seconds, then the sounds of their own actions: shots, their vehicle engine and a mute that works at once.

**Acceptance Scenarios**:

1. **Given** the first gesture, **When** 2 s pass, **Then** the city bed plays at volume 0.5.
2. **Given** mute toggled, **When** the frame ends, **Then** the master gain is 0.

### User Story 5 - Space shapes the sound (Priority: P2)

A player walks into a tunnel and hears reverb, behind a wall and hears the sound muffled, and hears music change when a fight starts.

**Acceptance Scenarios**:

1. **Given** a source behind one wall, **When** it plays, **Then** it is 6 dB quieter and low-passed at 800 Hz.
2. **Given** a hostile action, **When** the next bar starts, **Then** the music crossfades to the combat mood over 3 s.

### User Story 6 - Hear the land (Priority: P2)

A player walks from a forest along a river into a cave during a storm and hears each place.

**Acceptance Scenarios**:

1. **Given** a forest at dawn, **When** the wind rises, **Then** the leaves grow louder and the birds quieter.
2. **Given** a river to the left, **When** the player turns, **Then** the river moves to the other ear.
3. **Given** a large cave, **When** a stone falls, **Then** the echo is long, and in a small one it is short.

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
- **FR-007**: The game module renders patches into a pool, plays gameplay sounds and mutes within one frame. Rows: `CITY-AUDIO-R002`, `CITY-AUDIO-R003`, `CITY-AUDIO-R004`, `CITY-AUDIO-R005`, `CITY-AUDIO-R006`, `CITY-AUDIO-R007`.
- **FR-008**: Audio groups route voices; the mixer ducks, prioritizes and crossfades. Rows: `CITY-AUDIO-R008`, `CITY-AUDIO-R009`.
- **FR-009**: Space shapes sound: reverb zones, echo, occlusion and Doppler. Rows: `CITY-AUDIO-R010`, `CITY-AUDIO-R011`, `CITY-AUDIO-R012`, `CITY-AUDIO-R013`.
- **FR-010**: World sounds: ambient events, footsteps, impacts and hit sounds. Rows: `CITY-AUDIO-R014`, `CITY-AUDIO-R015`, `CITY-AUDIO-R016`, `CITY-AUDIO-R017`.
- **FR-011**: Music and vehicle sound follow the situation, all synthesized. Rows: `CITY-AUDIO-R018`, `CITY-AUDIO-R019`.
- **FR-012**: Biome, water, caves, animals, weather and fire make the ambient sound of a planet. Rows: `CITY-AUDIO-R020.1`–`CITY-AUDIO-R020.6`.
- **FR-013**: The ship is heard from the silence of space to the wind over a city. Rows: `CITY-AUDIO-R021`.

## Success Criteria

- **SC-001**: Zero tracked audio files. Rows: `CITY-AUDIO-R001.7`.
- **SC-002**: At most 24 spatial voices at any time. Rows: `CITY-AUDIO-R001.2`.
- **SC-003**: Every cue has a caption key. Rows: `CITY-AUDIO-R001.5`, `CITY-AUDIO-R001.6`.
- **SC-004**: The mixer never exceeds -1 dBFS and ducks lower priorities by 9 dB. Rows: `CITY-AUDIO-R009`.
- **SC-005**: Music and every gameplay sound ship as patches; no recorded file exists. Rows: `CITY-AUDIO-R018`, `CITY-AUDIO-R002`.
- **SC-006**: The reverb of a cave follows its volume and wall area. Rows: `CITY-AUDIO-R020.3`.

## Assumptions

- Every target browser implements Web Audio with HRTF panning and `OfflineAudioContext`.
- The district category of each role is the catalog `district` field.

## Why a new spec

The search `git grep -n "audio\|sound\|siren" -- specs` found no owner in this repository. In overstory, `OVERSTORY-CITY-R042` describes sound that changes with zoom on the main-thread engine; the supersede table in the `CITY-PACKAGE` plan maps it here.

## Scope and interfaces

Owned: the audio engine, buses, settings, spatial voices, beds, engines, sirens, cues and patches. Not owned: captions (`CITY-ACCESS-R001.3`), the events (`CITY-SOURCE`), the alert level (`CITY-CONTROL-R003.3`).
