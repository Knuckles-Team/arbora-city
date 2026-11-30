# GAME-ASSET-ANIMATIONS-CHARACTER-MOVEMENT — Character movement animation set

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `GAME-ASSET-CHARACTERS-R005` (character rigging).
Public provenance: this specification.

## Outcome

All character movement animations in the game are created through the Blender connector pipeline. Every animation defines a clear start frame, end frame, blend time, and movement state so the engine's animation graph (blend tree) can crossfade smoothly between states. Animations use the kit palette colors for clothing and equipment, and follow the character bone structure defined in `specs/game-asset/characters/spec.md`.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `anim.char.move.walk` | 1 | Standard walk cycle |
| `anim.char.move.run` | 1 | Standard run cycle |
| `anim.char.move.jog` | 1 | Light jog cycle |
| `anim.char.move.sneak` | 1 | Stealth sneak cycle |
| `anim.char.move.fall` | 1 | Free-fall / no-control fall |
| `anim.char.move.climb` | 1 | Ladder / wall climb cycle |
| `anim.char.move.swim` | 1 | Swimming tread cycle |
| `anim.char.move.jump` | 1 | Jump arc (takeoff → apex → landing) |
| `anim.char.move.crouch` | 1 | Crouched posture |
| `anim.char.move.prone` | 1 | Prone / lying-down posture |
| `anim.char.move.sit` | 1 | Sitting posture |

### Animation Naming Convention

All animation IDs follow the pattern: `anim.char.move.<state>`

## Blend Tree Structure

The engine uses a 2D blend tree (horizontal speed, vertical crouch) with the following state graph:

```
                    [idle] ───────┬──────▶ [walk]
                                 │        │
                    [crouch] ────┴──┐      ├──▶ [run]
                                 │   │     │
                    [prone] ───────┘     └───┘
                                 │
                    [sneak] ─────┤
                                 │
                    [climb] ─────┤
                                 │
                    [swim] ──────┤
                                 │
                    [jump] ──────┤
                                 │
                    [fall] ──────┘
                                 │
                    [sit] ◀──────┘
```

Speed axis: idle → jog → walk → run
Crouch axis: standing → crouch → prone
Sneak replaces walk at low speed with crouch factor 0.25.
Climb, swim, jump, fall, sit are override states (exit to walk/run on completion).

## Animation Details

### anim.char.move.walk — Standard walk

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (seamless loop) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | walk — constant speed, no acceleration |
| Bone Overrides | spine lean 5° forward, arm swing ±30°, leg stride 45° |
| Palette | kit palette — shoes `#3a3a3a`, pants `#4a5a6a`, shirt `#5a7a9a` |
| Output | `anim.char.move.walk.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — apply keyframes to armature bones (hips, spine, left/right upper/lower arm, left/right upper/lower leg) across frames 0–24.
2. `blender_rig_animate` — create a named animation action `walk` on the character armature, set frame range 0–24.
3. `blender_review` — verify animation loop (frame 0 matches frame 24 pose), poly count ≤ character budget, palette compliance.
4. `blender_execute_blender_code` — export: `bpy.ops.export_scene.gltf(filepath="anim.char.move.walk.glb", export_format='glTF 2.0', export_selection=True, export_animations=True)`.

### anim.char.move.run — Standard run

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 16 |
| Loop Frames | 0–16 (seamless loop) |
| Duration | 0.67 s at 24 fps |
| Blend Time In | 0.25 s |
| Blend Time Out | 0.2 s |
| Movement State | run — sprint-speed constant |
| Bone Overrides | spine lean 15° forward, arm swing ±45°, leg stride 70°, slight hop on ground contact |
| Palette | kit palette |
| Output | `anim.char.move.run.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — set keyframes for run cycle, frame 0–16.
2. `blender_rig_animate` — action name `run`, frame range 0–16.
3. `blender_review` — loop verification, palette, poly budget.
4. `blender_execute_blender_code` — export as GLB with animation.

### anim.char.move.jog — Light jog

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | 0–20 (seamless loop) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | jog — moderate speed |
| Bone Overrides | spine lean 10° forward, arm swing ±35°, leg stride 55° |
| Palette | kit palette |
| Output | `anim.char.move.jog.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes frames 0–20.
2. `blender_rig_animate` — action `jog`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.sneak — Stealth sneak

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 30 |
| Loop Frames | 0–30 (seamless loop) |
| Duration | 1.25 s at 24 fps |
| Blend Time In | 0.3 s |
| Blend Time Out | 0.25 s |
| Movement State | sneak — reduced speed, low profile |
| Bone Overrides | spine lean 20° forward, arm swing ±15°, leg stride 20°, knee bend 40°, head lower (look down 10°) |
| Palette | kit palette — shirt darker `#3a5a7a` for stealth variant |
| Output | `anim.char.move.sneak.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — stealth keyframes 0–30.
2. `blender_rig_animate` — action `sneak`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.fall — Free fall

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.3 s |
| Movement State | fall — no-control, triggers landing state at frame 30 |
| Bone Overrides | arms flail ±60° (frames 0–20), body tuck at frame 24, limbs brace at frame 30 for landing impact |
| Palette | kit palette |
| Output | `anim.char.move.fall.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — set keyframes 0–36.
2. `blender_rig_animate` — action `fall`, frame range 0–36.
3. `blender_review` — verify impact frame, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.climb — Ladder / wall climb

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (seamless loop) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.3 s |
| Blend Time Out | 0.25 s |
| Movement State | climb — vertical movement |
| Bone Overrides | alternating arm reach ±45°, body pull up, knee drive 60° alternation, spine lean 10° forward |
| Palette | kit palette |
| Output | `anim.char.move.climb.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — climb keyframes 0–24.
2. `blender_rig_animate` — action `climb`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.swim — Swimming

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 32 |
| Loop Frames | 0–32 (seamless loop) |
| Duration | 1.33 s at 24 fps |
| Blend Time In | 0.35 s |
| Blend Time Out | 0.3 s |
| Movement State | swim — horizontal forward motion in water |
| Bone Overrides | arms alternating sweep ±90° forward, flutter kick legs ±30°, spine gentle wave, head bob at 0° / 10° / 0° |
| Palette | kit palette |
| Output | `anim.char.move.swim.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — swim keyframes 0–32.
2. `blender_rig_animate` — action `swim`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.jump — Jump arc

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | jump — takes off at frame 0, apex at frame 8, lands at frame 22 |
| Bone Overrides | crouch at frame 2 (pre-jump), extend at frame 4, knees tuck at frame 6–10 (apex), brace at frame 22 (landing), settle at frame 24 |
| Palette | kit palette |
| Output | `anim.char.move.jump.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — jump keyframes 0–24.
2. `blender_rig_animate` — action `jump`.
3. `blender_review` — key frame verification, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.crouch — Crouched posture

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 12 |
| Loop Frames | 0–12 (seamless idle loop) |
| Duration | 0.5 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | crouch — static posture, subtle idle breathing |
| Bone Overrides | hip Y lower by 30%, knee bend 60°, spine forward lean 15°, arms relaxed at side with slight forward offset |
| Palette | kit palette |
| Output | `anim.char.move.crouch.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — crouch keyframes 0–12.
2. `blender_rig_animate` — action `crouch`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.prone — Prone / lying down

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 12 |
| Loop Frames | 0–12 (seamless idle loop) |
| Duration | 0.5 s at 24 fps |
| Blend Time In | 0.25 s |
| Blend Time Out | 0.2 s |
| Movement State | prone — full horizontal body pose, subtle idle breathing |
| Bone Overrides | spine flat (0° roll), legs straight or slightly bent, arms forward or to side, head level with spine, chest rise/breath ±1° |
| Palette | kit palette |
| Output | `anim.char.move.prone.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — prone keyframes 0–12.
2. `blender_rig_animate` — action `prone`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.move.sit — Sitting posture

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 16 |
| Loop Frames | 0–16 (seamless idle loop) |
| Duration | 0.67 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | sit — seated posture for vehicle interior, chair, or resting |
| Bone Overrides | hips Y lowered to seat height, knee bend 90°, spine upright (5° lean back), arms resting on lap or armrest, slight head shift ±5° for idle |
| Palette | kit palette |
| Output | `anim.char.move.sit.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — sit keyframes 0–16.
2. `blender_rig_animate` — action `sit`.
3. `blender_review` — loop, palette, budget.
4. `blender_execute_blender_code` — export GLB.

## Requirements

- **FR-001**: All movement animations use the kit palette colors for clothing and equipment. Rows: `GAME-ASSET-ANIM-MOVE-R001`, `GAME-ASSET-ANIM-MOVE-R002`.
- **FR-002**: All looped animations have matching start and end frame poses. Rows: `GAME-ASSET-ANIM-MOVE-R003`, `GAME-ASSET-ANIM-MOVE-R004`.
- **FR-003**: Every animation includes explicit blend time parameters (in and out) for the engine's animation graph. Rows: `GAME-ASSET-ANIM-MOVE-R005`, `GAME-ASSET-ANIM-MOVE-R006`.
- **FR-004**: One-shot animations (fall, jump) do not loop; they play to completion and transition. Rows: `GAME-ASSET-ANIM-MOVE-R007`, `GAME-ASSET-ANIM-MOVE-R008`.
- **FR-005**: All animations export as GLB with embedded animation data. Rows: `GAME-ASSET-ANIM-MOVE-R009`, `GAME-ASSET-ANIM-MOVE-R010`.

## Asset inventory

| # | Asset ID | State | Loop | Duration (s) | Frames | Output |
|---|----------|-------|------|--------------|--------|--------|
| 1 | `anim.char.move.walk` | walk | yes | 1.0 | 24 | `anim.char.move.walk.glb` |
| 2 | `anim.char.move.run` | run | yes | 0.67 | 16 | `anim.char.move.run.glb` |
| 3 | `anim.char.move.jog` | jog | yes | 0.83 | 20 | `anim.char.move.jog.glb` |
| 4 | `anim.char.move.sneak` | sneak | yes | 1.25 | 30 | `anim.char.move.sneak.glb` |
| 5 | `anim.char.move.fall` | fall | no | 1.5 | 36 | `anim.char.move.fall.glb` |
| 6 | `anim.char.move.climb` | climb | yes | 1.0 | 24 | `anim.char.move.climb.glb` |
| 7 | `anim.char.move.swim` | swim | yes | 1.33 | 32 | `anim.char.move.swim.glb` |
| 8 | `anim.char.move.jump` | jump | no | 1.0 | 24 | `anim.char.move.jump.glb` |
| 9 | `anim.char.move.crouch` | crouch | yes | 0.5 | 12 | `anim.char.move.crouch.glb` |
| 10 | `anim.char.move.prone` | prone | yes | 0.5 | 12 | `anim.char.move.prone.glb` |
| 11 | `anim.char.move.sit` | sit | yes | 0.67 | 16 | `anim.char.move.sit.glb` |
