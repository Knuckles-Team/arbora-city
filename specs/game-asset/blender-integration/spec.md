# ARBORA-BLENDER-INTEGRATION — Full recipe for Blender + Craft Suite with Arbora MCP

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R007` (headless build), `CITY-KIT-R008` (pinned Blender), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `CONN-CRAFT-SUITE-API-R008` (Craft Suite generation).
Public provenance: this specification.

## Outcome

This document is the complete recipe for game developers to set up and use Blender with the Arbora MCP server. It covers installation, configuration, Blender connector setup, Craft Suite API integration, asset creation workflows, and the full pipeline from concept to in-game asset.

## Prerequisites

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| OS | Linux (Ubuntu 22.04+) | Linux (Ubuntu 24.04 LTS) |
| Blender | 4.2+ | 4.3+ (pinned version from kit) |
| Python | 3.11+ | 3.12+ |
| Arbora SDK | Latest | Latest |
| Blender Connector | pip install | pip install from Knuckles-Team |
| Craft Suite API | pip install | pip install from Knuckles-Team |

## Installation

### Step 1: Install Blender

```bash
# From official Blender repository or package manager
wget https://download.blender.org/release/Blender4.3/blender-4.3.1-linux-x64.tar.xz
tar -xf blender-4.3.1-linux-x64.tar.xz
sudo cp -r blender-4.3.1-linux-x64 /opt/
ln -s /opt/blender-4.3.1-linux-x64/blender /usr/local/bin/blender
```

Verify:
```bash
blender --version
# Expected: Blender 4.3.1
```

### Step 2: Install Blender Connector MCP Server

```bash
pip install blender-connector
pip install craft-suite-api
```

Verify:
```bash
blender-connector --help
craft-suite --help
```

### Step 3: Configure Arbora MCP

Create `~/.config/arbora/mcp.json`:

```json
{
  "servers": {
    "blender": {
      "command": "blender-connector",
      "args": ["--server", "localhost", "--port", "9876"],
      "env": {
        "BLENDER_MCP_SAFE_MODE": "1",
        "BLENDER_PATH": "/opt/blender-4.3.1-linux-x64/blender"
      }
    },
    "craft-suite": {
      "command": "craft-suite",
      "args": ["--server", "localhost", "--port", "9877"],
      "env": {
        "CRAFT_SUITE_API_BASE_URL": "https://api.artcraft.io",
        "CRAFT_SUITE_API_TOKEN_REF": "env://CRAFT_SUITE_SESSION"
      }
    }
  }
}
```

### Step 4: Configure Craft Suite API

```bash
export CRAFT_SUITE_API_BASE_URL="https://api.artcraft.io"
export CRAFT_SUITE_API_TOKEN_REF="env://CRAFT_SUITE_SESSION"
export CRAFT_SUITE_API_ALLOW_WRITES="false"  # Enable only with confirmation
```

## Blender Setup

### Step 1: Start Blender with Add-on

```bash
blender --background --python /opt/blender-4.3.1-linux-x64/scripts/addons/blender_mcp_startup.py
```

This starts Blender in headless mode with the MCP add-on enabled, listening on `localhost:9876`.

### Step 2: Verify Connection

```python
# Through Arbora MCP client
import subprocess
result = subprocess.run(
    ["arbora", "mcp", "call", "blender", "handshake"],
    capture_output=True, text=True
)
print(result.stdout)
# Expected: {"ready": true, "blender_version": "4.3.1", "addon_version": "1.2.0"}
```

### Step 3: Install Blender Add-on (Interactive Mode)

For developers who want to see the Blender UI:

```bash
# Open Blender with add-on pre-loaded
blender \
  --python-expr "import bpy; bpy.ops.preferences.addon_install(filepath='/path/to/blender_mcp_addon.zip')" \
  --python-expr "import bpy; bpy.ops.preferences.addon_enable(module='blender_mcp')"
```

## Craft Suite API Setup

### Step 1: Authenticate

```bash
# Get session token from Craft Suite portal
CRAFT_SUITE_SESSION=$(curl -s "https://portal.artcraft.io/api/auth/session" \
  -H "Authorization: Bearer $CRAFT_SUITE_API_TOKEN")
export CRAFT_SUITE_API_TOKEN_REF="env://CRAFT_SUITE_SESSION"
```

### Step 2: Verify Connection

```python
# Through Arbora MCP client
result = subprocess.run(
    ["arbora", "mcp", "call", "craft-suite", "account_info"],
    capture_output=True, text=True
)
print(result.stdout)
# Expected: {"user": "...", "plan": "...", "credits_remaining": ...}
```

## Asset Creation Workflows

### Workflow 1: Generate 3D Model from Prompt (AI-Assisted)

```python
# Through Arbora MCP client
import json

# Generate a character model from a text prompt
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_generate_3d"],
    input=json.dumps({
        "prompt": "low-poly worker character, blue shirt, tool belt, factory hat",
        "style": "low-poly",
        "poly_budget": 5000,
        "output_format": "glb"
    }),
    capture_output=True, text=True
)

# Response contains the GLB data
model_data = json.loads(response.stdout)
print(f"Generated model: {model_data['model_path']}")
print(f"Poly count: {model_data['polygon_count']}")
print(f"Materials: {model_data['material_count']}")
```

### Workflow 2: Build Scene with Python (Programmatic)

```python
# Through Arbora MCP client — build a room scene
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_build_scenes"],
    input=json.dumps({
        "scene_type": "interior.grocery",
        "props": ["shelves", "checkout", "furniture"],
        "lighting": "commercial",
        "output_format": "glb"
    }),
    capture_output=True, text=True
)

scene_data = json.loads(response.stdout)
print(f"Scene built: {scene_data['scene_path']}")
print(f"Objects in scene: {scene_data['object_count']}")
```

### Workflow 3: Generate Texture via Craft Suite

```python
# Generate a material texture via Craft Suite API
response = subprocess.run(
    ["arbora", "mcp", "call", "craft-suite", "craft_suite_omni_gen_image_models_handler"],
    input=json.dumps({
        "prompt": "weathered concrete wall, cracked, grey, seamless tile",
        "output_format": "png",
        "size": "1024x1024",
        "style": "realistic"
    }),
    capture_output=True, text=True
)

texture_data = json.loads(response.stdout)
print(f"Generated texture: {texture_data['image_path']}")
print(f"Dimensions: {texture_data['width']}x{texture_data['height']}")
```

### Workflow 4: Apply Material to Model (Blender)

```python
# Through Arbora MCP client — apply generated texture to model
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_materials"],
    input=json.dumps({
        "action": "apply_material",
        "model_path": "/path/to/model.glb",
        "texture_path": "/path/to/generated_texture.png",
        "material_slot": "diffuse",
        "apply_as": "albedo"
    }),
    capture_output=True, text=True
)

material_data = json.loads(response.stdout)
print(f"Material applied to: {material_data['material_name']}")
print(f"Nodes created: {material_data['node_count']}")
```

### Workflow 5: Review Asset (Quality Gate)

```python
# Review a generated asset
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_review"],
    input=json.dumps({
        "asset_path": "/path/to/model.glb",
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

## Blender Python API Reference

### Key Blender Commands via MCP

| MCP Tool | Purpose | Example |
|----------|---------|---------|
| `blender_execute_blender_code` | Run bpy Python code | Create meshes, rig characters |
| `blender_look` | Take viewport screenshot | Review progress |
| `blender_get_scene_info` | Get scene facts | Check object count, placement |
| `blender_search_assets` | Search external assets | Find Poly Haven, Sketchfab assets |
| `blender_import_asset` | Import found asset | Add reference model |
| `blender_generate_3d` | AI-generate model | Create from text prompt |
| `blender_generate_gaussian_world` | AI-generate world | Create environment |
| `blender_materials` | Apply/modify materials | Change colors, add textures |
| `blender_camera_lighting` | Set up render camera | Position lights, cameras |
| `blender_rig_animate` | Create rig/animations | Armatures, keyframes |

### Example: Create a Simple Model

```python
import json

# Create a simple box mesh through Blender MCP
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_execute_blender_code"],
    input=json.dumps({
        "code": """
import bpy
# Remove default cube
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.object.select_by_type(type='MESH')
bpy.ops.object.delete()

# Create a simple box (representing a room)
bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 0))
obj = bpy.context.active_object
obj.name = "room_foundation"

# Apply kit palette color
import mathutils
blue = mathutils.Color((0.2, 0.3, 0.5))  # Kit palette blue
mat = bpy.data.materials.new(name="kit_blue")
mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs['Base Color'].default_value = (blue.r, blue.g, blue.b, 1.0)
obj.data.materials.append(mat)

# Export to GLB
bpy.ops.export_scene.gltf(filepath="/tmp/room_foundation.glb",
                          export_format='glTF 2.0',
                          export_selection=True)
"""
    }),
    capture_output=True, text=True
)

print(json.loads(response.stdout))
# Output: {"success": true, "output": "Exported to /tmp/room_foundation.glb"}
```

## Kit Build Pipeline

### Step 1: Rebuild Kit

```bash
# Full kit rebuild (all stages)
pnpm run kit:build
```

### Step 2: Validate Kit

```bash
# Validate all kit assets
pnpm run kit:validate
```

### Step 3: Review Individual Family

```python
# Review a specific family through MCP
response = subprocess.run(
    ["arbora", "mcp", "call", "blender", "blender_review"],
    input=json.dumps({
        "asset_path": "/path/to/kit/build/road.straight-10.glb",
        "family": "road.straight-10",
        "review_type": "full",
        "checks": ["poly_budget", "palette_compliance", "format", "export"]
    }),
    capture_output=True, text=True
)
```

## Complete Asset Creation Checklist

For each new asset type, follow this checklist:

| Step | Action | Tool | Status |
|------|--------|------|--------|
| 1 | Define asset requirements (poly budget, palette, format) | — | [ ] |
| 2 | Create initial model in Blender | `blender_generate_3d` / `blender_build_scenes` | [ ] |
| 3 | Apply kit palette colors | `blender_materials` | [ ] |
| 4 | Review model (poly count, format) | `blender_review` | [ ] |
| 5 | Generate textures (if needed) | `craft_suite_omni_gen_image_models_handler` | [ ] |
| 6 | Apply textures | `blender_materials` | [ ] |
| 7 | Final review | `blender_review` | [ ] |
| 8 | Export as GLB | `blender_execute_blender_code` → `bpy.ops.export_scene.gltf` | [ ] |
| 9 | Add to kit catalog | `gen_packaging.py` | [ ] |
| 10 | Validate with kit:validate | `pnpm run kit:validate` | [ ] |

## Troubleshooting

### Blender not responding

```bash
# Check if Blender is running
ps aux | grep blender

# Kill and restart
pkill -f blender
blender --background --python /opt/blender-4.3.1-linux-x64/scripts/addons/blender_mcp_startup.py
```

### MCP connection failed

```bash
# Check port
ss -tlnp | grep 9876

# Verify connector
blender-connector --server localhost --port 9876 --test
```

### Craft Suite API errors

```bash
# Check token
curl -s "https://api.artcraft.io/api/account" \
  -H "Authorization: Bearer $CRAFT_SUITE_API_TOKEN"

# Check credits
curl -s "https://api.artcraft.io/api/credits" \
  -H "Authorization: Bearer $CRAFT_SUITE_API_TOKEN"
```

### Kit validation fails

```bash
# Check palette compliance
pnpm run kit:validate --check palette

# Check poly budgets
pnpm run kit:validate --check budget

# Check format compliance
pnpm run kit:validate --check format
```

## Next Steps

After setting up Blender MCP and Craft Suite, follow the asset specs:

1. **Characters** — See `specs/game-asset/character-creation/spec.md`
2. **Characters (models)** — See `specs/game-asset/characters/spec.md`
3. **Weapons** — See `specs/game-asset/weapons/spec.md`
4. **Props** — See `specs/game-asset/props/spec.md`
5. **Materials** — See `specs/game-asset/materials/spec.md`
6. **VFX** — See `specs/game-asset/vfx/spec.md`
7. **Sound** — See `specs/game-asset/sound/spec.md`
8. **HUD** — See `specs/game-asset/hud/spec.md`
9. **Missions** — See `specs/game-asset/missions/spec.md`
10. **Levels** — See `specs/game-asset/levels/spec.md`
