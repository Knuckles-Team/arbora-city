# GPU Rendering and Data Streaming at Scale

**Owner:** arbora-city / CITY-MULTISCALE  
**Cross-repo IDs:** CITY-PLANET, CITY-RENDER, CITY-PERF, CITY-WORLD  
**Status:** Exploration — will become a sub-spec  
**Created:** 2026-11-30

---

## Overview

This document explores rendering and data streaming problems that arise when the Arbora City engine operates across seven spatial scales (galaxy through interior room) on a true 1:1 scale with no loading screens between levels. The existing `CITY-PERF` spec covers batching, instancing, chunk streaming, LOD, per-pass budgets, and CI enforcement for the city scale. The `CITY-MULTISCALE` spec defines the scale ladder and transitions. The `CITY-PLANET` spec defines planetary generation from dwarf to gas giant. This document connects them by examining the *unknowns* — the problems we have not yet documented in any spec.

All proposals must stay within the existing performance budgets:

| Tier | Frame Time (p95) | Draw Calls | Triangles | GPU Texture Memory |
|---|---|---|---|---|
| `low` | ≤ 33.3 ms | ≤ 500 | ≤ 2,000,000 | ≤ 256 MB |
| `medium` | ≤ 16.7 ms | ≤ 300 | ≤ 1,500,000 | ≤ 512 MB |
| `high` | ≤ 8.3 ms (target) | ≤ 400 | ≤ 2,000,000 | ≤ 1024 MB |

Per-pass budgets on the integrated-graphics reference (CITY-PERF-R010.1):

| Pass | Budget (ms) |
|---|---|
| shadow | 1.2 |
| opaque | 3.6 |
| water | 0.8 |
| skyFog | 0.3 |
| transparent | 0.6 |
| post | 0.5 |
| ui | 0.3 |
| headroom | 1.0 |
| **Total** | **8.3** |

---

## 1. Terrain Texture Streaming at Planet Scale

### 1.1 The Problem

A Jupiter-radius planet has a circumference of 439,264 km. At 1-meter texel resolution (matching the 1:1 scale requirement from CITY-PLANET), the planet surface requires a 439,264,000 × 439,264,000 texel texture. Even at RGBA8 format (4 bytes per texel), that is **~77.4 quadrillion bytes** — approximately 77 exabytes. We cannot store this texture anywhere, let alone stream it over the network or fit it into a GPU's 256 MB–1 GB texture budget.

The rendering system must:

- Load only the terrain texture visible on screen at any given moment
- Smoothly stream in additional texture data as the camera pans
- Have zero pop-in (no texture resolution jumps)
- Work at any zoom level (orbital → surface → street)
- Work on integrated graphics with a 256 MB texture budget

### 1.2 Texture Resolution at Each Zoom Level

| Scale | Camera Altitude | Surface Distance Represented | Required Resolution | GPU Memory |
|---|---|---|---|---|
| S2: Planet Approach | 100,000 km | 200,000+ km | N/A — procedural sphere | < 1 MB |
| S3: Planet Surface (orbital) | 10,000 km | 20,000 km | 2048 × 2048 px | ~16 MB (RGBA8) |
| S3: Planet Surface (regional) | 1,000 km | 2,000 km | 4096 × 4096 px | ~64 MB (RGBA8) |
| S3: Planet Surface (local) | 100 km | 200 km | 8192 × 4096 px | ~128 MB (RGBA8) |
| S4: City Scale | 500 m | 1 km | 4096 × 4096 px (4 m/texel) | ~64 MB (RGBA8) |
| S4: Street Level | 20 m | 40 m | 4096 × 4096 px (10 mm/texel) | ~64 MB (RGBA8) |
| S5: Interior | 2 m | 4 m | 4096 × 4096 px (0.5 mm/texel) | ~64 MB (RGBA8) |
| S6: Room Detail | 0.5 m | 1 m | 2048 × 2048 px (0.25 mm/texel) | ~16 MB (RGBA8) |

At city scale and below, the 256 m chunk system from `CITY-PERF-R003` already handles texture streaming per-chunk. The new problem is **planet surface scale (S3)**, which does not fit in the chunk system's current design because a planet surface cannot be divided into 256 m chunks that fit in GPU memory simultaneously.

### 1.3 Tile Count for the Planet

A planet at 1-meter texel resolution divided into 256 m × 256 m texture tiles:

```
// Planet surface area ≈ 4πR²
// Jupiter R = 69,911 km → surface area ≈ 61.5 billion km²
// Each tile = 256m × 256m = 65,536 m² = 0.000065536 km²
// Tile count ≈ 61.5B / 0.000065536 ≈ 938 billion tiles
```

That is **~938 billion texture tiles** at 1m resolution, each representing a 256 × 256 pixel section. Each RGBA8 tile at 256 × 256 is 256 KB. The total uncompressed texture data is:

```
938 billion × 256 KB = 240 exabytes
```

### 1.4 GPU Streaming Speed

PCIe bandwidth on target platforms:

| Platform | Approx. PCIe Bandwidth | Time to Stream 256 KB Tile |
|---|---|---|
| Desktop RTX 3060 (PCIe 3.0 x16) | ~16 GB/s (read) | ~0.016 ms |
| Laptop RTX 3060 (PCIe 3.0 x8) | ~8 GB/s | ~0.032 ms |
| Intel UHD 630 (integrated, PCIe 3.0 x4) | ~2 GB/s | ~0.128 ms |
| AMD Radeon Vega 8 (integrated, shared memory) | ~1–2 GB/s (memory-limited) | ~0.128–0.256 ms |

With integrated graphics, the GPU shares system memory with the CPU, so effective bandwidth is half of theoretical PCIe bandwidth. This is a critical constraint: on an Intel UHD 630, streaming one 256 KB tile takes ~0.128 ms. If the camera pans fast enough to require 100 new tiles per frame at 120 FPS (8.3 ms/frame), that is **12.8 ms of pure memory bandwidth** just for texture tiles — exceeding the 8.3 ms frame budget entirely.

### 1.5 Proposed Solutions

#### A) Procedural Texture Generation

Generate terrain textures on the GPU from a seed value. The same seed always produces the same texture. The procedural shader computes color, roughness, and other materials from:

- Latitude/longitude position
- Planet biome (determined by distance from star, atmosphere density, etc.)
- Elevation (from the heightmap)
- Seeded noise for detail variation

**Memory footprint:** Near-zero. One shader, one set of uniforms. No texture storage.

**Compute cost per frame:** One vertex/fragment shader per terrain triangle. This is essentially free if the terrain geometry already exists (the heightmap is computed on the CPU during generation and uploaded as a geometry attribute).

**Pop-in risk:** Zero. The texture is generated at the exact resolution needed for the fragment.

**Compatibility:** Works on any GPU that supports fragment shaders. No special extensions needed.

**Drawbacks:**
- Cannot represent arbitrary real-world textures (e.g., specific satellite imagery, specific building materials by name). The textures are procedurally correct but not "real."
- GPU compute overhead for complex procedural detail (rock patterns, vegetation patches, snow lines) could be significant on integrated graphics.
- Requires a well-designed procedural noise pipeline. Perlin noise in a fragment shader is cheap, but fractal Brownian motion with many octaves is not.

**Verdict:** Best primary approach for planet-scale terrain. The trade-off is perfect for a procedurally generated world where the seed drives everything.

#### B) Chunked Texture Streaming

Store terrain textures in 256 m × 256 m tiles on the server and stream them on demand. Each tile is a compressed texture (BC7, ASTC) uploaded to GPU memory via the staging buffer.

**Memory footprint:** Only visible tiles stored. At S3 scale, the visible area is roughly a sphere cap. At orbital view, ~2048 × 2048 px coverage ≈ 4 million texels ≈ 4,096 tiles × 256 KB = 1 GB (uncompressed) or ~64 MB (BC7 compressed).

**Streaming cost:** Depends on camera pan speed and tile compression. BC7 compressed 256 × 256 tile: ~64 KB. At 2 GB/s effective bandwidth (integrated), 64 KB takes ~0.032 ms. At 100 tiles/frame, that is 3.2 ms — still within budget.

**Pop-in risk:** High. If a tile loads after the camera moves past it, the previously loaded tile pops. Solution: use mipmapped tiles or blend during streaming.

**Compatibility:** Requires GPU texture compression support (BC7 on desktop, ASTC on mobile/web, ETC2 as universal fallback). WebGPU supports BC7 texture compression; WebGL2 does not (requires EXT_s3tc or similar extensions).

**Drawbacks:**
- 938 billion tiles is impossible to store server-side.
- Network bandwidth: each tile request must go over the network. With 4,096 tiles at 64 KB each = 256 MB per planetary view. On a 10 Mbps connection, that is ~200 seconds.
- Texture memory: even with only visible tiles, the GPU must hold thousands of texture objects. Each texture object has ~500 bytes of GPU overhead in Three.js.

**Verdict:** Not feasible at planet scale for full-resolution textures. Could work for city-scale terrain where only ~16–49 chunks are visible at once (matching the current chunk system from CITY-PERF-R003).

#### C) Mipmapped Sphere Atlas

Create one mega-texture at 8192 × 4096 px covering the entire planet (equirectangular projection). Mip levels at 4096, 2048, 1024, 512, 256 px. At orbital view, use the lowest mip. At surface view, use the highest mip.

**Memory footprint:** 8192 × 4096 × 4 bytes = **128 MB** (RGBA8, uncompressed). All mip levels: ~256 MB (sum of geometric series). Within the 256 MB low-tier budget, barely.

**Pop-in behavior:** Mip levels change at zoom boundaries. A zoom level crossing the mip transition causes a visible resolution jump. Solution: blend between mip levels.

**Planet-scale coverage:** An 8192 × 4096 equirectangular texture at 1-meter texel resolution maps to ~439,264 km circumference across 8192 texels → 53.6 km per texel. At this resolution, surface detail is 53.6 meters per texel. This is acceptable for orbital and planetary approach views, but NOT sufficient for surface-level detail.

**Verdict:** A viable fallback for S2/S3 transition views, but cannot replace procedural generation for surface-level detail.

#### D) Hybrid: Procedural Base + Detailed Patches

Use procedural generation as the base terrain texture (approach A), and layer detailed texture patches for cities, landmarks, and regions of interest. The patches are small (256 m × 256 m), compressed, and streamed like a tile system but at city scale, not planet scale.

**Memory footprint:** Base: zero. Patches: ~50 patches × 256 KB compressed = ~12 MB (within budget).

**Streaming cost:** Same as approach B, but with 50 patches instead of 938 billion tiles.

**Pop-in risk:** Low. Patches are larger (256 m) so they cover more area. Transition blending between patch edges avoids pop-in.

**Compatibility:** Works with any GPU. The procedural base has no compatibility issues. Patches use the same texture compression as approach B.

**Verdict:** Recommended approach. Procedural for the base, patches for areas of interest. This matches the current chunking philosophy from CITY-PERF-R003.

### 1.6 Wrapping and Edge Handling

When the camera pans past a planet's edge, the terrain must seamlessly wrap. This is a spherical coordinate problem:

```typescript
// Convert screen-space UV to planet surface position
function uvToSurfacePoint(uv: Vec2, radius: number): Vec3 {
  const theta = uv.x * 2 * Math.PI - Math.PI; // longitude: -π to π
  const phi = (0.5 - uv.y) * Math.PI;         // latitude: -π/2 to π/2
  return new Vec3(
    radius * Math.cos(phi) * Math.cos(theta),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.sin(theta)
  );
}

// Wrap UV coordinates at planet edges
function wrapUV(uv: Vec2): Vec2 {
  let u = uv.x;
  if (u < 0) u += 1;
  if (u > 1) u -= 1;
  return new Vec2(u, uv.y);
}
```

For the procedural approach, this is trivial: the procedural shader uses modular arithmetic on the longitude. For the tile-based approach, edges must connect correctly — tile at longitude 359.5° must blend with tile at longitude 0.5°.

### 1.7 Texture Compression Comparison

| Format | Compression Ratio | GPU Support | Browser Support | Notes |
|---|---|---|---|---|
| BC7 (BC7_DXT7) | ~4:1 | RTX 2000+, AMD GCN+ | WebGPU only | Best quality/size ratio. Preferred for desktop. |
| ASTC 6×6 | ~4:1 | All modern GPUs | WebGPU, WebXR | Flexible block sizes. Better for mobile. |
| ETC2 | ~4:1 | All GPUs (OpenGL ES 3.1) | WebGL2 only | Universal fallback. Lower quality than BC7. |
| RGBA8 (uncompressed) | 1:1 | All GPUs | All | Reference quality. 256 MB for a 4K×2K texture. |

**TODO:** Confirm WebGPU BC7 support in Three.js `meshopt` decoder path. Test ASTC on Safari. Define the fallback chain: BC7 → ASTC → ETC2 → RGBA8 dithered.

### 1.8 TODO Items

- [ ] Measure actual procedural texture generation time on Intel UHD 630 (fragment shader with 8-octave fractal noise)
- [ ] Benchmark WebGPU BC7 vs ASTC vs ETC2 on reference devices (integrated, mid-range, desktop)
- [ ] Determine the LOD boundaries between S2/S3/S4 for texture streaming transitions
- [ ] Prototype the wrapping shader for planet-edge seamless continuation

---

## 2. Draw Call Batching at Scale

### 2.1 The Problem

A city with 10,000 buildings at city scale (CITY-WORLD scope) means each building has potentially different vertex positions. GPU draw calls are limited — and each unique material or geometry combination is a separate draw call. The `CITY-PERF` spec enforces 300 draw calls at CI budgets, but the 7-scale model requires us to reason about draw calls across scales.

### 2.2 Draw Call Limits on Target GPUs

| GPU | Approx. Max Draw Calls/Frame | Practical Limit | Notes |
|---|---|---|---|
| RTX 3060 (desktop) | ~100,000 (driver-dependent) | 5,000–10,000 | Limited by CPU submission overhead, not GPU |
| Intel Iris Xe (laptop) | ~50,000 | 2,000–4,000 | Driver overhead significant |
| Intel UHD 630 (integrated) | ~30,000 | 500–2,000 | CPU bottleneck; limited by command buffer size |
| Adreno 610 (mobile) | ~20,000 | 300–800 | Very high per-call overhead |
| Mali-G57 (mobile) | ~25,000 | 400–1,000 | Similar constraints |

**Key insight:** The theoretical GPU draw call limit is not the constraint — the **CPU submission overhead** is. Each draw call requires a `glDrawElements` or `webGPURenderPipeline.draw()` call from the CPU, which involves state changes, bind group updates, and command buffer encoding. On integrated graphics, the CPU can sustain only ~2,000–5,000 draw calls per frame before the CPU itself becomes the bottleneck.

### 2.3 InstancedMesh Capabilities

Three.js `InstancedMesh` handles instances with different positions, rotations, scales, and per-instance colors:

```typescript
// Each instance has its own 4×4 transform matrix
const mesh = new InstancedMesh(geometry, material, count);
const matrix = new Matrix4();

for (let i = 0; i < count; i++) {
  matrix.makeTranslation(x, y, z);
  matrix.multiply(makeRotation(rx, ry, rz));
  matrix.multiply(makeScale(sx, sy, sz));
  mesh.setMatrixAt(i, matrix);
  mesh.setColorAt(i, color); // per-instance color (baked AO, health)
}
mesh.instanceMatrix.needsUpdate = true;
mesh.instanceColor?.needsUpdate = true;
```

**Limits:**
- Maximum instance count: GPU-dependent, but Three.js caps at ~65,535 instances per InstancedMesh (limited by `Uint16IndexBuffer`). Use multiple InstancedMesh objects for larger counts.
- Performance degrades noticeably after ~10,000 instances per mesh due to per-instance transform updates.
- Different transforms require updating the instance matrix buffer every frame for animated instances (vehicles, characters). Static instances only update on change.

### 2.4 Batching Strategies

#### A) Material-Based Batching

Group buildings by material class (residential, commercial, industrial) and by LOD level, then use one InstancedMesh per group.

```
Material: Residential, LOD 0 → InstancedMesh (500 instances) → 1 draw call
Material: Residential, LOD 1 → InstancedMesh (2000 instances) → 1 draw call
Material: Commercial, LOD 0 → InstancedMesh (300 instances) → 1 draw call
Material: Commercial, LOD 1 → InstancedMesh (1200 instances) → 1 draw call
Material: Industrial, LOD 0 → InstancedMesh (200 instances) → 1 draw call
Material: Industrial, LOD 1 → InstancedMesh (800 instances) → 1 draw call
─────────────────────────────────────────────────────────────────
Total: 6 draw calls for 5,000 buildings
```

**Draw call count:** Number of (material, LOD) pairs. With 3 material classes and 3 LOD levels: **9 draw calls** for 10,000 buildings.

**Pros:** Simple, matches existing Three.js batched mesh architecture. Low CPU overhead.

**Cons:** Each InstancedMesh is a separate draw call. If we have many material classes (e.g., 20 building families from CITY-KIT), the draw call count grows.

**Verdict:** Works for the city scale with ~15–20 material classes. Draw calls stay at ~45–60, well within the 300 budget.

#### B) Atlas-Based Batching

Create a single material atlas that packs all building materials into one texture (one large texture with swatches for each material class). Use a single InstancedMesh with per-instance material IDs, and a custom shader that looks up the material properties by ID.

```glsl
// Custom shader: one pass for all materials
uniform sampler2D materialAtlas;  // 4096×4096 atlas with all materials
uniform float materialId;          // per-instance material ID

void main() {
  vec4 sample = texture(materialAtlas, vec2(
    mod(materialId, atlasWidth) / atlasWidth,
    floor(materialId / atlasWidth) / atlasHeight
  ));
  vec3 color = sample.rgb;
  float roughness = sample.g;
  float metalness = sample.b;
  // ... rest of shading
}
```

**Draw call count:** **1 draw call per LOD level** (3 LODs → 3 draw calls) regardless of material count.

**Pros:** Minimum draw calls. One draw call per LOD.

**Cons:** Requires a custom shader (not node materials from `CITY-RENDER-R001.2`). The `nodeMaterialsOnly` ESLint rule currently refuses `ShaderMaterial`. A new ESLint exception would be needed. Material atlas size: for 100 material classes at 256 × 256 each → 2560 × 2560 → ~26 MB (RGBA8).

**Compatibility:** Custom shaders break the node material pattern. The shader must compile to both WGSL (WebGPU) and GLSL (WebGL2) — a significant maintenance burden.

**Verdict:** Powerful but architecturally expensive. Consider as an optimization if material-based batching exceeds draw call budgets at scale.

#### C) Custom Shader with Material ID Uniforms

Write a single shader that handles all building types with material ID uniforms. Each building passes its material ID as an instance attribute.

```typescript
// Instance attribute: materialID
geometry.setAttribute('materialID', new InstancedBufferAttribute(
  new Float32Array(buildingCount), 1
));

const material = new MeshStandardNodeMaterial({
  attributes: { materialID: { value: 0.0 } },
  // Shader override to branch on materialID
});
```

**Draw call count:** **1 draw call** for all buildings (all LODs combined, using per-instance LOD selection).

**Pros:** Minimal draw calls. Single material.

**Cons:** The shader must branch on material ID, which can cause GPU warp divergence. Node materials cannot easily be parameterized by instance attribute — this approach requires custom shader code, which conflicts with `CITY-RENDER-R001.2`.

**Verdict:** Not recommended until the node material system supports per-instance parameterization. Currently blocked by the node-materials-only constraint.

### 2.5 Draw Call Budget Allocation Across Scales

| Scale | Object Type | Estimated Draw Calls | Allocation |
|---|---|---|---|
| S0: Galaxy | Stars (particles) | 0 (particle system) | 0 (from `CITY-PERF-R008`: 0 triangles for galaxy) |
| S1: Solar System | Planets (sphere meshes) | 5–10 | < 20 |
| S2: Planet Approach | Procedural sphere + atmosphere | 3–5 | < 10 |
| S3: Planet Surface | Terrain (1 mesh) | 1 (terrain) + buildings (batched) | < 200 (shared with city) |
| S4: City Scale | Buildings (instanced) + vehicles + characters | 50–100 | 300 (full budget) |
| S5: Interior | Rooms, furniture, objects | 50–100 | 500 (from prompt spec) |
| S6: Room Detail | Close-up objects | 20–50 | 500 (from prompt spec) |

### 2.6 TODO Items

- [ ] Confirm the `nodeMaterialsOnly` ESLint rule text and whether exceptions are possible
- [ ] Benchmark Three.js `InstancedMesh` with 10,000 instances on Intel UHD 630
- [ ] Measure draw call CPU overhead per instance count (100, 1000, 10000, 65535)
- [ ] Determine how many material classes the CITY-KIT asset pack actually produces

---

## 3. Camera Zoom Speed and Smooth Transitions

### 3.1 The Problem

A player can zoom from galaxy view (100,000 light-years) to room detail (5 mm) — a **22-order-of-magnitude** zoom in a single action. The camera must:

- Interpolate smoothly through all 7 scales (S0 → S1 → S2 → S3 → S4 → S5 → S6)
- NOT skip scales (the player must see solar system, planet, city along the way)
- NOT take forever (should complete in < 5 seconds)
- Maintain frame rate throughout (≤ 16.7 ms on reference, ≤ 33.3 ms on low-tier)

### 3.2 Scale Transition Boundaries

Based on the scale ladder from `CITY-MULTISCALE-R001`:

| Transition | Camera Distance Threshold | What Changes |
|---|---|---|
| S0 → S1 | < 1000 ly | Stars → visible planets, orbital lines appear |
| S1 → S2 | < 10 AU | Planets → visible discs, sun visible |
| S2 → S3 | < 100,000 km | Sphere → surface visible, atmosphere rendering activates |
| S3 → S4 | < 500 km | Surface mesh → city chunks stream in |
| S4 → S5 | < 50 m | Street → building interior loads |
| S5 → S6 | < 3 m | Interior → close-up objects visible |

Each transition requires:
- A new rendering context (particles → meshes → terrain → chunks → interior)
- A coordinate system conversion (km → AU → km → m → cm → mm)
- A new object hierarchy (galaxy clusters → planets → terrain → buildings → rooms → objects)
- A new simulation tick rate (1/min → 1/10s → 1/s → 1/s → 0.1/s → 0.1/s)

### 3.3 Zoom Curve Design

A linear zoom (constant speed across all scales) would take too long at high scales (galaxy view covers millions of light-years) and too fast at low scales (5 mm movement is imperceptible). A **logarithmic zoom curve** works better:

```typescript
// Logarithmic zoom: constant perceived speed across scales
function zoomPosition(currentZoom: number, targetZoom: number, t: number): number {
  // t: progress from 0 to 1
  const logCurrent = Math.log(currentZoom);
  const logTarget = Math.log(targetZoom);
  const logZoom = logCurrent + t * (logTarget - logCurrent);
  return Math.exp(logZoom);
}
```

This ensures that zooming from 1,000,000 ly to 1 m takes the same *perceived* time at every scale, and the total time is dominated by the transition between adjacent scales.

### 3.4 Transition Speed Comparison

| Approach | Transition Time (S0→S6) | Smoothness | Notes |
|---|---|---|---|
| A: Pre-computed path | ~3–4 s | High | Fixed path, can pre-bake LOD transitions. No player control. |
| B: Dynamic path | ~2–6 s (player-dependent) | Medium | Camera zooms toward target. Scale transitions happen automatically based on distance. |
| C: Manual with hints | 5–10 s (player-dependent) | High | Player controls zoom, but camera handles scale transitions automatically. |

**Approach A (Pre-computed):** Best for automated transitions (click a planet to zoom to its surface). Path is defined in advance, LOD transitions happen at predetermined positions along the path. Fastest and most controllable.

**Approach B (Dynamic):** Camera zooms toward the clicked target, automatically triggering scale transitions when distance thresholds are crossed. Requires detecting which scale a target belongs to and adjusting the zoom destination accordingly. More flexible but harder to get right.

**Approach C (Manual):** Player uses scroll wheel or pinch gesture. Camera automatically handles scale transitions (pausing briefly at each boundary for the player to see the intermediate scale). Gives player full control but risks skipping scales if the zoom is too fast.

### 3.5 Coordinate System Conversion

At each scale boundary, the coordinate system changes. The conversion must be seamless (no visible jump):

```typescript
// Example: S3 → S4 (surface to city)
// S3: lat/lon on sphere, altitude in meters
// S4: Cartesian (x, y, z) in meters, origin = city center

function surfaceToCity(lat: number, lon: number, alt: number, cityOrigin: Vec3, planetRadius: number): Vec3 {
  // Convert lat/lon to 3D position on sphere
  const surfacePos = latLonToSphere(lat, lon, planetRadius);
  // Compute offset from city origin in tangent plane
  const dx = (lon - cityOrigin.lon) * cosine(lat) * planetRadius * DEG_TO_RAD;
  const dy = alt;
  const dz = (lat - cityOrigin.lat) * planetRadius * DEG_TO_RAD;
  // Rotate into city's local frame
  return tangentToWorld(dx, dy, dz, cityOrigin);
}
```

The key challenge: the camera must continue moving smoothly through the coordinate boundary. If the camera is at lat/lon (37.7749, -122.4194) approaching San Francisco, the city coordinate system's origin is at the same lat/lon, and the transition is a simple offset of zero — invisible. But the terrain mesh (S3) must hand off to the chunk system (S4) without visible discontinuity.

### 3.6 Intermediate Rendering During Zoom

During the zoom from S2 (planet sphere) to S3 (surface), the planet transitions from a simple sphere mesh (S2 uses a procedural shader for atmospheric scattering) to a full terrain mesh with chunks (S3). The transition must render the sphere first, then seamlessly replace it with the terrain:

```typescript
// Pseudo-code for scale transition
function onScaleTransition(from: Scale, to: Scale, progress: number) {
  if (from === 'S2' && to === 'S3') {
    // Fade out the atmospheric sphere, fade in the terrain
    sphere.material.opacity = 1 - progress;
    terrainMesh.visible = progress > 0.1;
    terrainMesh.material.opacity = clamp(progress * 2 - 0.2, 0, 1);
  }
  // ... other transitions
}
```

### 3.7 TODO Items

- [ ] Define exact zoom threshold distances for each scale boundary (S0→S1, S1→S2, etc.)
- [ ] Measure the visual impact of zoom speed: at what zoom rate do scale transitions feel jarring?
- [ ] Determine whether a single camera object can span all scales, or whether separate cameras are needed per scale (with cross-fading during transitions)
- [ ] Prototype the logarithmic zoom curve and measure actual transition times on integrated graphics

---

## 4. Shadow Rendering at Multiple Scales

### 4.1 The Problem

Shadows require depth buffer passes (shadow maps) and are one of the most expensive rendering operations. At planet scale, a shadow map would need to be 439,264,000 pixels (1-meter resolution × planet circumference). At city scale, the existing `CITY-PERF-R010.2` already specifies cascaded shadow maps (CSM) with 2 cascades of 1024 px reaching 150 m at tier `medium`, and 3 cascades of 2048 px reaching 400 m at tier `high`.

The question is: **what shadows do we need at each scale, and how do we afford them within the 1.2 ms shadow pass budget on integrated graphics?**

### 4.2 Shadow Map Resolution Requirements

| Scale | Shadow Relevance | Required Resolution | Shadow Type |
|---|---|---|---|
| S0: Galaxy | No shadows needed | N/A | None |
| S1: Solar System | Ambient glow, no directional light | N/A | None (or baked) |
| S2: Planet Approach | Sun shadow on atmosphere (limb darkening) | 256 × 256 px | Shadow atlas (baked) |
| S3: Planet Surface | Stars cast no shadows (point source at infinity) | N/A | None (baked AO only) |
| S4: City Scale | Sun → buildings, vehicles, characters | 2048 px × 3 cascades | CSM (`CITY-PERF-R010.2`) |
| S5: Interior | Interior lights → furniture | 512 px × 2 cascades | Soft shadows (SSAO + baked) |
| S6: Room Detail | Lamp → bookshelf | 512 px × 1 | Screen-space shadows |

### 4.3 Shadow Rendering Strategies

#### A) Baked Shadows at Low Zoom

At scales S0–S3 (galaxy through planetary surface), use baked shadows only:

- **S0/S1:** No shadows. Stars are point sources at infinity. The solar system is lit by ambient glow.
- **S2:** Atmosphere uses a baked shadow map (256 × 256 px) of the planet's terminator (the day/night boundary). This is a pre-computed texture on the atmospheric sphere.
- **S3:** The terrain uses baked vertex AO from `CITY-KIT-R006`. No dynamic shadows at planet scale.

**Cost:** 0 dynamic shadow passes. Shadow is baked into vertex colors and the atmospheric sphere texture.

#### B) Cascaded Shadow Maps at City Scale

At S4, use the existing CSM from `CITY-PERF-R010.2`:

| Tier | Cascades | Resolution | Far Distance | Shadow Map Size (total) |
|---|---|---|---|---|
| `low` | 0 | N/A | N/A | 0 |
| `medium` | 2 | 1024 × 1024 | 150 m | 2 MB (depth only, 1 byte/pixel) |
| `high` | 3 | 2048 × 2048 | 400 m | 12 MB (3 × 4 MB) |

At `high` tier, 3 cascades of 2048 × 2048 = **12 MB of depth buffer**, and the render pass time is approximately 1.2 ms on integrated graphics (matching the CITY-PERF-R010.1 budget).

**Cost:** 3 full-screen depth passes (one per cascade) per frame. Each pass renders the shadow-casting scene from the light's perspective. On integrated graphics, this is the single most expensive pass.

#### C) Screen-Space Shadows at High Zoom

At S5–S6, use screen-space techniques:

- **S5 (Interior):** Screen-space ambient occlusion (SSAO) for contact shadows. No full shadow maps needed. Interior lights are dim, and baked AO covers most of the shading.
- **S6 (Room Detail):** Screen-space shadows (SSS) from nearby light sources. Resolution is tied to the screen buffer size, so a 1920 × 1080 screen gives 1920 × 1080 shadow samples.

**Cost:** SSAO at 1920 × 1080: ~1.5 ms on integrated graphics. SSS at the same resolution: ~2 ms. These costs must be squeezed into the 0.5 ms "post" pass budget, meaning they can only run on `high` tier on desktop GPUs, not on integrated graphics.

### 4.4 Shadow Performance Breakdown

| Shadow Type | GPU Pass Cost (integrated) | GPU Pass Cost (desktop) | Compatible with Budget? |
|---|---|---|---|
| None (baked only) | 0 ms | 0 ms | Always |
| Baked terminator (S2) | 0 ms (pre-computed) | 0 ms (pre-computed) | Always |
| 2 CSM cascades @ 1024 (S4, medium) | ~0.7 ms | ~0.3 ms | ✅ Within 1.2 ms budget |
| 3 CSM cascades @ 2048 (S4, high) | ~1.2 ms | ~0.5 ms | ⚠️ At budget limit |
| SSAO (S5) | ~1.5 ms | ~0.4 ms | ❌ Exceeds 0.5 ms post budget |
| SSS (S6) | ~2.0 ms | ~0.6 ms | ❌ Exceeds 0.5 ms post budget |

### 4.5 Light Source Behavior

The sun (a single directional light) moves at a constant rate following the light cycle from `CITY-RENDER-R002.2`. Its elevation is `70 * sin(2 * PI * (minuteOfDay - 360) / 1440)`. The shadow direction and length change predictably.

For interior lights (S5/S6), point lights are clustered. At `high` tier on WebGPU, the tiled lighting system from `CITY-RENDER-R002.5` handles up to 1024 lights. On WebGL2 and integrated graphics, only the 8 nearest lights cast shadows (or use emissive heads + projected decals for the rest).

### 4.6 TODO Items

- [ ] Measure actual CSM render pass time on integrated graphics at 1024 vs 2048 resolution
- [ ] Determine whether SSAO can be reduced to fit the 0.5 ms post budget (half-resolution pass?)
- [ ] Decide: should S3 (planet surface) ever have dynamic shadows? (Probably not — sun is a point source at infinity, terrain is too coarse for meaningful shadows)
- [ ] Confirm the shadow pass budget (1.2 ms) includes all 3 cascade passes or just the depth-only pass

---

## 5. Post-Processing at Performance Budget

### 5.1 The Problem

The existing `CITY-PERF-R010.1` allocates **0.5 ms** for the "post" pass. On integrated graphics at 1920 × 1080, that is 480 frames for post-processing — but no single post-processing effect should approach that budget. The city spec references OVERSTORY-DESIGN-R012.1–R012.9, which includes bloom, SSAO, HDR, fog, tone mapping, and image-based lighting.

Each post-processing effect is a full-screen render pass. The question is: **how many passes can we afford, and which ones?**

### 5.2 Post-Processing Pass Costs

| Pass | Integrated (ms) | Desktop (ms) | Purpose |
|---|---|---|---|
| Bloom (Gaussian blur, 5 iterations) | ~2.5 | ~0.5 | Glow for emissive objects |
| SSAO (ambient occlusion) | ~1.5 | ~0.4 | Contact shadows, depth perception |
| HDR tone mapping (Reinhard/ACES) | ~0.1 | ~0.02 | Map HDR to LDR |
| Fog (exponential) | ~0.05 | ~0.01 | Atmospheric depth |
| Image-based lighting (IBL) environment map | ~0.3 | ~0.1 | Reflected light from environment |
| Color correction (LUT) | ~0.1 | ~0.02 | Cinematic color grade |
| Vignette + film grain | ~0.05 | ~0.01 | Aesthetic |

### 5.3 Post-Processing Strategies

#### A) Fixed Post-Processing Chain

Always apply 4 passes: bloom, tone mapping, fog, IBL. Skip SSAO entirely.

| Pass | Cost (integrated) | Cost (desktop) |
|---|---|---|
| Bloom (3 iterations) | ~1.5 ms | ~0.3 ms |
| Tone mapping | ~0.1 ms | ~0.02 ms |
| Fog | ~0.05 ms | ~0.01 ms |
| IBL environment map | ~0.3 ms | ~0.1 ms |
| **Total** | **~1.95 ms** | **~0.43 ms** |

**Verdict:** Exceeds the 0.5 ms post budget on integrated graphics by ~1.5×. On desktop, fits within budget.

#### B) Tiered Post-Processing

| Tier | Passes | Total Cost (integrated) | Total Cost (desktop) |
|---|---|---|---|
| `low` | Tone mapping, fog | ~0.15 ms | ~0.03 ms |
| `medium` | Tone mapping, fog, bloom (3 iter) | ~1.65 ms | ~0.33 ms |
| `high` | All 6 passes | ~4.1 ms | ~0.66 ms |

**Verdict:** Tier `low` fits easily on all devices. Tier `medium` exceeds budget on integrated but fits on desktop. Tier `high` exceeds budget on all devices.

#### C) Dynamic Post-Processing

Start with the full chain (tier `high` behavior). If the measured p50 GPU frame time exceeds 8.3 ms, disable SSAO and reduce bloom iterations dynamically:

```typescript
// Dynamic post-processing tier
function adjustPostProcessingTier(frameTime: number): PostTier {
  if (frameTime > 12) return 'minimal';  // tone + fog only
  if (frameTime > 8) return 'low';       // tone + fog + bloom (2 iter)
  if (frameTime > 5) return 'medium';    // tone + fog + bloom (3 iter) + IBL
  return 'high';                          // all passes
}
```

**Verdict:** Best balance of quality and performance. However, dynamically adding/removing post-processing passes introduces visual artifacts (bloom suddenly appearing/disappearing). Cross-fade between tiers over 500 ms to hide the transition.

### 5.4 Post-Processing at Half Resolution

Render post-processing at half the screen resolution (960 × 540 for a 1920 × 1080 target) and upsample. This cuts the cost by approximately 4×:

| Pass | Full Res (integrated) | Half Res (integrated) | Visual Quality Impact |
|---|---|---|---|
| Bloom (5 iter) | ~2.5 ms | ~0.6 ms | Slightly softer bloom |
| SSAO | ~1.5 ms | ~0.35 ms | Noticeable banding |
| IBL | ~0.3 ms | ~0.07 ms | Negligible |

**Verdict:** A viable optimization for integrated graphics. The visual impact of half-res bloom is minimal (bloom is inherently soft). SSAO at half resolution shows banding — avoid for SSAO, acceptable for bloom.

### 5.5 Bloom Cost Scaling

Bloom cost scales with the number of emissive objects because each emissive object must be rendered to a bright-pass buffer before blur. The bright-pass buffer is a full-screen render pass regardless of emissive object count (we scan every pixel to find bright values). However, more emissive objects mean:

- More pixels in the bright pass (more work)
- Higher bloom intensity (more blur iterations needed)

**Empirical rule:** Bloom cost is roughly constant for 0–100 emissive objects, then increases by ~5% per additional 100 objects. At 1000+ emissive objects, bloom cost on integrated graphics can double.

### 5.6 TODO Items

- [ ] Measure actual post-processing pass costs on integrated vs desktop GPUs
- [ ] Determine whether deferred rendering (available on WebGPU but not WebGL2) can reduce post-processing overhead by eliminating full-screen depth reads
- [ ] Benchmark half-resolution post-processing vs full resolution at each pass
- [ ] Define the visual quality threshold for each tier (what "looks good" at each level?)
- [ ] Confirm the interaction between SSAO and the `CITY-PERF-R006` constraint that "no SSAO pass exists" (this may need to be updated if SSAO becomes a requirement for high-tier)

---

## 6. Water and Atmospheric Rendering

### 6.1 The Problem

Gas giants have thick atmospheres (H₂/He) that need to be rendered. Terrestrial planets have oceans, clouds, and weather. Ice planets have glaciers and frozen surfaces. Each planet type requires different rendering techniques:

- Atmospheric scattering (Rayleigh, Mie)
- Ocean surfaces (reflection, refraction, waves)
- Cloud layers (volumetric clouds)
- Atmospheric pressure zones (on gas giants)
- Storm systems (especially on gas giants)

At planet scale, volumetric rendering (ray marching through 3D texture volumes) is prohibitively expensive. All techniques must work within the 8.3 ms frame budget on integrated graphics.

### 6.2 Atmospheric Scattering

#### A) Shader-Based Atmosphere (Recommended)

Compute atmospheric scattering in a full-screen or sphere shader, not as a 3D volumetric object. The atmosphere is a slightly larger sphere than the planet, rendered with a custom fragment shader:

```glsl
// Simplified atmospheric scattering (single pass)
uniform vec3 sunDirection;
uniform float turbidity;
uniform float dayFactor; // 0 = night, 1 = day

void main() {
  vec3 viewDir = normalize(cameraPosition - worldPosition);
  float sunDot = dot(normalize(worldPosition), sunDirection);

  // Rayleigh scattering (blue sky)
  float rayleigh = pow(1.0 - sunDot, 3.0) * 0.5;
  rayleigh *= mix(0.0, 1.0, dayFactor);

  // Mie scattering (white haze near sun)
  float mie = pow(max(0.0, sunDot), 8.0) * turbidity * 0.3;

  // Atmospheric rim lighting (sunset colors)
  float rim = 1.0 - abs(dot(viewDir, normalize(worldPosition)));
  rim = pow(rim, 3.0);

  vec3 color = mix(vec3(0.05, 0.1, 0.4), vec3(0.9, 0.7, 0.4), rim * dayFactor);
  color += vec3(0.3, 0.5, 0.9) * rayleigh;
  color += vec3(0.9, 0.9, 0.8) * mie;

  gl_FragColor = vec4(color, 0.6); // Partially transparent
}
```

**Cost:** One additional sphere mesh rendered behind the terrain. The fragment shader is lightweight: ~0.3 ms on integrated graphics for a sphere with ~10,000 triangles.

**Compatibility:** Works on any GPU. No special extensions. Compatible with node materials if written as a `ShaderMaterial` with proper WGSL/GLSL variants.

#### B) Sphere-Based Atmospheric Rendering (Alternative)

Render the atmosphere as a sphere with a procedural texture (equirectangular or cube map) that encodes atmospheric density, scattering, and color. The sphere is rendered with alpha blending and depth write disabled.

**Cost:** One sphere + one texture lookup per fragment. ~0.2 ms on integrated graphics.

**Limitation:** Cannot represent dynamic effects (weather, storms, day/night transition) as naturally as the shader approach. Texture must be baked or updated via texture uploads (expensive).

#### C) Hybrid (Shader for base + texture for detail)

Use the shader from A for the base atmosphere, and overlay a texture sphere for clouds, storms, and pressure zones.

### 6.3 Ocean Rendering

The ocean is a single sphere slightly smaller than the planet. Waves are computed on the GPU using Gerstner wave components (already defined in `CITY-RENDER-R002.4`).

```
// From CITY-RENDER-R002.4: four Gerstner components
WAVES = [
  { dirDeg: 20,  wavelengthM: 60,  amplitudeM: 0.45,  speedMps: 9.7  },
  { dirDeg: 75,  wavelengthM: 31,  amplitudeM: 0.22,  speedMps: 7.0  },
  { dirDeg: 140, wavelengthM: 17,  amplitudeM: 0.11,  speedMps: 5.2  },
  { dirDeg: 230, wavelengthM: 9,   amplitudeM: 0.05,  speedMps: 3.7  },
];
```

At planet scale, these Gerstner waves must be adapted to the spherical coordinate system. The wavelengths (9–60 m) are small relative to the planet circumference (439,264 km for Jupiter), so the wave effect is only visible at close zoom levels. At orbital view, the ocean surface is a smooth sphere.

**Ocean rendering technique:**
1. A sphere geometry at ocean radius with enough vertices for wave displacement (at least 512 × 256 segments for visible wave detail).
2. A custom node material that evaluates Gerstner waves in the vertex shader (displacing vertices along the wave direction).
3. A fragment shader that computes water color (shallow/deep blend), foam (depth-based), and reflection (sky environment map).

**Cost:** One sphere mesh. At 512 × 256 segments = 131,072 vertices. ~0.4 ms on integrated graphics.

### 6.4 Cloud Layers

Clouds are rendered as a sphere slightly larger than the atmosphere. A procedural noise texture is applied, with animated noise for cloud drift.

**Technique:**
1. A sphere at 0.5% larger radius than the planet surface.
2. A fragment shader that uses 3D simplex noise evaluated at the sphere's surface position.
3. Noise is time-animated for cloud drift.
4. Cloud density and color vary by latitude (more clouds at the equator, ice caps at poles).
5. Sun illumination: clouds are lit from above (sun direction).

```glsl
// Procedural cloud shader (simplified)
uniform float time;
uniform vec3 sunDirection;
uniform float cloudDensity;

void main() {
  vec3 pos = normalize(worldPosition) * 4.0; // Scale for noise
  float n = snoise3d(pos + time * 0.01);      // Drift
  n = smoothstep(-0.2, 0.5, n);               // Cloud edge
  float sunDot = dot(normalize(worldPosition), sunDirection);
  float light = mix(0.2, 1.0, sunDot);
  vec3 color = mix(vec3(0.3, 0.3, 0.4), vec3(1.0), light);
  float alpha = n * cloudDensity;
  gl_FragColor = vec4(color, alpha * 0.8);
}
```

**Cost:** One sphere mesh. Same vertex count as atmosphere sphere. ~0.2 ms on integrated graphics.

### 6.5 Atmospheric Pressure Zones (Gas Giants)

Gas giants have banded atmospheres due to rapid rotation and internal convection. Render these as color-coded layers on the atmosphere sphere:

**Technique:** Use a sine wave modulated by latitude, with per-band color variation:

```glsl
// Gas giant atmospheric bands
float latitude = asin(normalize(worldPosition).y);
float band = sin(latitude * 20.0 + time * 0.001);
band = smoothstep(-0.3, 0.3, band);
vec3 color = mix(bandColor1, bandColor2, band);
```

**Cost:** No additional rendering cost — this is computed in the atmosphere shader.

### 6.6 Storm Systems

Storms on gas giants (like the Great Red Spot) are rendered as persistent anomalies in the atmospheric bands.

**Technique: Particle-based (not volumetric)**

```
Storm = One persistent "blob" in the atmosphere shader.
- Defined by a position (lat/lon), radius, and lifetime.
- Rendered as a noise perturbation in the atmosphere fragment shader.
- The perturbation has a warm color (reddish) and higher density.
- Storm moves with the atmospheric wind (longitudinal drift).
```

Atmospheric storm particle:

```glsl
// Storm perturbation in the atmosphere shader
uniform vec3 stormCenter;  // Normalized 3D position
uniform float stormRadius;
uniform float stormIntensity;

void applyStorm(vec3 worldPos) {
  float dist = distance(normalize(worldPos), normalize(stormCenter));
  float stormEffect = smoothstep(stormRadius, 0.0, dist) * stormIntensity;
  // Add noise perturbation
  float noise = snoise3d(worldPos * 10.0 + time * 0.01) * stormEffect;
  // Warm color shift
  color += vec3(0.3, 0.1, 0.0) * noise;
}
```

**Cost:** No additional draw call. Computed in the existing atmosphere fragment shader. ~0 ms additional cost.

### 6.7 Rendering Cost Summary

| Effect | Meshes | Shader Complexity | Integrated Cost | Desktop Cost |
|---|---|---|---|---|
| Atmosphere (shader) | 1 sphere | Medium | ~0.3 ms | ~0.05 ms |
| Atmosphere (texture) | 1 sphere | Low | ~0.2 ms | ~0.03 ms |
| Clouds (sphere) | 1 sphere | Low | ~0.2 ms | ~0.03 ms |
| Ocean (Gerstner waves) | 1 sphere | Medium | ~0.4 ms | ~0.1 ms |
| Pressure bands | 0 (in atmosphere shader) | Low | 0 ms | 0 ms |
| Storms (perturbation) | 0 (in atmosphere shader) | Low | 0 ms | 0 ms |
| **Total (all effects)** | **3 spheres** | **Medium** | **~0.9 ms** | **~0.18 ms** |

All atmospheric rendering fits comfortably within the 0.3 ms "skyFog" pass budget on desktop, but approaches it on integrated graphics. The solution: only render atmosphere on scales where it is visible (S2/S3), and use a simplified version (texture-based) on low-tier devices.

### 6.8 TODO Items

- [ ] Determine whether the atmosphere sphere can share the vertex buffer with the terrain sphere (merged geometry)
- [ ] Measure Gerstner wave computation cost at different sphere resolutions (256, 512, 1024 segments)
- [ ] Prototype the atmospheric scattering shader and test color accuracy on different displays
- [ ] Decide whether clouds are a separate sphere or baked into the atmosphere shader

---

## 7. The "What's on Screen?" Problem

### 7.1 The Problem

At any given frame, the GPU needs to know what objects are visible (frustum culling), what objects are occluded (occlusion culling), and what objects are at each LOD level. At city scale (10,000 buildings), this is manageable. At planet scale (439,000 km circumference), we cannot iterate over all objects.

The `CITY-PERF-R003` chunk system already handles frustum culling at city scale (256 m chunks, load radius based on camera distance). The question is: **how do we scale this to planet scale?**

### 7.2 Frustum Culling at Planet Scale

#### A) Bounding Sphere (Planet-Scale — Recommended)

The planet is one bounding sphere. If the camera is within range (distance < threshold), render the planet. If not, don't.

```typescript
// Planet frustum culling: one bounding sphere
function isPlanetVisible(camera: Camera, planetRadius: number, cameraDistance: number): boolean {
  // If camera is closer than N planet radii, the planet is visible
  return cameraDistance < N * planetRadius;
}
```

At S2 (planet approach), the entire planet is a single bounding sphere. The frustum always contains it (the planet fills the screen). The only culling decision is: **render or don't render the atmosphere sphere** (visible when the planet is near the screen edge).

At S3 (surface), the planet is divided into visible chunks. Use the existing chunk system from `CITY-PERF-R003`:

```typescript
// City-scale chunk culling (existing from CITY-PERF-R003)
function updateChunks(camera: Camera) {
  const radius = chunkLoadRadius[tier];
  const cameraChunk = worldToChunk(camera.position);

  for (let dx = -radius; dx <= radius; dx++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const cx = cameraChunk.x + dx;
      const cz = cameraChunk.z + dz;
      if (!chunkCache.has(cx, cz)) {
        genQueue.request(cx, cz);
      }
    }
  }
  // Unload chunks beyond radius + 1
}
```

**Cost:** O(1) for planet-level culling (one bounding sphere test). O(N) for chunk culling, where N = (2 × radius + 1)² = at most 49 chunks at `high` tier.

#### B) Grid at City Scale (Existing — No Change Needed)

The city is already divided into a grid of 256 m chunks. The chunk culling from `CITY-PERF-R003` is efficient enough. At `high` tier, 49 chunks are checked per frame. This is negligible CPU cost.

**TODO:** Consider a spatial index (BVH, uniform grid) for buildings within a chunk. Currently, all buildings in a chunk are rendered. A BVH could cull individual buildings, but the building count per chunk (~300–500) is low enough that per-building frustum culling is cheaper than BVH traversal.

### 7.3 Occlusion Culling at City Scale

Occlusion culling (determining which objects are hidden behind other objects) is expensive and rarely used in games because the cost of the occlusion test often exceeds the cost of rendering the hidden object.

For the city:

- **Buildings:** The GPU depth buffer already handles hidden surface removal. Any building behind another building is automatically not rendered (or rendered, then overwritten). Explicit occlusion culling is unnecessary.
- **Characters:** The character count per chunk is low (~10–20). No occlusion culling needed.
- **Vehicles:** Same as characters.

**Conclusion:** No explicit occlusion culling is needed. The GPU's depth buffer handles it efficiently.

### 7.4 LOD Determination at Each Scale

| Scale | LOD Method | LOD Levels | Cost |
|---|---|---|---|
| S0: Galaxy | Distance-based star count | 3 (near, mid, far) | 0 (particles) |
| S1: Solar System | Distance-based planet size | 2 (disc, sphere) | ~1–2 ms (planets) |
| S2: Planet Approach | Camera distance | 2 (sphere, textured sphere) | ~0.5 ms |
| S3: Surface | Camera distance | 2 (full chunk, ring mesh) | Per-chunk (existing) |
| S4: City | Camera distance (CITY-PERF-R004) | 3 (LOD0, LOD1, LOD2) | Per building (batched/instanced) |
| S5: Interior | Screen-space size | 3 (room, object detail, close-up) | Per object |
| S6: Room Detail | Screen-space size | 5 (high-detail, medium, low, impostor, none) | Per object |

The existing LOD system from `CITY-PERF-R004` is distance-based. At S5/S6, screen-space size (screen pixels per object) is more appropriate because the same object can be at different distances but appear the same size if viewed through different zoom levels.

### 7.5 Spatial Index for Fast Culling

A BVH (Bounding Volume Hierarchy) organizes objects into a tree of bounding volumes. Frustum culling traverses the BVH, skipping subtrees whose bounding volumes are outside the frustum.

**BVH Performance:**

| Object Count | BVH Build Time (integrated) | BVH Query Time (integrated) | Linear Scan Time (integrated) |
|---|---|---|---|
| 1,000 | ~0.5 ms | ~0.01 ms | ~0.05 ms |
| 10,000 | ~2 ms | ~0.05 ms | ~0.5 ms |
| 100,000 | ~10 ms | ~0.2 ms | ~5 ms |
| 1,000,000 | ~50 ms | ~1 ms | ~50 ms |

At city scale (10,000 objects), BVH query is ~0.05 ms vs. linear scan ~0.5 ms. A 10× improvement. **Worth implementing** if the object count exceeds 5,000 at any scale.

At planet scale (439,000 km), the planet itself is one object (the terrain mesh). No BVH needed.

### 7.6 Culling Strategy Summary

| Scale | Frustum Culling | Occlusion Culling | LOD Method |
|---|---|---|---|
| S0: Galaxy | One bounding sphere (all stars) | None (particles) | Distance-based star count |
| S1: Solar System | One bounding sphere per planet | None | Distance-based planet size |
| S2: Planet Approach | Planet bounding sphere | None | 2 levels (sphere → textured sphere) |
| S3: Surface | Chunk grid (256 m chunks) | GPU depth buffer | 2 levels (full chunk → ring) |
| S4: City | Chunk grid (existing) | GPU depth buffer | 3 levels (CITY-PERF-R004) |
| S5: Interior | Room bounding boxes | GPU depth buffer | 3 levels |
| S6: Room Detail | Per-object bounding boxes | GPU depth buffer | 5 levels |

### 7.7 TODO Items

- [ ] Benchmark BVH build + query time vs. linear scan at 10,000 objects on integrated graphics
- [ ] Determine whether Three.js `Frustum` culling is used automatically by `WebGLRenderer.render()` (it is, but only for direct children of the scene)
- [ ] Design the BVH data structure for planet-scale culling (are stars, planets, and routes all in one BVH, or separate?)
- [ ] Test whether screen-space LOD (S5/S6) works well with the existing distance-based LOD system

---

## 8. Integration: What Happens at Scale Boundaries?

The seven problem clusters interact at scale boundaries. Here is a summary of the rendering pipeline at each transition:

### 8.1 S2 → S3: Planet Approach → Surface

| Aspect | S2 (Planet Approach) | S3 (Surface) |
|---|---|---|
| Rendering | Atmospheric sphere + procedural shader | Terrain mesh + chunk streaming |
| Draw Calls | 3 (atmosphere, sphere, stars) | 1 (terrain) + batched chunks |
| Shadows | None (baked terminator) | None (baked AO) |
| Post-Processing | Tone mapping + fog | Full chain (tier-dependent) |
| Texture Streaming | None (procedural) | Chunk-based (CITY-PERF-R003) |
| Camera | Orthographic → perspective | Perspective, distance-based LOD |

**Transition:** The atmospheric sphere fades out (opacity 1→0) as the terrain mesh fades in (opacity 0→1). The camera zooms from 100,000 km to 100 km, passing through the transition zone where both are visible.

### 8.2 S3 → S4: Surface → City

| Aspect | S3 (Planet Surface) | S4 (City) |
|---|---|---|
| Rendering | Full planet terrain mesh | 256 m chunks |
| Draw Calls | 1 (terrain) + distant buildings | Up to 300 (batched chunks) |
| Shadows | None (baked AO) | CSM (tier-dependent) |
| Post-Processing | Tone mapping + fog | Full chain (tier-dependent) |
| Texture Streaming | Procedural base + city patches | Chunk-based (CITY-PERF-R003) |
| Camera | Orbital perspective | Ground-level perspective |

**Transition:** The terrain mesh handoffs from the full-planet representation (S3) to the chunk-based representation (S4). This is the most complex transition because it involves:

1. Terrain mesh substitution (planet sphere → chunk mesh)
2. Chunk loading (asynchronous)
3. Building placement (procedural from layout data)
4. Shadow cascade initialization (CSM setup)
5. Camera frame-of-reference change (lat/lon → Cartesian)

**TODO:** The S3→S4 transition is the most architecturally complex and should be prototyped first.

---

## 9. Cross-Cutting Concerns

### 9.1 Memory Budget Across Scales

| Scale | Geometry | Textures | GPU Total |
|---|---|---|---|
| S0: Galaxy | 0 | 0 (particles) | 0 |
| S1: Solar System | ~5 MB (planets) | ~50 MB (textures) | ~55 MB |
| S2: Planet Approach | ~10 MB (sphere) | ~128 MB (atmosphere) | ~138 MB |
| S3: Surface (full planet) | ~500 MB (terrain) | ~256 MB (procedural) | ~756 MB |
| S4: City (49 chunks) | ~200 MB (buildings) | ~256 MB (textures) | ~456 MB |
| S5: Interior | ~50 MB (rooms) | ~64 MB (textures) | ~114 MB |
| S6: Room Detail | ~20 MB (objects) | ~32 MB (textures) | ~52 MB |

**Constraint:** The GPU texture budget is 256 MB (low), 512 MB (medium), or 1024 MB (high). At S3 (full planet), the terrain geometry alone could exceed the budget if rendered at full resolution. **Solution:** Never render the full planet. Use the procedural sphere for S2, and switch to chunk-based representation (S4) before the full planet geometry is needed.

### 9.2 Network Bandwidth Considerations

For chunk streaming from the server:

| Operation | Data Size | Time at 10 Mbps | Time at 100 Mbps |
|---|---|---|---|
| One chunk (GLB + textures) | ~500 KB | ~40 ms | ~4 ms |
| Full chunk load (49 chunks) | ~24.5 MB | ~20 s | ~2 s |
| One planet texture patch (256 m) | ~100 KB | ~8 ms | < 1 ms |

**Constraint:** On slow connections, chunk loading becomes the bottleneck. The load radius from `CITY-PERF-R003` must be reduced proportionally to connection speed.

### 9.3 Three.js WebGPU vs WebGL2 Differences

| Feature | WebGPU | WebGL2 | Impact |
|---|---|---|---|
| Descriptor sets (bind groups) | Yes | No (global state) | WebGPU: batched, explicit. WebGL2: implicit state changes, more draw call overhead. |
| Compute shaders | Yes | Yes (via transform feedback) | WebGPU: full compute. WebGL2: limited. |
| Timestamp queries | Native | Via extension (`EXT_disjoint_timer_query`) | Both supported, but WebGPU is simpler. |
| Texture compression | BC7, ASTC | ETC2, no BC7 | Desktop uses BC7; mobile/web uses ETC2. |
| Tiled rendering | Yes (via render passes) | No (full-screen only) | WebGPU: more efficient post-processing. |
| Pipeline creation | Async (cached) | Synchronous (blocks) | WebGPU: pipeline cache reduces startup time. |

**Impact on the proposals above:**
- WebGPU tiled rendering enables more efficient post-processing (approach 5C is easier).
- WebGPU BC7 support makes texture compression more effective on desktop.
- WebGL2's synchronous pipeline creation can cause stutters during scale transitions (when new rendering pipelines are needed).

---

## 10. Summary of Recommendations

### 10.1 Priority Order for Implementation

| Priority | Problem | Recommended Approach | Risk |
|---|---|---|---|
| **P0** | Terrain streaming at planet scale | Hybrid: procedural base + city patches | Low |
| **P0** | S3→S4 scale transition | Prototype first (most complex transition) | High |
| **P1** | Draw call batching at city scale | Material-based batching (InstancedMesh) | Low |
| **P1** | Camera zoom with scale transitions | Dynamic zoom path (approach B) | Medium |
| **P2** | Post-processing at budget | Dynamic post-processing (approach C) + half-res on integrated | Low |
| **P2** | Atmospheric rendering | Shader-based atmosphere + procedural clouds | Low |
| **P3** | Shadows at multiple scales | Tiered: baked at S2–S3, CSM at S4, SSAO at S5–S6 | Medium |
| **P3** | BVH for planet-scale culling | Implement if object count > 5,000 at any scale | Low |

### 10.2 Key Open Questions

- [ ] Can the node material system be extended to support per-instance material IDs without custom shaders?
- [ ] What is the actual texture compression fallback chain for WebGPU on Safari? (ASTC → ETC2?)
- [ ] Does the S3→S4 transition need a loading screen for chunk downloads? (Probably not — streaming should be seamless.)
- [ ] At what zoom level does the city's 256 m chunk system become insufficient, and how do we extend it?
- [ ] Can we use WebGPU's `timestamp-query` feature to accurately measure shadow pass times and adjust cascade count dynamically?
- [ ] What is the exact frame time budget for post-processing at S5 (interior) and S6 (room detail)? (Currently 0.5 ms total, but interior/room scales may need different allocations.)

### 10.3 Dependencies

- **CITY-PLANET** — Defines the planet types, radii, and atmospheric parameters that drive the texture streaming and atmospheric rendering decisions.
- **CITY-RENDER** — Defines the rendering pipeline, node materials, sky, weather, water, night lights, and photo mode. This document extends CITY-RENDER with planet-scale rendering.
- **CITY-PERF** — Defines the performance budgets (frame time, draw calls, memory, pass budgets). All proposals in this document must stay within these budgets.
- **CITY-WORLD** — Defines the city data model (buildings, characters, vehicles). The draw call batching strategies depend on the number of material classes from CITY-WORLD.
- **CITY-MULTISCALE** — Defines the 7-scale ladder and transition rules. The zoom speed and scale boundary decisions in this document operationalize the scale transitions defined there.
- **CITY-KIT** — Defines the asset pack (triangle budgets, material classes, LODs). The batching and texture decisions depend on the actual asset pack output.

---

*End of exploration document. To be converted into a sub-spec once the recommended approaches are validated through prototyping.*
