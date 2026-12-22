# CITY-EXPLORE — Exploration, survey, scanning, anomalies and mining

**Owner:** arbora-city. Owns discovery and cataloguing, scanning and survey, charts, anomalies, asteroid and underground mining, refining and haul routes as play. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Exploration and mining play for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-COSMOS-R004, CITY-COSMOS-R005, CITY-COSMOS-R013, CITY-PLANET-R001, CITY-SHIPBUILD-R009, CITY-WARP-R007, CITY-EMPIRE-R004, CITY-RUNTIME-R003

## Outcome

A player flies to a new system, watches its star appear, scans planets to learn their habitability and resources, charts routes and hazards, investigates rare anomalies, mines asteroids and underground deposits, refines ore into ingots and parts, and hauls cargo to a market. Each object moves from unknown to catalogued, every action has a numeric rule, and risks (collisions, radiation, tool failure, pirates, collapses) are real. This is play content; the live platform counterpart (search as exploration, ingestion as mining) is CITY-DISCOVERY.

## User Scenarios & Testing

### User Story 1 - Discover and survey a world (Priority: P1)

A player arrives in a new system, scans a planet and reads its survey.

**Acceptance Scenarios**:

1. **Given** a ship arriving in an undiscovered system, **When** it arrives, **Then** the star is catalogued and nothing else is known.
2. **Given** a ship within sensor range of a planet, **When** it scans at strength 3 for 10 s, **Then** the planet is surveyed with habitability and resources at confidence 1.0.
3. **Given** a scan at strength 1, **When** it finishes, **Then** values vary within 50% of the truth and show confidence 0.5.
4. **Given** a ship that leaves 5,000 km during a scan, **When** it moves out, **Then** the scan cancels.

### User Story 2 - Chart routes, hazards and resources (Priority: P2)

A player sees where the safe and dangerous places are.

**Acceptance Scenarios**:

1. **Given** a travelled link, **When** the map opens, **Then** the link is drawn solid and unvisited links dashed.
2. **Given** a detected O star, **When** the map opens, **Then** a radiation zone shows around it.
3. **Given** a surveyed planet with 3 deposits, **When** the map opens, **Then** 3 resource nodes show.

### User Story 3 - Investigate an anomaly (Priority: P2)

A player finds a derelict, investigates it and gets a reward or a hazard.

**Acceptance Scenarios**:

1. **Given** scan strength 1, **When** the player tries to investigate, **Then** the action is refused.
2. **Given** strength 2 within 10 km, **When** 60 s pass, **Then** the anomaly resolves to its seeded outcome.

### User Story 4 - Mine, refine and haul (Priority: P1)

A player mines an asteroid, refines the ore and delivers it for credits.

**Acceptance Scenarios**:

1. **Given** a laser at richness 0.5, **When** the player mines for a minute, **Then** 45 kg of ore is extracted.
2. **Given** 60 kg of iron ore, **When** the refinery runs for 2 minutes, **Then** 30 kg of iron ingot is produced.
3. **Given** a haul route and a ship, **When** the cargo is delivered, **Then** credits equal quantity times price times 0.95.
4. **Given** an unsupported span over 6 m underground, **When** time passes, **Then** the chance of collapse rises and a collapse traps whoever is inside.

### Edge Cases

- An empty body (zero remaining) shows no resource node and stops extraction.
- A ship without sensors detects nothing and learns only what it flies into.
- A system older than its star lifespan is never generated (CITY-COSMOS-R003.16).
- A haul ship out of fuel stops the cycle until refuelled.
- A pirate encounter is an event record; the fight itself belongs to combat.
- An anomaly outcome of `signal` reveals an anomaly in a neighbour system.

## Requirements

- **FR-001**: Discovery and cataloguing through an explicit machine. Rows: `CITY-EXPLORE-R001`, `CITY-EXPLORE-R001.1`–`CITY-EXPLORE-R001.4`.
- **FR-002**: Scanning and survey with a confidence. Rows: `CITY-EXPLORE-R002`, `CITY-EXPLORE-R002.1`–`CITY-EXPLORE-R002.3`.
- **FR-003**: Charts of routes, hazards and resource nodes. Rows: `CITY-EXPLORE-R003`, `CITY-EXPLORE-R003.1`–`CITY-EXPLORE-R003.3`.
- **FR-004**: Seeded anomalies with investigation and outcomes. Rows: `CITY-EXPLORE-R004`, `CITY-EXPLORE-R004.1`–`CITY-EXPLORE-R004.3`.
- **FR-005**: Asteroid and underground mining with real risks. Rows: `CITY-EXPLORE-R005`, `CITY-EXPLORE-R005.1`–`CITY-EXPLORE-R005.5`.
- **FR-006**: Refining ore to ingots and parts. Rows: `CITY-EXPLORE-R006`, `CITY-EXPLORE-R006.1`–`CITY-EXPLORE-R006.3`.
- **FR-007**: Haul routes from mine to market. Rows: `CITY-EXPLORE-R007`, `CITY-EXPLORE-R007.1`–`CITY-EXPLORE-R007.3`.
- **FR-008**: Everything wired and proven in the served page. Rows: `CITY-EXPLORE-R008`, `CITY-EXPLORE-R008.1`–`CITY-EXPLORE-R008.2`.
- **FR-009**: Every region holds sights worth the trip. Rows: `CITY-EXPLORE-R009`.

## Success Criteria

- **SC-001**: A scanned planet shows habitability and resources at the stated confidence and an unscanned one shows nothing. Rows: `CITY-EXPLORE-R002.1`–`CITY-EXPLORE-R002.3`.
- **SC-002**: Each object follows unknown, detected, scanned, catalogued with illegal moves refused. Rows: `CITY-EXPLORE-R001.1`–`CITY-EXPLORE-R001.4`.
- **SC-003**: Mining rates, risks and collapse follow the stated numbers over seeded runs. Rows: `CITY-EXPLORE-R005.2`–`CITY-EXPLORE-R005.5`.
- **SC-004**: Ore refines to ingots and parts at the stated ratios and delivered cargo pays quantity times price times 0.95. Rows: `CITY-EXPLORE-R006.1`–`CITY-EXPLORE-R006.3`, `CITY-EXPLORE-R007.1`–`CITY-EXPLORE-R007.3`.
- **SC-005**: One served run discovers, surveys, mines, refines and hauls inside the mobile frame budget. Rows: `CITY-EXPLORE-R008.1`–`CITY-EXPLORE-R008.2`.

## Assumptions

- Exploration state is per save and per player; the catalog of objects is deterministic from the seed (CITY-COSMOS).
- Material IDs (`ore.iron`, `ingot.iron`, `part.plate`) are names; the crafting domain owns item records, stacks and inventory.
- A pirate encounter and a combat drone are data and event records; combat rules belong to CITY-COMBAT.
- Mining and refining are play content and need no ecosystem analogy.
- A 4 GB server holds at most 64 active drones and 25 resident sectors in total across all players.

## Why a new spec

The vision's expansion step needs a reason to travel: finding worlds, learning what they hold and extracting it. The cosmos spec generates the worlds and the planet spec holds their resources, but nothing says how a player discovers, scans, charts, mines or hauls them. This spec adds that play loop with numeric rules, kept apart from the live discovery layer of CITY-DISCOVERY.

## Scope and interfaces

- Owns the discovery machine, detection, catalogue and new-system reveal.
- Owns scanning, the survey record, charts, hazard markers and resource nodes.
- Owns anomalies, mining, underground shafts, mining risks, refining and haul routes.
- Does not own object generation, belts or the habitability report (CITY-COSMOS).
- Does not own ship stats, drones or the rover (CITY-SHIPBUILD) or jumps (CITY-WARP).
- Does not own inventory, items or crafting (CITY-CRAFT) or combat (CITY-COMBAT).
- Does not own the live ecosystem search and ingestion view (CITY-DISCOVERY).
