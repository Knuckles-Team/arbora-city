# CITY-EMPIRE — Governance, diplomacy, and multi-colony dynamics

[The campaign](../VISION.md) starts with a mayor and one settlement. Explicit governance rules drive the launch simulation. The colony ledger provides the source of truth during aggregation and expansion.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City empire simulation
Part: city.game.progress — Economy and progress
Depends-on: CITY-WORLD-R010, CITY-WORLD-R030, CITY-CONTROL-R001, CITY-PLANET-R005, CITY-PLANET-R007, CITY-SOURCE-R004, CITY-RUNTIME-R003.1, CITY-HUD-R002, CITY-RENDER-R001

## Outcome

The city is governed by a player-defined governance model. Citizens have satisfaction that changes with policies, events, and living conditions. The player makes decisions that affect the city's economy, culture, and direction. Multiple colonies can communicate and trade across the solar system. Each colony has its own governance, economy, and visual identity. The empire layer manages: governance models (Democracy, Council, Technocracy, Autocracy, Custom), citizen satisfaction (8 categories), policy actions (zoning, taxation, infrastructure, diplomacy, terraforming), inter-colony diplomacy (trade, communication, alliances, conflicts), colony evolution (independent simulation, crises, collapse, independence), and colony identity (name, governance, satisfaction, history, visual identity). The player influences but does not control every decision — colonies make their own choices.

## User Scenarios & Testing

### User Story 1 - Establish a governance model (Priority: P1)

A player establishes a governance model for their colony. The model determines how decisions are made, how resources are allocated, and how citizens participate.

**Acceptance Scenarios**:

1. **Given** a new colony, **When** the player selects a governance model (Democracy, Council, Technocracy, Autocracy, or Custom), **Then** the model determines the available policy actions, the citizen participation level, and the satisfaction calculation.
2. **Given** a governance model, **When** the player changes it, **Then** the change triggers a political event and may affect satisfaction and stability.
3. **Given** a governance model, **When** the player views the colony, **Then** the visual identity reflects the model (Democracy → green spaces, Autocracy → fortifications, Technocracy → advanced infrastructure).

### User Story 2 - Manage citizen satisfaction (Priority: P1)

Citizens have a satisfaction metric that changes based on living conditions, policies, events, and governance. The player sees satisfaction levels and can take actions to improve them.

**Acceptance Scenarios**:

1. **Given** a colony with basic infrastructure, **When** the player checks the satisfaction report, **Then** citizens have satisfaction scores (0–100) broken down by category: housing, food, health, education, work, entertainment, safety, and freedom.
2. **Given** a policy change (e.g., increase taxes), **When** the player applies the policy, **Then** satisfaction decreases in affected categories, and the effect is visible in the satisfaction report within one simulated day.
3. **Given** multiple policy actions, **When** the player reviews satisfaction trends, **Then** the report shows current scores and trends (+/– from previous period).

### User Story 3 - Make governance decisions (Priority: P1)

The player makes decisions that shape the colony: zoning, taxation, infrastructure investment, diplomacy, terraforming. Every decision has consequences.

**Acceptance Scenarios**:

1. **Given** a policy panel, **When** the player selects a policy (e.g., "Increase education budget by 10%"), **Then** the policy is applied and the HUD shows a preview of expected effects on satisfaction, economy, and growth.
2. **Given** a policy is active, **When** the player reviews the decision history, **Then** all past decisions are recorded with their effects and outcomes.
3. **Given** a policy preview, **When** the player sees the preview, **Then** it shows satisfaction effects, cost, and timeline based on current conditions.

### User Story 4 - Establish inter-colony diplomacy (Priority: P2)

The player's colony can communicate with other colonies on the same world or in other planets. Diplomacy includes trade, communication, alliances, and conflict.

**Acceptance Scenarios**:

1. **Given** two colonies on the same world, **When** the player opens the diplomacy panel, **Then** the panel shows the other colony's governance, economy, satisfaction, and available trade goods.
2. **Given** a trade agreement, **When** the trade route is established, **Then** resources flow between colonies, and both colonies see the economic impact in their reports.
3. **Given** multiple colonies, **When** an alliance or conflict is formed, **Then** diplomatic events appear in the activity feed and affect colony relations.

### User Story 5 - Watch colonies evolve (Priority: P2)

Colonies grow, adapt, and evolve independently. They can form alliances, go to war, collapse, or thrive. The player observes and influences but does not control everything.

**Acceptance Scenarios**:

1. **Given** multiple colonies on a world, **When** time passes, **Then** each colony evolves: infrastructure improves, population changes, governance may shift, and satisfaction fluctuates.
2. **Given** a crisis (natural disaster, economic collapse, political unrest), **When** the crisis hits one colony, **Then** other colonies on the same world see the consequences (resource disruption, refugee flow, trade impact).
3. **Given** a colony with zero satisfaction, **When** it collapses, **Then** citizens disperse, the city becomes a ruin, and remaining infrastructure decays.
4. **Given** a subordinated colony, **When** it declares independence, **Then** trade is disrupted and diplomatic consequences follow.

### User Story 6 - Trade between systems and live through events (Priority: P2)

A trader scans a route, previews an arbitrage trade and completes it, while events such as crashes, raids, hazards and festivals move markets and moods.

**Acceptance Scenarios**:

1. **Given** a 20% price gap between two systems, **When** the trader previews a trade, **Then** the preview shows profit after fee, travel time and risk.
2. **Given** a pirate event in a system, **When** it starts, **Then** the safety of each route that touches it drops by 0.3 and the raid shows in the feed.

### User Story 7 - Build a megastructure (Priority: P3)

A colony funds a habitat, a Dyson ring, an orbital elevator or a shipyard in stages and keeps it up.

**Acceptance Scenarios**:

1. **Given** a funded habitat, **When** ten stages complete, **Then** it is `Operational` and its air, water, power and food loops balance.
2. **Given** unpaid maintenance, **When** a game day passes, **Then** integrity falls by 1 point.

### User Story 8 - Read the news (Priority: P3)

A player reads headlines about events, famous players, politics and races.

**Acceptance Scenarios**:

1. **Given** an event, **When** it starts, **Then** one news item with its trust label appears in the feed.

### Edge Cases

- A colony collapses: satisfaction hits zero, the colony is abandoned, and remaining citizens disperse. The city becomes a ruin.
- A colony transforms: governance changes from Democracy to Autocracy, and the visual identity changes (buildings become more fortified, less green space).
- No other colonies exist: the player is alone. Diplomacy is unavailable until other players establish colonies or until the simulation generates AI colonies.
- A colony declares independence: a previously subordinated colony breaks away and becomes independent, possibly with trade disruption.
- A policy is too unpopular: citizens protest, satisfaction drops, and the player must either repeal the policy or accept reduced stability.

## Requirements

- **FR-001**: Governance models: Democracy, Council, Technocracy, Autocracy, Custom. Rows: `CITY-EMPIRE-R001.1`, `CITY-EMPIRE-R001.2`, `CITY-EMPIRE-R001.3`, `CITY-EMPIRE-R001.4`.
- **FR-002**: Citizen satisfaction: 0–100 score with category breakdown, policy effects, and satisfaction trends over time. Rows: `CITY-EMPIRE-R002.1`, `CITY-EMPIRE-R002.2`, `CITY-EMPIRE-R002.3`, `CITY-EMPIRE-R002.4`.
- **FR-003**: Policy actions: zoning, taxation, infrastructure, diplomacy, terraforming, with preview effects, consequences, and policy history. Rows: `CITY-EMPIRE-R003.1`, `CITY-EMPIRE-R003.2`, `CITY-EMPIRE-R003.3`, `CITY-EMPIRE-R003.4`.
- **FR-004**: Inter-colony diplomacy: communication, trade, alliances, conflicts, and diplomatic events between colonies on the same world or across planets. Rows: `CITY-EMPIRE-R004.1`, `CITY-EMPIRE-R004.2`, `CITY-EMPIRE-R004.3`, `CITY-EMPIRE-R004.4`, `CITY-EMPIRE-R004.5`.
- **FR-005**: Colony evolution: colonies grow, adapt, and evolve independently, with governance shifts, infrastructure changes, satisfaction fluctuations, crises, collapse, and independence. Rows: `CITY-EMPIRE-R005.1`, `CITY-EMPIRE-R005.2`, `CITY-EMPIRE-R005.3`.
- **FR-006**: Colony identity: each colony has a name, governance model, satisfaction, governance history, satisfaction history, population, infrastructure, diplomacy, trade routes, crises, and visual identity. Rows: `CITY-EMPIRE-R006.1`, `CITY-EMPIRE-R006.2`, `CITY-EMPIRE-R006.3`.

- **FR-007**: The interstellar economy: system markets, arbitrage, discovered routes and player roles. Rows: `CITY-EMPIRE-R007`, `CITY-EMPIRE-R007.1`, `CITY-EMPIRE-R007.2`, `CITY-EMPIRE-R007.3`, `CITY-EMPIRE-R007.4`, `CITY-EMPIRE-R007.5`, `CITY-EMPIRE-R007.6`.
- **FR-008**: World events of one explicit machine: crashes, booms, raids, hazards and festivals. Rows: `CITY-EMPIRE-R008`, `CITY-EMPIRE-R008.1`, `CITY-EMPIRE-R008.2`, `CITY-EMPIRE-R008.3`, `CITY-EMPIRE-R008.4`, `CITY-EMPIRE-R008.5`, `CITY-EMPIRE-R008.6`, `CITY-EMPIRE-R008.7`.
- **FR-009**: Megastructures with one lifecycle: habitat, Dyson ring, orbital elevator and shipyard. Rows: `CITY-EMPIRE-R009`, `CITY-EMPIRE-R009.1`, `CITY-EMPIRE-R009.2`, `CITY-EMPIRE-R009.3`, `CITY-EMPIRE-R009.4`, `CITY-EMPIRE-R009.5`, `CITY-EMPIRE-R009.6`, `CITY-EMPIRE-R009.7`.
- **FR-010**: In-world news over events, fame, politics and sport. Rows: `CITY-EMPIRE-R010`, `CITY-EMPIRE-R010.1`, `CITY-EMPIRE-R010.2`, `CITY-EMPIRE-R010.3`, `CITY-EMPIRE-R010.4`, `CITY-EMPIRE-R010.5`, `CITY-EMPIRE-R010.6`.

## Success Criteria

- **SC-001**: A governance model determines policy options, citizen participation, and satisfaction calculation. Rows: `CITY-EMPIRE-R001.3`.
- **SC-002**: Citizen satisfaction is a 0–100 score with category breakdown, policy effects, and trend tracking. Rows: `CITY-EMPIRE-R002.3`.
- **SC-003**: Inter-colony diplomacy shows governance, economy, satisfaction, and available trade goods between colonies. Rows: `CITY-EMPIRE-R004.4`.
- **SC-004**: Colonies evolve over time with independent governance shifts, infrastructure changes, satisfaction fluctuations, crises, and collapse. Rows: `CITY-EMPIRE-R005.1`, `CITY-EMPIRE-R005.2`, `CITY-EMPIRE-R005.3`.
- **SC-005**: Policy history records all actions with effects, preview shows effects before application, and policy types cover all categories. Rows: `CITY-EMPIRE-R003.2`, `CITY-EMPIRE-R003.3`.
- **SC-006**: Colony identity is serialized, persists across save/load, and visual identity is reflected in rendering. Rows: `CITY-EMPIRE-R006.2`, `CITY-EMPIRE-R006.3`.

- **SC-007**: A market price stays within 0.25 to 4 times its base. Rows: `CITY-EMPIRE-R007.1`.
- **SC-008**: Each event of each kind applies once per tick and writes one feed entry. Rows: `CITY-EMPIRE-R008.6`.
- **SC-009**: A megastructure passes only the legal lifecycle edges. Rows: `CITY-EMPIRE-R009.1`.

## Assumptions

- The governance simulation is a separate layer from the city simulation (CITY-WORLD). The city simulation handles infrastructure, economy, and citizen behavior; the empire simulation handles governance, policy, and diplomacy.
- Multi-colony communication uses the space network (CITY-SOURCE: Arbora events can include inter-colony signals).
- The player's colony is the "home colony" with primary player control. Other colonies may be player-controlled (multiplayer) or AI-controlled.
- Governance models affect the visual identity of the colony: Democracy → green spaces, public buildings; Autocracy → fortified structures, less green space; Technocracy → advanced infrastructure, labs.

## Why a new spec

The current specs assume one city, one player, one set of controls. The vision requires governance simulation: player-defined governance models, citizen satisfaction, policy actions, inter-colony diplomacy, and colony evolution. The control spec (CITY-CONTROL) owns the action interface (preview/confirm/run), but not the governance simulation itself. The world spec (CITY-WORLD) owns the city simulation, but not the governance/policy layer. The planet spec (CITY-PLANET) owns the planetary scale and colonization, but not the multi-colony dynamics. This spec owns the empire layer — governance, satisfaction, diplomacy, colony evolution, and colony identity.

## Scope and interfaces

Owned: governance models, citizen satisfaction, policy actions, inter-colony diplomacy, colony evolution, colony identity and persistence, political simulation, the interstellar economy, world events, megastructures and in-world news.
Not owned: the city simulation (CITY-WORLD), the action interface (CITY-CONTROL), the planetary scale (CITY-PLANET), the space network (CITY-SOURCE), the avatar controls (CITY-AVATAR), the asset pack (CITY-KIT).
