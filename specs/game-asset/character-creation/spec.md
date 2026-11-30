# GAME-ASSET-CHARACTER-CREATION — Sims-style character customization system

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender model variants), `CITY-AVATAR-R001` (avatar preview).
Public provenance: this specification.

## Outcome

Players create and customize their avatar through an interactive character creation screen. The system lets players adjust body shape, face features, hair style/color, clothing, accessories, and voice — then previews the character in 3D before committing. The created character is a valid kit-compliant GLB that can be used in the game.

## User Scenarios & Testing

### User Story 1 — A player creates a character from scratch (Priority: P1)

A player opens the character creation screen and customizes every visible feature.

**Acceptance Scenarios**:

1. **Given** the character creation screen, **When** the player opens it, **Then** a default character preview appears with neutral settings and all sliders at their middle position.
2. **Given** the character creation screen, **When** the player adjusts a slider (e.g., body height, nose width, hair length), **Then** the 3D preview updates in real time to reflect the change.
3. **Given** all customization options, **When** the player clicks "Confirm", **Then** the character GLB is exported with the chosen appearance and assigned to the player's account.

### User Story 2 — A player edits an existing character (Priority: P2)

A player returns later to change their character's appearance.

**Acceptance Scenarios**:

1. **Given** a player with an existing character, **When** they open character creation, **Then** the preview shows their current character with all sliders set to their existing values.
2. **Given** an edited character, **When** the player confirms, **Then** the old character GLB is replaced and the new one becomes their avatar.

### User Story 3 — Multiple character variants exist (Priority: P2)

A player can save multiple character variants and switch between them.

**Acceptance Scenarios**:

1. **Given** a player with two character variants, **When** they open the variant selector, **Then** both variants appear with thumbnail previews.
2. **Given** two variants, **When** the player selects one, **Then** the preview updates and the selected variant is used as their in-game avatar.

### User Story 4 — A dev generates a character through Blender MCP (Priority: P3)

A game dev creates a new hair style or clothing option through the Blender connector.

**Acceptance Scenarios**:

1. **Given** the Blender connector MCP is running, **When** the dev calls `blender_generate_3d` with a prompt for a new hair style, **Then** a hair asset GLB is created that fits the kit palette.
2. **Given** a new hair asset, **When** it is added to the character creation system, **Then** it appears as an option in the hair style selector with its valid parameter ranges.

## Customization Categories

### Body Shape (morph targets on base mesh)

| Category | Sliders | Default Range |
|----------|---------|---------------|
| Body type | Slim → Athletic → Stocky → Heavy | 0.0 – 1.0 |
| Height | Short → Average → Tall | 0.0 – 1.0 |
| Muscle | Slim → Defined → Muscular → Bodybuilder | 0.0 – 1.0 |
| Posture | Slouched → Neutral → Upright | 0.0 – 1.0 |

### Face Features (morph targets on head mesh)

| Feature | Sliders | Default Range |
|---------|---------|---------------|
| Head shape | Oval → Round → Square → Heart | 0.0 – 1.0 |
| Jaw | Narrow → Strong → Wide | 0.0 – 1.0 |
| Cheeks | Flat → Full → Prominent | 0.0 – 1.0 |
| Nose | Small → Average → Large | 0.0 – 1.0 |
| Nose bridge | Low → Average → High | 0.0 – 1.0 |
| Nose tip | Upturned → Average → Pointed | 0.0 – 1.0 |
| Eyes | Small → Average → Large | 0.0 – 1.0 |
| Eye spacing | Close → Average → Wide | 0.0 – 1.0 |
| Eyebrows | Thin → Average → Thick | 0.0 – 1.0 |
| Mouth | Thin → Average → Full | 0.0 – 1.0 |
| Chin | Pointed → Round → Square | 0.0 – 1.0 |
| Ears | Small → Average → Large | 0.0 – 1.0 |

### Hair

| Feature | Options | Count |
|---------|---------|-------|
| Style | Buzz cut, Short, Medium, Long, Ponytail, Bun, Curly, Wavy, Straight, Mohawk, Dreads, Braids, Afro, Pixie, Bald | 14 options |
| Length | Short, Medium, Long | 3 options |
| Color | Black, Brown, Blonde, Red, Grey, White, Blue, Green, Pink, Purple | 10 base colors + gradients |
| Highlight | None, Streak, Ombre, Tips | 4 options |

### Clothing (outfit slots — each slot has multiple options)

| Slot | Options | Count |
|------|---------|-------|
| Head | None, Cap, Helmet, Hood, Hat, Beanie | 6 options |
| Face mask | None, Surgical, Bandana, Cloth | 4 options |
| Upper body | T-shirt, Hoodie, Jacket, Coat, Shirt, Vest, Suit jacket | 7 options |
| Lower body | Pants, Shorts, Skirt, Dress | 4 options |
| Shoes | Sneakers, Boots, Dress shoes, Sandals, Heels | 5 options |
| Accessories | Glasses, Watch, Necklace, Ring, Earrings, Headband | 6 options |
| Full outfit | Casual, Business, Formal, Athletic, Uniform, Pajamas | 6 options |

### Voice

| Feature | Options |
|---------|---------|
| Gender | Male, Female, Neutral, Custom |
| Pitch | Low → Average → High |
| Tempo | Slow → Average → Fast |
| Accent | None, Regional 1, Regional 2, Regional 3, Regional 4 |

### Skin & Makeup

| Feature | Sliders/Options |
|---------|-----------------|
| Skin tone | Palette of 20 tones (light to dark) |
| Makeup | None, Light, Medium, Full, Stage |
| Eye color | Brown, Blue, Green, Hazel, Grey, Black, + 4 accent colors |
| Lip color | None, Nude, Pink, Red, Berry, Plum |
| Facial hair | None, Stubble, Light beard, Full beard, Mustache, Goatee, Combover |

## Requirements

- **FR-001**: All character sliders produce a valid, non-deformed GLB at every value. Rows: `GAME-ASSET-CHARACTER-CREATION-R001`, `GAME-ASSET-CHARACTER-CREATION-R002`.
- **FR-002**: All character options use the kit palette colors. Rows: `GAME-ASSET-CHARACTER-CREATION-R003`, `GAME-ASSET-CHARACTER-CREATION-R004`.
- **FR-003**: All characters preview in 3D with at least rotate and zoom controls. Rows: `GAME-ASSET-CHARACTER-CREATION-R005`, `GAME-ASSET-CHARACTER-CREATION-R006`.
- **FR-004**: All characters export as kit-compliant GLB (≤ 5000 tris, embedded textures). Rows: `GAME-ASSET-CHARACTER-CREATION-R007`, `GAME-ASSET-CHARACTER-CREATION-R008`.
- **FR-005**: Players can save ≥ 3 character variants and switch between them. Rows: `GAME-ASSET-CHARACTER-CREATION-R009`, `GAME-ASSET-CHARACTER-CREATION-R010`.
- **FR-006**: New hair, clothing, and accessories can be added by game devs through the Blender connector without engine changes. Rows: `GAME-ASSET-CHARACTER-CREATION-R011`, `GAME-ASSET-CHARACTER-CREATION-R012`.
- **FR-007**: Character creation screen loads in ≤ 3 seconds. Rows: `GAME-ASSET-CHARACTER-CREATION-R013`, `GAME-ASSET-CHARACTER-CREATION-R014`.
- **FR-008**: All customization changes preview in real time (≤ 100ms update latency). Rows: `GAME-ASSET-CHARACTER-CREATION-R015`, `GAME-ASSET-CHARACTER-CREATION-R016`.

## Success Criteria

- **SC-001**: Every combination of body morphs, face features, hair, and clothing produces a valid character. Rows: `GAME-ASSET-CHARACTER-CREATION-R001.1`.
- **SC-002**: Character export passes all kit gates (poly budget, palette, format). Rows: `GAME-ASSET-CHARACTER-CREATION-R007.1`.

## Data model

### Character definition (`data/characters/{id}.json`)
```json
{
  "id": "char_player_001",
  "version": 1,
  "body": {
    "type": 0.4,       // 0.0 = slim, 1.0 = heavy
    "height": 0.5,     // 0.0 = short, 1.0 = tall
    "muscle": 0.3,     // 0.0 = slim, 1.0 = bodybuilder
    "posture": 0.6     // 0.0 = slouched, 1.0 = upright
  },
  "face": {
    "headShape": "round",
    "jaw": 0.7,
    "cheeks": 0.4,
    "nose": 0.5,
    "noseBridge": 0.6,
    "noseTip": 0.3,
    "eyes": 0.5,
    "eyeSpacing": 0.5,
    "eyebrows": 0.5,
    "mouth": 0.5,
    "chin": 0.4,
    "ears": 0.3
  },
  "skin": {
    "tone": 0.6,        // 0.0 = lightest, 1.0 = darkest (20-stop scale)
    "eyeColor": "brown",
    "lipColor": "nude",
    "facialHair": "stubble",
    "makeup": "light"
  },
  "hair": {
    "style": "medium",
    "length": "medium",
    "color": "brown",
    "highlight": "none"
  },
  "outfit": {
    "head": "none",
    "mask": "none",
    "upper": "t-shirt",
    "lower": "pants",
    "shoes": "sneakers",
    "accessories": ["glasses", "watch"],
    "fullOutfit": "casual"
  },
  "voice": {
    "gender": "neutral",
    "pitch": 0.5,
    "tempo": 0.5,
    "accent": "none"
  },
  "glbPath": "assets/characters/char_player_001.glb",
  "createdAt": "2024-11-29T12:00:00Z"
}
```

## Character creation flow

```
1. Open character creation screen
2. Show default preview with all sliders neutral
3. Player adjusts sliders / selects options
   → Preview updates in real time (≤ 100ms)
4. Player can rotate/zoom preview (3D controls)
5. Player can save variant (up to 10 variants)
6. Player selects "Confirm" → export GLB → assign to player
7. Character appears in-game with chosen appearance
```

## Variants management

| Action | Description |
|--------|-------------|
| `createVariant()` | Save current character as a new variant |
| `loadVariant(id)` | Load a saved variant's settings into the editor |
| `deleteVariant(id)` | Remove a saved variant |
| `renameVariant(id, name)` | Rename a saved variant |
| `listVariants()` | List all saved variants with thumbnails |
| `getActiveVariant()` | Return the currently active variant |
| `setActiveVariant(id)` | Switch to a saved variant |
| `hasVariants()` | Return true if player has ≥ 1 variant |
| `maxVariants()` | Return 10 (max variants per player) |

## Blender integration for devs

When a game dev wants to add new hair, clothing, or body morphs:

1. **New asset creation**: Use `blender_generate_3d` or `blender_build_scenes` to create the asset
2. **Palette compliance**: The asset is checked against the kit palette
3. **Registration**: The asset is added to `data/characters/options.json` with valid parameter ranges
4. **Preview test**: The new option is verified in the character creation system
5. **Export test**: The option is tested with a full character export

```json
// data/characters/options.json — dev adds a new hair style
{
  "hairStyles": [
    "buzz cut", "short", "medium", "long", "ponytail", "bun",
    "curly", "wavy", "straight", "mohawk", "dreads", "braids",
    "afro", "pixie", "bald", "curtain bangs"  // ← new entry
  ],
  "hairColors": [
    "black", "brown", "blonde", "red", "grey", "white",
    "blue", "green", "pink", "purple", "silver", "auburn"  // ← added
  ]
}
```
