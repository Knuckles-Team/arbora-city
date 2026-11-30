# GAME-ASSET-SOUND — Sound effect and ambient audio assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

All sound effects and ambient audio in the game are categorized and produced through a structured pipeline. Sounds are sourced from recording, synthesized, or generated via AI tools and integrated into the game engine.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `sfx.footstep` | 4 | Concrete, metal, wood, grass |
| `sfx.weapon` | 8 | Pistol, rifle, shotgun, SMG, sniper, melee, explosive, empty |
| `sfx.ambient` | 6 | City hum, wind, water, birds, traffic, night |
| `sfx.vehicle` | 6 | Engine start, drive, crash, horn, door, alarm |
| `sfx.interior` | 5 | Door open/close, keyboard, drawer, chair, phone |
| `sfx.hud` | 4 | UI click, alert, success, failure |
| `sfx.npc` | 4 | Greeting, warning, distress, idle |

### User Scenarios & Testing

### User Story 1 — Sound effects are generated via Craft Suite

A game dev generates a sound effect via the Craft Suite API.

**Acceptance Scenarios**:

1. **Given** a sound prompt like "low-poly pistol shot, close range", **When** the dev calls `craft_suite_omni_gen_image_models_handler` with audio context, **Then** a WAV file is returned.
2. **Given** a generated sound, **When** it is reviewed via the Craft Suite API, **Then** the review tool reports duration, sample rate, and RMS volume.

### User Story 2 — Sounds are categorized and indexed

All sound assets are tagged with metadata for engine integration.

**Acceptance Scenarios**:

1. **Given** a sound asset, **When** it is tagged, **Then** it has a category, distance, and loop flag.
2. **Given** a sound category, **When** the engine loads, **Then** sounds are sorted by category for mixing.

## Requirements

- **FR-001**: All sounds use standardized categories. Rows: `GAME-ASSET-SOUND-R001`, `GAME-ASSET-SOUND-R002`.
- **FR-002**: All sounds are mono or stereo WAV at 44.1kHz. Rows: `GAME-ASSET-SOUND-R003`, `GAME-ASSET-SOUND-R004`.
- **FR-003**: All sounds have a metadata tag with category and distance. Rows: `GAME-ASSET-SOUND-R005`, `GAME-ASSET-SOUND-R006`.
- **FR-004**: All sounds are under 2 seconds (except ambient). Rows: `GAME-ASSET-SOUND-R007`, `GAME-ASSET-SOUND-R008`.

## Asset inventory (to be created)

| # | Asset ID | Category | Duration | Format |
|---|----------|----------|----------|--------|
| 1 | `sfx.footstep.concrete` | footstep | 0.1s | WAV |
| 2 | `sfx.footstep.metal` | footstep | 0.1s | WAV |
| 3 | `sfx.footstep.wood` | footstep | 0.1s | WAV |
| 4 | `sfx.footstep.grass` | footstep | 0.1s | WAV |
| 5 | `sfx.weapon.pistol` | weapon | 0.15s | WAV |
| 6 | `sfx.weapon.rifle` | weapon | 0.12s | WAV |
| 7 | `sfx.weapon.shotgun` | weapon | 0.2s | WAV |
| 8 | `sfx.weapon.smgs` | weapon | 0.1s | WAV |
| 9 | `sfx.weapon.sniper` | weapon | 0.25s | WAV |
| 10 | `sfx.weapon.melee` | weapon | 0.15s | WAV |
| 11 | `sfx.weapon.explosive` | weapon | 0.5s | WAV |
| 12 | `sfx.weapon.empty` | weapon | 0.08s | WAV |
