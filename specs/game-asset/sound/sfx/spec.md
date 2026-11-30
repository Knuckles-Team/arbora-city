# GAME-ASSET-SFX — Sound effect asset specification

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Every sound effect in Arbora City is categorized, cataloged with a unique asset ID, and produced through a structured pipeline. SFX are sourced from field recording, synthesized, or generated via AI tools, then integrated into the game engine with consistent metadata (distance profile, looping behavior, spatialization hint).

## Global Audio Baseline

| Property | Value |
|----------|-------|
| Format | WAV (uncompressed for source; Ogg Vorbis at 128 kbps for runtime) |
| Sample Rate | 44.1 kHz |
| Bit Depth | 16-bit |
| Channels | Mono for most SFX; stereo for ambient-adjacent and environmental SFX |
| Max Duration (non-looping) | 2.0 s |
| Max Duration (looping) | 60.0 s |
| Peak Level | 0 dBFS |
| RMS Target | -18 dBFS (dialogue), -23 dBFS (SFX/music) |
| Name Convention | `sfx.<category>.<subcategory>.<instance>` |

## 1. Weapon SFX

Each weapon type has a set of per-stance distance variants (close / mid / far) where applicable.

### 1.1 Pistol

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 1 | `sfx.weapon.pistol.cock` | Cock slide | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 2 | `sfx.weapon.pistol.load` | Magazine load | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 3 | `sfx.weapon.pistol.fire-close` | Gunshot close | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |
| 4 | `sfx.weapon.pistol.fire-mid` | Gunshot mid | WAV | 44.1 kHz | Mono | 0.15 s | Mid | No |
| 5 | `sfx.weapon.pistol.fire-far` | Gunshot far | WAV | 44.1 kHz | Mono | 0.15 s | Far | No |
| 6 | `sfx.weapon.pistol.empty-click` | Empty chamber click | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 7 | `sfx.weapon.pistol.jam` | Jam sound | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |

### 1.2 Rifle

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 8 | `sfx.weapon.rifle.cock` | Cock bolt/slide | WAV | 44.1 kHz | Mono | 0.35 s | Close | No |
| 9 | `sfx.weapon.rifle.load` | Magazine load | WAV | 44.1 kHz | Mono | 0.45 s | Close | No |
| 10 | `sfx.weapon.rifle.fire-close` | Gunshot close | WAV | 44.1 kHz | Mono | 0.18 s | Close | No |
| 11 | `sfx.weapon.rifle.fire-mid` | Gunshot mid | WAV | 44.1 kHz | Mono | 0.18 s | Mid | No |
| 12 | `sfx.weapon.rifle.fire-far` | Gunshot far | WAV | 44.1 kHz | Mono | 0.18 s | Far | No |
| 13 | `sfx.weapon.rifle.empty-click` | Empty chamber click | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 14 | `sfx.weapon.rifle.reload` | Full reload cycle | WAV | 44.1 kHz | Mono | 1.2 s | Close | No |

### 1.3 Shotgun

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 15 | `sfx.weapon.shotgun.pump` | Pump action | WAV | 44.1 kHz | Mono | 0.25 s | Close | No |
| 16 | `sfx.weapon.shotgun.load` | Shell load | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 17 | `sfx.weapon.shotgun.fire-close` | Gunshot close | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |
| 18 | `sfx.weapon.shotgun.fire-mid` | Gunshot mid | WAV | 44.1 kHz | Mono | 0.2 s | Mid | No |
| 19 | `sfx.weapon.shotgun.fire-far` | Gunshot far | WAV | 44.1 kHz | Mono | 0.2 s | Far | No |
| 20 | `sfx.weapon.shotgun.empty-click` | Empty chamber click | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 21 | `sfx.weapon.shotgun.shell-drop` | Shell ejection/click | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |

### 1.4 SMG

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 22 | `sfx.weapon.smg.cock` | Cock slide | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 23 | `sfx.weapon.smg.load` | Magazine load | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 24 | `sfx.weapon.smg.fire-close` | Gunshot close | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 25 | `sfx.weapon.smg.fire-mid` | Gunshot mid | WAV | 44.1 kHz | Mono | 0.1 s | Mid | No |
| 26 | `sfx.weapon.smg.fire-far` | Gunshot far | WAV | 44.1 kHz | Mono | 0.1 s | Far | No |
| 27 | `sfx.weapon.smg.empty-click` | Empty chamber click | WAV | 44.1 kHz | Mono | 0.07 s | Close | No |
| 28 | `sfx.weapon.smg.reload` | Full reload cycle | WAV | 44.1 kHz | Mono | 1.0 s | Close | No |

### 1.5 Sniper

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 29 | `sfx.weapon.sniper.bolt-action` | Bolt action cycle | WAV | 44.1 kHz | Mono | 0.5 s | Close | No |
| 30 | `sfx.weapon.sniper.load` | Magazine load | WAV | 44.1 kHz | Mono | 0.45 s | Close | No |
| 31 | `sfx.weapon.sniper.fire-slow` | Slow suppressed shot | WAV | 44.1 kHz | Mono | 0.25 s | Close | No |
| 32 | `sfx.weapon.sniper.fire-mid` | Gunshot mid (with sup.) | WAV | 44.1 kHz | Mono | 0.25 s | Mid | No |
| 33 | `sfx.weapon.sniper.fire-close` | Gunshot close (unsup.) | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 34 | `sfx.weapon.sniper.empty-click` | Empty chamber click | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 35 | `sfx.weapon.sniper.bolt` | Bolt retract/extend | WAV | 44.1 kHz | Mono | 0.35 s | Close | No |

### 1.6 Melee

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 36 | `sfx.weapon.melee.swing` | Weapon swing air | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 37 | `sfx.weapon.melee.hit` | Melee impact flesh | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |
| 38 | `sfx.weapon.melee.block` | Melee block (clash) | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 39 | `sfx.weapon.melee.grapple` | Grapple grab | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 40 | `sfx.weapon.melee.knife-stab` | Knife stab | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 41 | `sfx.weapon.melee.knife-slash` | Knife slash air | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |

### 1.7 Explosive

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 42 | `sfx.weapon.explosive.throw` | Grenade throw wind-up | WAV | 44.1 kHz | Mono | 0.5 s | Close | No |
| 43 | `sfx.weapon.explosive.explode-close` | Explosion close | WAV | 44.1 kHz | Stereo | 1.5 s | Close | No |
| 44 | `sfx.weapon.explosive.explode-mid` | Explosion mid | WAV | 44.1 kHz | Stereo | 1.5 s | Mid | No |
| 45 | `sfx.weapon.explosive.explode-far` | Explosion far | WAV | 44.1 kHz | Stereo | 1.5 s | Far | No |
| 46 | `sfx.weapon.explosive.detonate` | Detonator click / fuse | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |
| 47 | `sfx.weapon.explosive.defuse` | Defuse cut wire | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |

## 2. Footstep SFX

Footsteps are surface-specific and gait-specific. Each surface gets its own base footstep with variants.

### 2.1 Concrete

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 48 | `sfx.footstep.concrete.normal` | Normal pace step | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 49 | `sfx.footstep.concrete.running` | Running step | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 50 | `sfx.footstep.concrete.jumping` | Jump take-off | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 51 | `sfx.footstep.concrete.landing` | Landing impact | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |
| 52 | `sfx.footstep.concrete.sliding` | Slide stop | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |

### 2.2 Metal

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 53 | `sfx.footstep.metal.normal` | Normal pace step (metal) | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 54 | `sfx.footstep.metal.running` | Running step (metal) | WAV | 44.1 kHz | Mono | 0.07 s | Close | No |
| 55 | `sfx.footstep.metal.jumping` | Jump take-off (metal) | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 56 | `sfx.footstep.metal.landing` | Landing impact (metal) | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |

### 2.3 Wood

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 57 | `sfx.footstep.wood.normal` | Normal pace step (wood) | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 58 | `sfx.footstep.wood.running` | Running step (wood) | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 59 | `sfx.footstep.wood.jumping` | Jump take-off (wood) | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 60 | `sfx.footstep.wood.landing` | Landing impact (wood) | WAV | 44.1 kHz | Mono | 0.18 s | Close | No |

### 2.4 Grass

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 61 | `sfx.footstep.grass.normal` | Normal pace step (grass) | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 62 | `sfx.footstep.grass.running` | Running step (grass) | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 63 | `sfx.footstep.grass.jumping` | Jump take-off (grass) | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 64 | `sfx.footstep.grass.landing` | Landing impact (grass) | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |

### 2.5 Water

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 65 | `sfx.footstep.water.wade` | Wading through shallow water | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |
| 66 | `sfx.footstep.water.splash` | Deep splash step | WAV | 44.1 kHz | Mono | 0.25 s | Close | No |
| 67 | `sfx.footstep.water.step-on-rock` | Stepping on submerged rock | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |

### 2.6 Stairs

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 68 | `sfx.footstep.stairs.up` | Upward step | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 69 | `sfx.footstep.stairs.down` | Downward step | WAV | 44.1 kHz | Mono | 0.1 s | Close | No |
| 70 | `sfx.footstep.stairs.running` | Running stairs | WAV | 44.1 kHz | Mono | 0.07 s | Close | No |
| 71 | `sfx.footstep.stairs.jumping` | Jumping stairs | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |

### 2.7 Debris

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 72 | `sfx.footstep.debris.crunching` | Crushing gravel/debris | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |
| 73 | `sfx.footstep.debris.scraping` | Scuffing on rough surface | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |

## 3. Vehicle SFX

### 3.1 Engine

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 74 | `sfx.vehicle.engine.start` | Engine ignition | WAV | 44.1 kHz | Mono | 1.0 s | Close | No |
| 75 | `sfx.vehicle.engine.idle-low` | Idle low RPM | WAV | 44.1 kHz | Mono | 60.0 s | Close | Yes |
| 76 | `sfx.vehicle.engine.idle-high` | Idle high RPM | WAV | 44.1 kHz | Mono | 60.0 s | Close | Yes |
| 77 | `sfx.vehicle.engine.rev` | Engine rev | WAV | 44.1 kHz | Mono | 0.8 s | Close | No |
| 78 | `sfx.vehicle.engine.stop` | Engine off | WAV | 44.1 kHz | Mono | 0.5 s | Close | No |
| 79 | `sfx.vehicle.engine.crash` | Crash engine damage | WAV | 44.1 kHz | Stereo | 0.6 s | Close | No |
| 80 | `sfx.vehicle.engine.horn` | Vehicle horn | WAV | 44.1 kHz | Mono | 1.0 s | Mid/Far | No |

### 3.2 Door

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 81 | `sfx.vehicle.door.open` | Door opens | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 82 | `sfx.vehicle.door.close` | Door closes | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 83 | `sfx.vehicle.door.slam` | Door slams shut | WAV | 44.1 kHz | Mono | 0.35 s | Close | No |
| 84 | `sfx.vehicle.door.locked` | Door locked click | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |
| 85 | `sfx.vehicle.door.unlocked` | Door unlocked click | WAV | 44.1 kHz | Mono | 0.12 s | Close | No |

### 3.3 Brake

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 86 | `sfx.vehicle.brake.normal` | Normal brake squeal | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 87 | `sfx.vehicle.brake.hard` | Hard brake screech | WAV | 44.1 kHz | Mono | 0.6 s | Close | No |
| 88 | `sfx.vehicle.brake.skid` | Tire skid | WAV | 44.1 kHz | Stereo | 0.8 s | Close | No |

### 3.4 Water Vehicle

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 89 | `sfx.vehicle.water.splash` | Hull splash entry | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 90 | `sfx.vehicle.water.wake` | Boat wake trail | WAV | 44.1 kHz | Mono | 60.0 s | Mid | Yes |
| 91 | `sfx.vehicle.water.boat-hull` | Hull on waves | WAV | 44.1 kHz | Mono | 60.0 s | Close | Yes |
| 92 | `sfx.vehicle.water.propeller` | Propeller spin | WAV | 44.1 kHz | Mono | 60.0 s | Close | Yes |

## 4. Interaction SFX

### 4.1 Door (Building)

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 93 | `sfx.interaction.door.open` | Building door opens | WAV | 44.1 kHz | Mono | 0.5 s | Close | No |
| 94 | `sfx.interaction.door.close` | Building door closes | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 95 | `sfx.interaction.door.click` | Door handle click | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 96 | `sfx.interaction.door.lock` | Lock engages | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |
| 97 | `sfx.interaction.door.unlock` | Lock disengages | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |

### 4.2 Container

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 98 | `sfx.interaction.container.open` | Crate/cabinet opens | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 99 | `sfx.interaction.container.close` | Crate/cabinet closes | WAV | 44.1 kHz | Mono | 0.25 s | Close | No |
| 100 | `sfx.interaction.container.click` | Latch/lock click | WAV | 44.1 kHz | Mono | 0.06 s | Close | No |

### 4.3 Phone

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 101 | `sfx.interaction.phone.ring` | Phone ringtone | WAV | 44.1 kHz | Mono | 2.0 s | Close | No |
| 102 | `sfx.interaction.phone.call` | Phone dial tone | WAV | 44.1 kHz | Mono | 1.0 s | Close | No |
| 103 | `sfx.interaction.phone.hangup` | Hang up click | WAV | 44.1 kHz | Mono | 0.15 s | Close | No |
| 104 | `sfx.interaction.phone.voicemail-bounce` | Voicemail full | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 105 | `sfx.interaction.phone.notification` | Incoming notification beep | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |

### 4.4 Keyboard

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 106 | `sfx.interaction.keyboard.type` | Typing keypress | WAV | 44.1 kHz | Mono | 0.04 s | Close | No |
| 107 | `sfx.interaction.keyboard.click` | General button click | WAV | 44.1 kHz | Mono | 0.06 s | Close | No |
| 108 | `sfx.interaction.keyboard.enter` | Enter key press | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 109 | `sfx.interaction.keyboard.backspace` | Backspace key | WAV | 44.1 kHz | Mono | 0.07 s | Close | No |

### 4.5 Drawer

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 110 | `sfx.interaction.drawer.open` | Drawer opens | WAV | 44.1 kHz | Mono | 0.35 s | Close | No |
| 111 | `sfx.interaction.drawer.close` | Drawer closes | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 112 | `sfx.interaction.drawer.click` | Drawer latch click | WAV | 44.1 kHz | Mono | 0.06 s | Close | No |

### 4.6 Chair

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 113 | `sfx.interaction.chair.sit` | Chair creak (sit) | WAV | 44.1 kHz | Mono | 0.4 s | Close | No |
| 114 | `sfx.interaction.chair.stand` | Chair stand creak | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |
| 115 | `sfx.interaction.chair.creak` | Idle chair creak | WAV | 44.1 kHz | Mono | 0.2 s | Close | No |
| 116 | `sfx.interaction.chair.wobble` | Chair wobble/shake | WAV | 44.1 kHz | Mono | 0.5 s | Close | No |

### 4.7 Button

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 117 | `sfx.interaction.button.press` | Button press click | WAV | 44.1 kHz | Mono | 0.06 s | Close | No |
| 118 | `sfx.interaction.button.toggle-on` | Toggle switch on | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |
| 119 | `sfx.interaction.button.toggle-off` | Toggle switch off | WAV | 44.1 kHz | Mono | 0.08 s | Close | No |

## 5. Environmental SFX

### 5.1 Wind

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 120 | `sfx.env.wind.gentle` | Gentle breeze | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 121 | `sfx.env.wind.normal` | Moderate wind | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 122 | `sfx.env.wind.strong` | Strong wind | WAV | 44.1 kHz | Stereo | 60.0 s | Mid | Yes |
| 123 | `sfx.env.wind.storm` | Storm-level wind | WAV | 44.1 kHz | Stereo | 60.0 s | Mid | Yes |

### 5.2 Rain

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 124 | `sfx.env.rain.light` | Light rain patter | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 125 | `sfx.env.rain.medium` | Moderate rain | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 126 | `sfx.env.rain.heavy` | Heavy downpour | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 127 | `sfx.env.rain.thunder` | Distant thunder | WAV | 44.1 kHz | Stereo | 2.0 s | Far | No |

### 5.3 Water (Natural)

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 128 | `sfx.env.water.stream` | Stream/brook flow | WAV | 44.1 kHz | Stereo | 60.0 s | Mid | Yes |
| 129 | `sfx.env.water.wave` | Wave crash | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 130 | `sfx.env.water.waterfall` | Waterfall roar | WAV | 44.1 kHz | Stereo | 60.0 s | Mid | Yes |
| 131 | `sfx.env.water.splash` | Water splash | WAV | 44.1 kHz | Mono | 0.3 s | Close | No |

### 5.4 Fire

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 132 | `sfx.env.fire.crackle` | Campfire crackle | WAV | 44.1 kHz | Mono | 60.0 s | Close | Yes |
| 133 | `sfx.env.fire.roar` | Wildfire roar | WAV | 44.1 kHz | Stereo | 60.0 s | Mid | Yes |
| 134 | `sfx.env.fire.explode` | Fireburst / flare | WAV | 44.1 kHz | Stereo | 0.6 s | Close | No |

### 5.5 Birds

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 135 | `sfx.env.birds.chirp` | Single bird chirp | WAV | 44.1 kHz | Mono | 0.2 s | Far | No |
| 136 | `sfx.env.birds.call` | Bird call (species) | WAV | 44.1 kHz | Mono | 0.3 s | Far | No |
| 137 | `sfx.env.birds.flock` | Flock chatter | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |

### 5.6 City

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 138 | `sfx.env.city.traffic-hum` | Distant traffic drone | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |
| 139 | `sfx.env.city.construction` | Distant jackhammer / drilling | WAV | 44.1 kHz | Mono | 60.0 s | Far | Yes |
| 140 | `sfx.env.city.distant-siren` | Siren passes by | WAV | 44.1 kHz | Mono | 2.0 s | Far | No |
| 141 | `sfx.env.city.people-murmur` | Crowd murmuring | WAV | 44.1 kHz | Stereo | 60.0 s | Far | Yes |

## 6. UI/HUD SFX

### 6.1 UI

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 142 | `sfx.ui.click` | Menu click | WAV | 44.1 kHz | Mono | 0.05 s | N/A (UI) | No |
| 143 | `sfx.ui.hover` | Hover highlight | WAV | 44.1 kHz | Mono | 0.04 s | N/A (UI) | No |
| 144 | `sfx.ui.confirm` | Confirmation chime | WAV | 44.1 kHz | Mono | 0.15 s | N/A (UI) | No |
| 145 | `sfx.ui.cancel` | Cancel buzz | WAV | 44.1 kHz | Mono | 0.1 s | N/A (UI) | No |
| 146 | `sfx.ui.alert` | Alert warning | WAV | 44.1 kHz | Mono | 0.3 s | N/A (UI) | No |
| 147 | `sfx.ui.success` | Success jingle | WAV | 44.1 kHz | Mono | 0.4 s | N/A (UI) | No |
| 148 | `sfx.ui.failure` | Failure buzz | WAV | 44.1 kHz | Mono | 0.3 s | N/A (UI) | No |

### 6.2 Notification

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 149 | `sfx.ui.notification.pop` | Notification pop | WAV | 44.1 kHz | Mono | 0.2 s | N/A (UI) | No |
| 150 | `sfx.ui.notification.ding` | Ding tone | WAV | 44.1 kHz | Mono | 0.15 s | N/A (UI) | No |
| 151 | `sfx.ui.notification.buzz` | Haptic buzz | WAV | 44.1 kHz | Mono | 0.15 s | N/A (UI) | No |
| 152 | `sfx.ui.notification.chime` | Chime tone | WAV | 44.1 kHz | Mono | 0.25 s | N/A (UI) | No |

### 6.3 Menu

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 153 | `sfx.ui.menu.scroll` | Menu scroll tick | WAV | 44.1 kHz | Mono | 0.06 s | N/A (UI) | No |
| 154 | `sfx.ui.menu.select` | Select highlight | WAV | 44.1 kHz | Mono | 0.08 s | N/A (UI) | No |
| 155 | `sfx.ui.menu.back` | Back navigation | WAV | 44.1 kHz | Mono | 0.07 s | N/A (UI) | No |
| 156 | `sfx.ui.menu.enter` | Enter submenu | WAV | 44.1 kHz | Mono | 0.1 s | N/A (UI) | No |

## 7. NPC SFX

### 7.1 NPC Vocalizations

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 157 | `sfx.npc.greeting` | "Hey / Hello" vocalization | WAV | 44.1 kHz | Mono | 0.6 s | Close/Mid | No |
| 158 | `sfx.npc.warning` | Sharp warning vocalization | WAV | 44.1 kHz | Mono | 0.5 s | Close/Mid | No |
| 159 | `sfx.npc.distress` | Distressed cry | WAV | 44.1 kHz | Mono | 0.8 s | Close/Mid | No |
| 160 | `sfx.npc.idle-murmur` | Idle background murmur | WAV | 44.1 kHz | Mono | 60.0 s | Far | Yes |
| 161 | `sfx.npc.laugh` | NPC laugh | WAV | 44.1 kHz | Mono | 0.5 s | Close/Mid | No |
| 162 | `sfx.npc.cough` | NPC cough | WAV | 44.1 kHz | Mono | 0.3 s | Close/Mid | No |
| 163 | `sfx.npc.sigh` | NPC sigh | WAV | 44.1 kHz | Mono | 0.4 s | Close/Mid | No |
| 164 | `sfx.npc.shout` | NPC shout | WAV | 44.1 kHz | Mono | 0.6 s | Close/Mid | No |

### 7.2 Alert Sounds

| # | Asset ID | Action | Format | Sample Rate | Channels | Max Duration | Distance Profile | Loop |
|---|----------|--------|--------|-------------|----------|-------------|-----------------|------|
| 165 | `sfx.npc.alert.siren` | Police/siren alert | WAV | 44.1 kHz | Mono | 2.0 s | Far | No |
| 166 | `sfx.npc.alert.alarm` | General alarm | WAV | 44.1 kHz | Mono | 2.0 s | Mid | No |
| 167 | `sfx.npc.alert.gunshot-echo` | Echoed gunshot (distant) | WAV | 44.1 kHz | Mono | 0.3 s | Far | No |
| 168 | `sfx.npc.alert.explosion-echo` | Echoed explosion (distant) | WAV | 44.1 kHz | Mono | 0.5 s | Far | No |

## Asset Count Summary

| Category | Sub-count | Total Assets |
|----------|-----------|-------------|
| Weapon SFX | 7 types × 5–7 actions | 56 |
| Footstep SFX | 7 surfaces × 3–4 gaits | 26 |
| Vehicle SFX | 4 sub-types × 3–4 actions | 21 |
| Interaction SFX | 7 types × 2–5 actions | 35 |
| Environmental SFX | 6 sub-types × 3–4 actions | 33 |
| UI/HUD SFX | 3 types × 3–4 actions | 20 |
| NPC SFX | 2 sub-types × 5–8 actions | 12 |
| **Total** | | **203** |

### User Scenarios & Testing

### User Story 1 — SFX are loaded with correct distance profiles

A game dev registers a weapon SFX and the engine applies the correct spatial attenuation.

**Acceptance Scenarios**:

1. **Given** `sfx.weapon.pistol.fire-close` with distance profile "close", **When** the player is within 2 m, **Then** the sound plays at full volume with no attenuation.
2. **Given** `sfx.weapon.pistol.fire-far` with distance profile "far", **When** the player is within 50 m, **Then** the sound plays at reduced volume matching the far profile curve.

### User Story 2 — Footsteps are surface-adaptive

A game dev sets up a footstep trigger and the engine selects the right material SFX.

**Acceptance Scenarios**:

1. **Given** the player is on a metal surface, **When** the walk animation ticks, **Then** `sfx.footstep.metal.normal` plays.
2. **Given** the player is sprinting on concrete, **When** the run animation ticks, **Then** `sfx.footstep.concrete.running` plays.

### User Story 3 — Looping SFX are seamless

A game dev sets up a wind ambient SFX and the engine loops it without audible pops.

**Acceptance Scenarios**:

1. **Given** a 60-second `sfx.env.wind.gentle` loop, **When** the track loops, **Then** the crossfade between end and start is gapless and continuous.

## Requirements

- **FR-001**: All SFX use 44.1 kHz, 16-bit WAV source files. Rows: `GAME-ASSET-SFX-R001`, `GAME-ASSET-SFX-R002`.
- **FR-002**: All non-looping SFX are ≤ 2.0 s; all looping SFX are ≤ 60.0 s. Rows: `GAME-ASSET-SFX-R003`, `GAME-ASSET-SFX-R004`.
- **FR-003**: All SFX have a metadata tag with asset ID, category, distance profile, and loop flag. Rows: `GAME-ASSET-SFX-R005`, `GAME-ASSET-SFX-R006`.
- **FR-004**: Weapon and explosive SFX are mono at close/mid/far distance profiles; environmental SFX are stereo. Rows: `GAME-ASSET-SFX-R007`, `GAME-ASSET-SFX-R008`.
- **FR-005**: UI/HUD SFX are N/A for distance profile (screen-space, no attenuation). Rows: `GAME-ASSET-SFX-R009`, `GAME-ASSET-SFX-R010`.
- **FR-006**: All SFX must have a runtime Ogg Vorbis variant at 128 kbps. Rows: `GAME-ASSET-SFX-R011`, `GAME-ASSET-SFX-R012`.
- **FR-007**: Every weapon type has at least 5 distinct SFX actions. Rows: `GAME-ASSET-SFX-R013`, `GAME-ASSET-SFX-R014`.
- **FR-008**: Every surface type has at least 3 distinct footstep variants (normal, running, landing). Rows: `GAME-ASSET-SFX-R015`, `GAME-ASSET-SFX-R016`.
