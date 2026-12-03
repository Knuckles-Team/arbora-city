# CITY-CHARACTER — Character creation and customization system

**Owner:** arbora-city. Coordinates character appearance, body customization, clothing, name generation, and personality traits. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Character creation system for Arbora City
Depends-on: CITY-AVATAR-R001 (character rendering), CITY-RENDER-R001 (character shaders), CITY-KIT-R001 (character asset catalog), CITY-RUNTIME-R001 (character persistence)

## Outcome

Players create and customize their colonist character with detailed appearance options. The character creation system supports body type, facial features, hair, clothing, name generation, and personality traits. Characters render in first-person view (self-reflection in mirrors/reflective surfaces) and third-person view (from other characters' perspective). Personality traits influence character behavior: the brave colonist takes risks, the cautious colonist avoids danger, the creative colonist designs unique buildings, the diligent colonist works faster. The character system generates procedurally named NPCs with cultural context appropriate to the colony's origin. Character appearance affects how other colonists perceive the player.

## User Scenarios & Testing

### User Story 1 — Create character appearance (Priority: P1)

A player customizes their character's physical appearance: body type, facial features, skin tone, hair style, and hair color.

**Acceptance Scenarios**:
1. **Given** the character creation screen, **When** the player selects body type, **Then** the character model updates in real-time with height, weight, muscle, and body proportion changes.
2. **Given** the character creation screen, **When** the player adjusts facial features (jaw, nose, eyes, mouth), **Then** the character model updates procedurally — features deform smoothly without distortion.
3. **Given** the character creation screen, **When** the player selects skin tone from a palette, **Then** the character model updates with appropriate skin color and shading.
4. **Given** the character creation screen, **When** the player selects hair style and color, **Then** the character model updates with hair geometry and color that matches the selected style.

### User Story 2 — Clothing and equipment (Priority: P2)

The player can select from various clothing and equipment options. Clothing changes based on context (work, casual, combat, formal).

**Acceptance Scenarios**:
1. **Given** the clothing selection screen, **When** the player selects a work outfit, **Then** the character model updates with the selected clothing (overalls, safety vest, helmet).
2. **Given** the character in a formal setting, **When** the player selects formal wear, **Then** the character model updates with appropriate clothing (suit, dress) that matches the setting.
3. **Given** the character in combat mode, **When** the player selects combat gear, **Then** the character model updates with tactical clothing (vest, boots, helmet) and equipment slots are highlighted.
4. **Given** the character's clothing changes, **When** the player exits to the city view, **Then** the new clothing is visible to all NPCs and the player sees it in reflective surfaces.

### User Story 3 — Name generation with cultural context (Priority: P1)

Players can choose a name or accept a procedurally generated name. The name generator considers the colony's cultural origin, planet type, and naming conventions.

**Acceptance Scenarios**:
1. **Given** the name input, **When** the player accepts a generated name, **Then** the name is procedurally generated from syllables and patterns appropriate to the colony's cultural origin (e.g., Earth-origin names vs. new-colony names).
2. **Given** the character is on a new planet, **When** the player generates a name, **Then** the name reflects the colony's mixed cultural heritage (combination of Earth naming patterns).
3. **Given** a valid name, **When** the player confirms, **Then** the name is validated for length (3-20 characters), characters (alphabetic), and uniqueness within the colony.
4. **Given** an NPC colonist, **When** the player views the colonist, **Then** the colonist's name is displayed with the same generation rules.

### User Story 4 — Personality traits (Priority: P2)

The player assigns personality traits to their character. Traits influence behavior: task preferences, social interactions, risk tolerance, and creative output.

**Acceptance Scenarios**:
1. **Given** the personality selection screen with 8 traits (brave, cautious, creative, diligent, social, isolated, analytical, impulsive), **When** the player selects 3 traits, **Then** the character's behavior changes: brave colonist takes dangerous tasks, cautious colonist avoids them.
2. **Given** the character has "creative" trait, **When** the player designs a building, **Then** the building has more unique elements (color variety, architectural details).
3. **Given** the character has "diligent" trait, **When** the character works, **Then** work completion is 20% faster than a neutral character.
4. **Given** the character has "analytical" trait, **When** the player inspects a building, **Then** the inspection reveals 50% more detail (hidden defects, optimization suggestions).

### User Story 5 — Character rendering at all scales (Priority: P2)

Characters render correctly at every scale: from close-up (room detail) to planetary overview (visible as small figures).

**Acceptance Scenarios**:
1. **Given** a close-up view of a character, **When** the player views at 1m distance, **Then** clothing texture, facial features, and equipment details are visible.
2. **Given** a character at city scale, **When** the player views at 100m distance, **Then** the character silhouette is visible with basic clothing color, but facial features are not detailed.
3. **Given** characters at regional scale, **When** the player zooms to view many characters, **Then** characters render as simple silhouettes with color-coded role indicators (work, leisure, transit).
4. **Given** a character is animated (walking, working, standing), **When** the animation plays, **Then** the animation is smooth and correct at all zoom levels (no clipping or distortion).

### Edge Cases

- **Duplicate names**: If the player chooses a name already taken by an NPC, the system suggests alternatives.
- **Trait conflict**: If the player selects "brave" and "cautious" simultaneously, the system assigns a neutral trait or warns the player.
- **Clothing incompatibility**: If the player selects a formal outfit for combat mode, the system warns that the outfit may not be appropriate.
- **Character death**: If the player character dies, a new character can be created or a replacement assigned.
- **Multi-character**: If the colony has multiple player-controlled characters, each can have a different appearance and traits.

## Requirements

- **R001**: Character appearance customization (body type, facial features, skin tone, hair). Rows: `CITY-CHARACTER-R001.1`–`CITY-CHARACTER-R001.4`.
- **R002**: Clothing and equipment system. Rows: `CITY-CHARACTER-R002.1`–`CITY-CHARACTER-R002.4`.
- **R003**: Name generation with cultural context. Rows: `CITY-CHARACTER-R003.1`–`CITY-CHARACTER-R003.4`.
- **R004**: Personality traits and behavioral influence. Rows: `CITY-CHARACTER-R004.1`–`CITY-CHARACTER-R004.4`.
- **R005**: Character rendering at all scales. Rows: `CITY-CHARACTER-R005.1`–`CITY-CHARACTER-R005.4`.
- **R006**: Character persistence (appearance saved with colony state). Rows: `CITY-CHARACTER-R006.1`–`CITY-CHARACTER-R006.2`.

## Success Criteria

- **SC-001**: Full character customization with body type, facial features, skin tone, hair, and clothing. Rows: `CITY-CHARACTER-R001.1`–`CITY-CHARACTER-R002.4`.
- **SC-002**: Name generation with cultural context and trait-based behavioral influence. Rows: `CITY-CHARACTER-R003.1`–`CITY-CHARACTER-R004.4`.
- **SC-003**: Character rendering correct at all 7 scales with appropriate detail level. Rows: `CITY-CHARACTER-R005.1`–`CITY-CHARACTER-R005.4`.

## Assumptions

- Character models are generated from the asset catalog (CITY-KIT-R001) — no hand-crafted character models.
- Personality traits are simple modifiers (20% bonus/penalty) — not complex personality simulations.
- Clothing changes are visual only — no gameplay impact beyond trait modifiers.
- Name generation uses cultural pattern libraries — no full linguistic simulation.
- Mobile browser target: character models ≤3000 triangles, ≤50 animation frames.

## Why a new spec

The existing specs cover the planet, city, cosmos, and avatar — but none cover character appearance, name generation, or personality. The colonist is the player's avatar in the world, and their identity matters. This spec adds the character layer: appearance customization, naming, personality traits, and rendering. It integrates with the avatar system (character rendering), the render system (character shaders), and the runtime (character persistence). Without this spec, the game lacks a personalized colonist, which is essential for the vision.

## Scope and interfaces

- **Owns**: character appearance customization, name generation, personality traits, character rendering at all scales, character persistence.
- **Does not own**: avatar controls (CITY-AVATAR) — but interfaces with it for character camera and movement.
- **Does not own**: render pipeline (CITY-RENDER) — but adds character-specific shaders and animations.
- **Does not own**: asset catalog (CITY-KIT) — but consumes it for character models and clothing.
- **Does not own**: runtime (CITY-RUNTIME) — but interfaces with it for character state persistence.
