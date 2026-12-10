# CITY-CHARACTER — Character creation and customization

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City character creation
Part: city.game — Open-ended game
Depends-on: CITY-AVATAR-R001, CITY-RENDER-R001, CITY-KIT-R001, CITY-RUNTIME-R003, CITY-HUD-R032

## Outcome

A person creates the mayor with a life-simulation style creator: body, face, skin, hair, clothing, a name and three traits, shown live in the game world while the game fills the whole screen behind the creator panel. The character is built from catalog parts, saves with the colony, appears in first person (reflections) and third person, and keeps its look from 1 m to the whole region. Traits are simple modifiers, not a personality simulation. Profiles show the character, a short bio, statistics and a badge.

## User Scenarios & Testing

### User Story 1 - Create the character's appearance (Priority: P1)

A person customizes body type, facial features, skin tone, hair and parts and watches the character update in the world.

**Acceptance Scenarios**:

1. **Given** the creator, **When** the person moves a body slider, **Then** the character updates in the same frame within 3000 triangles.
2. **Given** the creator, **When** the person adjusts a facial feature, **Then** the face deforms smoothly with no vertex displaced more than 2 cm.
3. **Given** the creator, **When** the person picks a skin swatch or hair style, **Then** the preview shows it at once.
4. **Given** a phone, **When** the creator opens, **Then** it is a bottom sheet and the world stays visible above it.

### User Story 2 - Choose clothing and equipment (Priority: P2)

A person picks outfits for work, casual, formal and combat contexts.

**Acceptance Scenarios**:

1. **Given** the wardrobe, **When** the person picks a work outfit, **Then** the character wears overalls, a safety vest and a helmet.
2. **Given** a formal outfit in combat, **When** it is equipped, **Then** a warning shows and the outfit is allowed.
3. **Given** a changed outfit, **When** the person leaves the creator, **Then** citizens and reflective surfaces show it.

### User Story 3 - Name the character (Priority: P1)

A person accepts a generated name or types one that fits the colony's culture.

**Acceptance Scenarios**:

1. **Given** the name step, **When** the person accepts a generated name, **Then** it is built from syllables of the colony's cultural origin.
2. **Given** a name already used, **When** the person confirms, **Then** `NAME_TAKEN` is returned with 3 suggestions.
3. **Given** a name of 2 letters, **When** the person confirms, **Then** `NAME_INVALID` is returned.

### User Story 4 - Assign personality traits (Priority: P2)

A person picks 3 of 8 traits that shift how the character works and decides.

**Acceptance Scenarios**:

1. **Given** the trait step, **When** the person picks `brave` and `cautious`, **Then** `TRAIT_CONFLICT` names the other trait.
2. **Given** a `diligent` character, **When** it works, **Then** work completes 20% faster than a neutral character.
3. **Given** an `analytical` character, **When** it inspects a building, **Then** the inspection reveals 50% more detail.

### User Story 5 - See the character at every scale (Priority: P2)

A person sees the character from 1 m to the regional view without popping or clipping.

**Acceptance Scenarios**:

1. **Given** a view at 1 m, **When** it renders, **Then** clothing texture, face and equipment are visible.
2. **Given** a view at 100 m, **When** it renders, **Then** the silhouette and clothing colour show without a face.
3. **Given** a view at 5 km, **When** it renders, **Then** a colour-coded dot shows the role.

### User Story 6 - Keep a profile (Priority: P3)

A person opens a profile with the character portrait, name, bio, statistics and badge, and blocks another player.

**Acceptance Scenarios**:

1. **Given** a profile, **When** it opens, **Then** it shows the same statistics as the ledger.
2. **Given** a blocked player, **When** that player chats, **Then** the message is dropped.

### Edge Cases

- A duplicate name returns suggestions and keeps the creator open.
- A trait conflict offers a neutral replacement or a warning.
- A formal outfit in combat shows a warning and still equips.
- A knocked-out character can be replaced by another or a new one.
- Several characters in one colony keep separate looks and traits.
- A bio of 141 characters is refused.

## Requirements

- **FR-001**: The mayor's look is built from body, face, skin, hair and catalog parts with a live preview in the world, inside a creator that overlays the live game. Rows: `CITY-CHARACTER-R001`, `CITY-CHARACTER-R001.1`, `CITY-CHARACTER-R001.2`, `CITY-CHARACTER-R001.3`, `CITY-CHARACTER-R001.4`, `CITY-CHARACTER-R001.5`, `CITY-CHARACTER-R001.6`, `CITY-CHARACTER-R001.7`, `CITY-CHARACTER-R013`.
- **FR-002**: Clothing and equipment by context. Rows: `CITY-CHARACTER-R002`.
- **FR-003**: Display names are generated by culture, validated, unique, styled and renamable. Rows: `CITY-CHARACTER-R003`, `CITY-CHARACTER-R004`.
- **FR-004**: Eight traits, pick three, with fixed behaviour modifiers. Rows: `CITY-CHARACTER-R005`, `CITY-CHARACTER-R006`.
- **FR-005**: Characters keep their look at every scale through four detail levels. Rows: `CITY-CHARACTER-R007`.
- **FR-006**: The character saves with the colony and several characters coexist. Rows: `CITY-CHARACTER-R008`.
- **FR-007**: Profiles hold name, look, bio, statistics, a badge and a block list. Rows: `CITY-CHARACTER-R009`, `CITY-CHARACTER-R010`, `CITY-CHARACTER-R011`, `CITY-CHARACTER-R012`.

## Success Criteria

- **SC-001**: Full customization with body, face, skin, hair and clothing, each visible in the preview in the same frame. Rows: `CITY-CHARACTER-R001`, `CITY-CHARACTER-R001.1`, `CITY-CHARACTER-R001.2`, `CITY-CHARACTER-R001.3`, `CITY-CHARACTER-R001.4`, `CITY-CHARACTER-R001.5`, `CITY-CHARACTER-R001.6`, `CITY-CHARACTER-R001.7`, `CITY-CHARACTER-R002`.
- **SC-002**: Names are unique per save and traits change behaviour by fixed numbers. Rows: `CITY-CHARACTER-R003`, `CITY-CHARACTER-R006`.
- **SC-003**: Characters render at four detail levels within their triangle budgets. Rows: `CITY-CHARACTER-R007`.
- **SC-004**: The creator never replaces the world view: its panel covers at most 40% of the width. Rows: `CITY-CHARACTER-R013`.

## Assumptions

- Character models come from the asset catalog (`CITY-KIT-R001`); no hand-made character model is hand-placed.
- Traits are simple modifiers of 20% or less (and one of 50% detail); there is no personality simulation.
- Clothing is visual only and adds no gameplay bonus beyond trait modifiers.
- Name generation uses cultural pattern tables, not a language model.
- Mobile browser target: character models of at most 3000 triangles and at most 50 animation frames per clip on an iPhone 14 or Galaxy S20 class device.

## Why a new spec

The planet, city, cosmos and avatar specs do not cover the character's appearance, name or traits. The mayor is the player's identity in the world, so this spec adds the character layer: a layered creator that overlays the live game, names, traits, rendering at all scales, persistence and profiles. It folds the old avatar-part, display-name and profile backlog into these rows.

## Scope and interfaces

Owned: the creator, appearance, clothing, names, traits, scale levels, persistence and profiles. Not owned: avatar controls and animation (`CITY-AVATAR`), the render pipeline and character shaders (`CITY-RENDER`), the asset catalog (`CITY-KIT`), the save format (`CITY-RUNTIME`) and the overlay layout (`CITY-HUD`).
