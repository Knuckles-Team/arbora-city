# CITY-COMBAT — First-person combat system

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Combat system for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-AVATAR-R001 (first-person camera), CITY-RENDER-R001 (shaders, particles), CITY-PERF-R001 (performance budgets), CITY-KIT-R001 (asset catalog), CITY-AUDIO-R001 (weapon sounds, spatial audio)

## Outcome

The player fights in first-person encounters with a catalog of weapons: handguns, submachine guns, assault rifles, shotguns, sniper rifles, launchers, bows, melee weapons, grenades and turrets. Each weapon has its own damage, fire rate, recoil, spread, magazine, range and reliability, and the player can attach parts to it. Health and shields, cover, enemy groups, a kill feed and scoring make an encounter readable. Witnessed crimes raise a wanted level that law enforcement answers in steps. Ships fight in space with targeting, shields, fleets and boarding. Combat is play: authored or seeded fiction, labelled as play, with difficulty and accessibility controls, and it never targets or writes to an Arbora entity. Weapons come from the asset catalog as low-poly procedural meshes and run inside the phone budget.

## User Scenarios & Testing

### User Story 1 - Equip and fire a weapon (Priority: P1)

A player switches to a weapon, aims and fires. The weapon model appears in first-person view, the crosshair follows the weapon spread, and the shot gives visual and audio feedback.

**Acceptance Scenarios**:

1. **Given** a weapon in the inventory, **When** the player equips it, **Then** the weapon model renders in the first-person view, the crosshair matches the weapon spread and the ammo counter shows magazine and reserve.
2. **Given** the weapon equipped, **When** the player fires, **Then** the weapon recoils, a muzzle flash renders, a casing ejects, a sound plays and damage applies if the ray hits within range.
3. **Given** the weapon equipped, **When** the player aims down sights, **Then** the view zooms to 80% of the field, the weapon moves to the sight pose and the spread cone halves.
4. **Given** an empty magazine, **When** the player fires, **Then** the weapon clicks dry, deals no damage and a reload prompt appears.

### User Story 2 - Weapon variety and stats (Priority: P1)

The catalog holds 6 weapon classes with distinct profiles. A player compares them and fits attachments.

**Acceptance Scenarios**:

1. **Given** the 6 classes, **When** the player cycles them, **Then** each shows distinct stats: damage 10 to 100, fire rate 1 to 15 rounds per second, recoil 0.1 to 0.8, magazine 1 to 30 and range 50 to 2000 m.
2. **Given** a shotgun, **When** the player fires at under 10 m, **Then** damage is 80 to 100; beyond 50 m it is 10 to 20.
3. **Given** a sniper rifle aimed at 500 m, **When** the player fires, **Then** the round flies 0.59 s, drops 1.7 m, and deals 80 to 100; at 50 m it deals 50 to 70.
4. **Given** an explosive launcher, **When** the player fires at a group, **Then** the rocket detonates after a 2 s fuse or on contact and deals area damage 50 to 100 inside 5 m.

### User Story 3 - Health, shields and healing (Priority: P1)

The player has health and optional shields. Shields absorb first, health regenerates after a delay and items heal.

**Acceptance Scenarios**:

1. **Given** 100 HP and 50 shields, **When** the player takes 30 damage, **Then** shields fall to 20 and HP stays 100.
2. **Given** shields at 0, **When** the player takes 20 damage, **Then** HP falls to 80.
3. **Given** HP below 30, **When** the player waits 5 s without damage, **Then** HP regenerates at 2 HP per second to 30.
4. **Given** a healing item, **When** the player uses it, **Then** HP rises by 50 up to the maximum and the item is consumed.

### User Story 4 - Enemy AI and difficulty (Priority: P2)

Enemies spawn in groups or patrols, detect the player, take cover, return fire and call reinforcements. The player picks a difficulty.

**Acceptance Scenarios**:

1. **Given** 3 enemies, **When** the player enters 30 m in sight, **Then** they alert, seek cover and fire.
2. **Given** an engaged enemy, **When** it fires, **Then** its hit chance is 50% at 10 m, 20% at 50 m and 5% at 100 m.
3. **Given** an enemy below 30 HP, **When** it is hit, **Then** it seeks cover and calls 2 reinforcements within 30 s.
4. **Given** 5 enemies defeated, **When** the player waits 30 s, **Then** 2 new enemies spawn, for at most 3 waves.

### User Story 5 - Cover system (Priority: P2)

The player takes cover behind geometry, peeks to fire and moves to cover under suppression.

**Acceptance Scenarios**:

1. **Given** cover within 10 m, **When** the player presses the cover key, **Then** the character moves behind it and incoming damage falls by 70%.
2. **Given** the character in cover, **When** the player leans left, **Then** the camera shifts 0.6 m, the player can fire and incoming damage falls by 50%.
3. **Given** the player peeking, **When** a hit lands, **Then** the hit deals full damage and the peek ends.
4. **Given** 3 cover objects nearby, **When** the player is suppressed from 2 directions, **Then** the character moves to the nearest cover within 10 m.

### User Story 6 - Kill counter and scoring (Priority: P2)

The player earns points for kills, headshots, multi-kills and streaks. A feed shows recent kills.

**Acceptance Scenarios**:

1. **Given** an enemy defeated, **When** the kill lands, **Then** the feed shows "You → [enemy id]" and the player gains 100 points.
2. **Given** a head hit, **When** it connects, **Then** damage doubles, the player gains 150 points and a marker shows.
3. **Given** 3 kills within 5 s, **When** the third lands, **Then** the player gains 200 extra points and an announcement shows.
4. **Given** the player defeated, **When** health reaches 0, **Then** the killer is credited and a defeat screen offers respawn and spectate.

### User Story 7 - Melee, explosives, turrets and bows (Priority: P2)

The player fights close with melee combos, throws grenades, deploys turrets and draws a bow.

**Acceptance Scenarios**:

1. **Given** a bat, **When** the player lands 5 hits within 1.2 s each, **Then** the fifth hit deals 40% extra damage.
2. **Given** a grenade thrown beside a crate and a dummy, **When** it detonates, **Then** the dummy takes falloff damage and the crate breaks into debris.
3. **Given** a deployed turret, **When** a hostile comes within 40 m in sight, **Then** the turret turns at 120 degrees per second and fires.
4. **Given** a longbow at half draw, **When** the player releases, **Then** the arrow flies at half speed, drops by the formula and sticks in the target.

### User Story 8 - Wanted level and law response (Priority: P2)

Witnessed crimes raise a wanted level that law enforcement answers in steps. The player can evade, pay or be arrested.

**Acceptance Scenarios**:

1. **Given** a civilian hit seen by a citizen, **When** the hit lands, **Then** the level rises by 1, nearby civilians flee and an officer spawns.
2. **Given** level 3, **When** the player drives on, **Then** a barricade stands 150 m ahead and patrol cars pursue in formation.
3. **Given** the player out of sight, **When** 60 s pass per level, **Then** the level falls by 1 until it is 0.
4. **Given** an officer within 2 m for 3 s while the player stands still, **When** the bust triggers, **Then** the player pays 100 credits per level or serves 30 s.

### User Story 9 - Space combat (Priority: P3)

Ships lock targets, fire, defend, fight as fleets and board disabled ships.

**Acceptance Scenarios**:

1. **Given** a target at 4.9 km, **When** the pilot locks it, **Then** the lock completes in 1.5 s.
2. **Given** a shield quadrant of 100 points, **When** it takes 100 damage and waits 4 s, **Then** it recharges 10 points per second.
3. **Given** a disabled ship with shields down, **When** a boarding pod attaches, **Then** the breach opens after 20 s and the fight moves inside.

### User Story 10 - Fire, destruction and debris (Priority: P3)

Fire spreads, props break and debris falls, without ever touching the live projection of the city.

**Acceptance Scenarios**:

1. **Given** a molotov thrown at a crate, **When** it breaks, **Then** a 4 m fire burns for 8 s and spreads to flammable objects within 3 m.
2. **Given** a glass pane, **When** shots deal 60 damage, **Then** it breaks and 4 to 12 debris pieces fall.
3. **Given** a landmark of the live projection, **When** a blast hits it, **Then** it takes no damage.

### Edge Cases

- Empty magazine: the player must find ammunition or switch weapons.
- Weapon malfunction: after extended wear a weapon may jam and needs a 1.2 s clear action.
- Friendly fire: damage to allied characters is reduced by 50%.
- Environmental destruction: blasts damage props, encounter structures and the city by `CITY-COMBAT-R034`; what breaks in the game never changes a real system.
- Weather: rain cuts visibility and snow cuts movement speed; wind drifts sniper rounds and arrows.
- Low gravity: projectile drop shrinks with the local gravity and flight time lengthens.
- Vacuum: a blast has no shockwave and no sound beyond its radius.
- A host may disable combat: no weapon is held and no hostile figure spawns.
- Full inventory: a weapon pickup refuses with `INVENTORY_FULL` and the weapon stays on the ground.

## Requirements

- **FR-001**: Weapon types and catalog. Six weapon classes, each a data profile in the catalog, give the player distinct tools. Rows: `CITY-COMBAT-R001`, `CITY-COMBAT-R001.1`, `CITY-COMBAT-R001.2`, `CITY-COMBAT-R001.3`, `CITY-COMBAT-R001.4`, `CITY-COMBAT-R001.5`, `CITY-COMBAT-R001.6`, `CITY-COMBAT-R001.7`.
- **FR-002**: Weapon stats system. Ten stats define every weapon and one stat block feeds every combat formula. Rows: `CITY-COMBAT-R002`, `CITY-COMBAT-R002.1`, `CITY-COMBAT-R002.2`, `CITY-COMBAT-R002.3`, `CITY-COMBAT-R002.4`, `CITY-COMBAT-R002.5`, `CITY-COMBAT-R002.6`, `CITY-COMBAT-R002.7`, `CITY-COMBAT-R002.8`, `CITY-COMBAT-R002.9`, `CITY-COMBAT-R002.10`, `CITY-COMBAT-R002.11`.
- **FR-003**: Health, shields and healing. The player has health and optional shields; shields absorb first, health regenerates and items heal. Rows: `CITY-COMBAT-R003`, `CITY-COMBAT-R003.1`, `CITY-COMBAT-R003.2`, `CITY-COMBAT-R003.3`, `CITY-COMBAT-R003.4`, `CITY-COMBAT-R003.5`.
- **FR-004**: Enemy AI. Enemies detect, take cover, shoot with distance accuracy, call reinforcements and respawn in waves. Rows: `CITY-COMBAT-R004`, `CITY-COMBAT-R004.1`, `CITY-COMBAT-R004.2`, `CITY-COMBAT-R004.3`, `CITY-COMBAT-R004.4`, `CITY-COMBAT-R004.5`, `CITY-COMBAT-R004.6`, `CITY-COMBAT-R004.7`, `CITY-COMBAT-R004.8`, `CITY-COMBAT-R004.9`.
- **FR-005**: Cover system. The player takes cover behind geometry, peeks to fire and moves to cover under suppression. Rows: `CITY-COMBAT-R005`, `CITY-COMBAT-R005.1`, `CITY-COMBAT-R005.2`, `CITY-COMBAT-R005.3`, `CITY-COMBAT-R005.4`, `CITY-COMBAT-R005.5`.
- **FR-006**: Kill counter, scoring and kill feed. Kills, headshots, multi-kills, streaks and experience score the player and show in a feed. Rows: `CITY-COMBAT-R006`, `CITY-COMBAT-R006.1`, `CITY-COMBAT-R006.2`, `CITY-COMBAT-R006.3`, `CITY-COMBAT-R006.4`, `CITY-COMBAT-R006.5`, `CITY-COMBAT-R006.6`, `CITY-COMBAT-R006.7`, `CITY-COMBAT-R006.8`.
- **FR-007**: Weapon visuals. Muzzle flash, shell casings, hit effects and the weapon model give each shot a visible result. Rows: `CITY-COMBAT-R007`, `CITY-COMBAT-R007.1`, `CITY-COMBAT-R007.2`, `CITY-COMBAT-R007.3`, `CITY-COMBAT-R007.4`, `CITY-COMBAT-R007.5`.
- **FR-008**: Weapon sounds. Fire, reload, dry fire, impact and kill-confirmation sounds give the weapon audible feedback. Rows: `CITY-COMBAT-R008`, `CITY-COMBAT-R008.1`, `CITY-COMBAT-R008.2`, `CITY-COMBAT-R008.3`, `CITY-COMBAT-R008.4`, `CITY-COMBAT-R008.5`.
- **FR-009**: Mobile optimization. Weapons and effects fit a phone browser with a 4 GB server behind it. Rows: `CITY-COMBAT-R009`, `CITY-COMBAT-R009.1`, `CITY-COMBAT-R009.2`, `CITY-COMBAT-R009.3`, `CITY-COMBAT-R009.4`.
- **FR-010**: Weapon animation set. Idle sway, draw, fire, reload, ready, holster, muzzle sync and per-weapon reload blend animate the weapon. Rows: `CITY-COMBAT-R010`, `CITY-COMBAT-R010.1`, `CITY-COMBAT-R010.2`, `CITY-COMBAT-R010.3`, `CITY-COMBAT-R010.4`, `CITY-COMBAT-R010.5`, `CITY-COMBAT-R010.6`, `CITY-COMBAT-R010.7`, `CITY-COMBAT-R010.8`, `CITY-COMBAT-R010.9`.
- **FR-011**: First-person fire pipeline. One trigger pull passes the fire gate, casts an aim ray, resolves the hit and applies damage. Rows: `CITY-COMBAT-R011`, `CITY-COMBAT-R011.1`, `CITY-COMBAT-R011.2`, `CITY-COMBAT-R011.3`, `CITY-COMBAT-R011.4`, `CITY-COMBAT-R011.5`.
- **FR-012**: Ammunition and magazines. Each weapon holds a magazine and a reserve of one ammo type, shows both, and clicks dry when empty. Rows: `CITY-COMBAT-R012`, `CITY-COMBAT-R012.1`, `CITY-COMBAT-R012.2`, `CITY-COMBAT-R012.3`, `CITY-COMBAT-R012.4`, `CITY-COMBAT-R012.5`.
- **FR-013**: Weapon state is an explicit machine. Rows: `CITY-COMBAT-R013`.
- **FR-014**: Reload and magazine swap. Reloading takes class time, can be sped up or interrupted, shows progress and spends reserve ammunition. Rows: `CITY-COMBAT-R014`, `CITY-COMBAT-R014.1`, `CITY-COMBAT-R014.2`, `CITY-COMBAT-R014.3`, `CITY-COMBAT-R014.4`, `CITY-COMBAT-R014.5`, `CITY-COMBAT-R014.6`, `CITY-COMBAT-R014.7`, `CITY-COMBAT-R014.8`.
- **FR-015**: Weapon attachments. Attachments add stats to a weapon through typed slots with a compatibility check. Rows: `CITY-COMBAT-R015`, `CITY-COMBAT-R015.1`, `CITY-COMBAT-R015.2`, `CITY-COMBAT-R015.3`, `CITY-COMBAT-R015.4`, `CITY-COMBAT-R015.5`, `CITY-COMBAT-R015.6`.
- **FR-016**: Aim down sights and scopes. Aiming zooms the view, repositions the weapon and tightens spread. Rows: `CITY-COMBAT-R016`, `CITY-COMBAT-R016.1`, `CITY-COMBAT-R016.2`, `CITY-COMBAT-R016.3`.
- **FR-017**: Projectile ballistics. Hand weapons use a ray with distance falloff; the sniper rifle, bows and launchers fly simulated projectiles. Rows: `CITY-COMBAT-R017`, `CITY-COMBAT-R017.1`, `CITY-COMBAT-R017.2`, `CITY-COMBAT-R017.3`, `CITY-COMBAT-R017.4`, `CITY-COMBAT-R017.5`, `CITY-COMBAT-R017.6`, `CITY-COMBAT-R017.7`, `CITY-COMBAT-R017.8`.
- **FR-018**: Recoil. Each shot kicks the view along a deterministic pattern that recovers over time. Rows: `CITY-COMBAT-R018`, `CITY-COMBAT-R018.1`, `CITY-COMBAT-R018.2`, `CITY-COMBAT-R018.3`, `CITY-COMBAT-R018.4`.
- **FR-019**: Bullet types. Ammunition variants change damage, penetration and effects and the player switches between them. Rows: `CITY-COMBAT-R019`, `CITY-COMBAT-R019.1`, `CITY-COMBAT-R019.2`, `CITY-COMBAT-R019.3`, `CITY-COMBAT-R019.4`, `CITY-COMBAT-R019.5`, `CITY-COMBAT-R019.6`.
- **FR-020**: Weapon reliability: durability, jams, heat and repair. Weapons wear, jam, overheat and break, and the player clears, cools and repairs them. Rows: `CITY-COMBAT-R020`, `CITY-COMBAT-R020.1`, `CITY-COMBAT-R020.2`, `CITY-COMBAT-R020.3`, `CITY-COMBAT-R020.4`, `CITY-COMBAT-R020.5`, `CITY-COMBAT-R020.6`, `CITY-COMBAT-R020.7`, `CITY-COMBAT-R020.8`, `CITY-COMBAT-R020.9`.
- **FR-021**: Damage model. One damage packet carries type, source and zone through armour and health to death. Rows: `CITY-COMBAT-R021`, `CITY-COMBAT-R021.1`, `CITY-COMBAT-R021.2`, `CITY-COMBAT-R021.3`, `CITY-COMBAT-R021.4`, `CITY-COMBAT-R021.5`, `CITY-COMBAT-R021.6`, `CITY-COMBAT-R021.7`.
- **FR-022**: Melee combat. Knives, bats, pipes and fists swing in arcs, combo, power-attack and stagger. Rows: `CITY-COMBAT-R022`, `CITY-COMBAT-R022.1`, `CITY-COMBAT-R022.2`, `CITY-COMBAT-R022.3`, `CITY-COMBAT-R022.4`, `CITY-COMBAT-R022.5`, `CITY-COMBAT-R022.6`, `CITY-COMBAT-R022.7`.
- **FR-023**: Explosives and blast damage. Grenades and rockets detonate, deal falloff damage, push objects and create smoke and fire. Rows: `CITY-COMBAT-R023`, `CITY-COMBAT-R023.1`, `CITY-COMBAT-R023.2`, `CITY-COMBAT-R023.3`, `CITY-COMBAT-R023.4`, `CITY-COMBAT-R023.5`, `CITY-COMBAT-R023.6`, `CITY-COMBAT-R023.7`, `CITY-COMBAT-R023.8`.
- **FR-024**: Destructible objects and debris. Flagged game props take damage, break and leave debris; how the city and its buildings break is `CITY-COMBAT-R034`. Rows: `CITY-COMBAT-R024`, `CITY-COMBAT-R024.1`, `CITY-COMBAT-R024.2`, `CITY-COMBAT-R024.3`, `CITY-COMBAT-R024.4`, `CITY-COMBAT-R024.5`, `CITY-COMBAT-R024.6`.
- **FR-025**: Particle physics. Particles move, collide, take forces and expire for debris, casings and effects. Rows: `CITY-COMBAT-R025`, `CITY-COMBAT-R025.1`, `CITY-COMBAT-R025.2`, `CITY-COMBAT-R025.3`, `CITY-COMBAT-R025.4`, `CITY-COMBAT-R025.5`.
- **FR-026**: Fire hazards. Fire is placed, spreads to flammable objects, damages entities, burns objects and goes out. Rows: `CITY-COMBAT-R026`, `CITY-COMBAT-R026.1`, `CITY-COMBAT-R026.2`, `CITY-COMBAT-R026.3`, `CITY-COMBAT-R026.4`, `CITY-COMBAT-R026.5`, `CITY-COMBAT-R026.6`, `CITY-COMBAT-R026.7`.
- **FR-027**: Turrets. Turrets deploy on the ground, track targets, fire with their own ammunition and can be recovered. Rows: `CITY-COMBAT-R027`, `CITY-COMBAT-R027.1`, `CITY-COMBAT-R027.2`, `CITY-COMBAT-R027.3`, `CITY-COMBAT-R027.4`, `CITY-COMBAT-R027.5`.
- **FR-028**: Bows and arrows. Bows draw, release arrows that fly as projectiles, hit, stick in surfaces and deal damage by draw. Rows: `CITY-COMBAT-R028`, `CITY-COMBAT-R028.1`, `CITY-COMBAT-R028.2`, `CITY-COMBAT-R028.3`, `CITY-COMBAT-R028.4`, `CITY-COMBAT-R028.5`, `CITY-COMBAT-R028.6`, `CITY-COMBAT-R028.7`, `CITY-COMBAT-R028.8`.
- **FR-029**: Weapon pickup. Rows: `CITY-COMBAT-R029`.
- **FR-030**: Wanted level and law response. Witnessed crimes raise a wanted level, law enforcement responds in steps, and the player can evade, pay or be arrested. Rows: `CITY-COMBAT-R030`, `CITY-COMBAT-R030.1`, `CITY-COMBAT-R030.2`, `CITY-COMBAT-R030.3`, `CITY-COMBAT-R030.4`, `CITY-COMBAT-R030.5`, `CITY-COMBAT-R030.6`, `CITY-COMBAT-R030.7`, `CITY-COMBAT-R030.8`, `CITY-COMBAT-R030.9`, `CITY-COMBAT-R030.10`, `CITY-COMBAT-R030.11`.
- **FR-031**: Space combat. Ships target, fire, defend, fight in fleets and board in tactical combat that uses the ship physics and the modules of the ship builder. Rows: `CITY-COMBAT-R031`, `CITY-COMBAT-R031.1`, `CITY-COMBAT-R031.2`, `CITY-COMBAT-R031.3`, `CITY-COMBAT-R031.4`, `CITY-COMBAT-R031.5`, `CITY-COMBAT-R031.6`, `CITY-COMBAT-R031.7`, `CITY-COMBAT-R031.8`, `CITY-COMBAT-R031.9`.
- **FR-032**: Difficulty and accessibility controls. Rows: `CITY-COMBAT-R032`.
- **FR-033**: Combat is play, never an Arbora action. Rows: `CITY-COMBAT-R033`.
- **FR-034**: The city itself breaks, part by part. Rows: `CITY-COMBAT-R034`.

## Success Criteria

- **SC-001**: 6 weapon classes with distinct profiles load from one catalog, and every profile equals its table within one unit. Rows: `CITY-COMBAT-R001`, `CITY-COMBAT-R001.1`, `CITY-COMBAT-R001.2`, `CITY-COMBAT-R001.3`, `CITY-COMBAT-R001.4`, `CITY-COMBAT-R001.5`, `CITY-COMBAT-R001.6`, `CITY-COMBAT-R001.7`, `CITY-COMBAT-R002`, `CITY-COMBAT-R002.1`, `CITY-COMBAT-R002.2`, `CITY-COMBAT-R002.3`, `CITY-COMBAT-R002.4`, `CITY-COMBAT-R002.5`, `CITY-COMBAT-R002.6`, `CITY-COMBAT-R002.7`, `CITY-COMBAT-R002.8`, `CITY-COMBAT-R002.9`, `CITY-COMBAT-R002.10`, `CITY-COMBAT-R002.11`.
- **SC-002**: A defeated target shows the shield, health, regeneration and respawn behaviour of the stated numbers. Rows: `CITY-COMBAT-R003`, `CITY-COMBAT-R003.1`, `CITY-COMBAT-R003.2`, `CITY-COMBAT-R003.3`, `CITY-COMBAT-R003.4`, `CITY-COMBAT-R003.5`, `CITY-COMBAT-R021`, `CITY-COMBAT-R021.1`, `CITY-COMBAT-R021.2`, `CITY-COMBAT-R021.3`, `CITY-COMBAT-R021.4`, `CITY-COMBAT-R021.5`, `CITY-COMBAT-R021.6`, `CITY-COMBAT-R021.7`.
- **SC-003**: Enemy hit rates over 2000 seeded shots fall within 3 points of 50%, 20% and 5% at 10 m, 50 m and 100 m. Rows: `CITY-COMBAT-R004`, `CITY-COMBAT-R004.1`, `CITY-COMBAT-R004.2`, `CITY-COMBAT-R004.3`, `CITY-COMBAT-R004.4`, `CITY-COMBAT-R004.5`, `CITY-COMBAT-R004.6`, `CITY-COMBAT-R004.7`, `CITY-COMBAT-R004.8`, `CITY-COMBAT-R004.9`.
- **SC-004**: The combat scene holds the phone-profile frame budget with no heap growth above 16 MB after 10 minutes, at most 500 triangles per weapon and 100 particles per effect. Rows: `CITY-COMBAT-R009`, `CITY-COMBAT-R009.1`, `CITY-COMBAT-R009.2`, `CITY-COMBAT-R009.3`, `CITY-COMBAT-R009.4`.
- **SC-005**: The wanted level reaches 5 from witnessed crimes only and decays to 0 in at most 300 s without sightings. Rows: `CITY-COMBAT-R030`, `CITY-COMBAT-R030.1`, `CITY-COMBAT-R030.2`, `CITY-COMBAT-R030.3`, `CITY-COMBAT-R030.4`, `CITY-COMBAT-R030.5`, `CITY-COMBAT-R030.6`, `CITY-COMBAT-R030.7`, `CITY-COMBAT-R030.8`, `CITY-COMBAT-R030.9`, `CITY-COMBAT-R030.10`, `CITY-COMBAT-R030.11`.
- **SC-006**: No combat action ever targets or writes to an Arbora entity, and combat can be disabled by the host. Rows: `CITY-COMBAT-R033`.

## Assumptions

- Handguns, submachine guns, rifles and shotguns fire rays with distance falloff. Sniper rounds, arrows and rockets fly as simulated projectiles with drop and wind.
- Weapons are procedural meshes from the asset catalog (`CITY-KIT-R001`); no hand-made weapon model exists.
- Enemy AI is simplified: it favours readable behaviour over realism, and a prototype with one encounter is enough to validate the feel.
- Combat is optional: the player can skip encounters and keep playing the city.
- Combat is fiction labelled as play. It writes nothing to Arbora and never targets an Arbora entity.
- The phone target is a weapon of at most 500 triangles and at most 100 particles per effect, with a 4 GB server behind the session.
- Inventory, items and the workbench belong to `CITY-CRAFT`; missions, experience tracks and achievements belong to `CITY-PROGRESSION`; citizens belong to `CITY-NPC`.

## Why a new spec

The planet, city, cosmos, avatar and simulation specs hold no player-versus-environment play. The vision names combat as a fictional gameplay activity with accessibility and difficulty controls. This spec adds weapons, enemies, cover, health, scoring, law response and space combat, and it folds the earlier per-feature weapon, wanted, physics and space-combat rows into capabilities with one owner.

## Scope and interfaces

- **Owns**: weapon catalog, stats, fire pipeline, ammunition, reload, attachments, ballistics, recoil, reliability, melee, explosives, turrets, bows, damage model, health and shields, enemy AI, cover, scoring, wanted level and law response, destruction, fire hazards, particle physics, space combat, weapon visuals and sound triggers.
- **Does not own**: the city simulation (`CITY-WORLD`); avatar controls and camera (`CITY-AVATAR`); the render pipeline (`CITY-RENDER`); the asset catalog (`CITY-KIT`); audio synthesis (`CITY-AUDIO`); the HUD panels (`CITY-HUD`); citizens and general NPC behaviour (`CITY-NPC`); inventory and workbench (`CITY-CRAFT`); mission and experience tracks (`CITY-PROGRESSION`); the multiplayer session (`CITY-ONLINE`); ship assembly (`CITY-SHIPBUILD`).
- **Interfaces**: the avatar action handle carries `fire`, `aim`, `reload`, `switchWeapon`, `throw` and `attack`; the HUD reads the ammo, wanted and feed readouts; vehicles in `CITY-DRIVING` call the fire pipeline for mounted weapons.
