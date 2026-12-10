# CITY-HUD — The HUD: inspector, activity feed, stat bar, tour, legend, mode badge and caption panel

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City HUD
Part: city.game.presentation — Presentation
Depends-on: CITY-WORLD-R010, CITY-WORLD-R011, CITY-WORLD-R025, CITY-WORLD-R030, CITY-AUDIO-R001.5, CITY-ACCESS-R001.3, CITY-AVATAR-R013

## Outcome

The game fills the whole screen and every panel overlays it strategically; no menu replaces the game view. Every panel on screen is keyboard-reachable, screen-reader-named, and shows operator-facing prose (never invariant strings). The HUD is the single source of all non-geometry text: the selection inspector, the activity feed, the stat bar, the mode badge, the tour overlay, the encoding legend, and the caption panel that renders audio cue keys into prose.

## User Scenarios & Testing

### User Story 1 - Select and inspect an entity (Priority: P1)

An operator clicks or presses Enter on a building or character and sees the inspector panel with meaningful data.

**Acceptance Scenarios**:

1. **Given** the city is loaded, **When** the operator selects the Medulla landmark, **Then** the inspector shows the building's type (Landmark), state (Online), provenance (Live or Simulated), current tasks, the number of tools it offers, and a back action.
2. **Given** a character is selected, **When** the inspector opens, **Then** it shows kind (AI/NPC/Human), state, current task, context budget (as a percentage with a label), mood, and the last 6 events.

### User Story 2 - Follow the activity feed (Priority: P1)

An operator watches the platform's operation through the feed without needing to interpret raw events.

**Acceptance Scenarios**:

1. **Given** 5 events have landed, **When** the operator reads the feed, **Then** each row shows an icon, the event type in operator-facing prose, and a time stamp.
2. **Given** no live events have landed yet, **When** the feed mounts, **Then** a badge reads "Simulated activity" beside the feed, and the first row is labelled simulated.

### User Story 3 - Know the city state at a glance (Priority: P1)

The stat bar always shows mode, connector status, and time, so the operator never has to guess what they're looking at.

**Acceptance Scenarios**:

1. **Given** the city is in simulated mode, **When** the operator looks at the stat bar, **Then** it reads "Simulated" with a label, not "Demo."
2. **Given** the city is in live mode, **When** the stat bar renders, **Then** it reads "Live" and shows the connector count, the number online, and the current time.

### User Story 4 - Read the encoding legend (Priority: P1)

An operator needs to decode what they see: building height, window lighting, scaffolding, error flash, character colour, and queue.

**Acceptance Scenarios**:

1. **Given** the legend panel is open, **When** the operator reads it, **Then** each visual channel maps to one fact, the same way the encoding table does.
2. **Given** the legend is always available, **When** the operator opens it at any time, **Then** it overlays without pausing the simulation.

### User Story 5 - Hear a caption for an audio cue (Priority: P2)

The operator reads captions for every audio cue, even when audio is muted.

**Acceptance Scenarios**:

1. **Given** a fire siren plays, **When** the caption bar renders, **Then** it shows `[Siren: fire station]` or an equivalent caption with directional info.
2. **Given** audio is muted, **When** a UI cue plays, **Then** the caption still shows.

### User Story 6 - Take a guided tour on first visit (Priority: P2)

A first-time operator learns the landmarks, the encoding legend, and the controls without having to explore blindly.

**Acceptance Scenarios**:

1. **Given** this is the first visit in the session, **When** the city loads, **Then** a skippable tour overlay runs within 60 s and highlights each landmark in turn.
2. **Given** the tour has been shown, **When** the operator presses the tour button again, **Then** it re-runs from the beginning.

### User Story 7 - Read the game while playing (Priority: P1)

A player on foot or in a vehicle reads heading, aim, vitals, objectives and the map without anything covering the world.

**Acceptance Scenarios**:

1. **Given** the player on foot, **When** a target is in reach, **Then** one prompt names the key and the target under the reticle.
2. **Given** a hit of 25 damage, **When** the HUD updates, **Then** the screen edge flashes at 0.5 opacity and an arrow points at the source.

### User Story 8 - Menus sit over the game (Priority: P1)

A player opens the main menu, pause, settings or a results card and the live world stays visible behind it.

**Acceptance Scenarios**:

1. **Given** the page loads, **When** the main menu shows, **Then** the world orbits live behind a 40% scrim.
2. **Given** the pause card, **When** it opens in single player, **Then** the clock stops and the view stays rendered.

### Edge Cases

- The feed overflows its ring buffer: oldest events drop off; a count shows how many are hidden.
- The inspector selects an entity that no longer exists (deleted during a scene update): the inspector shows "Entity removed" with no stack trace.
- The stat bar has no live data: it shows "—" for any missing metric, never a blank space.
- The tour is skipped: `localStorage` records it was shown, so it does not re-run in the session.
- The caption bar overflows: the oldest caption drops; at most 3 captions display simultaneously.
- A panel on a portrait phone becomes a bottom sheet of at most 50% of the height; the world stays visible above it.
- A stalled load shows a retry action after 20 s.
- A sixth waypoint is refused.

## Requirements

- **FR-001**: The selection inspector shows operator-facing prose for the selected character or building, never raw data. Rows: `CITY-HUD-R001`.
- **FR-002**: The activity feed is a bounded ring of recent events, each showing provenance, type and operator-facing prose. Rows: `CITY-HUD-R002`.
- **FR-003**: The stat bar shows mode, connector counts, time and quality as readable text. Rows: `CITY-HUD-R003`.
- **FR-004**: The tour is skippable, runs once per session and can be re-opened. Rows: `CITY-HUD-R004`.
- **FR-005**: The legend panel derives from the encoding table and is always available. Rows: `CITY-HUD-R005`.
- **FR-006**: The mode badge reads "Simulated" or "Live" and is never ambiguous. Rows: `CITY-HUD-R006`.
- **FR-007**: The caption panel renders audio cue keys into operator-facing prose. Rows: `CITY-HUD-R007`.
- **FR-008**: Every HUD panel is keyboard-reachable and screen-reader-named, and the game fills the viewport with every panel overlaid. Rows: `CITY-HUD-R032`.
- **FR-009**: The compass strip, reticle and interaction prompt show heading, aim and the nearest target. Rows: `CITY-HUD-R008`, `CITY-HUD-R009`, `CITY-HUD-R010`, `CITY-HUD-R011`.
- **FR-010**: Vitals, damage feedback, the event feed, notifications, objectives, wanted stars, ping and the scoreboard overlay the view. Rows: `CITY-HUD-R012`, `CITY-HUD-R013`, `CITY-HUD-R014`, `CITY-HUD-R016`, `CITY-HUD-R017`, `CITY-HUD-R018`, `CITY-HUD-R019`, `CITY-HUD-R020`.
- **FR-011**: A minimap shows the surroundings, entities, waypoints and rotation. Rows: `CITY-HUD-R015`, `CITY-HUD-R015.1`, `CITY-HUD-R015.2`, `CITY-HUD-R015.3`, `CITY-HUD-R015.4`, `CITY-HUD-R015.5`, `CITY-HUD-R015.6`.
- **FR-012**: Chat shows messages by source and takes input by channel. Rows: `CITY-HUD-R021`, `CITY-HUD-R022`.
- **FR-013**: The settings overlay saves, restores and previews video, audio and input options. Rows: `CITY-HUD-R023`, `CITY-HUD-R024`, `CITY-HUD-R025`, `CITY-HUD-R026`.
- **FR-014**: Main menu, pause, loading, incapacitated and results cards overlay the live game under one overlay machine. Rows: `CITY-HUD-R027`, `CITY-HUD-R028`, `CITY-HUD-R029`, `CITY-HUD-R030`, `CITY-HUD-R031`, `CITY-HUD-R033`.

## Success Criteria

- **SC-001**: Selecting any character shows kind, state, task, budget, mood and recent events. Rows: `CITY-HUD-R001`.
- **SC-002**: The stat bar shows mode, connector count, online count, speed and time. Rows: `CITY-HUD-R003`, `CITY-HUD-R006`.
- **SC-003**: Every HUD panel has an accessible role and name. Rows: `CITY-HUD-R032`.
- **SC-004**: The canvas fills the viewport and no menu or panel replaces it. Rows: `CITY-HUD-R032`, `CITY-HUD-R033`.
- **SC-005**: The overlay machine has 17 legal edges and 81 refused pairs. Rows: `CITY-HUD-R033`.
- **SC-006**: The minimap draws at 10 Hz in under 0.5 ms. Rows: `CITY-HUD-R015.1`.

## Assumptions

- All HUD panels render as DOM elements on the main thread; the 3D render is separate.
- The HUD is mounted by `CityPage.tsx` (the host page), not by the engine core.
- The engine exports the data the HUD needs through the `CityHandle` interface.

## Why a new spec

`CITY-WORLD-R010` owns the event vocabulary. `CITY-WORLD-R011` owns selection and the inspector's data model. `CITY-WORLD-R025` owns the encoding table. `CITY-WORLD-R030` owns the tour. `CITY-AUDIO-R001.5` owns cue keys. No spec owns the *presentation* layer — the panels, the layout, the keyboard reachability, the screen-reader names, the operator-facing prose formatting. Five specs reference HUD elements but none defines them. This spec owns the HUD as a unified layer.

## Scope and interfaces

Owned: all HUD panels (inspector, feed, stat bar, mode badge, legend, tour, caption, compass, reticle, prompt, vitals, damage feedback, minimap, notifications, objectives, chat, scoreboard, settings and the menu cards with their overlay machine), keyboard focus management, screen-reader text, operator-facing prose formatting.
Not owned: the simulation data (`CITY-WORLD`), the event bus (`CITY-SOURCE`), the audio engine (`CITY-AUDIO`), the accessibility policy (`CITY-ACCESS`), the avatar input bindings (`CITY-AVATAR`).
