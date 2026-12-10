# CITY-NPC — Citizens, NPC behaviour and dialogue

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City citizens
Part: city.game — Open-ended game

## Outcome

Citizens live in the city. A compact network per settlement ranks six goal classes. A utility layer, behaviour trees and the schedule machine turn each goal into walking, working, shopping, talking and sleeping. In the play mode, citizens also notice, alarm, flee, take cover and follow the player. Registered agents are never citizens of this spec: their task, speech and trips come from their runs (`CITY-AGENTS-R001`).

## User Scenarios & Testing

### User Story 1 - Citizens live a day (Priority: P1)

A mayor watches citizens leave home, work, shop and return, and sees the settlement priorities shift as food, housing and jobs change.

**Acceptance Scenarios**:

1. **Given** a settlement short of food, **When** the governor runs, **Then** the `work` priority rises and more citizens head to farms.
2. **Given** a worker with a closed workplace, **When** the trip has no route, **Then** the entry is skipped after one retry.

### User Story 2 - Citizens react to a threat in play mode (Priority: P2)

A player in the combat play mode sees citizens notice, alarm and flee, and sees armed NPCs take cover.

**Acceptance Scenarios**:

1. **Given** an alert in a plaza, **When** 2 s pass, **Then** every citizen within 20 m is `Alert`.
2. **Given** a wall between a citizen and the player, **When** the player stands still, **Then** the citizen stays `Calm`.

### User Story 3 - A companion follows and helps (Priority: P2)

A player orders a companion to follow, wait, stay or escort a route and shares a mission with it.

**Acceptance Scenarios**:

1. **Given** a companion following at 3 m, **When** the player orders `wait`, **Then** the companion stops within 1 s.

### User Story 4 - The player talks and trades (Priority: P2)

A player talks to a shopkeeper through a dialogue tree and trades with a price that reflects trust.

**Acceptance Scenarios**:

1. **Given** a trusted shopkeeper, **When** the player trades, **Then** the price is lower than for a hostile one.
2. **Given** an inhabitant that is a registered agent, **When** the player talks, **Then** the reply is a run and no tree opens.

### User Story 5 - Citizens remember and gossip (Priority: P3)

A player sees citizens remember a gift, repeat it and change how they treat the player.

**Acceptance Scenarios**:

1. **Given** a gift seen by one citizen, **When** 3 hops pass, **Then** far citizens hold the gossip with a smaller effect.

### Edge Cases

- A citizen bound to an agent is never given a goal, a tree or a combat state.
- A background crowd member opens no dialogue.
- A transition outside a machine table raises its named error.
- With the combat play mode off, no alert, flee or cover logic runs.
- A trade cancel moves nothing.
- A blocked walker re-plans three times and then abandons the trip.

## Requirements

- **FR-001**: A settlement governor ranks goals; the lower layers act on them. Rows: `CITY-NPC-R001`, `CITY-NPC-R001.1`, `CITY-NPC-R001.2`, `CITY-NPC-R001.3`, `CITY-NPC-R001.4`, `CITY-NPC-R001.5`, `CITY-NPC-R001.6`, `CITY-NPC-R001.7`, `CITY-NPC-R001.8`.
- **FR-002**: Behaviour trees turn goals into actions. Rows: `CITY-NPC-R002`, `CITY-NPC-R002.1`, `CITY-NPC-R002.2`, `CITY-NPC-R002.3`, `CITY-NPC-R002.4`, `CITY-NPC-R002.5`, `CITY-NPC-R002.6`, `CITY-NPC-R002.7`, `CITY-NPC-R002.8`, `CITY-NPC-R002.9`.
- **FR-003**: Citizens perceive within limits. Rows: `CITY-NPC-R003`, `CITY-NPC-R003.1`, `CITY-NPC-R003.2`, `CITY-NPC-R003.3`, `CITY-NPC-R003.4`, `CITY-NPC-R003.5`, `CITY-NPC-R003.6`, `CITY-NPC-R003.7`.
- **FR-004**: Play citizens alarm and flee. Rows: `CITY-NPC-R004`, `CITY-NPC-R004.1`, `CITY-NPC-R004.2`, `CITY-NPC-R004.3`, `CITY-NPC-R004.4`, `CITY-NPC-R004.5`, `CITY-NPC-R004.6`, `CITY-NPC-R004.7`, `CITY-NPC-R004.8`, `CITY-NPC-R004.9`, `CITY-NPC-R004.10`, `CITY-NPC-R004.11`, `CITY-NPC-R004.12`, `CITY-NPC-R004.13`, `CITY-NPC-R004.14`.
- **FR-005**: Emotion and mood. Rows: `CITY-NPC-R005`, `CITY-NPC-R005.1`, `CITY-NPC-R005.2`, `CITY-NPC-R005.3`, `CITY-NPC-R005.4`, `CITY-NPC-R005.5`, `CITY-NPC-R005.6`, `CITY-NPC-R005.7`.
- **FR-006**: Memory, gossip and trust. Rows: `CITY-NPC-R006`, `CITY-NPC-R006.1`, `CITY-NPC-R006.2`, `CITY-NPC-R006.3`, `CITY-NPC-R006.4`, `CITY-NPC-R006.5`, `CITY-NPC-R006.6`, `CITY-NPC-R006.7`, `CITY-NPC-R006.8`.
- **FR-007**: Factions. Rows: `CITY-NPC-R007`, `CITY-NPC-R007.1`, `CITY-NPC-R007.2`, `CITY-NPC-R007.3`, `CITY-NPC-R007.4`, `CITY-NPC-R007.5`.
- **FR-008**: Dialogue trees for play characters. Rows: `CITY-NPC-R008`, `CITY-NPC-R008.1`, `CITY-NPC-R008.2`, `CITY-NPC-R008.3`, `CITY-NPC-R008.4`, `CITY-NPC-R008.5`, `CITY-NPC-R008.6`, `CITY-NPC-R008.7`, `CITY-NPC-R008.8`, `CITY-NPC-R008.9`, `CITY-NPC-R008.10`, `CITY-NPC-R008.11`, `CITY-NPC-R008.12`, `CITY-NPC-R008.13`, `CITY-NPC-R008.14`.
- **FR-009**: Barks, chatter and radios. Rows: `CITY-NPC-R009`, `CITY-NPC-R009.1`, `CITY-NPC-R009.2`, `CITY-NPC-R009.3`, `CITY-NPC-R009.4`, `CITY-NPC-R009.5`, `CITY-NPC-R009.6`, `CITY-NPC-R009.7`.
- **FR-010**: Companions. Rows: `CITY-NPC-R010`, `CITY-NPC-R010.1`, `CITY-NPC-R010.2`, `CITY-NPC-R010.3`, `CITY-NPC-R010.4`, `CITY-NPC-R010.5`, `CITY-NPC-R010.6`, `CITY-NPC-R010.7`, `CITY-NPC-R010.8`, `CITY-NPC-R010.9`, `CITY-NPC-R010.10`, `CITY-NPC-R010.11`, `CITY-NPC-R010.12`, `CITY-NPC-R010.13`, `CITY-NPC-R010.14`.
- **FR-011**: Combatant behaviour. Rows: `CITY-NPC-R011`, `CITY-NPC-R011.1`, `CITY-NPC-R011.2`, `CITY-NPC-R011.3`, `CITY-NPC-R011.4`, `CITY-NPC-R011.5`, `CITY-NPC-R011.6`, `CITY-NPC-R011.7`, `CITY-NPC-R011.8`, `CITY-NPC-R011.9`, `CITY-NPC-R011.10`, `CITY-NPC-R011.11`, `CITY-NPC-R011.12`.
- **FR-012**: Tasks, patrols and exploration. Rows: `CITY-NPC-R012`, `CITY-NPC-R012.1`, `CITY-NPC-R012.2`, `CITY-NPC-R012.3`, `CITY-NPC-R012.4`, `CITY-NPC-R012.5`, `CITY-NPC-R012.6`.
- **FR-013**: The daily life of a citizen. Rows: `CITY-NPC-R013`, `CITY-NPC-R013.1`, `CITY-NPC-R013.2`, `CITY-NPC-R013.3`, `CITY-NPC-R013.4`, `CITY-NPC-R013.5`, `CITY-NPC-R013.6`, `CITY-NPC-R013.7`, `CITY-NPC-R013.8`, `CITY-NPC-R013.9`, `CITY-NPC-R013.10`, `CITY-NPC-R013.11`, `CITY-NPC-R013.12`.
- **FR-014**: Walkers re-plan when blocked or when the navmesh changes. Rows: `CITY-NPC-R014`, `CITY-NPC-R015`.
- **FR-015**: Spawning and visibility. Rows: `CITY-NPC-R016`, `CITY-NPC-R016.1`, `CITY-NPC-R016.2`, `CITY-NPC-R016.3`, `CITY-NPC-R016.4`, `CITY-NPC-R016.5`, `CITY-NPC-R016.6`, `CITY-NPC-R016.7`, `CITY-NPC-R016.8`, `CITY-NPC-R016.9`, `CITY-NPC-R016.10`.
- **FR-016**: Names and belongings. Rows: `CITY-NPC-R017`, `CITY-NPC-R017.1`, `CITY-NPC-R017.2`, `CITY-NPC-R017.3`, `CITY-NPC-R017.4`, `CITY-NPC-R017.5`, `CITY-NPC-R017.6`, `CITY-NPC-R017.7`, `CITY-NPC-R017.8`, `CITY-NPC-R017.9`, `CITY-NPC-R017.10`, `CITY-NPC-R017.11`.

## Success Criteria

- **SC-001**: Each goal share stays within 10 points of its governor priority over one game day. Rows: `CITY-NPC-R001.8`.
- **SC-002**: The governor pass takes under 0.05 ms and allocates nothing. Rows: `CITY-NPC-R001.1`.
- **SC-003**: 400 active citizens step in under 2 ms. Rows: `CITY-NPC-R001.7`.
- **SC-004**: No agent inhabitant ever receives a goal, tree, combat state or dialogue tree. Rows: `CITY-NPC-R001.2`, `CITY-NPC-R008.12`.
- **SC-005**: No more than 100 NPCs draw on the mobile profile. Rows: `CITY-NPC-R016.10`.
- **SC-006**: Two runs at one seed give equal citizen state digests. Rows: `CITY-NPC-R001.8`, `CITY-NPC-R001.5`.

## Assumptions

- The settlement state (food, housing, jobs, safety, leisure, unrest, reserve) comes from the settlement simulation of `CITY-EMPIRE-R005.1` and `CITY-WORLD-R070`.
- Registered agents and background crowds follow `CITY-AGENTS-R001` and `CITY-AGENTS-R008`; this spec governs play and scenery citizens only.
- Weapon stats, damage and health belong to the combat spec; sounds belong to `CITY-AUDIO`.
- The 56 implemented rows keep their code under `src/game/` until the engine layer absorbs it.

## Why a new spec

`CITY-TRAFFIC-R008` owns the navmesh, routing, crowd avoidance and the schedule machine. `CITY-AGENTS` owns inhabitants that are registered agents. `CITY-WORLD-R044` names three kinds of people but no row owns the behaviour of the citizens that are not agents. The search `git grep -n "alertness\|patrol\|dialogue tree\|governor" -- specs` found only the settlement governor plan in `CITY-EMPIRE` and the agent dialogue run in `CITY-WORLD-R022`. This spec owns citizen goals, behaviour layers, perception, social state and dialogue trees for play characters.

## Scope and interfaces

Owned: the citizen governor, goal allocation, utility, behaviour trees, perception, alertness, emotion, memory, gossip, trust, factions, dialogue trees, barks, radios, companions, combatant behaviour, tasks, daily life, trade, re-planning, spawning, visibility and name tags. Not owned: the navmesh, routing, crowd avoidance and the schedule machine (`CITY-TRAFFIC-R008`), registered agents and crowds (`CITY-AGENTS`), weapons and health (`CITY-COMBAT`), sound (`CITY-AUDIO`), the economy (`CITY-WORLD`), the player command interface (`CITY-CONTROL-R004`).
