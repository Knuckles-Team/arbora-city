# GAME-ASSET-ANIMATIONS-VFX — Visual effects animation set

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `GAME-ASSET-VFX-R005` (particle systems).
Public provenance: this specification.

## Outcome

All visual effects (VFX) animations are created through the Blender connector pipeline as **particle systems**, not skeletal animations. Each VFX has duration, particle count, fade parameters (start, peak, end), and is exported as GLB with embedded animation data. VFX assets attach to mesh nodes (gun muzzle, explosion center, foot contact) at runtime.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `anim.vfx.muzzle_flash` | 5 | Per weapon type (pistol, rifle, shotgun, sniper, melee) |
| `anim.vfx.explosion.start` | 3 | Small, medium, large explosion start |
| `anim.vfx.explosion.end` | 3 | Small, medium, large explosion end |
| `anim.vfx.fire.flicker` | 2 | Small fire flicker, large fire flicker |
| `anim.vfx.water.splash` | 2 | Small splash, large splash |
| `anim.vfx.dust.kick` | 2 | Footstep dust, vehicle dust |
| `anim.vfx.spark.shower` | 2 | Metal-on-metal sparks, electrical sparks |
| `anim.vfx.lightning.flash` | 2 | Quick flash, long flash |
| `anim.vfx.smoke.billow` | 3 | White smoke, black smoke, fire smoke |

### Animation Naming Convention

VFX animations use: `anim.vfx.<effect>.<variant>`

## Particle System Properties

Each VFX defines the following particle system parameters:

| Parameter | Description |
|-----------|-------------|
| `particle_count` | Total particles emitted over the VFX duration |
| `duration` | Total time in seconds the VFX plays |
| `fade_start` | Frame/time when particles begin appearing (0.0 = instant) |
| `fade_peak` | Frame/time when particles reach maximum density (0.0–1.0 of duration) |
| `fade_end` | Frame/time when particles fully disappear (0.0–1.0 of duration) |
| `emit_rate` | Particles per second |
| `life_range` | Random lifetime per particle (seconds) |
| `speed_range` | Initial velocity per particle (m/s) |
| `size_range` | Starting particle size (meters) |
| `fade_curve` | How opacity fades: `ease_in_out` or `linear` |
| `color_palette` | Kit palette color references |

## Animation Details

### anim.vfx.muzzle_flash.pistol — Pistol muzzle flash

| Property | Value |
|----------|-------|
| Type | particle system (point emitter) |
| Particle Count | 8 |
| Duration | 0.08 s (2 frames at 24 fps) |
| Fade Start | 0.0 |
| Fade Peak | 0.25 |
| Fade End | 1.0 |
| Emit Rate | 100 particles/s |
| Life Range | 0.04–0.08 s |
| Speed Range | 0.5–1.5 m/s (forward cone 30°) |
| Size Range | 0.02–0.05 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ffcc44` (fire orange-yellow) |
| Parent Node | `muzzle_node` on weapon mesh |
| Output | `anim.vfx.muzzle_flash.pistol.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — create particle system with point emitter at muzzle location, 8 particles, frame range 0–2.
2. `blender_rig_animate` — action `vfx_muzzle_flash_pistol`, set particle physics (speed, size, fade).
3. `blender_review` — particle count, duration, fade curve.
4. `blender_execute_blender_code` — export GLB with particle animation data.

### anim.vfx.muzzle_flash.rifle — Rifle muzzle flash

| Property | Value |
|----------|-------|
| Type | particle system (cone emitter) |
| Particle Count | 15 |
| Duration | 0.12 s (3 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.33 |
| Fade End | 1.0 |
| Emit Rate | 125 particles/s |
| Life Range | 0.04–0.12 s |
| Speed Range | 1.0–2.5 m/s (forward cone 45°) |
| Size Range | 0.03–0.08 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ffcc44` → `#ff6622` (yellow to orange-red) |
| Parent Node | `muzzle_node` on weapon mesh |
| Output | `anim.vfx.muzzle_flash.rifle.glb` |

**Blender tool calls**: Same pattern — 4 calls per asset.

### anim.vfx.muzzle_flash.shotgun — Shotgun muzzle flash

| Property | Value |
|----------|-------|
| Type | particle system (wide cone emitter) |
| Particle Count | 25 |
| Duration | 0.15 s (4 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.33 |
| Fade End | 1.0 |
| Emit Rate | 167 particles/s |
| Life Range | 0.04–0.15 s |
| Speed Range | 0.8–2.0 m/s (forward cone 60°) |
| Size Range | 0.04–0.10 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ffcc44` → `#ff4400` (yellow to bright orange) |
| Parent Node | `muzzle_node` on weapon mesh |
| Output | `anim.vfx.muzzle_flash.shotgun.glb` |

### anim.vfx.muzzle_flash.sniper — Sniper rifle muzzle flash

| Property | Value |
|----------|-------|
| Type | particle system (cone emitter) |
| Particle Count | 20 |
| Duration | 0.10 s (2 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.5 |
| Fade End | 1.0 |
| Emit Rate | 200 particles/s |
| Life Range | 0.02–0.10 s |
| Speed Range | 2.0–4.0 m/s (forward cone 20°) |
| Size Range | 0.02–0.06 m |
| Fade Curve | linear |
| Color | Kit palette `#ffdd88` (bright yellow, flashier for high velocity) |
| Parent Node | `muzzle_node` on weapon mesh |
| Output | `anim.vfx.muzzle_flash.sniper.glb` |

### anim.vfx.muzzle_flash.melee — Melee muzzle flash (sparks on impact)

| Property | Value |
|----------|-------|
| Type | particle system (point emitter) |
| Particle Count | 4 |
| Duration | 0.08 s (2 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.5 |
| Fade End | 1.0 |
| Emit Rate | 50 particles/s |
| Life Range | 0.03–0.08 s |
| Speed Range | 0.3–1.0 m/s (outward cone 90°) |
| Size Range | 0.01–0.03 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ffffff` (white, no fire — spark only) |
| Parent Node | `impact_node` on melee weapon |
| Output | `anim.vfx.muzzle_flash.melee.glb` |

### anim.vfx.explosion.start.small — Small explosion start

| Property | Value |
|----------|-------|
| Type | particle system (sphere burst emitter) |
| Particle Count | 40 |
| Duration | 0.4 s (10 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.1 |
| Fade End | 1.0 |
| Emit Rate | 100 particles/s |
| Life Range | 0.2–0.4 s |
| Speed Range | 3.0–8.0 m/s (radial burst) |
| Size Range | 0.05–0.2 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ff6622` (fire) → `#ffcc44` (flame) → `#333333` (smoke, at end) |
| Parent Node | `explosion_center` (world-space attachment) |
| Output | `anim.vfx.explosion.start.small.glb` |

### anim.vfx.explosion.start.medium — Medium explosion start

| Property | Value |
|----------|-------|
| Type | particle system (sphere burst emitter) |
| Particle Count | 100 |
| Duration | 0.6 s (14 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.07 |
| Fade End | 1.0 |
| Emit Rate | 167 particles/s |
| Life Range | 0.2–0.6 s |
| Speed Range | 4.0–12.0 m/s (radial burst) |
| Size Range | 0.08–0.3 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ff6622` → `#ffcc44` → `#333333` (with `#222222` heavy smoke) |
| Parent Node | `explosion_center` |
| Output | `anim.vfx.explosion.start.medium.glb` |

### anim.vfx.explosion.start.large — Large explosion start

| Property | Value |
|----------|-------|
| Type | particle system (sphere burst emitter) |
| Particle Count | 250 |
| Duration | 1.0 s (24 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.04 |
| Fade End | 1.0 |
| Emit Rate | 250 particles/s |
| Life Range | 0.3–1.0 s |
| Speed Range | 5.0–15.0 m/s (radial burst) |
| Size Range | 0.1–0.5 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#ff6622` → `#ffcc44` → `#ff4400` (fire core) → `#222222` → `#444444` (smoke) |
| Parent Node | `explosion_center` |
| Output | `anim.vfx.explosion.start.large.glb` |

### anim.vfx.explosion.end.small — Small explosion end

| Property | Value |
|----------|-------|
| Type | particle system (remnant smoke) |
| Particle Count | 20 |
| Duration | 1.0 s (24 frames) |
| Fade Start | 0.3 |
| Fade Peak | 0.5 |
| Fade End | 1.0 |
| Emit Rate | 20 particles/s (continuous from start) |
| Life Range | 0.5–1.0 s |
| Speed Range | 0.5–2.0 m/s (slow rise) |
| Size Range | 0.1–0.3 m (expanding) |
| Fade Curve | linear |
| Color | Kit palette `#333333` → transparent (fade out) |
| Parent Node | `explosion_center` |
| Output | `anim.vfx.explosion.end.small.glb` |

### anim.vfx.explosion.end.medium — Medium explosion end

| Property | Value |
|----------|-------|
| Type | particle system (remnant smoke + embers) |
| Particle Count | 60 |
| Duration | 1.5 s (36 frames) |
| Fade Start | 0.3 |
| Fade Peak | 0.4 |
| Fade End | 1.0 |
| Emit Rate | 40 particles/s |
| Life Range | 0.5–1.5 s |
| Speed Range | 0.5–3.0 m/s (rise + drift) |
| Size Range | 0.1–0.5 m |
| Fade Curve | linear |
| Color | `#222222` (smoke) → transparent, plus `#ff4400` embers (10 particles, glow) |
| Parent Node | `explosion_center` |
| Output | `anim.vfx.explosion.end.medium.glb` |

### anim.vfx.explosion.end.large — Large explosion end

| Property | Value |
|----------|-------|
| Type | particle system (remnant smoke + embers + debris) |
| Particle Count | 150 |
| Duration | 2.0 s (48 frames) |
| Fade Start | 0.3 |
| Fade Peak | 0.35 |
| Fade End | 1.0 |
| Emit Rate | 75 particles/s |
| Life Range | 0.5–2.0 s |
| Speed Range | 0.5–5.0 m/s (rise, drift, fall) |
| Size Range | 0.1–0.8 m |
| Fade Curve | linear |
| Color | `#222222` (smoke) → transparent, `#ff4400` embers (30 particles), `#555555` debris (10 particles, physical) |
| Parent Node | `explosion_center` |
| Output | `anim.vfx.explosion.end.large.glb` |

### anim.vfx.fire.flicker.small — Small fire flicker

| Property | Value |
|----------|-------|
| Type | particle system (continuous emitter) |
| Particle Count | 120 (lifetime over loop) |
| Duration | 1.0 s (24 frames) — looping |
| Fade Start | 0.0 (always active) |
| Fade Peak | 0.5 (average flicker center) |
| Fade End | 0.0 (always active) |
| Emit Rate | 120 particles/s |
| Life Range | 0.3–0.8 s |
| Speed Range | 1.0–3.0 m/s (upward + random jitter) |
| Size Range | 0.02–0.08 m (expanding) |
| Fade Curve | loop (flicker modulation via size and opacity keys) |
| Color | Kit palette `#ff4400` → `#ff6600` → `#ffcc00` (random per particle) |
| Parent Node | `fire_source` (ground/object attachment) |
| Output | `anim.vfx.fire.flicker.small.glb` |

**Note**: This is a looping VFX. The engine keeps it active as long as the fire exists. Keyframes define the flicker pattern over one loop.

### anim.vfx.fire.flicker.large — Large fire flicker

| Property | Value |
|----------|-------|
| Type | particle system (continuous emitter) |
| Particle Count | 300 (lifetime over loop) |
| Duration | 1.0 s (24 frames) — looping |
| Fade Start | 0.0 |
| Fade Peak | 0.5 |
| Fade End | 0.0 |
| Emit Rate | 300 particles/s |
| Life Range | 0.3–1.0 s |
| Speed Range | 1.5–4.0 m/s (upward + turbulence) |
| Size Range | 0.03–0.15 m |
| Fade Curve | loop |
| Color | `#ff2200` → `#ff4400` → `#ff8800` → `#ffcc00` (wider color range for intensity) |
| Parent Node | `fire_source` |
| Output | `anim.vfx.fire.flicker.large.glb` |

### anim.vfx.water.splash.small — Small water splash

| Property | Value |
|----------|-------|
| Type | particle system (ring emitter) |
| Particle Count | 30 |
| Duration | 0.5 s (12 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.2 |
| Fade End | 1.0 |
| Emit Rate | 60 particles/s |
| Life Range | 0.2–0.5 s |
| Speed Range | 1.0–4.0 m/s (upward arc, radial from impact) |
| Size Range | 0.01–0.04 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#4488cc` (water blue) with `#88bbdd` highlights |
| Parent Node | `impact_node` on water surface |
| Output | `anim.vfx.water.splash.small.glb` |

### anim.vfx.water.splash.large — Large water splash

| Property | Value |
|----------|-------|
| Type | particle system (ring emitter) |
| Particle Count | 80 |
| Duration | 0.8 s (19 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.15 |
| Fade End | 1.0 |
| Emit Rate | 100 particles/s |
| Life Range | 0.2–0.8 s |
| Speed Range | 2.0–6.0 m/s (radial burst + upward jets) |
| Size Range | 0.02–0.06 m |
| Fade Curve | ease_in_out |
| Color | `#4488cc` → `#88bbdd` → transparent |
| Parent Node | `impact_node` |
| Output | `anim.vfx.water.splash.large.glb` |

### anim.vfx.dust.kick.feet — Footstep dust

| Property | Value |
|----------|-------|
| Type | particle system (point emitter) |
| Particle Count | 15 |
| Duration | 0.3 s (7 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.33 |
| Fade End | 1.0 |
| Emit Rate | 50 particles/s |
| Life Range | 0.15–0.3 s |
| Speed Range | 0.3–1.0 m/s (outward, slightly upward) |
| Size Range | 0.02–0.06 m |
| Fade Curve | ease_in_out |
| Color | Kit palette `#998877` (earth brown) with `#aa9988` variation |
| Parent Node | `foot_contact` bone on character |
| Output | `anim.vfx.dust.kick.feet.glb` |

### anim.vfx.dust.kick.vehicle — Vehicle dust trail

| Property | Value |
|----------|-------|
| Type | particle system (continuous trailing emitter) |
| Particle Count | 200 (lifetime over loop) |
| Duration | 1.0 s (24 frames) — looping while moving |
| Fade Start | 0.0 (always active) |
| Fade Peak | 0.3 |
| Fade End | 0.9 |
| Emit Rate | 200 particles/s |
| Life Range | 0.3–1.0 s |
| Speed Range | 0.5–2.0 m/s (backward + upward drift) |
| Size Range | 0.05–0.2 m |
| Fade Curve | loop |
| Color | `#887766` → `#aa9988` → transparent |
| Parent Node | `wheel_contact` (4 emitters per vehicle) |
| Output | `anim.vfx.dust.kick.vehicle.glb` |

### anim.vfx.spark.shower.metal — Metal-on-metal sparks

| Property | Value |
|----------|-------|
| Type | particle system (point emitter) |
| Particle Count | 25 |
| Duration | 0.3 s (7 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.2 |
| Fade End | 1.0 |
| Emit Rate | 83 particles/s |
| Life Range | 0.05–0.3 s |
| Speed Range | 2.0–8.0 m/s (tangential spray, gravity-down) |
| Size Range | 0.005–0.02 m (tiny, bright) |
| Fade Curve | linear |
| Color | Kit palette `#ffff44` → `#ffaa00` (bright yellow to orange) |
| Parent Node | `impact_node` (weapon/weapon contact) |
| Output | `anim.vfx.spark.shower.metal.glb` |

### anim.vfx.spark.shower.electrical — Electrical sparks

| Property | Value |
|----------|-------|
| Type | particle system (point emitter) |
| Particle Count | 35 |
| Duration | 0.2 s (5 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.3 |
| Fade End | 1.0 |
| Emit Rate | 175 particles/s |
| Life Range | 0.03–0.2 s |
| Speed Range | 3.0–10.0 m/s (erratic, zigzag) |
| Size Range | 0.003–0.015 m |
| Fade Curve | linear |
| Color | Kit palette `#aaddff` → `#ffffff` (electric blue to white) |
| Parent Node | `spark_source` (power box, wire) |
| Output | `anim.vfx.spark.shower.electrical.glb` |

### anim.vfx.lightning.flash.quick — Quick lightning flash

| Property | Value |
|----------|-------|
| Type | particle system (line emitter) |
| Particle Count | 50 |
| Duration | 0.1 s (2 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.0 |
| Fade End | 0.5 |
| Emit Rate | 500 particles/s (burst at frame 0) |
| Life Range | 0.05–0.1 s |
| Speed Range | 0.0 m/s (static line, no movement) |
| Size Range | 0.02–0.05 m (line width) |
| Fade Curve | linear (instant on, fast fade) |
| Color | Kit palette `#ccddff` → `#ffffff` (white-blue) |
| Parent Node | `lightning_source` (sky-to-ground) |
| Output | `anim.vfx.lightning.flash.quick.glb` |

### anim.vfx.lightning.flash.long — Long lightning flash

| Property | Value |
|----------|-------|
| Type | particle system (line emitter) |
| Particle Count | 80 |
| Duration | 0.4 s (10 frames) |
| Fade Start | 0.0 |
| Fade Peak | 0.1 |
| Fade End | 0.75 |
| Emit Rate | 200 particles/s |
| Life Range | 0.1–0.4 s |
| Speed Range | 0.0 m/s (static line branches) |
| Size Range | 0.02–0.05 m |
| Fade Curve | linear (flash, flicker, fade) |
| Color | `#ccddff` → `#ffffff` → `#aabbdd` (flicker to fade) |
| Parent Node | `lightning_source` |
| Output | `anim.vfx.lightning.flash.long.glb` |

### anim.vfx.smoke.billow.white — White smoke billow

| Property | Value |
|----------|-------|
| Type | particle system (cone emitter) |
| Particle Count | 60 (looping) |
| Duration | 2.0 s (48 frames) — looping |
| Fade Start | 0.0 |
| Fade Peak | 0.3 |
| Fade End | 0.85 |
| Emit Rate | 30 particles/s |
| Life Range | 1.0–2.0 s |
| Speed Range | 0.3–1.0 m/s (upward + drift) |
| Size Range | 0.1–0.4 m (expanding) |
| Fade Curve | loop |
| Color | Kit palette `#cccccc` → `#999999` → transparent |
| Parent Node | `smoke_source` (chimney, vent) |
| Output | `anim.vfx.smoke.billow.white.glb` |

### anim.vfx.smoke.billow.black — Black smoke billow

| Property | Value |
|----------|-------|
| Type | particle system (cone emitter) |
| Particle Count | 80 (looping) |
| Duration | 2.0 s (48 frames) — looping |
| Fade Start | 0.0 |
| Fade Peak | 0.25 |
| Fade End | 0.8 |
| Emit Rate | 40 particles/s |
| Life Range | 1.0–2.0 s |
| Speed Range | 0.5–1.5 m/s (upward + turbulence) |
| Size Range | 0.15–0.5 m |
| Fade Curve | loop |
| Color | Kit palette `#333333` → `#111111` → transparent |
| Parent Node | `smoke_source` |
| Output | `anim.vfx.smoke.billow.black.glb` |

### anim.vfx.smoke.billow.fire — Fire smoke billow (from fire source)

| Property | Value |
|----------|-------|
| Type | particle system (cone emitter, over fire VFX) |
| Particle Count | 100 (looping) |
| Duration | 2.0 s (48 frames) — looping |
| Fade Start | 0.1 |
| Fade Peak | 0.3 |
| Fade End | 0.85 |
| Emit Rate | 50 particles/s |
| Life Range | 1.0–2.0 s |
| Speed Range | 0.8–2.0 m/s (hot upward + wind drift) |
| Size Range | 0.1–0.6 m |
| Fade Curve | loop |
| Color | `#333333` → `#222222` → transparent (smoke) + `#ff4400` embers at base (20 particles) |
| Parent Node | `fire_source` |
| Output | `anim.vfx.smoke.billow.fire.glb` |

## Requirements

- **FR-001**: All VFX use kit palette colors for particle color. Rows: `GAME-ASSET-ANIM-VFX-R001`, `GAME-ASSET-ANIM-VFX-R002`.
- **FR-002**: All VFX have a maximum particle count ≤ 1000 for LOD0. Rows: `GAME-ASSET-ANIM-VFX-R003`, `GAME-ASSET-ANIM-VFX-R004`.
- **FR-003**: Every VFX has clearly defined start, peak, and end fade parameters. Rows: `GAME-ASSET-ANIM-VFX-R005`, `GAME-ASSET-ANIM-VFX-R006`.
- **FR-004**: VFX are particle systems, not skeletal animations. They attach to mesh nodes at runtime. Rows: `GAME-ASSET-ANIM-VFX-R007`, `GAME-ASSET-ANIM-VFX-R008`.
- **FR-005**: Looping VFX (fire, dust trail, smoke billow) have seamless one-loop keyframes that the engine repeats. Rows: `GAME-ASSET-ANIM-VFX-R009`, `GAME-ASSET-ANIM-VFX-R010`.
- **FR-006**: All VFX export as GLB with embedded particle animation data. Rows: `GAME-ASSET-ANIM-VFX-R011`, `GAME-ASSET-ANIM-VFX-R012`.

## Asset inventory

| # | Asset ID | Category | Variant | Particles | Duration (s) | Loop | Parent Node |
|---|----------|----------|---------|-----------|--------------|------|-------------|
| 1 | `anim.vfx.muzzle_flash.pistol` | muzzle_flash | pistol | 8 | 0.08 | no | weapon.muzzle_node |
| 2 | `anim.vfx.muzzle_flash.rifle` | muzzle_flash | rifle | 15 | 0.12 | no | weapon.muzzle_node |
| 3 | `anim.vfx.muzzle_flash.shotgun` | muzzle_flash | shotgun | 25 | 0.15 | no | weapon.muzzle_node |
| 4 | `anim.vfx.muzzle_flash.sniper` | muzzle_flash | sniper | 20 | 0.10 | no | weapon.muzzle_node |
| 5 | `anim.vfx.muzzle_flash.melee` | muzzle_flash | melee | 4 | 0.08 | no | melee.impact_node |
| 6 | `anim.vfx.explosion.start.small` | explosion | start-small | 40 | 0.4 | no | world.explosion_center |
| 7 | `anim.vfx.explosion.start.medium` | explosion | start-medium | 100 | 0.6 | no | world.explosion_center |
| 8 | `anim.vfx.explosion.start.large` | explosion | start-large | 250 | 1.0 | no | world.explosion_center |
| 9 | `anim.vfx.explosion.end.small` | explosion | end-small | 20 | 1.0 | no | world.explosion_center |
| 10 | `anim.vfx.explosion.end.medium` | explosion | end-medium | 60 | 1.5 | no | world.explosion_center |
| 11 | `anim.vfx.explosion.end.large` | explosion | end-large | 150 | 2.0 | no | world.explosion_center |
| 12 | `anim.vfx.fire.flicker.small` | fire | small | 120 | 1.0 | yes | object.fire_source |
| 13 | `anim.vfx.fire.flicker.large` | fire | large | 300 | 1.0 | yes | object.fire_source |
| 14 | `anim.vfx.water.splash.small` | water | small | 30 | 0.5 | no | water.impact_node |
| 15 | `anim.vfx.water.splash.large` | water | large | 80 | 0.8 | no | water.impact_node |
| 16 | `anim.vfx.dust.kick.feet` | dust | feet | 15 | 0.3 | no | character.foot_contact |
| 17 | `anim.vfx.dust.kick.vehicle` | dust | vehicle | 200 | 1.0 | yes | vehicle.wheel_contact |
| 18 | `anim.vfx.spark.shower.metal` | spark | metal | 25 | 0.3 | no | impact_node |
| 19 | `anim.vfx.spark.shower.electrical` | spark | electrical | 35 | 0.2 | no | spark_source |
| 20 | `anim.vfx.lightning.flash.quick` | lightning | quick | 50 | 0.1 | no | sky.lightning_source |
| 21 | `anim.vfx.lightning.flash.long` | lightning | long | 80 | 0.4 | no | sky.lightning_source |
| 22 | `anim.vfx.smoke.billow.white` | smoke | white | 60 | 2.0 | yes | structure.smoke_source |
| 23 | `anim.vfx.smoke.billow.black` | smoke | black | 80 | 2.0 | yes | structure.smoke_source |
| 24 | `anim.vfx.smoke.billow.fire` | smoke | fire | 100 | 2.0 | yes | object.fire_source |
