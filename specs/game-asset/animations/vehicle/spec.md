# GAME-ASSET-ANIMATIONS-VEHICLE — Vehicle animation set

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review).
Public provenance: this specification.

## Outcome

All vehicle animations are created through the Blender connector pipeline. Vehicle animations are separate from character animations and cover vehicle-specific motion, crash events, and interactive elements (doors, lights, horn). Crash animations have three severity levels with different outcomes.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `anim.vehicle.idle` | 1 | Vehicle idle (engine running, ambient motion) |
| `anim.vehicle.drive_start` | 1 | Vehicle accelerates from rest |
| `anim.vehicle.drive_stop` | 1 | Vehicle decelerates to stop |
| `anim.vehicle.crash.minor` | 1 | Minor crash (scratch, no damage) |
| `anim.vehicle.crash.medium` | 1 | Medium crash (dents, broken parts) |
| `anim.vehicle.crash.major` | 1 | Major crash (severe damage, smoke/fire) |
| `anim.vehicle.honk` | 1 | Horn honk sound cue + visual |
| `anim.vehicle.lights_flash` | 1 | Headlights flash / hazards |
| `anim.vehicle.door_open` | 1 | Vehicle door opens |
| `anim.vehicle.door_close` | 1 | Vehicle door closes |
| `anim.vehicle.passenger_enter` | 1 | Passenger enters vehicle |
| `anim.vehicle.passenger_exit` | 1 | Passenger exits vehicle |

### Animation Naming Convention

Vehicle animations use: `anim.vehicle.<action>`
Crash variants: `anim.vehicle.crash.{minor,medium,major}`

## State Machine

```
                     [idle]
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
          [start]    [driving]   [stop]
              │          │         │
              ▼          │         ▼
           [driving] ◄───┘     [idle]
                         │
                    ┌────┴────┐
                    ▼    ▼    ▼
                [crash.minor] [crash.medium] [crash.major]
```

## Animation Details

### anim.vehicle.idle — Vehicle idle

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (seamless loop) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | idle — engine running, ambient motion |
| Mesh/Element Animations | engine vibration (subtle ±1 mm on engine block), exhaust puff (particle emitter), dashboard lights glow pulse |
| Palette | kit palette — vehicle body color per type |
| Output | `anim.vehicle.idle.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — apply idle animation data (engine block vibration keyframes, exhaust emitter cycle).
2. `blender_rig_animate` — action `vehicle_idle`, frame range 0–24.
3. `blender_review` — loop check, palette, poly.
4. `blender_execute_blender_code` — export GLB with animation.

### anim.vehicle.drive_start — Vehicle accelerates from rest

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 32 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.33 s at 24 fps |
| Blend Time In | 0.15 s |
| Blend Time Out | 0.25 s |
| Movement State | drive_start — transition from idle to moving |
| Mesh/Element Animations | wheels spin up (frame 2–12), body dips (frame 2–4, torque squat), gear shift indicator, exhaust puff increases |
| Palette | kit palette |
| Output | `anim.vehicle.drive_start.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — wheel spin keyframes, body dip keyframes 0–32.
2. `blender_rig_animate` — action `vehicle_drive_start`.
3. `blender_review` — timing, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.drive_stop — Vehicle decelerates to stop

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 32 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.33 s at 24 fps |
| Blend Time In | 0.15 s |
| Blend Time Out | 0.25 s |
| Movement State | drive_stop — transition from moving to idle |
| Mesh/Element Animations | wheels slow (frame 2–20), body settles (frame 16–24), brake lights flash (frame 0–16), gear drop indicator (frame 20) |
| Palette | kit palette |
| Output | `anim.vehicle.drive_stop.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — wheel slowdown, body settle keyframes 0–32.
2. `blender_rig_animate` — action `vehicle_drive_stop`.
3. `blender_review` — timing, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.crash.minor — Minor crash

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 48 |
| Loop Frames | N/A (one-shot) |
| Duration | 2.0 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent, vehicle enters damaged state) |
| Movement State | crash-minor — low-speed impact (parking bump, slow tap) |
| Mesh/Element Animations | impact bounce at frame 2–4 (body shudder ±3 mm), no structural deformation, maybe a door creak (frame 6–8), minor dents (mesh modifier added post-crash), no smoke/fire |
| Post-Crash Outcome | vehicle enters `minor_damage` state; minor scratch material swap |
| Palette | kit palette — add scratch/dent material at frame 6+ |
| Output | `anim.vehicle.crash.minor.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — impact keyframes 0–48 (body shudder, dent geometry change).
2. `blender_rig_animate` — action `vehicle_crash_minor`.
3. `blender_review` — impact timing, palette, mesh deformation.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.crash.medium — Medium crash

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 60 |
| Loop Frames | N/A (one-shot) |
| Duration | 2.5 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent) |
| Movement State | crash-medium — moderate impact (collision at moderate speed) |
| Mesh/Element Animations | impact bounce at frame 2–6 (body shudder ±8 mm), windshield crack (frame 4), broken headlight (frame 6), smoke puff begins (frame 10), door pops open (frame 12–16), structural bend (frame 8–20), sparks at frame 4–8 |
| Post-Crash Outcome | vehicle enters `medium_damage` state; broken parts material swap, smoke emitter active |
| Palette | kit palette — add cracked glass, smoke, sparks |
| Output | `anim.vehicle.crash.medium.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — impact keyframes 0–60 with mesh deformation, crack geometry, particle emitter setup.
2. `blender_rig_animate` — action `vehicle_crash_medium`.
3. `blender_review` — impact timing, material swap, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.crash.major — Major crash

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 96 |
| Loop Frames | N/A (one-shot) |
| Duration | 4.0 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent) |
| Movement State | crash-major — severe impact (high-speed collision, rollover) |
| Mesh/Element Animations | impact bounce at frame 2–10 (body shudder ±15 mm), windshield shatter (frame 4), body flip/rollover (frame 8–36), metal tearing (frame 12–24), smoke heavy (frame 16+), fire begins (frame 20+), sparks shower (frame 2–12), parts scatter (frame 16–28), vehicle comes to rest (frame 48+), deformation static (frame 60–96) |
| Post-Crash Outcome | vehicle enters `major_damage` state; wrecked state, fire emitter active, character must eject |
| Palette | kit palette — add fire, smoke, sparks, deformed mesh |
| Output | `anim.vehicle.crash.major.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — full crash sequence keyframes 0–96 with physics-based body deformation, shatter geometry, multi-particle emitter setup (smoke, fire, sparks, parts).
2. `blender_rig_animate` — action `vehicle_crash_major`.
3. `blender_review` — impact timing, full damage chain, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.honk — Horn honk

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 12 |
| Loop Frames | N/A (one-shot, or 0–6 loop for continuous) |
| Duration | 0.5 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.1 s |
| Movement State | honk — horn activation |
| Mesh/Element Animations | horn symbol appears (UI overlay, not mesh), steering wheel button press (frame 2–4), grille vent pulse (frame 3–8), no body movement |
| Palette | kit palette |
| Output | `anim.vehicle.honk.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — horn keyframes 0–12.
2. `blender_rig_animate` — action `vehicle_honk`.
3. `blender_review` — timing, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.lights_flash — Headlights / hazard flash

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 16 |
| Loop Frames | 0–16 (seamless loop) |
| Duration | 0.67 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.1 s |
| Movement State | lights — toggle headlight state |
| Mesh/Element Animations | headlights on/off cycle (frame 0: off, frame 2: on, frame 8: off), turn signal indicators blink (frame 2–6 on, 7–12 off, alternating), dashboard indicator flash |
| Palette | kit palette — add headlight emissive material |
| Output | `anim.vehicle.lights_flash.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — emissive material keyframes 0–16 (headlight on/off cycle).
2. `blender_rig_animate` — action `vehicle_lights_flash`.
3. `blender_review` — emissive timing, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.door_open — Vehicle door opens

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | door — opens outward (standard car door arc) |
| Mesh/Element Animations | door hinge swing (frame 0–20, 0°→90°), interior light turns on (frame 16), door handle pulls (frame 0–4), door lock releases (frame 2) |
| Palette | kit palette |
| Output | `anim.vehicle.door_open.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — door swing keyframes 0–24 (hinge rotation).
2. `blender_rig_animate` — action `vehicle_door_open`.
3. `blender_review` — swing arc, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.door_close — Vehicle door closes

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | door — closes inward (standard car door arc) |
| Mesh/Element Animations | door hinge swing (frame 0–14, 90°→0°), interior light turns off (frame 12), door latch engages (frame 16–18), door slam sound cue (frame 18) |
| Palette | kit palette |
| Output | `anim.vehicle.door_close.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–20.
2. `blender_rig_animate` — action `vehicle_door_close`.
3. `blender_review` — timing, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.passenger_enter — Passenger enters vehicle

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.3 s (transitions to `drive` or `sit` state) |
| Movement State | passenger — character enters vehicle through open door |
| Bone/Character Animations | approach (0–6), lift leg through door (7–12), sit down (13–20), adjust seatbelt (21–28), settle (29–36) |
| Palette | kit palette (character), kit palette (vehicle) |
| Output | `anim.vehicle.passenger_enter.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — character animation keyframes 0–36 (armature interaction with vehicle).
2. `blender_rig_animate` — action `vehicle_passenger_enter`.
3. `blender_review` — interaction arc, palette, bone.
4. `blender_execute_blender_code` — export GLB.

### anim.vehicle.passenger_exit — Passenger exits vehicle

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | passenger — character exits vehicle through open door |
| Bone/Character Animations | unbuckle (0–6), open door (7–12), lift leg out (13–18), step down (19–24), stand up (25–30), close door (31–36) |
| Palette | kit palette |
| Output | `anim.vehicle.passenger_exit.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–36.
2. `blender_rig_animate` — action `vehicle_passenger_exit`.
3. `blender_review` — interaction arc, palette.
4. `blender_execute_blender_code` — export GLB.

## Requirements

- **FR-001**: All vehicle animations use the kit palette colors for vehicle body and interior. Rows: `GAME-ASSET-ANIM-VEHICLE-R001`, `GAME-ASSET-ANIM-VEHICLE-R002`.
- **FR-002**: Vehicle animations are separate from character animations (different armatures, different GLB files). Rows: `GAME-ASSET-ANIM-VEHICLE-R003`, `GAME-ASSET-ANIM-VEHICLE-R004`.
- **FR-003**: Crash animations have three severity levels (minor, medium, major) with distinct post-crash outcomes. Rows: `GAME-ASSET-ANIM-VEHICLE-R005`, `GAME-ASSET-ANIM-VEHICLE-R006`.
- **FR-004**: Door animations include the interior light toggle and door lock/unlock cues. Rows: `GAME-ASSET-ANIM-VEHICLE-R007`, `GAME-ASSET-ANIM-VEHICLE-R008`.
- **FR-005**: All vehicle animations export as GLB with embedded animation data. Rows: `GAME-ASSET-ANIM-VEHICLE-R009`, `GAME-ASSET-ANIM-VEHICLE-R010`.

## Asset inventory

| # | Asset ID | Category | Duration (s) | Frames | Output |
|---|----------|----------|--------------|--------|--------|
| 1 | `anim.vehicle.idle` | idle | 1.0 | 24 | `anim.vehicle.idle.glb` |
| 2 | `anim.vehicle.drive_start` | drive | 1.33 | 32 | `anim.vehicle.drive_start.glb` |
| 3 | `anim.vehicle.drive_stop` | drive | 1.33 | 32 | `anim.vehicle.drive_stop.glb` |
| 4 | `anim.vehicle.crash.minor` | crash | 2.0 | 48 | `anim.vehicle.crash.minor.glb` |
| 5 | `anim.vehicle.crash.medium` | crash | 2.5 | 60 | `anim.vehicle.crash.medium.glb` |
| 6 | `anim.vehicle.crash.major` | crash | 4.0 | 96 | `anim.vehicle.crash.major.glb` |
| 7 | `anim.vehicle.honk` | honk | 0.5 | 12 | `anim.vehicle.honk.glb` |
| 8 | `anim.vehicle.lights_flash` | lights | 0.67 | 16 | `anim.vehicle.lights_flash.glb` |
| 9 | `anim.vehicle.door_open` | door | 1.0 | 24 | `anim.vehicle.door_open.glb` |
| 10 | `anim.vehicle.door_close` | door | 0.83 | 20 | `anim.vehicle.door_close.glb` |
| 11 | `anim.vehicle.passenger_enter` | passenger | 1.5 | 36 | `anim.vehicle.passenger_enter.glb` |
| 12 | `anim.vehicle.passenger_exit` | passenger | 1.5 | 36 | `anim.vehicle.passenger_exit.glb` |
