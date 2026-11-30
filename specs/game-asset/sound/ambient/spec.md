# GAME-ASSET-AMBIENT — Ambient sound layer specification

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Ambient audio in Arbora City is layered from reusable sound loops that vary by zone type, time of day, and weather condition. Each zone has at least three distinct ambient layers that can be mixed dynamically by the engine's audio mixer.

## Global Audio Baseline

| Property | Value |
|----------|-------|
| Format | WAV (source); Ogg Vorbis at 192 kbps for runtime |
| Sample Rate | 44.1 kHz |
| Bit Depth | 16-bit |
| Channels | Stereo (all ambient layers) |
| Max Duration (non-looping) | 2.0 s |
| Max Duration (looping) | 300.0 s (5-minute seamless loops preferred) |
| Peak Level | 0 dBFS |
| RMS Target | -23 dBFS |
| Name Convention | `amb.<zone>.<type>.<instance>` |
| Layer Priority | 0 (highest) to 10 (lowest) — lower values dominate in mixing |

## Zone-Based Ambient

Each zone type defines a set of ambient layers (minimum 3) with a priority weight and a default volume range.

### 1. Residential

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 1 | `amb.residential.birds` | Distant bird songs | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -18 dB |
| 2 | `amb.residential.distant-traffic` | Far-off traffic hum | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -24 dB |
| 3 | `amb.residential.children-playing` | Kids shouting/playing | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |
| 4 | `amb.residential.dog-barks` | Occasional dog barks | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 7 | -22 dB |
| 5 | `amb.residential.lawnmower` | Distant lawnmower drone | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 6 | -22 dB |

**Mixing Rules**: Layer 3 children-playing fades out after 22:00. Layer 5 lawnmower only active between 08:00–18:00.

### 2. Commercial

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 6 | `amb.commercial.shop-keeper-calls` | Shop vendor calls | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 7 | -20 dB |
| 7 | `amb.commercial.footsteps` | Foot traffic murmur | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 8 | `amb.commercial.street-musicians` | Ambient busker audio | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 6 | -20 dB |
| 9 | `amb.commercial.traffic` | Street-level traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 10 | `amb.commercial.crowd` | Crowd chatter | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |

**Mixing Rules**: Layers 9–10 fade at 23:00. Layer 8 street-musicians active between 10:00–21:00.

### 3. Industrial

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 11 | `amb.industrial.machinery-hum` | Factory machinery drone | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 9 | -20 dB |
| 12 | `amb.industrial.factory-whistle` | Shift whistle / horn | WAV | 44.1 kHz | Mono | 2.0 s | No | 5 | -16 dB |
| 13 | `amb.industrial.truck-horns` | Heavy truck passing | WAV | 44.1 kHz | Mono | 2.0 s | No | 6 | -18 dB |
| 14 | `amb.industrial.metal-clank` | Metal impact echo | WAV | 44.1 kHz | Mono | 1.5 s | No | 7 | -20 dB |

**Mixing Rules**: Layer 12 factory-whistle plays on schedule (06:00, 14:00, 22:00). Layer 14 metal-clank randomized interval (30–120 s).

### 4. Civic

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 15 | `amb.civic.bells` | Clock tower / church bells | WAV | 44.1 kHz | Mono | 4.0 s | No | 5 | -18 dB |
| 16 | `amb.civic.announcements` | PA system announcements | WAV | 44.1 kHz | Mono | 3.0 s | No | 4 | -16 dB |
| 17 | `amb.civic.footsteps` | Plaza foot traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 18 | `amb.civic.crowd-murmur` | General crowd buzz | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -22 dB |

**Mixing Rules**: Layer 15 bells hourly. Layer 16 announcements random interval (5–15 min).

### 5. Park

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 19 | `amb.park.birds` | Park bird chorus | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |
| 20 | `amb.park.wind-in-trees` | Wind through leaves | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 21 | `amb.park.children-playing` | Kids on playground | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |
| 22 | `amb.park.fountain` | Water fountain trickle | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -24 dB |
| 23 | `amb.park.dog-barks` | Dogs playing off-leash | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 6 | -22 dB |

**Mixing Rules**: Layer 20 wind-in-trees intensity scales with weather wind level. Layer 21 children-playing fades out 20:00–06:00.

### 6. Waterfront

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 24 | `amb.waterfront.waves` | Gentle wave lap | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -24 dB |
| 25 | `amb.waterfront.gulls` | Seagull calls | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 6 | -20 dB |
| 26 | `amb.waterfront.boat-engines` | Distant boat motors | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 7 | -22 dB |
| 27 | `amb.waterfront.creaking-wood` | Dock / pier creak | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 8 | -24 dB |
| 28 | `amb.waterfront.fishing-chatter` | Fishermen talking | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 7 | -22 dB |

**Mixing Rules**: Layer 24 waves intensity scales with weather severity. Layer 25 gulls random spawn (5–30 s interval).

### 7. Underground

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 29 | `amb.underground.drip` | Water drip / echo | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 10 | -24 dB |
| 30 | `amb.underground.echo` | Footstep reverb tail | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 9 | -24 dB |
| 31 | `amb.underground.low-hum` | Mechanical ventilation | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 8 | -22 dB |
| 32 | `amb.underground.distant-traffic` | Muffled surface traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 10 | -28 dB |

**Mixing Rules**: Layer 29 drip randomized interval (2–8 s). Layer 31 low-hum constant. Layer 32 attenuated by zone depth.

## Time-of-Day Ambient

Time-of-day ambient modifies layer intensities and may introduce time-specific layers.

### 1. Dawn (05:00–07:00)

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 33 | `amb.time.dawn.birds-start` | Morning bird chorus begins | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 6 | -20 dB |
| 34 | `amb.time.dawn.wind` | Gentle morning wind | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -24 dB |
| 35 | `amb.time.dawn.soft-traffic` | Early commute traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -26 dB |

### 2. Morning (07:00–12:00)

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 36 | `amb.time.morning.full-crowd` | Full daytime crowd | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |
| 37 | `amb.time.morning.traffic` | Rush-hour traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 38 | `amb.time.morning.construction` | Construction activity | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 9 | -24 dB |
| 39 | `amb.time.morning.market` | Market stall sounds | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |

### 3. Afternoon (12:00–17:00)

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 40 | `amb.time.afternoon.steady-state` | Baseline daytime ambience | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 41 | `amb.time.afternoon.heat-hum` | Heat haze / buzz | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 9 | -26 dB |
| 42 | `amb.time.afternoon.distant-play` | Children playing | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |

### 4. Evening (17:00–22:00)

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 43 | `amb.time.evening.sunset` | Soft wind-down tone | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -24 dB |
| 44 | `amb.time.evening.restaurant-chatter` | Outdoor dining buzz | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 7 | -20 dB |
| 45 | `amb.time.evening.traffic` | Evening commute | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 46 | `amb.time.evening.dusk-birds` | Dusk bird chorus peak | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 6 | -20 dB |

### 5. Night (22:00–05:00)

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 47 | `amb.time.night.crickets` | Cricket chorus | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 8 | -22 dB |
| 48 | `amb.time.night.distant-siren` | Distant emergency siren | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 8 | -24 dB |
| 49 | `amb.time.night.wind` | Night wind | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -24 dB |
| 50 | `amb.time.night.late-night-traffic` | Sparse night traffic | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 9 | -26 dB |

## Weather-Affected Ambient

Weather modifiers layer on top of zone and time-of-day ambient. Each weather state can have up to 4 layers.

### 1. Clear

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 51 | `amb.weather.clear.normal-zone` | Base zone ambient | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 0 | Default |

**Effect**: No modification. Zone ambient plays at standard volumes.

### 2. Rain

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 52 | `amb.weather.rain.rain-sound` | Rain patter on surfaces | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 3 | -20 dB |
| 53 | `amb.weather.rain.thunder-distant` | Distant thunder roll | WAV | 44.1 kHz | Stereo | 2.0 s | No | 2 | -18 dB |
| 54 | `amb.weather.rain.umbrella-rustle` | Fabric rustle in wind | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 5 | -24 dB |
| 55 | `amb.weather.rain.car-wash` | Rain on car canopy | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 6 | -24 dB |

**Mixing Rules**: Zone ambient volume reduced by -6 dB. Layer 53 thunder-distant triggers every 30–120 s.

### 3. Storm

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 56 | `amb.weather.storm.rain-heavy` | Heavy rainfall drone | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 2 | -18 dB |
| 57 | `amb.weather.storm.thunder-near` | Close thunder crack | WAV | 44.1 kHz | Stereo | 2.0 s | No | 1 | -14 dB |
| 58 | `amb.weather.storm.wind-strong` | Strong wind howl | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 3 | -20 dB |
| 59 | `amb.weather.storm.car-horn-muffled` | Muffled car horns | WAV | 44.1 kHz | Mono | 2.0 s | No | 4 | -22 dB |

**Mixing Rules**: Zone ambient volume reduced by -10 dB. Layer 57 thunder-near every 10–60 s. Layer 59 random every 20–90 s.

### 4. Fog

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 60 | `amb.weather.fog.muffled-zone` | Attenuated zone ambient | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 1 | -24 dB |
| 61 | `amb.weather.fog.distant-siren` | Distant muffled siren | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 3 | -22 dB |
| 62 | `amb.weather.fog.water-drip` | Drip from fog droplets | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 6 | -28 dB |

**Mixing Rules**: Layer 60 applies -6 dB EQ cutoff above 2 kHz. Layer 61 random interval 30–120 s.

### 5. Wind

| # | Asset ID | Layer | Format | Sample Rate | Channels | Max Duration | Loop | Priority | Default Volume |
|---|----------|-------|--------|-------------|----------|-------------|------|----------|---------------|
| 63 | `amb.weather.wind.wind-howl` | Strong wind howling | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 2 | -18 dB |
| 64 | `amb.weather.wind.leaves-rustle` | Leaves blowing | WAV | 44.1 kHz | Stereo | 300.0 s | Yes | 6 | -24 dB |
| 65 | `amb.weather.wind.sign-flap` | Sign flapping / rattling | WAV | 44.1 kHz | Mono | 300.0 s | Yes | 5 | -22 dB |
| 66 | `amb.weather.wind.car-horn-muffled` | Wind-distorted car horn | WAV | 44.1 kHz | Mono | 2.0 s | No | 4 | -22 dB |

**Mixing Rules**: Layer 63 intensity scales with weather wind level. Layer 65 random every 10–45 s.

## Asset Count Summary

| Category | Sub-count | Total Assets |
|----------|-----------|-------------|
| Zone-based ambient | 7 zones × 3–5 layers | 32 |
| Time-of-day ambient | 5 times × 3–4 layers | 20 |
| Weather-affected ambient | 5 weather × 3–4 layers | 20 |
| **Total** | | **72** |

## Mixing Architecture

```
Ambient Mixer
├── Zone Layer (base)     [priority 0–10, one active zone at a time]
├── Time-of-Day Layer      [priority 1, crossfades 20s]
├── Weather Layer          [priority 1, crossfades 5s]
├── Proximity Layer        [priority 5, distance-based gain]
└── Occlusion Layer        [priority 6, material-based EQ/attenuation]
```

**Crossfade rules**:
- Zone transitions: 5-second linear crossfade.
- Time-of-day transitions: 20-second linear crossfade (gradual dawn/dusk).
- Weather transitions: 5-second linear crossfade.
- All layer fades are parameterized and exposed in the audio mixer.

## User Scenarios & Testing

### User Story 1 — Zone ambient crossfades on travel

A game dev moves between residential and commercial zones, and the engine crossfades the ambient layers.

**Acceptance Scenarios**:

1. **Given** the player is in a residential zone playing `amb.residential.birds`, **When** the player enters a commercial zone, **Then** `amb.commercial.crowd` crossfades in over 5 seconds while `amb.residential.birds` crossfades out.
2. **Given** two zone layers overlapping, **When** the player moves back, **Then** the fade reverses and the original zone layer rises to 100% volume.

### User Story 2 — Weather weather modifies zone ambience

A game dev triggers a rain weather state and zone ambient changes appropriately.

**Acceptance Scenarios**:

1. **Given** a commercial zone in clear weather, **When** the weather changes to rain, **Then** `amb.weather.rain.rain-sound` layer fades in at priority 3 and zone volume is reduced by -6 dB.
2. **Given** a storm layer active, **When** the player is indoors, **Then** the weather layer is attenuated by -10 dB and EQ-filtered (high-frequency cutoff at 1.5 kHz).

### User Story 3 — Time-of-day shifts layer intensities

A game dev progresses through the in-game day and ambient layers shift smoothly.

**Acceptance Scenarios**:

1. **Given** it is morning in a park, **When** the game time transitions to evening, **Then** `amb.time.morning.full-crowd` fades out and `amb.time.evening.restaurant-chatter` fades in over 20 seconds.

## Requirements

- **FR-001**: All ambient layers use stereo WAV at 44.1 kHz. Rows: `GAME-ASSET-AMBIENT-R001`, `GAME-ASSET-AMBIENT-R002`.
- **FR-002**: All looping ambient layers are ≤ 300 seconds and seamless-loop capable. Rows: `GAME-ASSET-AMBIENT-R003`, `GAME-ASSET-AMBIENT-R004`.
- **FR-003**: Every zone has at least 3 ambient layers with distinct audio content. Rows: `GAME-ASSET-AMBIENT-R005`, `GAME-ASSET-AMBIENT-R006`.
- **FR-004**: Every weather state has at least 3 ambient layers. Rows: `GAME-ASSET-AMBIENT-R007`, `GAME-ASSET-AMBIENT-R008`.
- **FR-005**: All zone and weather ambient layers have a defined priority (0–10) and default volume. Rows: `GAME-ASSET-AMBIENT-R009`, `GAME-ASSET-AMBIENT-R010`.
- **FR-006**: Zone crossfades are ≤ 5 seconds; time-of-day crossfades are ≤ 20 seconds. Rows: `GAME-ASSET-AMBIENT-R011`, `GAME-ASSET-AMBIENT-R012`.
- **FR-007**: Weather audio layers reduce zone ambient volume by -6 dB (rain) or -10 dB (storm). Rows: `GAME-ASSET-AMBIENT-R013`, `GAME-ASSET-AMBIENT-R014`.
- **FR-008**: Each ambient layer must have an Ogg Vorbis runtime variant at 192 kbps. Rows: `GAME-ASSET-AMBIENT-R015`, `GAME-ASSET-AMBIENT-R016`.
