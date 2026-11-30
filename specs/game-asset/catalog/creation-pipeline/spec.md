# GAME-ASSET-CATALOG-CREATION-PIPELINE — Asset creation pipeline for Arbora City

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R007` (headless build), `CITY-KIT-R008` (pinned Blender), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `CONN-CRAFT-SUITE-API-R008` (Craft Suite generation).
Public provenance: this specification.

## Outcome

A complete, reproducible pipeline for creating every game asset in Arbora City from concept through validation. Each stage specifies the tool call, input parameters, and output. The pipeline enforces quality gates with specific numerical limits.

## Pipeline Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Concept Stage                            │
│  Craft Suite: craft_suite_omni_gen_image_models_handler         │
│  Output: concept artwork (PNG/JPEG reference)                   │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Model Stage                              │
│  Blender MCP: blender_generate_3d / blender_build_scenes       │
│  Output: .glb (geometry only, no materials)                     │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Material Stage                              │
│  Blender MCP: blender_materials + Craft Suite texture gen      │
│  Output: .glb with embedded PBR textures (albedo, normal, etc.) │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Animation Stage                             │
│  Blender MCP: blender_rig_animate                              │
│  Output: .glb with animation data (or separate anim .glb)       │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Review Stage                             │
│  Blender MCP: blender_review                                   │
│  Output: pass/fail report with poly count, palette, format      │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Packaging Stage                             │
│  gen_packaging.py                                              │
│  Output: assets.lock.json updated, catalog entry registered     │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Validation Stage                            │
│  kit:validate                                                  │
│  Output: validation report (poly budget, palette, format gates) │
└─────────────────────────────────────────────────────────────────┘
```

## Stage 1 — Concept

Generate concept artwork that serves as visual reference for modelers.

### Tool: Craft Suite Image Generation

```
craft_suite_omni_gen_image_models_handler
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `prompt` | string | "low-poly city street corner, bakery shop with awning, bench and streetlamp, urban scene, daytime" | Yes |
| `output_format` | string | "png" | Yes |
| `size` | string | "1024x1024" | Yes |
| `style` | string | "realistic" or "illustration" | Yes |

**Output:**
- Generated concept art PNG at the specified size
- Reference URL or local path for modeler

### Example: Road Junction Concept

```python
import json

response = subprocess.run(
    ["arbora", "mcp", "call", "craft-suite", "craft_suite_omni_gen_image_models_handler"],
    input=json.dumps({
        "prompt": "low-poly city 4-way cross junction, asphalt road, crosswalk markings, traffic signal on pole, daytime, urban residential area, isometric view",
        "output_format": "png",
        "size": "1024x1024",
        "style": "illustration"
    }),
    capture_output=True, text=True
)

concept_data = json.loads(response.stdout)
print(f"Concept art: {concept_data['image_path']}")
print(f"Dimensions: {concept_data['width']}x{concept_data['height']}")
```

## Stage 2 — Model

Create the 3D model geometry. Two approaches: AI-assisted generation or programmatic building.

### Approach A: AI-Assisted Generation

**Tool: `blender_generate_3d`**

```
blender_generate_3d
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `prompt` | string | "low-poly street lamp, metal pole with light fixture, simple geometry" | Yes |
| `style` | string | "low-poly" | Yes |
| `poly_budget` | integer | 1500 (matches poly budget for this asset type) | Yes |
| `output_format` | string | "glb" | Yes |

**Output:**
- `.glb` file with geometry
- Poly count report
- Material count report

### Approach B: Programmatic Scene Building

**Tool: `blender_build_scenes`**

```
blender_build_scenes
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `scene_type` | string | "architecture.bay-window" | Yes |
| `props` | array | ["window-frame", "glass-pane", "sill"] | Yes |
| `lighting` | string | "commercial" | Yes |
| `output_format` | string | "glb" | Yes |

### Example: Building Bay with Window

```python
import json

# Generate a window bay model via AI prompt
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_generate_3d"],
    input=json.dumps({
        "prompt": "low-poly building bay section with large shop window, concrete frame, glass pane, simple geometry",
        "style": "low-poly",
        "poly_budget": 1800,
        "output_format": "glb"
    }),
    capture_output=True, text=True
)

model_data = json.loads(response.stdout)
print(f"Generated model: {model_data['model_path']}")
print(f"Poly count: {model_data['polygon_count']}")
print(f"Materials: {model_data['material_count']}")

# Verify poly budget
if model_data['polygon_count'] > 1800:
    print("WARNING: Poly budget exceeded!")
```

### Example: Interior Scene with Blender Code

```python
import json

response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_build_scenes"],
    input=json.dumps({
        "scene_type": "interior.kitchen-counters",
        "props": ["countertop", "cabinets", "sink", "shelf"],
        "lighting": "commercial",
        "output_format": "glb"
    }),
    capture_output=True, text=True
)

scene_data = json.loads(response.stdout)
print(f"Scene built: {scene_data['scene_path']}")
print(f"Objects in scene: {scene_data['object_count']}")
```

## Stage 3 — Material

Apply materials and textures using the kit palette.

### 3A: Texture Generation (Craft Suite)

**Tool: `craft_suite_omni_gen_image_models_handler`**

```
craft_suite_omni_gen_image_models_handler
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `prompt` | string | "weathered concrete wall, cracked, grey, seamless tile pattern" | Yes |
| `output_format` | string | "png" | Yes |
| `size` | string | "1024x1024" | Yes |
| `style` | string | "realistic" | Yes |

**Texture Maps per Material:**
| Map Type | Description | Tool |
|----------|-------------|------|
| Albedo / Diffuse | Base color texture | Craft Suite gen |
| Normal | Surface detail bumps | Craft Suite gen |
| Roughness | Shine/matte variation | Craft Suite gen |
| Metallic | Metal/non-metal mask | Craft Suite gen |
| AO (Ambient Occlusion) | Shadow crevice detail | Craft Suite gen or Blender bake |
| Emissive | Light-emitting surfaces | Craft Suite gen (for water, signs) |

### 3B: Apply Materials (Blender)

**Tool: `blender_materials`**

```
blender_materials
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `action` | string | "apply_material" | Yes |
| `model_path` | string | "/path/to/model.glb" | Yes |
| `texture_path` | string | "/path/to/albedo_map.png" | Yes |
| `material_slot` | string | "albedo" | Yes |
| `apply_as` | string | "albedo" | Yes |

### Example: Apply Material to Model

```python
import json

# Apply albedo texture
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_materials"],
    input=json.dumps({
        "action": "apply_material",
        "model_path": "/path/to/bay_window.glb",
        "texture_path": "/path/to/mat.brick-painted/albedo.png",
        "material_slot": "brick-painted",
        "apply_as": "albedo"
    }),
    capture_output=True, text=True
)

material_data = json.loads(response.stdout)
print(f"Material applied to: {material_data['material_name']}")
print(f"Nodes created: {material_data['node_count']}")
```

### Apply All Maps (Blender Node Graph)

```python
import json

# Build full PBR node graph
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_execute_blender_code"],
    input=json.dumps({
        "code": """
import bpy

# Select the active object
obj = bpy.context.active_object
mat = obj.active_material

# Build PBR node graph
nodes = mat.node_tree.nodes
links = mat.node_tree.links

# Clean existing nodes
for node in nodes:
    nodes.remove(node)

# Principled BSDF node
bsdf = nodes.new('ShaderNodeBsdfPrincipled')
bsdf.location = (200, 0)

# Texture Coordinate
tex_coord = nodes.new('ShaderNodeTexCoord')
tex_coord.location = (-400, 0)

# Mapping
mapping = nodes.new('ShaderNodeMapping')
mapping.location = (-200, 0)

# Albedo texture
albedo_tex = nodes.new('ShaderNodeTexImage')
albedo_tex.image = bpy.data.images.load('assets/materials/mat.brick-painted/albedo.png')
albedo_tex.location = (-400, -100)
links.new(tex_coord.outputs['UV'], mapping.inputs['Vector'])
links.new(mapping.outputs['Vector'], albedo_tex.inputs['Vector'])
links.new(albedo_tex.outputs['Color'], bsdf.inputs['Base Color'])

# Normal texture
normal_tex = nodes.new('ShaderNodeTexImage')
normal_tex.image = bpy.data.images.load('assets/materials/mat.brick-painted/normal.png')
normal_tex.location = (-400, -200)
links.new(mapping.outputs['Vector'], normal_tex.inputs['Vector'])

# Normal Map node
normal_map = nodes.new('ShaderNodeNormalMap')
normal_map.location = (-200, -200)
links.new(normal_tex.outputs['Color'], normal_map.inputs['Color'])
links.new(normal_map.outputs['Normal'], bsdf.inputs['Normal'])

# Roughness texture
rough_tex = nodes.new('ShaderNodeTexImage')
rough_tex.image = bpy.data.images.load('assets/materials/mat.brick-painted/roughness.png')
rough_tex.location = (-400, -300)
links.new(mapping.outputs['Vector'], rough_tex.inputs['Vector'])
links.new(rough_tex.outputs['Color'], bsdf.inputs['Roughness'])

# Metallic texture
metal_tex = nodes.new('ShaderNodeTexImage')
metal_tex.image = bpy.data.images.load('assets/materials/mat.brick-painted/metallic.png')
metal_tex.location = (-400, -400)
links.new(mapping.outputs['Vector'], metal_tex.inputs['Vector'])
links.new(metal_tex.outputs['Color'], bsdf.inputs['Metallic'])

# AO texture
ao_tex = nodes.new('ShaderNodeTexImage')
ao_tex.image = bpy.data.images.load('assets/materials/mat.brick-painted/ao.png')
ao_tex.location = (-400, -500)
links.new(mapping.outputs['Vector'], ao_tex.inputs['Vector'])
links.new(ao_tex.outputs['Color'], bsdf.inputs['Ambient Occlusion'])

# Output
output = nodes.new('ShaderNodeOutputMaterial')
output.location = (400, 0)
links.new(bsdf.outputs['BSDF'], output.inputs['Surface'])

print('PBR node graph created successfully')
"""
    }),
    capture_output=True, text=True
)

print(json.loads(response.stdout))
```

## Stage 4 — Animation

Create rig and animation data for characters, vehicles, and VFX.

### Tool: `blender_rig_animate`

```
blender_rig_animate
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `action` | string | "create_walk_cycle" | Yes |
| `model_path` | string | "/path/to/character.glb" | Yes |
| `animation_type` | string | "walk" | Yes |
| `duration` | float | 0.8 (seconds) | Yes |
| `fps` | integer | 30 | Yes |
| `output_format` | string | "glb" | Yes |

### Example: Character Walk Cycle

```python
import json

response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_rig_animate"],
    input=json.dumps({
        "action": "create_walk_cycle",
        "model_path": "/path/to/character.agent.worker.glb",
        "animation_type": "walk",
        "duration": 0.8,
        "fps": 30,
        "output_format": "glb"
    }),
    capture_output=True, text=True
)

anim_data = json.loads(response.stdout)
print(f"Animation created: {anim_data['animation_path']}")
print(f"Duration: {anim_data['duration']}s")
print(f"Frames: {anim_data['frame_count']}")
print(f"Bones animated: {anim_data['bones_count']}")
```

### Example: Vehicle Drive Animation

```python
import json

response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_rig_animate"],
    input=json.dumps({
        "action": "create_drive_cycle",
        "model_path": "/path/to/vehicle.sedan.glb",
        "animation_type": "drive-start",
        "duration": 0.8,
        "fps": 30,
        "output_format": "glb"
    }),
    capture_output=True, text=True
)
```

### Animation Categories and Tool Usage

| Animation Category | Tool | Example Actions |
|--------------------|------|-----------------|
| Character movement | `blender_rig_animate` | walk, run, sprint, sneak, fall, climb, swim, jump, crouch, prone |
| Character combat | `blender_rig_animate` | idle-combat, attack, block, dodge, hit-reaction, death-01/02/03, shoot, reload, aim-down, aim-hip, throw, knife |
| Character interaction | `blender_rig_animate` | open-door, pick-up, drop, use-item, eat, drink, sit, read, type, drive, sail, fly |
| Vehicle | `blender_rig_animate` | idle, drive-start, drive-stop, crash-minor, crash-major, honk, lights, door |
| VFX frames | `blender_rig_animate` | muzzle-flash, explosion-burst, fire-flicker |

## Stage 5 — Review

Quality gate before finalizing an asset.

### Tool: `blender_review`

```
blender_review
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `asset_path` | string | "/path/to/model.glb" | Yes |
| `review_type` | string | "full" | Yes |
| `checks` | array | ["poly_budget", "palette_compliance", "format", "export"] | Yes |

**Output:**
- `passed`: boolean — overall pass/fail
- `issues`: array of `{severity, message, check}` objects

### Example: Full Review

```python
import json

response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_review"],
    input=json.dumps({
        "asset_path": "/path/to/bay_window.glb",
        "family": "arch.bay-window",
        "review_type": "full",
        "checks": ["poly_budget", "palette_compliance", "format", "export"]
    }),
    capture_output=True, text=True
)

review_data = json.loads(response.stdout)
print(f"Review passed: {review_data['passed']}")
print(f"Issues: {review_data['issues']}")
for issue in review_data['issues']:
    print(f"  - {issue['severity']}: {issue['message']}")
```

### Review Tool Output Structure

```json
{
  "passed": false,
  "asset_path": "/path/to/bay_window.glb",
  "family": "arch.bay-window",
  "checks": {
    "poly_budget": {
      "passed": true,
      "lod0_triangles": 1650,
      "budget": 1800,
      "remaining": 150
    },
    "palette_compliance": {
      "passed": false,
      "off_palette_colors": [
        {"r": 0.45, "g": 0.22, "b": 0.18, "max_deviation": 0.07}
      ],
      "total_colors": 4,
      "deviation_threshold": 0.05
    },
    "format": {
      "passed": true,
      "format": "glTF 2.0",
      "embedded_textures": true,
      "animation_data": false
    },
    "export": {
      "passed": true,
      "file_size_kb": 124,
      "export_path": "/path/to/bay_window.glb"
    }
  }
}
```

## Stage 6 — Packaging

Register the asset in the catalog and update the lock file.

### Tool: `gen_packaging.py`

```bash
python scripts/gen_packaging.py --asset <asset_id> --path <glb_path> --category <category> --family <family> --poly-budget <tris>
```

**Input Parameters:**
| Parameter | Type | Example | Required |
|-----------|------|---------|----------|
| `--asset` | string | `arch.bay-window` | Yes |
| `--path` | string | `/path/to/bay_window.glb` | Yes |
| `--category` | string | `architecture` | Yes |
| `--family` | string | `arch.bay-window` | Yes |
| `--poly-budget` | integer | 1800 | Yes |

**Output:**
- `assets.lock.json` updated with new asset entry
- Catalog entry created

### Example: Package an Asset

```bash
python scripts/gen_packaging.py \
  --asset arch.bay-window \
  --path /path/to/bay_window.glb \
  --category architecture \
  --family arch.bay-window \
  --poly-budget 1800
```

## Stage 7 — Validation

Final validation against all gates.

### Tool: `kit:validate` (pnpm)

```bash
pnpm run kit:validate
```

**Validation Gates:**

| Gate | Check | Threshold |
|------|-------|-----------|
| Poly Budget | LOD0 triangle count | ≤ 5000 tris (characters), ≤ 3000 (weapons), ≤ 1500 (props), ≤ 5000 (environmental) |
| Poly Budget | LOD1 triangle count | ≤ 2000 (LOD1) |
| Poly Budget | LOD2 triangle count | ≤ 500 (LOD2) |
| Palette Compliance | All texture colors | ±0.05 from kit palette |
| Format Compliance | Export format | GLB with embedded textures |
| Animation Data | Viable animation | Valid frame range, no infinite loops |
| Size Budget | Texture dimensions | ≤ 2048×2048 |
| Size Budget | Sound duration | ≤ 2s (ambient exception) |
| Size Budget | GLB file size | ≤ 2MB (environmental), ≤ 500KB (props/weapons) |
| GLTF Validation | glTF 2.0 schema | Pass all glTF validator checks |

### Validation Commands

```bash
# Full validation
pnpm run kit:validate

# Palette check only
pnpm run kit:validate --check palette

# Poly budget check only
pnpm run kit:validate --check budget

# Format check only
pnpm run kit:validate --check format

# Validation with specific family
pnpm run kit:validate --family arch.bay-window
```

## Tool Mapping Summary

| Stage | Tool | MCP Tool Name | Purpose |
|-------|------|---------------|---------|
| 1 — Concept | Craft Suite API | `craft_suite_omni_gen_image_models_handler` | Generate concept art / texture maps |
| 1 — Concept | Craft Suite API | `craft_suite_upload_image_media_file_handler` | Upload reference images for generation |
| 2 — Model | Blender MCP | `blender_generate_3d` | AI-generate model from text prompt |
| 2 — Model | Blender MCP | `blender_build_scenes` | Programmatic scene composition |
| 2 — Model | Blender MCP | `blender_execute_blender_code` | Custom bpy Python for geometry |
| 3 — Material | Blender MCP | `blender_materials` | Apply/modify materials, create node graphs |
| 3 — Material | Craft Suite API | `craft_suite_omni_gen_image_models_handler` | Generate texture maps |
| 4 — Animation | Blender MCP | `blender_rig_animate` | Create rig and animations |
| 4 — Animation | Blender MCP | `blender_execute_blender_code` | Custom armature setup via bpy |
| 5 — Review | Blender MCP | `blender_review` | Quality gate: poly, palette, format |
| 5 — Review | Blender MCP | `blender_look` | Viewport screenshot for visual review |
| 5 — Review | Blender MCP | `blender_get_scene_info` | Scene facts: object count, placement |
| 5 — Review | Blender MCP | `blender_search_assets` | Find reference assets |
| 6 — Packaging | CLI Script | `gen_packaging.py` | Register asset, update assets.lock.json |
| 7 — Validation | CLI Script | `pnpm run kit:validate` | Final validation gate |
| 7 — Validation | CLI Script | `pnpm run kit:build` | Full kit rebuild (all assets) |

## Quality Gates — Detailed Numeric Limits

### Poly Budget Gates

| Asset Type | LOD0 | LOD1 | LOD2 | Notes |
|------------|------|------|------|-------|
| Environmental (roads, buildings) | 5000 tris | 2000 tris | 500 tris | Larger assets may exceed; justification required |
| Props | 1500 tris | 600 tris | 150 tris | Small decorative items |
| Characters | 5000 tris | 2000 tris | 500 tris | Full body (TPS); 3000 tris for FPS arms-only |
| Weapons | 3000 tris | 1200 tris | 300 tris | Includes attachment points |
| Vehicles | 15000 tris | 6000 tris | 1500 tris | Full vehicle with interior |
| Marine | 15000 tris | 6000 tris | 1500 tris | Same as vehicles |
| VFX | 2000 particles max | 500 particles | 100 particles | Particle count, not tris |
| Clothing | 2500 tris | 1000 tris | 250 tris | Per clothing piece |
| Attachments | 1200 tris | 400 tris | 100 tris | Per attachment type |
| HUD assets | N/A | N/A | N/A | 2D PNG only |
| Sound assets | N/A | N/A | N/A | WAV format only |

### Palette Compliance

All colors must fall within ±0.05 of a kit palette color.

```python
# Palette compliance check
def check_palette_compliance(albedo_texture, kit_palette):
    """
    albedo_texture: numpy array of pixel colors (H, W, 3)
    kit_palette: list of valid RGB colors
    Returns: dict with pass/fail and deviation details
    """
    pixels = albedo_texture.reshape(-1, 3)
    off_palette = []
    for color in pixels:
        min_dev = min(
            np.linalg.norm(color - palette_color)
            for palette_color in kit_palette
        )
        if min_dev > 0.05:
            off_palette.append({
                "color": color.tolist(),
                "deviation": round(min_dev, 4),
                "closest_palette": closest_color(color, kit_palette).tolist()
            })

    return {
        "total_colors": len(set(map(tuple, pixels))),
        "off_palette_count": len(off_palette),
        "off_palette_detail": off_palette[:20],  # Show first 20
        "passed": len(off_palette) == 0
    }
```

### Format Compliance

| Requirement | Rule | Enforcement |
|-------------|------|-------------|
| 3D models | GLB with embedded textures (glTF 2.0) | `blender_review --check format` |
| Textures | PNG format, embedded in GLB | Texture extension check |
| Animations | Valid frame range, no infinite loops | Animation data review |
| Sound | WAV, 44.1kHz, mono or stereo | Sound format validation |
| HUD | PNG with transparency | HUD asset validation |
| Music | OGG or WAV, ≤ 10MB per track | Music file validation |

### Size Budgets

| Asset Type | Max Size | Notes |
|------------|----------|-------|
| 3D model (small: props, clothing) | 500 KB | LOD0 geometry + embedded textures |
| 3D model (medium: weapons, vehicles) | 2 MB | LOD0 geometry + embedded textures |
| 3D model (large: buildings, marine) | 5 MB | LOD0 geometry + embedded textures |
| Texture (any) | 2048×2048 | Maximum resolution |
| Sound (SFX) | 2 seconds | Duration limit |
| Sound (ambient) | 60 seconds | Exception — loopable |
| Music track | 10 MB | Per-track limit |
| HUD asset | 512×512 | Maximum dimension |

## Asset-Specific Pipeline Examples

### Example 1: Road Segment

```
Stage 1 — Concept:
  craft_suite_omni_gen_image_models_handler → "isometric view of straight asphalt road segment, 10m, white lane markings, urban setting"
  → output: concept_road_straight_10.png

Stage 2 — Model:
  blender_build_scenes → scene_type: "road.straight-10", props: ["asphalt", "lane-markings"]
  → output: road.straight-10.glb (geometry only)

Stage 3 — Material:
  craft_suite_omni_gen_image_models_handler → "asphalt road surface, grey, seamless tile"
  blender_materials → apply albedo, normal, roughness to road mesh
  → output: road.straight-10.glb (with materials)

Stage 4 — Animation:
  N/A (static asset)

Stage 5 — Review:
  blender_review → asset_path: road.straight-10.glb, checks: [poly_budget, palette_compliance, format]
  → review passed: true, lod0_triangles: 2800, budget: 3000

Stage 6 — Packaging:
  gen_packaging.py --asset road.straight-10 --path road.straight-10.glb --category road --poly-budget 3000

Stage 7 — Validation:
  kit:validate --family road.straight-10
  → validation: passed
```

### Example 2: Character (Worker Agent)

```
Stage 1 — Concept:
  craft_suite_omni_gen_image_models_handler → "low-poly worker character, blue shirt, tool belt, factory hat, front and side view"
  → output: character_agent_worker_concept.png

Stage 2 — Model:
  blender_generate_3d → "low-poly worker character, blue shirt, tool belt, factory hat, 5000 triangles"
  → output: character.agent.worker.glb (geometry only)

Stage 3 — Material:
  craft_suite_omni_gen_image_models_handler → "blue work shirt fabric texture, seamless"
  craft_suite_omni_gen_image_models_handler → "canvas tool belt texture"
  blender_materials → apply albedo, normal, roughness to each mesh group
  → output: character.agent.worker.glb (with materials)

Stage 4 — Animation:
  blender_rig_animate → action: "create_walk_cycle", animation_type: "walk", duration: 0.8
  blender_rig_animate → action: "create_run_cycle", animation_type: "run", duration: 0.6
  blender_rig_animate → action: "create_idle_pose", animation_type: "idle", duration: 1.5
  blender_rig_animate → action: "create_interact_pickup", animation_type: "pick-up", duration: 0.6
  → output: character.agent.worker.animations.glb

Stage 5 — Review:
  blender_review → asset_path: character.agent.worker.glb, checks: [poly_budget, palette_compliance, format, export]
  → review passed: true, lod0_triangles: 4200, budget: 5000

Stage 6 — Packaging:
  gen_packaging.py --asset character.agent.worker --path character.agent.worker.glb --category character --poly-budget 5000

Stage 7 — Validation:
  kit:validate --family character.agent.worker
  → validation: passed
```

### Example 3: Weapon (Assault Rifle)

```
Stage 1 — Concept:
  craft_suite_omni_gen_image_models_handler → "low-poly assault rifle, military green, top-down view"
  → output: weapon_rifle_assault_concept.png

Stage 2 — Model:
  blender_generate_3d → "low-poly assault rifle, military green, 3000 triangles"
  → output: weapon.rifle.assault.glb

Stage 3 — Material:
  craft_suite_omni_gen_image_models_handler → "military green painted metal texture"
  craft_suite_omni_gen_image_models_handler → "black rubber grip texture"
  blender_materials → apply mat.metal-painted (receiver), mat.rubber (grips)
  → output: weapon.rifle.assault.glb (with materials)

Stage 4 — Animation:
  blender_rig_animate → action: "create_shoot_pose", animation_type: "shoot", duration: 0.2
  blender_rig_animate → action: "create_reload", animation_type: "reloading", duration: 2.0
  blender_rig_animate → action: "create_aim_down_sights", animation_type: "aim-down", duration: 0.4
  → output: weapon.rifle.assault.animations.glb

Stage 5 — Review:
  blender_review → asset_path: weapon.rifle.assault.glb, checks: [poly_budget, palette_compliance, format]
  → review passed: true, lod0_triangles: 2850, budget: 3000

Stage 6 — Packaging:
  gen_packaging.py --asset weapon.rifle.assault --path weapon.rifle.assault.glb --category weapon --poly-budget 3000

Stage 7 — Validation:
  kit:validate --family weapon.rifle.assault
  → validation: passed
```

## Pipeline Execution Order

Assets should be created in dependency order:

1. **Materials** (base textures — all other assets depend on these)
2. **Environmental basics** (roads, landscape — building blocks)
3. **Architecture** (modular components — used to compose buildings)
4. **Buildings** (composed from architecture + materials)
5. **Props** (decorative — can be done in parallel)
6. **Vehicles** (standalone assets)
7. **Characters** (standalone, but need animations)
8. **Weapons** (standalone, need attachments)
9. **Attachments** (sub-components of weapons)
10. **Clothing** (sub-components of characters)
11. **Equipment** (standalone tools, consumables, backpacks)
12. **VFX** (standalone particle effects)
13. **Sound** (can be done in parallel with any stage)
14. **Music** (can be done in parallel)
15. **HUD** (standalone 2D assets)

## Why a new spec

This spec defines the complete end-to-end pipeline for creating every asset in the Arbora City game catalog. It complements the Blender integration spec (`specs/game-asset/blender-integration/spec.md`) by providing the full pipeline workflow, not just the tool setup. It also provides asset-specific examples and defines the quality gates that every asset must pass before entering the game.

## Traceability

| Label | Rows | Design section |
|-------|------|----------------|
| Pipeline stages (1–7) | GAME-ASSET-CATALOG-CREATION-PIPELINE-R001 through R021 | Sections Stage 1 through Stage 7 |
| Tool mapping | GAME-ASSET-CATALOG-CREATION-PIPELINE-R022 | Section Tool Mapping |
| Poly budget gates | GAME-ASSET-CATALOG-CREATION-PIPELINE-R023 through R030 | Section Quality Gates — Poly Budget |
| Palette compliance | GAME-ASSET-CATALOG-CREATION-PIPELINE-R031 through R034 | Section Quality Gates — Palette |
| Format compliance | GAME-ASSET-CATALOG-CREATION-PIPELINE-R035 through R040 | Section Quality Gates — Format |
| Size budgets | GAME-ASSET-CATALOG-CREATION-PIPELINE-R041 through R046 | Section Quality Gates — Size |
| Pipeline examples | GAME-ASSET-CATALOG-CREATION-PIPELINE-R047 through R051 | Section Asset-Specific Examples |
| Execution order | GAME-ASSET-CATALOG-CREATION-PIPELINE-R052 | Section Execution Order |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
