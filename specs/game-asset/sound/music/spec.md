# GAME-ASSET-MUSIC — Background music specification

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Background music in Arbora City is organized by zone, event state, and dynamic layering. Each zone has distinct musical content with at least two intensity levels, and a dynamic music system handles transitions between zones, combat states, and mission phases.

## Global Audio Baseline

| Property | Value |
|----------|-------|
| Format (source) | WAV (uncompressed multitrack stems); WAV (bounced master) |
| Format (runtime) | Ogg Vorbis at 256 kbps (zone), 192 kbps (event) |
| Sample Rate | 44.1 kHz |
| Bit Depth | 16-bit |
| Channels | Stereo (bounced); multi-channel stems (drums, bass, melody, pads separate) |
| Max Duration (loop) | 240.0 s (4-minute loops) |
| Peak Level | 0 dBFS |
| RMS Target | -23 dBFS |
| Name Convention | `music.<category>.<instance>` |
| Key signature | All zone music uses compatible keys (C major / A minor family) |
| BPM range | 60–140 BPM depending on zone/state |

## Zone Music

Each zone has at least one musical theme with at least two intensity levels.

### 1. Residential

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 1 | `music.zone.residential.calm` | Calm acoustic | Fingerstyle guitar, light strings, slow tempo | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 72 |
| 2 | `music.zone.residential.calm.low` | Low intensity (solo guitar) | Guitar only, minimal arrangement | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 72 |
| 3 | `music.zone.residential.calm.mid` | Mid intensity (guitar + strings) | Guitar + light string pad | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 72 |

**Stems**: `guitar`, `strings`, `pad`

### 2. Commercial

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 4 | `music.zone.commercial.upbeat` | Upbeat modern | Light percussion, synth bass, melodic hook | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 100 |
| 5 | `music.zone.commercial.upbeat.low` | Low intensity (bass + pad) | Bass and atmospheric pad only | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 100 |
| 6 | `music.zone.commercial.upbeat.mid` | Mid intensity (full arrangement) | Full band with percussion and melody | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 100 |

**Stems**: `bass`, `percs`, `melody`, `pad`

### 3. Industrial

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 7 | `music.zone.industrial.mechanical` | Mechanical rhythmic | Percussive metal hits, deep bass, rhythmic patterns | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 90 |
| 8 | `music.zone.industrial.mechanical.low` | Low intensity (bass drone) | Low bass drone with sparse metal hits | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 90 |
| 9 | `music.zone.industrial.mechanical.mid` | Mid intensity (full rhythm) | Full rhythmic arrangement with layered percussion | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 90 |

**Stems**: `bass`, `perc-metal`, `perc-electronic`, `fx`

### 4. Civic

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 10 | `music.zone.civic.orchestral` | Formal orchestral | Strings, light brass, moderate tempo | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 104 |
| 11 | `music.zone.civic.orchestral.low` | Low intensity (strings) | String section only, gentle bowing | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 104 |
| 12 | `music.zone.civic.orchestral.mid` | Mid intensity (strings + brass) | Strings with light brass accents | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 104 |

**Stems**: `strings`, `brass`, `timpani`

### 5. Park

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 13 | `music.zone.park.nature` | Nature-inspired acoustic | Acoustic guitar, light percussion, flute | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 80 |
| 14 | `music.zone.park.nature.low` | Low intensity (solo acoustic) | Solo acoustic guitar, gentle | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 80 |
| 15 | `music.zone.park.nature.mid` | Mid intensity (full acoustic) | Guitar, flute, light percussion | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 80 |

**Stems**: `guitar`, `flute`, `perc-light`

### 6. Waterfront

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 16 | `music.zone.waterfront.nautical` | Nautical melodic | Steel pan, light strings, wave-like rhythm | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 96 |
| 17 | `music.zone.waterfront.nautical.low` | Low intensity (strings) | Soft string arrangement | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 96 |
| 18 | `music.zone.waterfront.nautical.mid` | Mid intensity (steel pan + strings) | Steel pan melody with string accompaniment | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 96 |

**Stems**: `steel-pan`, `strings`, `perc-wave`

### 7. Night Zone

| # | Asset ID | Theme | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|-------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 19 | `music.zone.night.ambient` | Atmospheric nocturnal | Deep pads, subtle textures, slow tempo | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 60 |
| 20 | `music.zone.night.ambient.low` | Low intensity (single pad) | Single atmospheric pad, minimal | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 60 |
| 21 | `music.zone.night.ambient.mid` | Mid intensity (layered pads) | Multiple atmospheric layers with subtle arpeggios | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 60 |

**Stems**: `pad-deep`, `pad-surface`, `arpeggio`, `textural`

## Event Music

Event music plays in response to gameplay states (combat, missions, cutscenes).

### 1. Combat Music

| # | Asset ID | Context | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|---------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 22 | `music.event.combat-start` | Combat begins | Aggressive staccato strings, percussion roll-in | WAV (stems) | 44.1 kHz | Stereo | 30.0 s (intro) | Single | 120 |
| 23 | `music.event.combat-mid` | Combat ongoing (intense) | Full percussion, driving bass, aggressive melody | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid, High | 130 |
| 24 | `music.event.combat-mid.low` | Combat low (patrol detected) | Minimal percussion, bass drone only | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 130 |
| 25 | `music.event.combat-mid.mid` | Combat mid (engaged) | Percussion + bass + partial melody | WAV (stems) | 44.1 kHz | Stereo | 240 s | Mid | 130 |
| 26 | `music.event.combat-mid.high` | Combat high (all-out) | Full arrangement, layered percussion | WAV (stems) | 44.1 kHz | Stereo | 240 s | High | 130 |
| 27 | `music.event.combat-end` | Combat resolved | Resolution chord, descending arrangement | WAV (stems) | 44.1 kHz | Stereo | 20.0 s (outro) | Single | 100 |

**Combat Stems** (layers 23–26): `drums`, `bass`, `melody`, `pads`, `fx`

**Transition rules**:
- Combat-start: 2-second crossfade from zone music.
- Combat-mid: Intensity layers crossfade in 0.5 s when state changes.
- Combat-end: 3-second crossfade back to zone music.

### 2. Mission Music

| # | Asset ID | Context | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|---------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 28 | `music.event.mission-start` | Mission begins | Determined, building tension | WAV (stems) | 44.1 kHz | Stereo | 60.0 s (intro) | Single | 100 |
| 29 | `music.event.mission-success` | Mission complete | Triumphant ascending melody | WAV (stems) | 44.1 kHz | Stereo | 20.0 s | Single | 120 |
| 30 | `music.event.mission-fail` | Mission failed | Mournful descending strings | WAV (stems) | 44.1 kHz | Stereo | 20.0 s | Single | 72 |

**Mission Stems** (layer 28): `drums`, `bass`, `melody`, `pads`

### 3. Cutscene & Loading

| # | Asset ID | Context | Description | Format | Sample Rate | Channels | Loop Duration | Intensity Levels | BPM |
|---|----------|---------|-------------|--------|-------------|----------|---------------|------------------|-----|
| 31 | `music.event.cutscene-start` | Cutscene begins | Emotional, varied instrumentation | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low, Mid | 80 |
| 32 | `music.event.loading.atmospheric` | Loading screen loop | Ambient, looping, non-distracting | WAV (stems) | 44.1 kHz | Stereo | 240 s | Low | 60 |

## Dynamic Music System

The dynamic music system layers stems and transitions between intensity states based on gameplay context.

### 1. Layer-based Mixing

The system uses a stem-based architecture where each zone/event track is split into independent layers.

| Layer | Purpose | Blend Mode | Crossfade Time |
|-------|---------|------------|----------------|
| `drums` | Percussion and rhythmic drive | Additive | 0.5 s |
| `bass` | Low-end foundation | Additive | 0.5 s |
| `melody` | Main melodic content | Additive | 1.0 s |
| `pads` | Atmospheric backing | Additive | 2.0 s |
| `fx` | Sound effects / transitions | Additive | 0.3 s |

### 2. Intensity-Based Transitions

| State | Transition Trigger | Crossfade | Target Layer State |
|-------|--------------------|-----------|-------------------|
| Low → Mid | Threat detection, player aggression | 1.0 s | Add drums, add percussion |
| Mid → High | Close combat, health critical | 0.5 s | Add full melody, boost bass |
| High → Mid | Combat distance increases | 1.0 s | Remove top percussion layer |
| Mid → Low | Threat neutralized | 2.0 s | Remove melody, keep bass |
| Any → Off | Combat ends, zone change | 3.0 s | Fade all stems |

### 3. Zone-Crossing Fade

| Trigger | Behavior | Duration |
|---------|----------|----------|
| Player enters zone B | Zone A music fades out, Zone B music fades in | 5.0 s |
| Player exits zone B | Zone B fades out, Zone A fades back in | 5.0 s |
| Zone overlap (transition area) | Both zones play at reduced volume, crossfade at midpoint | Variable |

### 4. Combat-State Transitions

| Transition | Trigger | Crossfade | Notes |
|-----------|---------|-----------|-------|
| Zone → Combat-start | Enemy spotted, player draws weapon | 2.0 s | Combat-start plays intro, then crossfades to combat-mid.low |
| Combat-mid.low → Combat-mid.mid | Player fires / enemy fires | 0.5 s | Seamless stem layer addition |
| Combat-mid.mid → Combat-mid.high | Multiple enemies, player health < 30% | 0.5 s | Full intensity |
| Combat-mid → Combat-end | All enemies defeated | 3.0 s | Plays 20s outro, then returns to zone music |
| Combat-mid → Combat-end (fail) | Player defeated | 3.0 s | Plays mission-fail or cutscene music |

## Asset Count Summary

| Category | Sub-count | Total Assets |
|----------|-----------|-------------|
| Zone music (with intensity variants) | 7 zones × 3 tracks | 21 |
| Event music | 8 events (incl. variants) | 11 |
| Dynamic system stems | 5 stem types × 7 zones | 35 |
| **Total (unique tracks)** | | **32** |

## User Scenarios & Testing

### User Story 1 — Zone music crossfades on travel

A game dev walks from a residential zone into a commercial zone and hears the music transition.

**Acceptance Scenarios**:

1. **Given** `music.zone.residential.calm` is playing at mid intensity, **When** the player enters a commercial zone, **Then** `music.zone.commercial.upbeat` crossfades in over 5 seconds and the previous track fades out.
2. **Given** the player immediately returns to the residential zone, **Then** the zone music crossfades back within 5 seconds.

### User Story 2 — Combat music intensity scales with engagement

A game dev enters combat and music intensity tracks the combat state.

**Acceptance Scenarios**:

1. **Given** the player is exploring a zone at mid intensity, **When** an enemy is spotted, **Then** `music.event.combat-start` plays for 2 seconds then crossfades to `music.event.combat-mid.low`.
2. **Given** `music.event.combat-mid.low` is playing, **When** the player is fired upon and health drops below 30%, **Then** music crossfades to `music.event.combat-mid.high` in 0.5 seconds.
3. **Given** `music.event.combat-mid.high` is playing, **When** all enemies are defeated, **Then** `music.event.combat-end` plays for 20 seconds and then crossfades back to the zone music.

### User Story 3 — Dynamic music stem layering is gapless

A game dev changes combat intensity and the stem layering is seamless.

**Acceptance Scenarios**:

1. **Given** the drum stem is active at 0.7 gain, **When** intensity shifts from low to mid, **Then** the drums layer crossfades from 0.7 to 1.0 in 1.0 second with no audible click or gap.

## Requirements

- **FR-001**: All zone music uses 44.1 kHz stereo WAV source with separate stems. Rows: `GAME-ASSET-MUSIC-R001`, `GAME-ASSET-MUSIC-R002`.
- **FR-002**: All zone music has at least 2 intensity levels (Low and Mid). Rows: `GAME-ASSET-MUSIC-R003`, `GAME-ASSET-MUSIC-R004`.
- **FR-003**: All zone tracks loop seamlessly at 240 seconds. Rows: `GAME-ASSET-MUSIC-R005`, `GAME-ASSET-MUSIC-R006`.
- **FR-004**: Combat event music supports at least 3 intensity levels (Low, Mid, High). Rows: `GAME-ASSET-MUSIC-R007`, `GAME-ASSET-MUSIC-R008`.
- **FR-005**: Zone crossfades are 5 seconds; combat-state crossfades are 0.5–3 seconds depending on direction. Rows: `GAME-ASSET-MUSIC-R009`, `GAME-ASSET-MUSIC-R010`.
- **FR-006**: All runtime music uses Ogg Vorbis at 256 kbps (zone) or 192 kbps (event). Rows: `GAME-ASSET-MUSIC-R011`, `GAME-ASSET-MUSIC-R012`.
- **FR-007**: Stem layering must be gapless with crossfade times as defined in the dynamic music system table. Rows: `GAME-ASSET-MUSIC-R013`, `GAME-ASSET-MUSIC-R014`.
- **FR-008**: All music must use compatible key signatures (C major / A minor family) to ensure smooth crossfades between zones. Rows: `GAME-ASSET-MUSIC-R015`, `GAME-ASSET-MUSIC-R016`.
