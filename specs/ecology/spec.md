# CITY-ECOLOGY — Plants, animals and wildfire

Owner: arbora-city. Cross-repo IDs: none.

## Delivery mapping

Component: Arbora City planetary engine
Part: city.game.space.ecology — Plants, animals and wildfire

## Outcome

Every solid planet with life carries forests, meadows and animals that fit its ground, climate and water. They draw from a leaf to orbit without a pop. Players cut, plant, burn and protect them, and every change lasts.

## User Scenarios & Testing

### User Story 1 - Walk through a forest that fits its land (Priority: P1)

A player walks from a river to a ridge. The forest changes with water, sun, soil and height, and a clearing that the player dug stays open.

**Acceptance Scenarios**:

1. **Given** a seeded slope, **When** the player climbs it, **Then** other species stand at the river than on the ridge, and trees end at the treeline.
2. **Given** a dug pit in the forest, **When** the plants over it are gone, **Then** all other plants keep their places.
3. **Given** two players at one place, **When** both look at the same tree, **Then** it is the same tree.

### User Story 2 - Watch a tree live (Priority: P2)

A player plants a tree and sees it grow, turn colour, die and fall over the years.

**Acceptance Scenarios**:

1. **Given** a planted acorn, **When** years pass, **Then** the tree grows without a step in height.
2. **Given** autumn, **When** the player looks up the mountain, **Then** the colour starts at the top.

### User Story 3 - See the forest from orbit (Priority: P1)

A player climbs from one leaf to orbit and always sees the same forest.

**Acceptance Scenarios**:

1. **Given** a dense forest, **When** the camera climbs to orbit, **Then** no tree pops and the forest edge stays in place.
2. **Given** one million plants in view, **When** the bench runs, **Then** the plant pass costs at most 3 ms p95.

### User Story 4 - Feel the wind (Priority: P3)

A player stands in a meadow while a gust moves over the grass and the trees, and leaves a trail when walking.

**Acceptance Scenarios**:

1. **Given** wind of 15 m/s, **When** a gust comes, **Then** the front moves over the land with the wind.
2. **Given** tall grass, **When** the player walks through it, **Then** a trail shows and closes again.

### User Story 5 - Use what grows (Priority: P1)

A player fells a tree for wood, plants two new ones and finds them after the next visit.

**Acceptance Scenarios**:

1. **Given** an axe and a tree, **When** the player works on it, **Then** the tree falls away from the notch and gives its wood once.
2. **Given** a claim of another player, **When** a stranger cuts a tree in it, **Then** the cut is refused.

### User Story 6 - Survive a wildfire (Priority: P2)

Lightning lights a dry slope. The player saves a claim with a gap, and the land greens again.

**Acceptance Scenarios**:

1. **Given** a dry slope and wind, **When** lightning strikes, **Then** the fire runs uphill and downwind with smoke that hides the sun.
2. **Given** a gap in front of the claim, **When** the front arrives, **Then** it stops there.
3. **Given** burned land, **When** years pass, **Then** grass, pioneers and forest return in that order.

### User Story 7 - Meet animals (Priority: P2)

A player watches a herd at a lake, birds over a forest and fish in the water. They react to the player.

**Acceptance Scenarios**:

1. **Given** a herd upwind, **When** the player comes near, **Then** the herd flees and calms down again.
2. **Given** a shoal, **When** the player swims into it, **Then** it opens and closes.

### Edge Cases

- A species has no place on a world: the catalog gives no candidate and the ground stays bare. Rows: `CITY-ECOLOGY-R001.1`.
- Two players strike the same tree last in one tick: the authority pays one yield. Rows: `CITY-ECOLOGY-R005.1`.
- A fire meets the border of the active window: the cells beyond it burn by numbers and show when a player comes. Rows: `CITY-ECOLOGY-R006.3`.
- A burn, a flood and a dig touch one tree: the first event in log order wins and the others find no tree. Rows: `CITY-ECOLOGY-R005.3`.
- A lake dries: its fish die and the count falls. Rows: `CITY-ECOLOGY-R007.3`.
- A save names a species of a removed pack: a near relative stands in and the id is kept. Rows: `CITY-ECOLOGY-R009`.
- An airless world: no plant, no wind, no fire and no sound on the same path. Rows: `CITY-ECOLOGY-R008`.

## Requirements

- **FR-001**: Placement is a deterministic function of the ground, with spacing, groves, layers, succession, treeline, lean and local change after an edit. Rows: `CITY-ECOLOGY-R001.1`–`CITY-ECOLOGY-R001.8`.
- **FR-002**: Species are data records with a grammar, growth stages, materials and seasons, and a missing species fails small. Rows: `CITY-ECOLOGY-R002.1`–`CITY-ECOLOGY-R002.6`, `CITY-ECOLOGY-R009`.
- **FR-003**: Forests draw in four forms with fades, crown splats and GPU culling. Rows: `CITY-ECOLOGY-R003.1`–`CITY-ECOLOGY-R003.6`.
- **FR-004**: Wind and bodies move the plants. Rows: `CITY-ECOLOGY-R004.1`–`CITY-ECOLOGY-R004.4`.
- **FR-005**: Players fell, plant and clear, and each change is an entry of the planet log. Rows: `CITY-ECOLOGY-R005.1`–`CITY-ECOLOGY-R005.5`.
- **FR-006**: Wildfire follows fuel, moisture, wind and slope, draws flames and smoke, and leads to regrowth. Rows: `CITY-ECOLOGY-R006.1`–`CITY-ECOLOGY-R006.7`.
- **FR-007**: Animal populations, herds, flocks and fish live in the biomes. Rows: `CITY-ECOLOGY-R007.1`–`CITY-ECOLOGY-R007.6`.
- **FR-008**: The ecology is one game system with one step order, one save part and metrics. Rows: `CITY-ECOLOGY-R008`.
- **FR-009**: Land outside every city limit is wild and full. Rows: `CITY-ECOLOGY-R010`.
- **FR-010**: Hot-path proof: land anywhere and find a living place. Rows: `CITY-ECOLOGY-R011`.

## Success Criteria

- **SC-001**: The vista scene with one million visible plants costs at most 3 ms p95 on the planet reference GPU host. Rows: `CITY-ECOLOGY-R003.4`.
- **SC-002**: Two builds of a plant cell in any order give equal plants, and no pair stands nearer than its radius. Rows: `CITY-ECOLOGY-R001.2`.
- **SC-003**: A change of plant form causes no block step above 8 of 255. Rows: `CITY-ECOLOGY-R003.2`.
- **SC-004**: The spread rate of 5 published fuel types lies within 10 percent of its reference value. Rows: `CITY-ECOLOGY-R006.3`.
- **SC-005**: After fell, plant, burn and reload the plant lists are equal. Rows: `CITY-ECOLOGY-R005.3`.
- **SC-006**: The ecology step costs at most 3 ms p95 of a tick on the reference CPU. Rows: `CITY-ECOLOGY-R008`.

## Assumptions

- Biome, climate, water and rock facts come from CITY-PLANET, and this spec stores none of them again.
- City parks and street trees stay scenery of CITY-WORLD and share the species.
- Fire of props, vehicles and weapons stays with CITY-COMBAT, and the two fire systems hand heat to each other.
- Item yields and recipes stay with CITY-CRAFT.

## Why a new spec

CITY-WORLD owns the motion of island trees and a small set of birds. CITY-PLANET seeds a species list for each biome. CITY-COMBAT burns single props. None of them owns placement on a planet, growth, detail from a leaf to orbit, plants in the edit log, wildfire or populations. These parts change together and share one plant list, so one directory owns them.

## Scope and interfaces

Owned: plant placement, species, growth, plant drawing, plant motion, harvest and planting, wildfire, succession, animal populations and their groups. Read: `sampleBiome`, the survey, the strata, the climate step, `windAt`, the planet edit log. Offered: the plant list of a cell, the crown cover, the fuel and fire cells, and the animal counts.
