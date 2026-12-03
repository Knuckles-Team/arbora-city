# Spec: Procedural Planet with Real-World Elevation (PLANET-ELEV)

## Overview

Generate a 3D sphere with terrain elevation matching real-world Earth scale — from Mariana Trench (-10,994m) to Everest (8,849m) — using multi-octave noise mapped to spherical coordinates.

## Requirements

1. **Real elevation scale** — Everest (8,849m) and Mariana Trench (-10,994m) as the max range, ~20km total variation
2. **Procedural generation** — Seed-driven, deterministic, no pre-baked data
3. **Multiple biomes** — Ocean, beach, grassland, forest, mountain, snow — color-coded and visually distinct
4. **Spherical noise** — Noise functions wrapped properly on the sphere surface
5. **Interactive controls** — Seed, scale, octaves, relief (exaggeration)
6. **No hardcoded placement** — Everything generated from noise

## Planet Generation Architecture

### Noise Functions

```
Primary: 3D Simplex/Value Noise
  - Multi-octave FBM (Fractal Brownian Motion)
  - 6 octaves default, adjustable 1-8
  - Lacunarity 2.1, Gain 0.48

Secondary: Perlin 3D Noise (for detail)
  - 5 octaves default, adjustable 1-7
  - Lacunarity 2.0, Gain 0.4
  - Offset by +50 in noise space (separate seed region)

Combined: Elevation = (Primary × 0.75 + Secondary × 0.25) × Relief
```

### Noise Implementation (Custom, No Dependencies)

```typescript
class SimplexNoise3D {
  // Permutation table shuffled from seed
  private perm: Uint8Array = new Uint8Array(512)
  
  constructor(seed: number) {
    this.init(seed)
  }
  
  // Gradient vectors (12 directions)
  private readonly GRAD = [
    [1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
    [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
    [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]
  ]
  
  // Main 3D noise: maps (x,y,z) → [-1, 1]
  noise3D(x: number, y: number, z: number): number
  
  // FBM: multi-octave fractal
  fbm(x: number, y: number, z: number, octaves: number, lacunarity: number, gain: number): number
}
```

### Sphere Mapping

Noise is evaluated in 3D space, then mapped to sphere surface:

```
For each vertex (x, y, z) on sphere:
  1. Convert to spherical coords: θ (longitude), φ (colatitude)
  2. Map to 3D noise space:
     - nx = cos(θ) × sin(φ)
     - ny = cos(φ)
     - nz = sin(θ) × sin(φ)
  3. Evaluate noise: elevation = noise.fbm(nx×scale, ny×scale, nz×scale, oct, lac, gain)
  4. Apply relief: elevation × relief_factor
  5. Displace vertex along normal
```

**Why map to 3D space instead of 2D lat/lon?**
- Avoids seam artifacts at 0°/360° longitude
- Produces natural continent shapes (noise blobs wrap seamlessly around sphere)
- Works with any sphere resolution

### Elevation to Height Mapping

Real-world scale mapping:

```
Noise value:    [-1.0, 1.0]  (full range after FBM normalization)
Mapped to:      [-10994, 8849]  meters (Mariana Trench to Everest)
Total range:    ~20km

Elevation = noise_value × maxElevation + offset
where:
  maxElevation = R × 0.12 × relief  (R = sphere radius, 0.12 = 12% of radius)
  offset = maxElevation × 0.5  (center the distribution)
```

**For a 50m radius sphere:**
- Default relief 1.8: maxDisp = 50 × 0.12 × 1.8 = 10.8m
- This represents ~20km in-game scale (1m = ~1.85km)

### Biome Color Mapping

Real-world biome thresholds mapped to elevation:

| Elevation | Biome | Color | Hex |
|---|---|---|---|
| < -8,000m | Abyssal Trench | Deep dark blue | `#0a1628` |
| -8,000 to -4,000m | Deep Ocean | Dark blue | `#0a2460` |
| -4,000 to -2,000m | Mid Ocean | Blue | `#1a3a7a` |
| -2,000 to -200m | Continental Shelf | Light blue | `#2a6a9a` |
| -200m to 0m | Shallow Water | Cyan | `#3a8ab0` |
| 0m to 50m | Shore/Beach | Sandy | `#d4c560` |
| 50m to 300m | Lowland/Grassland | Light green | `#559940` |
| 300m to 1,000m | Forest | Medium green | `#336633` |
| 1,000m to 2,500m | Highland | Brown-green | `#776650` |
| 2,500m to 4,500m | Mountain | Gray | `#666666` |
| 4,500m to 6,000m | Alpine | Light gray | `#999999` |
| > 6,000m | Permanent Snow | White | `#ffffff` |

**Interpolation:** Linear interpolation between adjacent biome colors based on elevation.

## UI Controls

### Input Controls

| Control | Type | Default | Range | Description |
|---|---|---|---|---|
| Seed | Text/Number | 42 | Any int | Random seed for generation |
| Scale | Slider | 2.0 | 0.3–8.0 | Noise scale (zoom). Lower = more detail |
| Octaves | Slider | 6 | 1–8 | Noise octaves (detail layers) |
| Relief | Slider | 1.8 | 0.4–5.0 | Exaggeration (height multiplier) |

### Display

| Display | Description |
|---|---|
| Planet mesh | 3D sphere with vertex-colored terrain |
| Atmosphere glow | Slight blue halo around planet |
| Starfield | 5,000 stars as point cloud background |
| Stats panel | Seed, scale, octaves, relief, ocean %, biome breakdown |

### Interaction

| Interaction | Description |
|---|---|
| Orbit | Click-drag to rotate camera around planet |
| Zoom | Scroll wheel to zoom in/out |
| Touch | Single-finger orbit, two-finger zoom |
| Generate | Click button or press Enter in seed field |
| Auto-rotate | Slow Y-axis rotation (stops on interaction) |

## Performance Targets

| Metric | Target | Notes |
|---|---|---|
| Sphere resolution | 160×80 segments | 12,800 vertices (good balance) |
| Noise evaluation | < 500μs per generation | FBM with 6 octaves, 3D noise |
| Rendering | 60 FPS at 1080p | Simple vertex-colored mesh, no shaders |
| Memory | < 200KB total | Geometry, textures, state |

## Rendering Pipeline

```
1. Generate noise for each vertex (3D noise → elevation)
2. Map elevation to biome color (lookup table → interpolation)
3. Set vertex colors (Float32BufferAttribute, 3 components per vertex)
4. Displace vertex along normal (position += normal × height)
5. Create MeshStandardMaterial (vertexColors: true, roughness: 0.9, metalness: 0.1)
6. Add to scene
```

## File Structure

```
src/engine/planet/
├── index.ts              # Public API: createPlanet()
├── noise.ts              # Noise3D class (Simplex/Value noise)
├── generation.ts         # generatePlanet() — creates mesh from noise
├── biome.ts              # Biome color mapping (elevation → color)
├── sphere.ts             # Sphere geometry + vertex displacement
├── rendering.ts          # Three.js scene setup (lighting, atmosphere)
├── types.ts              # TypeScript types
└── __tests__/
    ├── noise.test.ts
    ├── biome.test.ts
    └── generation.test.ts
```

## Testing Strategy

| Test | Description |
|---|---|
| Noise determinism | Same seed → identical noise values |
| Sphere seam | No visible seams at 0°/360° longitude |
| Biome transitions | Smooth color transitions between biome thresholds |
| Elevation scale | Min/max elevation matches expected range |
| Performance | Generation < 500μs, rendering stable at 60 FPS |
| Multi-seed variety | 10 different seeds all produce different terrain |

## Integration with Arbora City

### Worldgen
- Worldgen uses the sphere generation to create the base terrain
- Settlements are placed on biomes with appropriate modifiers

### Economy
- Biome affects resource availability (forest → +wood, ocean → +fish)
- Elevation affects construction difficulty (mountain → slower building)

### Simulation
- Season/weather can be simulated on the sphere surface
- Climate zones derived from latitude (poles = cold, equator = warm)

### Render
- Same 3D sphere is used for both planet view and settlement view
- Zoom transitions from global view → regional view → city view
