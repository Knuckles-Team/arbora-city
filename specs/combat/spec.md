# CITY-COMBAT — First-person combat system

**Owner:** arbora-city. Coordinates combat mechanics, weapon system, first-person controls, enemy AI, and cover interactions. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Combat system for Arbora City
Depends-on: CITY-AVATAR-R001 (first-person camera), CITY-RENDER-R001 (shaders, particles), CITY-PERF-R001 (performance budgets), CITY-KIT-R001 (asset catalog), CITY-AUDIO-R001 (weapon sounds, spatial audio)

## Outcome

The player engages in first-person combat using a procedurally generated weapon system. Weapons include handguns, submachine guns, assault rifles, shotguns, sniper rifles, and explosive launchers — each with unique damage, fire rate, recoil, accuracy, magazine size, and effective range. The combat system features health and shield mechanics, cover interactions with peek/lean, enemy AI with detection and tactical behavior, and a kill scoring system. All weapons are generated from the asset catalog as procedural meshes. The combat system is optimized for mobile browsers with low-poly weapon models, simple shaders, and efficient particle effects.

## User Scenarios & Testing

### User Story 1 — Equip and fire a weapon (Priority: P1)

A player switches to a weapon, aims, and fires. The weapon model appears in first-person view, crosshair adjusts to weapon accuracy, and the weapon produces visual and audio feedback.

**Acceptance Scenarios**:
1. **Given** a weapon in the player's inventory, **When** the player equips it, **Then** the weapon model renders in the first-person view, the crosshair matches the weapon's accuracy profile, and the ammo counter displays current and reserve ammunition.
2. **Given** the weapon equipped, **When** the player fires, **Then** the weapon recoils with camera offset, muzzle flash renders, shell casing particle ejects, a weapon sound plays, and damage is applied if the target is within range and hit.
3. **Given** the weapon equipped, **When** the player aims down sights, **Then** the camera zooms in, the weapon model repositions to align with the crosshair, and accuracy improves (reduced spread).
4. **Given** an empty magazine, **When** the player fires, **Then** the weapon plays a dry fire sound, no damage is dealt, and a reload prompt appears.

### User Story 2 — Weapon variety and stats (Priority: P1)

The system supports at least 6 weapon types with distinct profiles. Each weapon has a unique combination of damage, fire rate, recoil, magazine size, and effective range.

**Acceptance Scenarios**:
1. **Given** 6 weapon types (handgun, submachine gun, assault rifle, shotgun, sniper rifle, explosive launcher), **When** the player cycles through them, **Then** each weapon displays distinct stats: damage 10–100, fire rate 1–15 RPM, recoil 0.1–0.8, magazine 7–30 rounds, and effective range 50–2000 meters.
2. **Given** a shotgun, **When** the player fires at close range (<10m), **Then** damage is 80–100 (full pellet cluster hit). At long range (>50m), damage is 10–20 (pellet spread).
3. **Given** a sniper rifle, **When** the player aims down sights and fires at 500m, **Then** damage is 80–100 (accounts for bullet travel time). At 50m, damage is 50–70 (reduced by proximity).
4. **Given** an explosive launcher, **When** the player fires an explosive at a group of targets, **Then** it detonates after a 2-second fuse, dealing area damage 50–100 to all entities within a 5-meter radius.

### User Story 3 — Health, shields, and healing (Priority: P1)

The player character has health points and optional shields. Shields absorb damage before health. Health regenerates after a delay. Healing items restore health.

**Acceptance Scenarios**:
1. **Given** the player has 100 HP and 50 shields, **When** the player takes 30 damage, **Then** shields absorb first: shields = 20, HP = 100.
2. **Given** shields = 0, **When** the player takes 20 damage, **Then** HP decreases: HP = 80.
3. **Given** HP is below 30, **When** the player waits 5 seconds without taking damage, **Then** HP regenerates at 2 HP/s until reaching 30.
4. **Given** the player has a healing item, **When** the player uses it, **Then** HP increases by 50 (up to maximum), and the healing item is consumed.

### User Story 4 — Enemy AI (Priority: P2)

Enemy characters spawn in groups or patrol areas. They detect the player, take cover, return fire, and call reinforcements.

**Acceptance Scenarios**:
1. **Given** 3 enemies armed with weapons, **When** the player enters their detection radius (30m), **Then** enemies alert, seek cover, and begin firing at the player.
2. **Given** an enemy engaging the player, **When** the enemy fires, **Then** accuracy decreases with distance and enemy movement: 50% at 10m, 20% at 50m, 5% at 100m.
3. **Given** an enemy whose HP drops below 30, **When** this occurs, **Then** the enemy seeks cover and triggers a reinforcement call (2 additional enemies spawn within 30 seconds).
4. **Given** 5 enemies defeated, **When** the player waits 30 seconds, **Then** 2 new enemies spawn (wave-based respawning).

### User Story 5 — Cover system (Priority: P2)

The player can take cover behind geometry (walls, vehicles, structures). Cover reduces incoming damage. The player can peek to fire without full exposure.

**Acceptance Scenarios**:
1. **Given** cover geometry within 10m, **When** the player presses the cover key, **Then** the character moves behind the cover, damage received is reduced by 70%, and peek options (left/right) become available.
2. **Given** the character is in cover, **When** the player leans left, **Then** the camera shifts to the left peek position, the player can fire, and incoming damage is reduced by 50%.
3. **Given** the player is peeking, **When** the player is hit while peeking, **Then** damage is not reduced (the 50% reduction is lost), and the peek ends.
4. **Given** 3 cover objects nearby, **When** the player is suppressed (taking damage from multiple directions), **Then** the player automatically moves to the nearest cover within 10m.

### User Story 6 — Kill counter and scoring (Priority: P2)

The player earns points for eliminating enemies, scoring headshots, and achieving multi-kills. A kill feed displays recent eliminations. A score counter tracks performance.

**Acceptance Scenarios**:
1. **Given** the player eliminates an enemy, **When** the enemy is defeated, **Then** the kill feed displays "You → [enemy identifier]", the player receives 100 points, and the enemy's identifier briefly appears on screen.
2. **Given** the player shoots an enemy's head region, **When** the hit connects, **Then** damage is doubled, the player receives 150 points, and a headshot indicator displays.
3. **Given** 3 kills within 5 seconds, **When** the third kill occurs, **Then** the player receives a multi-kill bonus (200 extra points) and an on-screen announcement appears.
4. **Given** the player is eliminated, **When** the player is defeated, **Then** the enemy responsible receives kill points, and a defeat screen displays with respawn and spectate options.

### Edge Cases

- **Empty magazine**: The player must acquire ammunition or switch weapons.
- **Weapon malfunction**: After extended use, a weapon may jam requiring a manual clear action.
- **Friendly fire**: Damage to allied characters is reduced by 50%.
- **Environmental destruction**: Explosive damage can destroy nearby geometry (procedural collapse).
- **Weather impact**: Rain reduces visibility (fog). Snow reduces movement speed.
- **Low-gravity combat**: On low-gravity planets, bullet travel time is longer, and vertical movement is enhanced.

## Requirements

- **R001**: Weapon types and catalog. Rows: `CITY-COMBAT-R001.1`–`CITY-COMBAT-R001.6`.
- **R002**: Weapon stats system (damage, fire rate, recoil, accuracy, range, magazine). Rows: `CITY-COMBAT-R002.1`–`CITY-COMBAT-R002.10`.
- **R003**: Health and shield system with regeneration and healing items. Rows: `CITY-COMBAT-R003.1`–`CITY-COMBAT-R003.4`.
- **R004**: Enemy AI with detection, cover-seeking, and combat behavior. Rows: `CITY-COMBAT-R004.1`–`CITY-COMBAT-R004.6`.
- **R005**: Cover system with peek, lean, suppression, and auto-cover. Rows: `CITY-COMBAT-R005.1`–`CITY-COMBAT-R005.4`.
- **R006**: Kill counter, scoring, and kill feed system. Rows: `CITY-COMBAT-R006.1`–`CITY-COMBAT-R006.4`.
- **R007**: Weapon visuals (muzzle flash, shell casing ejection, hit effects). Rows: `CITY-COMBAT-R007.1`–`CITY-COMBAT-R007.4`.
- **R008**: Weapon sounds (fire, reload, dry fire, impact, kill confirmation). Rows: `CITY-COMBAT-R008.1`–`CITY-COMBAT-R008.4`.
- **R009**: Mobile optimization (≤500 triangles per weapon, ≤100 particles per effect). Rows: `CITY-COMBAT-R009.1`–`CITY-COMBAT-R009.3`.

## Success Criteria

- **SC-001**: 6 weapon types with distinct profiles, each procedurally generated with unique visuals and audio. Rows: `CITY-COMBAT-R001.1`–`CITY-COMBAT-R002.10`.
- **SC-002**: Health and shield system with regeneration, healing items, and defeat/respawn cycle. Rows: `CITY-COMBAT-R003.1`–`CITY-COMBAT-R003.4`.
- **SC-003**: Enemy AI with detection, cover-seeking, and combat engagement at playable frame rate. Rows: `CITY-COMBAT-R004.1`–`CITY-COMBAT-R004.6`.
- **SC-004**: Cover system with peek/lean and suppression, optimized for mobile browsers. Rows: `CITY-COMBAT-R005.1`–`CITY-COMBAT-R009.3`.

## Assumptions

- Ballistics are arcade-simplified: bullets travel instantly with distance-based damage rather than simulated projectile physics.
- Weapons are procedurally generated from the asset catalog (CITY-KIT-R001) — no hand-crafted weapon models.
- Enemy AI is simplified relative to dedicated combat games — it emphasizes readability and playability over realism.
- Combat is optional — the player can choose to engage or avoid conflicts and focus on city management.
- Mobile browser target: weapon models ≤500 triangles, visual effects ≤100 particles per instance.

## Why a new spec

The existing specs cover the planet, city, cosmos, avatar, and simulation — but none cover first-person combat. The colonist can operate within their city and must defend it. This spec adds the combat layer: weapons, enemies, cover, health, and scoring. It integrates with the avatar system (first-person camera), the render system (shaders, particles), the audio system (weapon sounds, spatial audio), and the kit (procedural weapon assets). Without this spec, the game lacks player-versus-environment gameplay, which is essential for the vision.

## Scope and interfaces

- **Owns**: weapon catalog and stats, health/shield system, enemy AI, cover system, kill scoring, weapon visuals (muzzle flash, shell casing, hit effects), weapon sounds.
- **Does not own**: city simulation (CITY-WORLD) — enemies are a layer on top.
- **Does not own**: avatar controls (CITY-AVATAR) — but interfaces with it for first-person camera and input.
- **Does not own**: render pipeline (CITY-RENDER) — but adds combat-specific shaders and particle effects.
- **Does not own**: asset catalog (CITY-KIT) — but consumes it for procedural weapon models.
- **Does not own**: audio system (CITY-AUDIO) — but interfaces with it for weapon sounds and spatial audio.
