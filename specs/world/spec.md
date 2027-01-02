# CITY-WORLD — Arbora City

The city owns playable settlements, roads, parcels, zoning, services and accounts. [The game design decisions](../../docs/vision-reconciliation.md) define the starter build and accounting loop. CITY-MAPPING owns the optional live projection of equivalent ecosystem concepts.

**Owner:** arbora-city. The host page that embeds the city stays in overstory. Cross-repo IDs: the provider-side fleet-catalog row is recorded in [contracts/arbora-fleet-catalog.md](contracts/arbora-fleet-catalog.md).

Component: Arbora City engine
Part: city.world — World and interiors
Depends-on: none
References: [ARBORA fleet catalog operations](https://github.com/Knuckles-Team/arbora) (`fleet.catalog.list`), [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)
Code: ../../src/engine/core/sim.ts ../../src/engine/index.ts

## Outcome

A person opens one page and sees their agent platform as a living city. Every
core platform component is a landmark building; every connector in the Arbora
fleet is a building in the connector district — served connectors stand built
and online, registered connectors stand as planned plots; every AI agent and
human operator is a walking low-poly character. Autonomous work is visible at
a glance: agents travel, work, commit knowledge and sleep on a day/night
cycle, and an activity feed speaks the platform's operation vocabulary. Every
simulated element is labelled as such; every visual encodes one fact, and
nothing moves without a reason.

## User Scenarios & Testing

### User Story 1 - See the platform as a living city (Priority: P1)

A person opens the city page and immediately sees the platform: the landmark
of each core project, every served connector built and online, every registered
connector as a planned plot, and the agent population moving.

**Acceptance scenarios**

1. Given Arbora serves the fleet catalog, When the city page loads, Then the
   connector district shows one building per fleet server: a built online
   building for each `served` pack and a planned plot for each
   `registered_unpublished` pack, and the mode badge reads `LIVE`.
2. Given the fleet catalog has 7 served and 67 registered-unpublished servers,
   When the page loads, Then the stat bar reads `7/74 connectors online`
   (arbora core is a landmark, not a connector) and all 74 plots are named.
3. Given the person selects any building, When the selection lands, Then the
   inspector shows the building's role, its fleet pack status, its tools
   (served only) and its internal locations.

### User Story 2 - Ecosystem growth is visible (Priority: P1)

A registered connector is published by Arbora. The city reflects it without
redeployment.

**Acceptance scenarios**

1. Given a connector is a planned plot, When its pack status becomes `served`
   in a refreshed fleet read, Then the plot shows a building rising (crane
   animation, progress milestones in the feed) and the online count rises by
   one.
2. Given the district is fully plotted, When the catalog outgrows the
   district, Then onboarding of a new connector is refused with a visible
   queued event; the district is sized (78 plots) so this cannot occur with
   the current catalog.

### User Story 3 - Simulated operators are never mistaken for real ones (Priority: P1)

A person can always tell a simulated operator character from an AI agent,
and can see which elements of the city are simulated.

**Acceptance scenarios**

1. Given the population list is open, When the person reads any row, Then the
   row shows an `AI` or `NPC` kind badge plus the character's state and
   context bar; the NPC rows are labelled simulated.
2. Given the page shows the full population, When the city boots, Then it
   contains exactly 14 AI agents and 3 simulated operator characters (NPC
   kind), each a distinct pinned low-poly GLB character.

### User Story 4 - Steer the platform from the city (Priority: P2)

A person dispatches a task and inspects any character or building.

**Acceptance scenarios**

1. Given an idle agent exists, When the person presses dispatch, Then a human
   operator assigns the task and the feed shows the full chain:
   assign → travel → tool call → tool result → knowledge commit → idle,
   within 60 real seconds at 1× speed.
2. Given the person selects a character, When the selection lands, Then the
   camera focuses and the inspector shows kind, state, current task, context
   budget, mood and recent events.

### User Story 5 - Cheap and lazy (Priority: P2)

The city must not slow the rest of the operator workspace.

**Acceptance scenarios**

1. Given another page is open, When the city route has never been visited,
   Then the 3D scene library has not been downloaded (lazy route chunk).
2. Given the city loads, When every pinned character asset has been fetched,
   Then each pinned file was fetched exactly once (verified-byte reuse) and
   total pinned asset weight stays under 5 MB.

### User Story 6 - Degrade honestly (Priority: P1)

Every failure path is visible and typed.

**Acceptance scenarios**

1. Given the Arbora fleet operation is unreachable, When the city page loads,
   Then the mode badge reads `SIMULATED`, the city boots from the bundled
   fleet snapshot, and the banner states the reason.
2. Given a pinned character asset fails to fetch or hash, When the city
   retries once and fails again, Then that character renders as a placeholder
   cube, a typed `asset.failed` event appears in the feed, and the other
   characters are unaffected.
3. Given WebGL is unavailable, When the page loads, Then a 2D schematic of
   the same city graph renders with the same characters, events and
   inspector.
4. Given the WebGL context is lost, When the loss is not restored, Then the
   2D schematic takes over the canvas — no dead canvas.

### User Story 7 - The settlement reacts to weather, overload and works (Priority: P2)

A mayor watches storm drains fill, a grid overload darken a district and a construction zone close a road. Street lights, barriers and traffic react.

**Acceptance Scenarios**:

1. **Given** a grid with 60 MW supply and 100 MW demand, **When** the tick runs, **Then** the lowest-priority parcels go dark and their street lights switch off.
2. **Given** an active construction zone, **When** it closes a road edge, **Then** vehicles reroute and the edge shows barriers.
3. **Given** heavy rain and full drains, **When** the drain check runs, **Then** a flood area appears and clears when the drains empty.

### User Story 8 - A player earns, spends and trades (Priority: P2)

A player starts with 500 credits, buys at a shop, bids at an auction, borrows from a bank and reads the net worth panel.

**Acceptance Scenarios**:

1. **Given** a transfer of 100 credits, **When** it completes, **Then** one ledger entry shows source, destination and amount.
2. **Given** an auction bid below the top bid plus 5%, **When** it is placed, **Then** it is refused.
3. **Given** a shop sale, **When** the player sells back, **Then** the shop pays 60% of the price.

### User Story 9 - Build a road through any land (Priority: P2)

A mayor draws a road from a settlement over a river and through a ridge. The plan shows its price, its cuts, its bridge and its tunnel before a stone moves.

**Acceptance Scenarios**:

1. **Given** two ends and a class, **When** the mayor asks for a plan, **Then** the grade limit holds and the price is shown.
2. **Given** a confirmed plan, **When** the road is built, **Then** the land has the cut and the fill, and a car drives to the far end.
3. **Given** a player who digs under the road, **When** the gap grows over 0.3 m, **Then** the section closes and a repair is offered.

### User Story 10 - Hear in time that the land turns bad (Priority: P2)

A dam, a flood or a lava flow changes the land of a settlement. The mayor gets one clear message with ways out before homes are lost.

**Acceptance Scenarios**:

1. **Given** a dam below the settlement, **When** the water rises, **Then** the message comes before the first home is wet.
2. **Given** an unsafe tile, **When** a growth step runs, **Then** no new building starts there.
3. **Given** a drain, **When** the tile dries, **Then** growth starts again.

### Edge Cases

- Arbora unreachable → `SIMULATED` mode with the bundled fleet snapshot;
  banner states the reason; simulation continues.
- The WebGL context is lost → the 2D schematic takes over; the simulation
  and the feed continue uninterrupted.
- The city is quiet by default → with no operator action, no agent moves on
  its own; the labelled demo mode restores the continuous behaviour.
- A pinned asset fails to fetch or hashes wrong → retry once; on second
  failure the character renders as the placeholder cube, a typed failure
  event is emitted, and the feed shows it.
- Onboarding with no empty plot → refused with a visible queued event. The
  district (78 plots) exceeds the current catalog (74 connectors), so this
  fires only if the catalog outgrows the district.
- Night arrives while an agent is working → the agent finishes the current
  tool call, returns home, and receives no new assignments until morning.
- Two agents commit to the vault simultaneously → both pulses render; the
  knowledge counter increments once per commit event.

## Requirements

The [island generation and entry contract](generation-and-entry.md) defines reproducible growth, dry-ground validation and discovery from Overstory.

The [modular asset pack](asset-pack.md) expands R048.1–R048.6. A player must recognize a fuel station, bus stop and mixed-use frontage at street height. They must be able to follow an elevated route across a canal and enter a furnished building. A seeded city must assemble these scenes from reusable modules across irregular road layouts. See [requirements](requirements.md) and the [acceptance matrix](test-spec.md#modular-asset-pack-acceptance).

- **FR-001**: The city is a hosted app at `/apps/city` with an honest mode — live fleet, or a labeled simulated fallback over the bundled snapshot — a 2D fallback when WebGL is absent, and lazy loading that leaves the shell bundle untouched. Rows: the host page row R001, the host page row R003, CITY-WORLD-R015, the host page row R016.
- **FR-002**: The connector district is the live fleet: one named plot per fleet server, served packs built online, registered packs planned, and a visible construction sequence when a pack is published. Rows: CITY-WORLD-R002, CITY-WORLD-R008.
- **FR-003**: One landmark for each core project and a pinned, permissive-licensed character population — 14 AI agents plus 3 simulated operator characters, re-kinded as NPC and labelled simulated. Rows: CITY-WORLD-R004, CITY-WORLD-R005.
- **FR-004**: A seeded, deterministic simulation of agent and operator activity: an explicit state machine with one guarded transition, dispatch and approval, day/night, speed control, selection and inspector. Rows: CITY-WORLD-R006, CITY-WORLD-R007, CITY-WORLD-R011.
- **FR-005**: An activity feed in the platform's typed event vocabulary, and pinned asset verification at startup. Rows: CITY-WORLD-R010.
- **FR-007**: The follow-on world: enterable buildings, live ecosystem mirroring, Medulla-backed layout, NPC dialogue, visitor presence and asset scale-out — each naming its owner rows in the arbora and medulla specs. Rows:, CITY-WORLD-R021, CITY-WORLD-R022.
- **FR-008**: The city reads like the platform it mirrors: one visual encoding table with an always-on legend, quiet-by-default activity with a labelled demo mode, full keyboard accessibility, performance budgets as acceptance criteria, a time scrubber over deterministically replayable history, and a first-visit tour. Rows: CITY-WORLD-R025, CITY-WORLD-R026, CITY-WORLD-R030.
- **FR-009**: The flagship bar: the 3D view meets the shared fidelity bar (the browser-design-system spec's R012.1–R012.9 rows), operators shape the layout through validated, animated, stored edits, and the cast reads as the fleet — one shared rig with role encoding replacing the borrowed roster. Rows: CITY-WORLD-R031, CITY-WORLD-R032, CITY-WORLD-R033.
- **FR-010**: Closed-loop city sim (A+): the economic engine drives the visible world — demand markers spawn ghost building outlines on empty lots (R101), building economic health modulates 3D wall colour/roughness (green→red gradient, pristine/worn/run-down/abandoned tiers) and window emissive intensity (R102), occupancy state drives per-window lit patterns (R103), economy-driven vehicle generation spawns commuter/freight/construction vehicles based on economic state (R104), edge congestion tracking drives traffic slowdowns (R105), freight goods transport carries goods types on the road graph (R106), characters commute between home plots and work buildings via road paths (R107), foot traffic accumulates at commercial buildings (R108), street density maps vehicles per plot (R109), economic mood modulates character walk speed 0.7-1.2× (R110), tax and budget policy changes appear in a timeline panel with delayed visible consequences (R111), zoning paint tool previews ghost buildings before commit (R112), service network radius visualization overlays the 2D/3D view (R113), treasury projection chart displays future 50-tick treasury trajectory (R114), and integration tests verify the full economic loop demand→construction→characters→income→demand closes over 20 ticks. Rows: CITY-WORLD-R101, CITY-WORLD-R102, CITY-WORLD-R103, CITY-WORLD-R106, CITY-WORLD-R108, CITY-WORLD-R109, CITY-WORLD-R110, CITY-WORLD-R111, CITY-WORLD-R112, CITY-WORLD-R113, CITY-WORLD-R114, CITY-WORLD-R116.

- **FR-011**: A seeded terrain field under every placement, and play services of power, street lights, water, drainage, parks and construction that address road edges and parcels. Rows: `CITY-WORLD-R118`, `CITY-WORLD-R119`, `CITY-WORLD-R119.1`, `CITY-WORLD-R119.2`, `CITY-WORLD-R119.3`, `CITY-WORLD-R119.4`, `CITY-WORLD-R119.5`, `CITY-WORLD-R119.6`, `CITY-WORLD-R119.7`, `CITY-WORLD-R119.8`, `CITY-WORLD-R119.9`, `CITY-WORLD-R119.10`, `CITY-WORLD-R119.11`, `CITY-WORLD-R119.12`, `CITY-WORLD-R119.13`, `CITY-WORLD-R119.14`, `CITY-WORLD-R119.15`, `CITY-WORLD-R119.16`, `CITY-WORLD-R119.17`, `CITY-WORLD-R119.18`, `CITY-WORLD-R119.19`, `CITY-WORLD-R119.20`, `CITY-WORLD-R119.21`, `CITY-WORLD-R119.22`, `CITY-WORLD-R119.23`, `CITY-WORLD-R119.24`, `CITY-WORLD-R119.25`.
- **FR-012**: Player money and trade as play: wallet, ledger, bank, loans, shops, auctions, black market, price history, rewards and net worth. Rows: `CITY-WORLD-R120`, `CITY-WORLD-R120.1`, `CITY-WORLD-R120.2`, `CITY-WORLD-R120.3`, `CITY-WORLD-R120.4`, `CITY-WORLD-R120.5`, `CITY-WORLD-R120.6`, `CITY-WORLD-R120.7`, `CITY-WORLD-R120.8`, `CITY-WORLD-R120.9`, `CITY-WORLD-R120.10`, `CITY-WORLD-R120.11`, `CITY-WORLD-R120.12`, `CITY-WORLD-R120.13`, `CITY-WORLD-R120.14`, `CITY-WORLD-R120.15`, `CITY-WORLD-R120.16`, `CITY-WORLD-R120.17`.
- **FR-013**: Roads on a planet plan their height, move earth, bridge water, tunnel rock and react to changed ground. Rows: `CITY-WORLD-R129.1`–`CITY-WORLD-R129.6`.
- **FR-014**: The suitability of settlement land is a live value that warns, limits and offers answers. Rows: `CITY-WORLD-R130.1`–`CITY-WORLD-R130.4`.
- **FR-015**: A city ends at its limit and the wild begins. Rows: `CITY-WORLD-R131`.
- **FR-016**: Nature lives inside the city. Rows: `CITY-WORLD-R132`.
- **FR-017**: A city climbs its hill and its mountain. Rows: `CITY-WORLD-R133`.
- **FR-018**: Villages stand in the wild and each has its own life. Rows: `CITY-WORLD-R134`.
- **FR-019**: Hot-path proof: fly over a mountain and find a village. Rows: `CITY-WORLD-R135`.
- **FR-020**: A street always offers something to do. Rows: `CITY-WORLD-R136`.
- **FR-021**: The first settlement opens with the buildings of the ecosystem. Rows: `CITY-WORLD-R137`.
- **FR-022**: Hot-path proof: found the first town and enter its buildings. Rows: `CITY-WORLD-R138`.
- **FR-023**: Roads follow the hills and the river banks. Rows: `CITY-WORLD-R129.7`.
- **FR-024**: The list of core projects comes from the ecosystem catalog. Rows: `CITY-WORLD-R139`.
- **FR-025**: Everything drawn is solid, can be broken and answers to touch. Rows: `CITY-WORLD-R148`.
- **FR-026**: Settlements range from a village to a metropolis with towers for kilometres. Rows: `CITY-WORLD-R149`.
- **FR-027**: Large cities have an airport. Rows: `CITY-WORLD-R150`.

## Success Criteria

- **SC-001**: First load shows all 17 characters, one landmark for each core project, and one named plot per fleet connector, with the served ones built and online. Rows: CITY-WORLD-R002, CITY-WORLD-R004, CITY-WORLD-R005.
- **SC-002**: A dispatched task produces a complete event chain (assign → travel → at least one tool call → commit → idle) within 60 real seconds at 1× speed. Rows: CITY-WORLD-R006, CITY-WORLD-R007.
- **SC-003**: A connector building completes construction within 30 real seconds at 1× speed; the new building receives its first agent visit within 2 real minutes. Rows: CITY-WORLD-R008.
- **SC-006**: A+ closed-loop: (1) demand markers appear as ghost building outlines on empty lots before construction, colour-coded by zone type (green=resident, blue=commercial, orange=industrial); (2) buildings show economic health through 3D visuals — healthy buildings are brighter/smoother, distressed buildings shift to red and become rougher, with four tiers (pristine ≥0.8, worn 0.5-0.8, run-down 0.2-0.5, abandoned <0.2); (3) window emissive intensity scales with occupancy state (occupied=lit, unoccupied=dark); (4) vehicles move on the road graph with economy-driven density — commuter vehicles spawn from residential↔commercial, freight trucks carry goods types industrial→commercial, construction vehicles gather at active sites; (5) character commute paths are generated via road graph from home to work building; (6) characters with economic mood walk at speed 0.7-1.2× normal; (7) foot traffic accumulates at commercial buildings during business hours; (8) tax and budget policy changes appear in a policy timeline panel with delayed visible consequences on building health and treasury; (9) zoning paint tool previews ghost buildings matching the selected zone type before commit; (10) treasury projection chart displays the next 50-tick treasury trajectory with a gradient fill; (11) service network radius visualizes funded vs unfunded coverage. The full economic loop (demand → construction → characters → income → demand) closes and stabilises over 20 ticks. Rows: CITY-WORLD-R101, CITY-WORLD-R102, CITY-WORLD-R103, CITY-WORLD-R106, CITY-WORLD-R108, CITY-WORLD-R109, CITY-WORLD-R110, CITY-WORLD-R111, CITY-WORLD-R112, CITY-WORLD-R113, CITY-WORLD-R114, CITY-WORLD-R116.

- **SC-007**: A grid overload darkens the lowest-priority parcels and their lights within one tick, and restore brings them back within one tick. Rows: `CITY-WORLD-R119.3`, `CITY-WORLD-R119.4`, `CITY-WORLD-R119.7`.
- **SC-008**: Every money move is one ledger entry and the ledger balances after each action. Rows: `CITY-WORLD-R120.2`.
- **SC-009**: A road over a river and through a ridge keeps its grade limit and is driven from end to end. Rows: `CITY-WORLD-R129.1`, `CITY-WORLD-R129.6`.
- **SC-010**: A dam below a settlement gives one warning before the first home is wet. Rows: `CITY-WORLD-R130.2`, `CITY-WORLD-R130.4`.

## Assumptions

- City *activity* (walking agents, tasks, day/night) is the seeded
  deterministic simulation in both modes in this delivery; `LIVE` covers the
  connector district only — the building list comes from the fleet, and
  every activity element is labelled simulated (per-event provenance, feed
  badge). Live run-event consumption is the follow-on row
  CITY-SOURCE-R004, not part of this delivery.
- The fleet catalog served by Arbora is the single authority for the
  connector district; the 78-plot district exceeds the current
  74-connector catalog, so growth never needs to extend the city geometry.
- Character assets are pinned and permissively licensed: one shared rig
  with role variants per CITY-WORLD-R033 (the 2026-11-17 delivery
  carried the 18-file rider pack); buildings, roads and water are
  procedural geometry, not assets.
- Target platforms are modern browsers; WebGL availability is probed at
  runtime and the 2D schematic covers its absence.
- Success criteria are measured in real seconds at 1× (what an operator
  waits), while the in-game clock runs at timeScale 144 (one day = ten real
  minutes).

## Why a new spec

Search: `git grep -n -i "city\|connector district\|simulated city" -- specs`
finds no WebUI row for a platform-city view. OVERSTORY-APPS owns the app shell
and the `AppSurface` contract the city implements. OVERSTORY-API owns the
arbora client seam the city's host routes ride on. No existing spec owns city
presentation, the fleet-to-city mapping, or the simulation core. This spec
owns all three and extends none of them.

## Scope and interfaces

- Owns the `/apps/city` page, the `city` hosted app (host routes under
  `/api/apps/city`), the fleet-to-city mapping, the simulation core, the
  3D/2D renderers and the pinned character assets.
- Does not own fleet state. Arbora serves the fleet catalog
  (`fleet.catalog.list`); the city reads it through the host only.
- Does not own run-event streaming into the city. Consuming live run events
  is the follow-on row CITY-SOURCE-R004; this delivery wires live
  *fleet state* and keeps city *activity* in the deterministic
  simulation, marked `SIMULATED` in the UI.
- Does not own generated building art. A later phase (CITY-KIT-R008)
  admits generated facade/sign art through new lockfile entries with
  per-asset provenance.

## Data model

- **Character** — `id`, `kind` (`ai` | `human`), `name`, `riderId`, `state`
  (`idle` | `tasked` | `traveling` | `working` | `committing` | `sleeping` |
  `patrolling`), `contextUsage` (0–100), `mood`, `homePlot`, `eventRefs[]`.
- **Building** — `id`, `category` (`core` | `connector`), `name`, `role`,
  `fleetServer` (connector only), `packStatus` (`served` |
  `registered_unpublished`), `tools[]`, `rooms[]`, `online` (bool),
  `visitCount`.
- **Task** — `id`, `agentId`, `buildingId`, `toolName`, `state`
  (`queued` | `pending_approval` | `active` | `done` | `failed`),
  `approvalRequired` (bool).
- **Event** — `id`, `type` (typed vocabulary, see plan.md), `ts` (in-game
  seconds since midnight), `refs` (`characterId`, `buildingId`, `taskId`),
  `detail`.
- **CityState** — `day`, `clock` (in-game seconds since midnight, 0–86400),
  `mode` (`live` | `simulated`), `knowledgeCommitted`, `toolCalls`,
  `incidents`, `approvals`, `connectorsOnline`.

### Time model

The in-game clock runs at a fixed `timeScale` (144 in-game seconds per real
second at 1×), so one in-game day is ten real minutes and the day/night cycle
reads as a living city. Character actions — walking, tool calls,
construction, task cadence — are paced in **real** seconds at 1× so motion
and work look natural; the speed control multiplies the clock and the action
timers together. Success criteria are therefore measured in real
seconds (what an operator actually waits), not in-game seconds.

## First Settlement • CITY-WORLD-R122

As mayor I can found a district, fund its growth and walk to the council chamber.
Given a dry claim, founding must save the mayor and create a road network and civic entrance.
Given funds above the reserve, a manual order must add its visible project and charge once.
When the governor owns construction, manual orders must refuse without changing the save.
Given a civic visit, utilities and a fed workforce, the charter must remain earned after reload.

## New map selection

The player can roll another world, copy its address and return to the previous city without losing progress.

## Terrain aware street networks

A new claim grows streets around its civic centre. A road order connects new districts without moving established lots.

## Regional city networks

The mayor can inspect a seeded network of connected cities after building the road.

## Regional freight economy

A shipment between the home market and a connected city changes actual food and credits on delivery.

## Independent city councils

Each connected town governs its own resource ledger on the regional calendar.

## Multi-commodity routes

Contracts move food, timber and machinery between inventory-backed regional markets.
