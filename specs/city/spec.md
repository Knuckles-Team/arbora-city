# CITY-WORLD — Arbora City

**Owner:** arbora-city. The host page that embeds the city stays in overstory. Cross-repo IDs: the provider-side fleet-catalog row is recorded in [contracts/arbora-fleet-catalog.md](contracts/arbora-fleet-catalog.md).

Component: Arbora City engine
Depends-on: none
References: [ARBORA fleet catalog operations](https://github.com/Knuckles-Team/arbora) (`fleet.catalog.list`), [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)
Code: ../../src/engine/core/sim.ts ../../src/engine/index.ts

## Outcome

A person opens one page and sees their city — a platform visualization built on a procedurally generated colony planet within a procedurally generated solar system. Every core platform component is a landmark building; every connector in the Arbora fleet is a building in the connector district — served connectors stand built and online, registered connectors stand as planned plots; every AI agent and human operator is a walking low-poly character. Autonomous work is visible at a glance: agents travel, work, commit knowledge and sleep on a day/night cycle, and an activity feed speaks the platform's operation vocabulary. Every simulated element is labelled as such; every visual encodes one fact, and nothing moves without a reason.

The city is a visual metaphor for Arbora's platform ecosystem, situated on a planet surface (CITY-PLANET) and governed by empire policies (CITY-EMPIRE). The city's economic engine renders the visible consequences of governance decisions: tax and budget policies appear as building health and treasury changes, zoning decisions appear as zone-type overlays, and inter-colony diplomacy affects trade routes visible on the road graph. The city does not make policy decisions — it visualizes the consequences of those decisions.

## User Scenarios & Testing

### User Story 1 - See the platform as a living city (Priority: P1)

A person opens the city page and immediately sees the platform: the seven core landmarks, every served connector built and online, every registered connector as a planned plot, and the agent population moving.

**Acceptance scenarios**

1. Given Arbora serves the fleet catalog, When the city page loads, Then the connector district shows one building per fleet server: a built online building for each `served` pack and a planned plot for each `registered_unpublished` pack, and the mode badge reads `LIVE`.
2. Given the fleet catalog has 7 served and 67 registered-unpublished servers, When the page loads, Then the stat bar reads `7/74 connectors online` (arbora core is a landmark, not a connector) and all 74 plots are named.
3. Given the person selects any building, When the selection lands, Then the inspector shows the building's role, its fleet pack status, its tools (served only) and its internal locations.

### User Story 2 - Ecosystem growth is visible (Priority: P1)

A registered connector is published by Arbora. The city reflects it without redeployment.

**Acceptance scenarios**

1. Given a connector is a planned plot, When its pack status becomes `served` in a refreshed fleet read, Then the plot shows a building rising (crane animation, progress milestones in the feed) and the online count rises by one.
2. Given the district is fully plotted, When the catalog outgrows the district, Then onboarding of a new connector is refused with a visible queued event; the district is sized (78 plots) so this cannot occur with the current catalog.

### User Story 3 - Simulated operators are never mistaken for real ones (Priority: P1)

A person can always tell a simulated operator character from an AI agent, and can see which elements of the city are simulated.

**Acceptance scenarios**

1. Given the population list is open, When the person reads any row, Then the row shows an `AI` or `NPC` kind badge plus the character's state and context bar; the NPC rows are labelled simulated.
2. Given the page shows the full population, When the city boots, Then it contains exactly 14 AI agents and 3 simulated operator characters (NPC kind), each a distinct pinned low-poly GLB character.

### User Story 4 - Steer the platform from the city (Priority: P2)

A person dispatches a task and inspects any character or building.

**Acceptance scenarios**

1. Given an idle agent exists, When the person presses dispatch, Then a human operator assigns the task and the feed shows the full chain: assign → travel → tool call → tool result → knowledge commit → idle, within 60 real seconds at 1× speed.
2. Given the person selects a character, When the selection lands, Then the camera focuses and the inspector shows kind, state, current task, context budget, mood and recent events.

### User Story 5 - Cheap and lazy (Priority: P2)

The city must not slow the rest of the operator workspace.

**Acceptance scenarios**

1. Given another page is open, When the city route has never been visited, Then the 3D scene library has not been downloaded (lazy route chunk).
2. Given the city loads, When every pinned character asset has been fetched, Then each pinned file was fetched exactly once (verified-byte reuse) and total pinned asset weight stays under 5 MB.

### User Story 8 - Economy tick stays under budget (Priority: P1)

The economic simulation must complete within its 100ms budget (10Hz) even at maximum city scale.

**Acceptance scenarios**

1. Given 500 buildings with 20 co-simulation steps, When the economy tick fires, Then it completes in < 10ms (validated: 0.21ms at 500 buildings).
2. Given 50 active + 450 dormant colonies with lazy simulation, When the tick fires, Then effective time is < 10ms (validated: 0.004ms with lazy off-screen colonies).
3. Given 1000 buildings, When the economy tick fires, Then it completes within budget (validated: < 10ms at 1000 buildings).
4. Given 5000 buildings with 20 steps, When the economy tick fires, Then it completes in ~3ms (validated: 5000 buildings at ~3ms/tick).

**Breaking point:** ~8000-12000 buildings hits the 10ms budget. Linear scaling confirmed (2x count ≈ 2x time). Lazy simulation (2% active) provides significant speedup.

**Prototype validation (2026-12-01):** 4 automated tests in `tests/arch-proto/economy-10hz.test.ts` confirm the 20-step co-simulation loop is 47× faster than the 10ms budget even at 500 buildings.

**Batch 2 validation (2026-12-02):** 6 additional tests in `tests/arch-proto/economy-scaling.test.ts` extend scaling beyond 500 buildings. Economy scales linearly up to 5000 buildings (~3ms/tick). Breaking point at ~8000-12000 buildings.

### User Story 6 - Degrade honestly (Priority: P1)

Every failure path is visible and typed.

**Acceptance scenarios**

1. Given the Arbora fleet operation is unreachable, When the city page loads, Then the mode badge reads `SIMULATED`, the city boots from the bundled fleet snapshot, and the banner states the reason.
2. Given a pinned character asset fails to fetch or hash, When the city retries once and fails again, Then that character renders as a placeholder cube, a typed `asset.failed` event appears in the feed, and the other characters are unaffected.
3. Given WebGL is unavailable, When the page loads, Then a 2D schematic of the same city graph renders with the same characters, events and inspector.
4. Given the WebGL context is lost, When the loss is not restored, Then the 2D schematic takes over the canvas — no dead canvas.

### User Story 7 - See governance's visible consequences (Priority: P2)

Governance policies are made by empire/ (CITY-EMPIRE) — tax changes, budget allocations, zoning decisions, trade agreements. The city renders the economic consequences of those decisions: building health changes, treasury fluctuations, road traffic from trade, and zone-type overlays. The city does not make governance decisions — it shows their effects.

**Acceptance scenarios**

1. Given empire/ applies a tax increase, When the city renders, Then building health (R102) shows delayed visible consequences on the timeline (R111) — buildings degrade as treasury contributions drop.
2. Given empire/ changes a zone type, When the city renders, Then the zone-type overlay (R112) shows the new zone type; the zoning paint tool previews changes before they are committed by empire/.
3. Given inter-colony trade is established (CITY-EMPIRE), When the city renders, Then road traffic on trade routes increases (R104, R106) and commercial buildings see more foot traffic (R108).

### Edge Cases

- Arbora unreachable → `SIMULATED` mode with the bundled fleet snapshot; banner states the reason; simulation continues.
- The WebGL context is lost → the 2D schematic takes over; the simulation and the feed continue uninterrupted.
- The city is quiet by default → with no operator action, no agent moves on its own; the labelled demo mode restores the continuous behaviour.
- A pinned asset fails to fetch or hashes wrong → retry once; on second failure the character renders as the placeholder cube, a typed failure event is emitted, and the feed shows it.
- Onboarding with no empty plot → refused with a visible queued event. The district (78 plots) exceeds the current catalog (74 connectors), so this fires only if the catalog outgrows the district.
- Night arrives while an agent is working → the agent finishes the current tool call, returns home, and receives no new assignments until morning.
- Two agents commit to the vault simultaneously → both pulses render; the knowledge counter increments once per commit event.
- A governance change from empire/ → the economic consequences appear with a delay (R111), not instantly; the timeline panel shows the sequence of policy → economic effect → building health change.
- A zoning change from empire/ → the zoning paint tool (R112) shows the change in preview mode; the actual zone type change is applied through empire/'s decision flow.

## Requirements

The [island generation and entry contract](generation-and-entry.md) defines reproducible growth, dry-ground validation and discovery from the city's planetary context.

The [modular asset pack](asset-pack.md) expands R048.1–R048.6. A player must recognize a fuel station, bus stop and mixed-use frontage at street height. They must be able to follow an elevated route across a canal and enter a furnished building. A seeded city must assemble these scenes from reusable modules across irregular road layouts. See [requirements](requirements.md) and the [acceptance matrix](test-spec.md#modular-asset-pack-acceptance).

- **FR-001**: The city is a hosted app at `/apps/city` with an honest mode — live fleet, or a labeled simulated fallback over the bundled snapshot — a 2D fallback when WebGL is absent, and lazy loading that leaves the shell bundle untouched. Rows: the host page row R001, the host page row R003, CITY-WORLD-R015, the host page row R016.
- **FR-002**: The connector district is the live fleet: one named plot per fleet server, served packs built online, registered packs planned, and a visible construction sequence when a pack is published. Rows: CITY-WORLD-R002, CITY-WORLD-R008.
- **FR-003**: Seven core landmarks (one per platform component) and a pinned, permissive-licensed character population — 14 AI agents plus 3 simulated operator characters, re-kinded as NPC and labelled simulated. Rows: CITY-WORLD-R004, CITY-WORLD-R005.
- **FR-004**: A seeded, deterministic simulation of agent and operator activity: an explicit state machine with one guarded transition, dispatch and approval, day/night, speed control, selection and inspector. Rows: CITY-WORLD-R006, CITY-WORLD-R007, CITY-WORLD-R011.
- **FR-005**: An activity feed in the platform's typed event vocabulary, and pinned asset verification at startup. Rows: CITY-WORLD-R010.
- **FR-007**: The follow-on world: enterable buildings, live ecosystem mirroring, Medulla-backed layout, NPC dialogue, visitor presence and asset scale-out — each naming its owner rows in the arbora and medulla specs. Rows:, CITY-WORLD-R021, CITY-WORLD-R022.
- **FR-008**: The city reads like the platform it mirrors: one visual encoding table with an always-on legend, quiet-by-default activity with a labelled demo mode, full keyboard accessibility, performance budgets as acceptance criteria, a time scrubber over deterministically replayable history, and a first-visit tour. Rows: CITY-WORLD-R025, CITY-WORLD-R026, CITY-WORLD-R030.
- **FR-009**: The flagship bar: the 3D view meets the shared fidelity bar (the browser-design-system spec's R012.1–R012.9 rows), operators shape the layout through validated, animated, stored edits, and the cast reads as the fleet — one shared rig with role encoding replacing the borrowed roster. Rows: CITY-WORLD-R031, CITY-WORLD-R032, CITY-WORLD-R033.
- **FR-010**: Closed-loop city sim (A+): the economic engine drives the visible world — demand markers spawn ghost building outlines on empty lots (R101), building economic health modulates 3D wall colour/roughness (green→red gradient, pristine/worn/run-down/abandoned tiers) and window emissive intensity (R102), occupancy state drives per-window lit patterns (R103), economy-driven vehicle generation spawns commuter/freight/construction vehicles based on economic state (R104), edge congestion tracking drives traffic slowdowns (R105), freight goods transport carries goods types on the road graph (R106), characters commute between home plots and work buildings via road paths (R107), foot traffic accumulates at commercial buildings (R108), street density maps vehicles per plot (R109), economic mood modulates character walk speed 0.7-1.2× (R110), economic consequences of empire's tax/budget policies appear in a timeline panel with delayed visible consequences (R111), zoning visualization shows current zone types on the 2D/3D view and previews changes — actual zoning decisions are delegated to empire/ policy actions (R112), service network radius visualization overlays the 2D/3D view (R113), treasury projection chart displays future 50-tick treasury trajectory (R114), and integration tests verify the full economic loop demand→construction→characters→income→demand closes over 20 ticks. Rows: CITY-WORLD-R101, CITY-WORLD-R102, CITY-WORLD-R103, CITY-WORLD-R106, CITY-WORLD-R108, CITY-WORLD-R109, CITY-WORLD-R110, CITY-WORLD-R111, CITY-WORLD-R112, CITY-WORLD-R113, CITY-WORLD-R114, CITY-WORLD-R116.

## Success Criteria

- **SC-001**: First load shows all 17 characters, the 7 landmarks, and one named plot per fleet connector, with the served ones built and online. Rows: CITY-WORLD-R002, CITY-WORLD-R004, CITY-WORLD-R005.
- **SC-002**: A dispatched task produces a complete event chain (assign → travel → at least one tool call → commit → idle) within 60 real seconds at 1× speed. Rows: CITY-WORLD-R006, CITY-WORLD-R007.
- **SC-003**: A connector building completes construction within 30 real seconds at 1× speed; the new building receives its first agent visit within 2 real minutes. Rows: CITY-WORLD-R008.
- **SC-006**: A+ closed-loop: (1) demand markers appear as ghost building outlines on empty lots before construction, colour-coded by zone type (green=resident, blue=commercial, orange=industrial); (2) buildings show economic health through 3D visuals — healthy buildings are brighter/smoother, distressed buildings shift to red and become rougher, with four tiers (pristine ≥0.8, worn 0.5-0.8, run-down 0.2-0.5, abandoned <0.2); (3) window emissive intensity scales with occupancy state (occupied=lit, unoccupied=dark); (4) vehicles move on the road graph with economy-driven density — commuter vehicles spawn from residential↔commercial, freight trucks carry goods types industrial→commercial, construction vehicles gather at active sites; (5) character commute paths are generated via road graph from home to work building; (6) characters with economic mood walk at speed 0.7-1.2× normal; (7) foot traffic accumulates at commercial buildings during business hours; (8) economic consequences of empire's tax/budget policies appear in a policy timeline panel with delayed visible consequences on building health and treasury; (9) zoning visualization shows current zone types on the 2D/3D view — actual zoning decisions are delegated to empire/ policy actions; (10) treasury projection chart displays the next 50-tick treasury trajectory with a gradient fill; (11) service network radius visualizes funded vs unfunded coverage. The full economic loop (demand → construction → characters → income → demand) closes and stabilises over 20 ticks. Rows: CITY-WORLD-R101, CITY-WORLD-R102, CITY-WORLD-R103, CITY-WORLD-R106, CITY-WORLD-R108, CITY-WORLD-R109, CITY-WORLD-R110, CITY-WORLD-R111, CITY-WORLD-R112, CITY-WORLD-R113, CITY-WORLD-R114, CITY-WORLD-R116.

## Assumptions

- City *activity* (walking agents, tasks, day/night) is the seeded deterministic simulation in both modes in this delivery; `LIVE` covers the connector district only — the building list comes from the fleet, and every activity element is labelled simulated (per-event provenance, feed badge). Live run-event consumption is the follow-on row CITY-SOURCE-R004, not part of this delivery.
- The fleet catalog served by Arbora is the single authority for the connector district; the 78-plot district exceeds the current 74-connector catalog, so growth never needs to extend the city geometry.
- Character assets are pinned and permissively licensed: one shared rig with role variants per CITY-WORLD-R033 (the 2026-11-17 delivery carried the 18-file rider pack); buildings, roads and water are procedural geometry, not assets.
- Target platforms are modern browsers; WebGL availability is probed at runtime and the 2D schematic covers its absence.
- Success criteria are measured in real seconds at 1× (what an operator waits), while the in-game clock runs at timeScale 144 (one day = ten real minutes).
- The city's economic engine is a consequence layer: it renders the visible effects of governance decisions made by empire/ (CITY-EMPIRE). The city does not make governance decisions itself.
- The city is situated on a procedurally generated planet (CITY-PLANET). The planetary terrain, resources, and climate provide the base for the city layout.
- Inter-colony trade from empire/ diplomacy affects city traffic and economic state through visible consequences (road density, building health).

## Why a new spec

Search: `git grep -n -i "city\|connector district\|simulated city" -- specs` finds no WebUI row for a platform-city view. OVERSTORY-APPS owns the app shell and the `AppSurface` contract the city implements. OVERSTORY-API owns the arbora client seam the city's host routes ride on. No existing spec owns city presentation, the fleet-to-city mapping, or the simulation core. This spec owns all three and extends none of them.

After CITY-PLANET and CITY-EMPIRE were added, this spec owns the city-as-platform-visualization layer specifically: the platform is a living city, the city sits on a planet, and the planet is governed by empire policies.

## Scope and interfaces

- Owns the `/apps/city` page, the `city` hosted app (host routes under `/api/apps/city`), the fleet-to-city mapping, the simulation core, the 3D/2D renderers and the pinned character assets.
- Owns the economic simulation as the visible consequence of governance decisions: building health, treasury, traffic, and zone-type visualization.
- Does not own fleet state. Arbora serves the fleet catalog (`fleet.catalog.list`); the city reads it through the host only.
- Does not own run-event streaming into the city. Consuming live run events is the follow-on row CITY-SOURCE-R004; this delivery wires live *fleet state* and keeps city *activity* in the deterministic simulation, marked `SIMULATED` in the UI.
- Does not own generated building art. A later phase (CITY-KIT-R008) admits generated facade/sign art through new lockfile entries with per-asset provenance.
- Does not own governance policies (CITY-EMPIRE): tax changes, budget allocations, zoning decisions, trade agreements, and diplomacy are empire's decisions. The city renders the economic consequences.
- Does not own planetary generation (CITY-PLANET): the planet's terrain, resources, climate, and sector layout provide the base for the city.
- Does not own inter-colony diplomacy (CITY-EMPIRE): trade routes and diplomatic events are managed by empire/; the city renders their economic effects.
- Does not own governance simulation (CITY-EMPIRE): citizen satisfaction, policy preview, and colony evolution are empire's responsibilities.

## Data model

- **Character** — `id`, `kind` (`ai` | `human`), `name`, `riderId`, `state` (`idle` | `tasked` | `traveling` | `working` | `committing` | `sleeping` | `patrolling`), `contextUsage` (0–100), `mood`, `homePlot`, `eventRefs[]`.
- **Building** — `id`, `category` (`core` | `connector`), `name`, `role`, `fleetServer` (connector only), `packStatus` (`served` | `registered_unpublished`), `tools[]`, `rooms[]`, `online` (bool), `visitCount`, `economicHealth` (0–1), `occupancyState` (`vacant` | `construction` | `new` | `mature` | `declining` | `abandoned`).
- **Task** — `id`, `agentId`, `buildingId`, `toolName`, `state` (`queued` | `pending_approval` | `active` | `done` | `failed`), `approvalRequired` (bool).
- **Event** — `id`, `type` (typed vocabulary, see plan.md), `ts` (in-game seconds since midnight), `refs` (`characterId`, `buildingId`, `taskId`), `detail`.
- **CityState** — `day`, `clock` (in-game seconds since midnight, 0–86400), `mode` (`live` | `simulated`), `knowledgeCommitted`, `toolCalls`, `incidents`, `approvals`, `connectorsOnline`, `treasury`, `zoneMap`, `buildingHealthMap`.

### Time model

The in-game clock runs at a fixed `timeScale` (144 in-game seconds per real second at 1×), so one in-game day is ten real minutes and the day/night cycle reads as a living city. Character actions — walking, tool calls, construction, task cadence — are paced in **real** seconds at 1× so motion and work look natural; the speed control multiplies the clock and the action timers together. Success criteria are therefore measured in real seconds (what an operator actually waits), not in-game seconds.

### Minimum Viable City (MVC)

A testable city must have all of the following at minimum. If any of these are missing, the city is not ship-able. Each requirement below is a gate.

| Gate | Requirement | Owning row(s) |
|---|---|---|
| MVC-1 | One seeded island with one road class, at least 7 core landmarks and at least 1 connector plot | CITY-WORLD-R004, CITY-WORLD-R002 |
| MVC-2 | At least one character that moves (AI agent or simulated operator) | CITY-WORLD-R005, CITY-WORLD-R006 |
| MVC-3 | One event in the activity feed with provenance label | CITY-WORLD-R010 |
| MVC-4 | A working camera that transitions between Overview, Street, and FirstPerson modes | CITY-AVATAR-R001, CITY-AVATAR-R002 |
| MVC-5 | A selection system: click or keyboard-select an entity and see the inspector | CITY-WORLD-R011, CITY-HUD-R001 |
| MVC-6 | A HUD with mode badge, stat bar and activity feed rendering readable text | CITY-HUD-R002, CITY-HUD-R003, CITY-HUD-R006 |
| MVC-7 | 2D schematic fallback when 3D is unavailable | CITY-WORLD-R015, CITY-RENDER-R001 |

The MVC is the v1 target. All specs must support at least the MVC before any additional feature is considered ship-able.
