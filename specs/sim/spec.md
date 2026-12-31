# CITY-SIMULATION — GPU world simulation

Owner: arbora-city. Cross-repo IDs: none.

## Delivery mapping

Component: Arbora City world simulation
Part: city.engine — City engine

## Why a new spec

Every spec of this repository was read before this family was written. The candidates and their verdicts:

- `CITY-PLANET-R016` owns planetary hydrology at survey scale and a bounded transient water window near the player; it does not own scene-scale persistent particles and voxels.
- `CITY-ECOLOGY-R006` owns wildfire spread across land and its regrowth; it does not own the fire that consumes one plank.
- `CITY-KIT-R026.3` owns rock breaking along joints as material behavior; it does not own the sparks and debris a break throws.
- `CITY-RUNTIME-R002` owns determinism and replay for the whole simulation; it does not own world material.
- `CITY-RENDER-R009` owns transient render particles with no persistent state.

No spec owns a persistent GPU particle and voxel world simulation at scene scale, so this family owns it and cross-references the others by ID.

## User Scenarios & Testing

### User Story 1 - The ground behaves like material (Priority: P1)

As a player I start a world and the ground, sand, water, rock and fire near me behave like real material, because the world must respond to what I do instead of playing a pre-baked animation.

**Acceptance Scenarios**:

1. **Given** a seeded world at rest, **When** I dig a pit and pour water into it, **Then** the pit fills to its spill and the surrounding sand holds its angle.
2. **Given** the same seed and the same edit log, **When** the world reloads, **Then** it replays to the same digests as the first run.
3. **Given** a rock face above me, **When** it fractures, **Then** sparks and debris fall under gravity, pile as sand, and the break survives a reload.

### Edge Cases

- A device without the compute limits the sim needs refuses the sim and keeps the fresh-frame path; the world never fails to draw.
- An edit outside the loaded sim area is recorded in the delta log but not simulated until the area loads.
- The delta log grows; the sim seals old deltas into a checkpoint at a bounded size so the save stays within the save budget.

## Requirements

- **FR-001**: The world near the player simulates as persistent material on the GPU: sand piles, water fills, rock fractures and fire burns, and the whole state persists as a seed plus a delta log. Rows: `CITY-SIMULATION-R001`.

## Success Criteria

- **SC-001**: A seeded world replays to the same digests in a fresh session, and a dig, a pour and a burn each complete within the per-pass budget of the device tier. Rows: `CITY-SIMULATION-R001`.

## Assumptions

- The planet, ecology and kit systems keep their own macro behaviour; this spec simulates the scene-scale material near the player and hands boundary state to them.
- The target browsers offer the compute path the sim needs; a device that fails the limits keeps the fresh-frame path.
