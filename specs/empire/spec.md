# CITY-EMPIRE — Governance, diplomacy, and multi-colony dynamics

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City empire simulation
Depends-on: CITY-WORLD-R010, CITY-WORLD-R030, CITY-CONTROL-R001, CITY-PLANET-R005, CITY-SOURCE-R004

## Outcome

The city is governed by a player-defined governance model. Citizens have satisfaction that changes with policies, events, and living conditions. The player makes decisions that affect the city's economy, culture, and direction. Multiple colonies can communicate and trade across the solar system. Each colony has its own governance, economy, and visual identity. The empire layer manages: governance models (democracy, autocracy, technocracy, council, etc.), citizen satisfaction, policy actions, inter-colony diplomacy (trade, communication, alliances, conflicts), colony growth stages, and the political simulation that makes colonies feel alive and independent. The player influences but does not control every decision — colonies make their own choices.

## User Scenarios & Testing

### User Story 1 - Establish a governance model (Priority: P1)

A player establishes a governance model for their colony. The model determines how decisions are made, how resources are allocated, and how citizens participate.

**Acceptance Scenarios**:

1. **Given** a new colony, **When** the player selects a governance model (Democracy, Council, Technocracy, Autocracy, or Custom), **Then** the model determines the available policy actions, the citizen participation level, and the satisfaction calculation.
2. **Given** a governance model, **When** the player changes it, **Then** the change triggers a political event and may affect satisfaction and stability.

### User Story 2 - Manage citizen satisfaction (Priority: P1)

Citizens have a satisfaction metric that changes based on living conditions, policies, events, and governance. The player sees satisfaction levels and can take actions to improve them.

**Acceptance Scenarios**:

1. **Given** a colony with basic infrastructure, **When** the player checks the satisfaction report, **Then** citizens have satisfaction scores (0–100) broken down by category: housing, food, health, education, work, entertainment, safety, and freedom.
2. **Given** a policy change (e.g., increase taxes), **When** the player applies the policy, **Then** satisfaction decreases in affected categories, and the effect is visible in the satisfaction report within one simulated day.

### User Story 3 - Make governance decisions (Priority: P1)

The player makes decisions that shape the colony: zoning, taxation, infrastructure investment, diplomacy, terraforming. Every decision has consequences.

**Acceptance Scenarios**:

1. **Given** a policy panel, **When** the player selects a policy (e.g., "Increase education budget by 10%"), **Then** the policy is applied and the HUD shows a preview of expected effects on satisfaction, economy, and growth.
2. **Given** a policy is active, **When** the player reviews the decision history, **Then** all past decisions are recorded with their effects and outcomes.

### User Story 4 - Establish inter-colony diplomacy (Priority: P2)

The player's colony can communicate with other colonies on the same world or in other planets. Diplomacy includes trade, communication, alliances, and conflict.

**Acceptance Scenarios**:

1. **Given** two colonies on the same world, **When** the player opens the diplomacy panel, **Then** the panel shows the other colony's governance, economy, satisfaction, and available trade goods.
2. **Given** a trade agreement, **When** the trade route is established, **Then** resources flow between colonies, and both colonies see the economic impact in their reports.

### User Story 5 - Watch colonies evolve (Priority: P2)

Colonies grow, adapt, and evolve independently. They can form alliances, go to war, collapse, or thrive. The player observes and influences but does not control everything.

**Acceptance Scenarios**:

1. **Given** multiple colonies on a world, **When** time passes, **Then** each colony evolves: infrastructure improves, population changes, governance may shift, and satisfaction fluctuates.
2. **Given** a crisis (natural disaster, economic collapse, political unrest), **When** the crisis hits one colony, **Then** other colonies on the same world see the consequences (resource disruption, refugee flow, trade impact).

### Edge Cases

- A colony collapses: satisfaction hits zero, the colony is abandoned, and remaining citizens disperse. The city becomes a ruin.
- A colony transforms: governance changes from Democracy to Autocracy, and the visual identity changes (buildings become more fortified, less green space).
- No other colonies exist: the player is alone. Diplomacy is unavailable until other players establish colonies or until the simulation generates AI colonies.
- A colony declares independence: a previously subordinated colony breaks away and becomes independent, possibly with trade disruption.
- A policy is too unpopular: citizens protest, satisfaction drops, and the player must either repeal the policy or accept reduced stability.

## Requirements

- **FR-001**: Governance models: Democracy, Council, Technocracy, Autocracy, Custom. Rows: `CITY-EMPIRE-R001.1`, `CITY-EMPIRE-R001.2`, `CITY-EMPIRE-R001.3`.
- **FR-002**: Citizen satisfaction: 0–100 score with category breakdown, policy effects, and satisfaction trends over time. Rows: `CITY-EMPIRE-R002.1`, `CITY-EMPIRE-R002.2`, `CITY-EMPIRE-R002.3`.
- **FR-003**: Policy actions: zoning, taxation, infrastructure, diplomacy, terraforming, with preview effects and consequences. Rows: `CITY-EMPIRE-R003.1`, `CITY-EMPIRE-R003.2`, `CITY-EMPIRE-R003.3`.
- **FR-004**: Inter-colony diplomacy: communication, trade, alliances, conflicts between colonies on the same world or across planets. Rows: `CITY-EMPIRE-R004.1`, `CITY-EMPIRE-R004.2`, `CITY-EMPIRE-R004.3`, `CITY-EMPIRE-R004.4`.
- **FR-005**: Colony evolution: colonies grow, adapt, and evolve independently, with governance shifts, infrastructure changes, and satisfaction fluctuations. Rows: `CITY-EMPIRE-R005.1`, `CITY-EMPIRE-R005.2`.
- **FR-006**: Each rollup has a served browser proof. Rows: `CITY-EMPIRE-R001.4`, `CITY-EMPIRE-R002.4`, `CITY-EMPIRE-R004.5`.
- **FR-007**: Colony identity: each colony has a name, governance model, satisfaction, governance history, and visual identity. Rows: `CITY-EMPIRE-R006.1`, `CITY-EMPIRE-R006.2`.

## Success Criteria

- **SC-001**: A governance model determines policy options, citizen participation, and satisfaction calculation. Rows: `CITY-EMPIRE-R001.4`.
- **SC-002**: Citizen satisfaction is a 0–100 score with category breakdown, policy effects, and trend tracking. Rows: `CITY-EMPIRE-R002.4`.
- **SC-003**: Inter-colony diplomacy shows governance, economy, satisfaction, and available trade goods between colonies. Rows: `CITY-EMPIRE-R004.5`.
- **SC-004**: Colonies evolve over time with independent governance shifts, infrastructure changes, and satisfaction fluctuations. Rows: `CITY-EMPIRE-R005.2`.

## Assumptions

- The governance simulation is a separate layer from the city simulation (CITY-WORLD). The city simulation handles infrastructure, economy, and citizen behavior; the empire simulation handles governance, policy, and diplomacy.
- Multi-colony communication uses the space network (CITY-SOURCE: Arbora events can include inter-colony signals).
- The player's colony is the "home colony" with primary player control. Other colonies may be player-controlled (multiplayer) or AI-controlled.
- Governance models affect the visual identity of the colony: Democracy → green spaces, public buildings; Autocracy → fortified structures, less green space; Technocracy → advanced infrastructure, labs.

## Why a new spec

The current specs assume one city, one player, one set of controls. The vision requires governance simulation: player-defined governance models, citizen satisfaction, policy actions, inter-colony diplomacy, and colony evolution. The control spec (CITY-CONTROL) owns the action interface (preview/confirm/run), but not the governance simulation itself. The world spec (CITY-WORLD) owns the city simulation, but not the governance/policy layer. The planet spec (CITY-PLANET) owns the planetary scale and colonization, but not the multi-colony dynamics. This spec owns the empire layer — governance, satisfaction, diplomacy, and colony evolution.

## Scope and interfaces

Owned: governance models, citizen satisfaction, policy actions, inter-colony diplomacy, colony evolution, colony identity and persistence, political simulation.
Not owned: the city simulation (CITY-WORLD), the action interface (CITY-CONTROL), the planetary scale (CITY-PLANET), the space network (CITY-SOURCE), the avatar controls (CITY-AVATAR), the asset pack (CITY-KIT).
