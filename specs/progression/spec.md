# CITY-PROGRESSION — Missions, progression, achievements and tutorial

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City progression
Part: city.game — Open-ended game

## Outcome

A new player learns the controls and the five stages of the story. Play missions give authored goals and rewards. XP and levels reward play, achievements mark milestones, and daily challenges and seasons give the long game its rhythm. A ranked ladder rates ranked sessions. One game-event stream feeds all of it, derived from the simulation so a replay reproduces it.

## User Scenarios & Testing

### User Story 1 - A player completes a mission (Priority: P1)

A player accepts a mission from the board, finishes its objectives and receives the reward once.

**Acceptance Scenarios**:

1. **Given** an available mission, **When** the player accepts it, **Then** the board shows its objectives as a checklist.
2. **Given** the last objective done, **When** the event arrives, **Then** the mission completes once and pays once.

### User Story 2 - A player levels up (Priority: P1)

A player earns XP from play, watches the bar fill and sees a level-up with its reward.

**Acceptance Scenarios**:

1. **Given** 40 XP of 100 needed, **When** the player looks at the panel, **Then** the bar reads 40%.
2. **Given** an award that crosses a level, **When** it applies, **Then** one level-up fires and pays once.

### User Story 3 - A new player learns the game (Priority: P1)

A new player follows short lessons for movement and the five stages, and may skip or restart them.

**Acceptance Scenarios**:

1. **Given** a new save, **When** the game starts, **Then** the first movement lesson shows with prompts for the chosen control scheme.
2. **Given** a skipped tutorial, **When** the next session starts, **Then** it stays skipped.

### User Story 4 - A player pursues long goals (Priority: P2)

A player unlocks achievements, completes daily challenges and reaches city milestones.

**Acceptance Scenarios**:

1. **Given** an achievement at 9 of 10, **When** the tenth event arrives, **Then** it unlocks once with a toast.
2. **Given** a daily challenge, **When** the game day ends, **Then** three new challenges appear.

### User Story 5 - A player climbs a ranked ladder (Priority: P3)

A player in a ranked session earns rating and sees a tier badge.

**Acceptance Scenarios**:

1. **Given** five placement wins, **When** the last result arrives, **Then** the player holds a bronze or higher division.

### Edge Cases

- A reward, a claim and an unlock each apply once, however often the trigger repeats.
- A mission with no objective or more than eight refuses `BAD_MISSION`.
- A reset needs the typed word `reset`.
- A failed mission may be offered again after 10 game minutes.
- A host with no rarity aggregate shows no rarity label.
- A tutorial skip persists across sessions.

## Requirements

- **FR-001**: Play missions with objectives, rewards, a board and failure. Rows: `CITY-PROGRESSION-R001`, `CITY-PROGRESSION-R001.1`, `CITY-PROGRESSION-R001.2`, `CITY-PROGRESSION-R001.3`, `CITY-PROGRESSION-R001.4`, `CITY-PROGRESSION-R001.5`, `CITY-PROGRESSION-R001.6`, `CITY-PROGRESSION-R001.7`.
- **FR-002**: XP, a level curve, level-ups, history, display and reset. Rows: `CITY-PROGRESSION-R002`, `CITY-PROGRESSION-R002.1`, `CITY-PROGRESSION-R002.2`, `CITY-PROGRESSION-R002.3`, `CITY-PROGRESSION-R002.4`, `CITY-PROGRESSION-R002.5`, `CITY-PROGRESSION-R002.6`, `CITY-PROGRESSION-R002.7`, `CITY-PROGRESSION-R002.8`.
- **FR-003**: Achievements, notifications and trophies. Rows: `CITY-PROGRESSION-R003`, `CITY-PROGRESSION-R003.1`, `CITY-PROGRESSION-R003.2`, `CITY-PROGRESSION-R003.3`, `CITY-PROGRESSION-R003.4`, `CITY-PROGRESSION-R003.5`, `CITY-PROGRESSION-R003.6`, `CITY-PROGRESSION-R003.7`.
- **FR-004**: Challenges, milestones and seasons on the game clock. Rows: `CITY-PROGRESSION-R004`, `CITY-PROGRESSION-R004.1`, `CITY-PROGRESSION-R004.2`, `CITY-PROGRESSION-R004.3`, `CITY-PROGRESSION-R004.4`, `CITY-PROGRESSION-R004.5`, `CITY-PROGRESSION-R004.6`, `CITY-PROGRESSION-R004.7`, `CITY-PROGRESSION-R004.8`.
- **FR-005**: A ranked ladder. Rows: `CITY-PROGRESSION-R005`, `CITY-PROGRESSION-R005.1`, `CITY-PROGRESSION-R005.2`, `CITY-PROGRESSION-R005.3`, `CITY-PROGRESSION-R005.4`, `CITY-PROGRESSION-R005.5`, `CITY-PROGRESSION-R005.6`, `CITY-PROGRESSION-R005.7`.
- **FR-006**: The tutorial. Rows: `CITY-PROGRESSION-R006`, `CITY-PROGRESSION-R006.1`, `CITY-PROGRESSION-R006.2`, `CITY-PROGRESSION-R006.3`, `CITY-PROGRESSION-R006.4`, `CITY-PROGRESSION-R006.5`, `CITY-PROGRESSION-R006.6`, `CITY-PROGRESSION-R006.7`.
- **FR-007**: One game-event stream. Rows: `CITY-PROGRESSION-R007`.

## Success Criteria

- **SC-001**: A mission pays exactly once. Rows: `CITY-PROGRESSION-R001.3`.
- **SC-002**: One award crossing three levels fires exactly three level-ups. Rows: `CITY-PROGRESSION-R002.3`.
- **SC-003**: The nine tutorial edges hold and 26 pairs raise. Rows: `CITY-PROGRESSION-R006.1`.
- **SC-004**: Two runs at one seed give equal challenge sets. Rows: `CITY-PROGRESSION-R004.1`.
- **SC-005**: A replay reproduces the event log. Rows: `CITY-PROGRESSION-R007`.
- **SC-006**: The skip control is at least 44 px. Rows: `CITY-PROGRESSION-R006.5`.

## Assumptions

- Credits move through the recorded transfers of the municipal economy (`CITY-WORLD-R071`).
- The save profile holds XP, level, achievements, tutorial state and ranked rating (`CITY-RUNTIME-R003.1`).
- Ranked results come from a session host; no result is computed by a client alone.
- Captions, reduced motion and screen-reader text come from `CITY-ACCESS`.

## Why a new spec

`CITY-CONTROL-R003` follows platform runs as missions; it has no authored goals. `CITY-EMPIRE` covers policy and satisfaction, not rewards. The search `git grep -n "achievement\|XP\|level-up\|tutorial\|daily challenge" -- specs` found no row outside the generated backlog. This spec owns play missions, XP, levels, achievements, challenges, milestones, seasons, the ranked ladder and the tutorial.

## Scope and interfaces

Owned: the play mission machine and board, XP and levels, achievements and trophies, challenges, city milestones, seasons, the ranked ladder maths and display, the tutorial, and the game-event stream. Not owned: followed platform runs (`CITY-CONTROL-R003`), the economy ledger (`CITY-WORLD`), the save schema (`CITY-RUNTIME`), sessions and servers (`CITY-ONLINE`), the HUD frame and accessibility settings (`CITY-HUD`, `CITY-ACCESS`).
