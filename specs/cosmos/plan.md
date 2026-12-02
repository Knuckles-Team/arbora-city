# Galaxy & Cosmos Implementation Plan

## Phase 1: Ocean Engine (ABSORBED) ✅ COMPLETE

The ocean engine has been absorbed from `jeantimex/threejs-water` (MIT) and `martinRenou/threejs-caustics` (BSD), hyper-optimized for planetary scale, and integrated with the sphere scene.

### Completed files:

| File | Source | Status |
|---|---|---|
| `src/engine/planet/ocean/waveSimulation.ts` | jeantimex + martinRenou | ✅ Absorbed, 2D wave equation on ping-pong RTs |
| `src/engine/planet/ocean/oceanCaustics.ts` | jeantimex + martinRenou | ✅ Caustics via differential area method |
| `src/engine/planet/ocean/oceanSurface.ts` | jeantimex WaterAbove + WaterBelow | ✅ Fresnel, refraction, reflections, specularity |
| `src/engine/planet/ocean/oceanEngine.ts` | jeantimex + martinRenou | ✅ Full ocean system integration |
| `src/engine/planet/ocean/oceanSphere.ts` | Custom planetary adaptation | ✅ Spherical ocean shader with Gerstner waves |
| `src/engine/planet/ocean/index.ts` | Export barrel | ✅ Public API |
| `src/engine/core/render3d/sphere-scene.ts` | Existing | ✅ Integrated ocean sphere creation |
| `src/engine/core/render3d.ts` | Existing | ✅ Ocean update in animation loop |

### Verification:
- TypeScript: 0 compilation errors
- Tests: 172/172 pass (arch-proto suite)
- Browser test: 2 canvases rendered, 0 JS errors, screenshot captured
- Screenshot: ocean sphere renders with blue water, visible island, Fresnel reflections

## Phase 2: Galaxy Rendering

### 2.1 Galaxy Types (`src/engine/galaxy/galaxy-types.ts`)

Implement the 9 galaxy types procedurally from seed:

| Type | Algorithm | Key Parameters |
|---|---|---|
| Spiral (Sa, Sb, Sc) | Spiral arm density function | Arm count (2–4), pitch angle, bar presence |
| Barred Spiral (SBa, SBc) | Spiral arms from bar endpoints | Bar length, arm wind angle |
| Elliptical (E0–E7) | Plummer sphere + ellipticity | Core radius, ellipticity ratio |
| Lenticular (S0) | Disk + bulge, no arms | Disk scale, bulge ratio |
| Double-Spiral | Two dominant arms | Arm strength, symmetry |
| Four-Arm | Two primary + two secondary | Arm hierarchy, pitch |
| Six-Arm | Multi-arm density function | Arm count (6), winding |
| Eight-Arm | Fragmented arm density | Fragmentation, arm coherence |
| Irregular | Random density clumps | Clump count, asymmetry |

### 2.2 Supermassive Black Hole (`src/engine/galaxy/blackhole.ts`)

Implement the central black hole with:
- Event horizon sphere (black)
- Accretion disk (glowing ring with temperature gradient)
- Relativistic jets (bipolar particle beams)
- Gravitational lensing (post-process distortion shader)
- Doppler beaming (one side brighter)

### 2.3 Star Field (`src/engine/galaxy/starfield.ts` — extend existing)

- 50K–200K stars per galaxy
- Spectral type colors from IMF distribution
- Point sprite rendering with additive blending
- Star density follows galaxy profile
- Binary stars rendered as paired sprites

### 2.4 Nebula (`src/engine/galaxy/nebula.ts` — extend existing)

- Procedural nebula clouds via fractal noise
- Emission (self-luminous) and reflection (scattered starlight)
- Color based on stellar proximity (blue near O/B stars, red near HII regions)

## Phase 3: Star System Generation

### 3.1 Star Classification (`src/engine/galaxy/star-system.ts` — extend)

- Spectral type assignment using IMF probability
- Luminosity from mass via L ∝ M^3.5
- Star size from mass via R ∝ M^0.8
- Binary/multiple star systems (10–50% of stars)

### 3.2 Planet Generation (`src/engine/galaxy/planet-gen.ts`)

- 0–30 planets per system
- Orbital spacing via Titus-Bode law
- Planet type based on distance (rocky inner, gas giant outer)
- Eccentricity 0–0.6, inclination ±5–15°

### 3.3 Moon Systems (`src/engine/galaxy/moon-system.ts`)

- 0–4 moons for rocky planets
- 5–95 moons for gas giants
- Retrograde orbits for 5% of moons

## Phase 4: Habitable Zone & Goldilocks

### 4.1 HZ Calculation (`src/engine/galaxy/habitable-zone.ts`)

- Inner edge: Venus runaway greenhouse
- Outer edge: Mars minimum greenhouse
- Goldilocks classification for planets in HZ

### 4.2 Year Length (`src/engine/galaxy/orbital-mechanics.ts` — extend)

- Kepler's third law: T² ∝ a³
- Verify year in 100–900 day range for goldilocks planets
- Axial tilt 0–45°

### 4.3 Habitability Score (`src/engine/galaxy/habitability.ts`)

- Score 0–100 based on distance, atmosphere, water, tilt
- Tidally locked flag for close-in planets

## Phase 5: Terrain Generation Enhancements

### 5.1 Continents & Islands (`src/engine/planet/terrain.ts` — extend)

- Fractal noise for continent shapes
- Archipelago generation
- Coastline erosion

### 5.2 Biome Zones (`src/engine/planet/biome.ts`)

- Latitude-based biome classification
- Rainfall noise
- Biome color mapping

### 5.3 Polar Ice Caps (`src/engine/planet/terrain.ts` — extend)

- Ice coverage at latitudes > 60°
- Thickness varies with climate

## Phase 6: Orbital Mechanics

### 6.1 Keplerian Orbits (`src/engine/galaxy/orbits.ts`)

- Elliptical orbits with eccentricity
- Proper inclination
- Moon orbit perturbation

### 6.2 Axial Tilt & Rotation (`src/engine/galaxy/rotation.ts`)

- 0–45° axial tilt per planet
- Rotation period 2–1000 hours
- Season calculation

### 6.3 Tidal Effects (`src/engine/galaxy/tides.ts`)

- Moon gravity → tidal waves on ocean
- Tidal bulge simulation
- Retrograde moon handling

## Phase 7: Cinematic Integration

### 7.1 Zoom Stages (`src/engine/core/render3d/cinematic.ts` — extend)

| Stage | View | Duration | Transition |
|---|---|---|---|
| 0 | Full galaxy (5000 px) | 3s | Crossfade |
| 1 | Solar system (planets visible) | 2s | Zoom |
| 2 | Planet sphere (surface visible) | 2s | Zoom |
| 3 | Atmospheric entry (heat shield) | 3s | Transition |
| 4 | City surface | 2s | Fade in |

### 7.2 Camera Path (`src/engine/galaxy/camera-path.ts`)

- Pre-computed cinematic path
- Variable speed (slower at key moments)
- Smooth easing between stages

### 7.3 Skip Support

- User can skip at any time
- Returns to surface view
- Maintains deterministic state

## Phase 8: Planet Exploration

### 8.1 Atmospheric Entry (`src/engine/planet/atmosphere.ts`)

- Re-entry visual effects
- Heat shield glow
- Plasma sheath

### 8.2 Day/Night Cycle (`src/engine/planet/daynight.ts`)

- Sun movement across sky
- Shadow rotation
- City night lights

### 8.3 Weather (`src/engine/planet/weather.ts`)

- Cloud layer rendering
- Rain/storm procedural effects
- Sky color based on weather

### 8.4 Celestial Sky (`src/engine/planet/sky.ts`)

- Stars in sky
- Other planets/moons visible
- Star field parallax

## Performance Budgets

| Component | Draw Calls | Frame Time | Notes |
|---|---|---|---|
| Galaxy rendering | ≤ 500 | ≤ 16.67 ms | 50K–200K stars |
| Black hole | ≤ 50 | Included above | Includes lensing |
| Star system | ≤ 200 | ≤ 16.67 ms | Up to 30 planets |
| Ocean system | ≤ 100 | ≤ 16.67 ms | 256×256 wave sim |
| Planet sphere | ≤ 300 | ≤ 16.67 ms | 96-segment sphere |
| Terrain | ≤ 200 | ≤ 16.67 ms | 1024×1024 heightmap |
| Atmospheric entry | ≤ 150 | ≤ 25 ms | Post-process effects |

## Implementation Order

```
Phase 1: Ocean Engine (DONE ✅)
  ├── waveSimulation.ts
  ├── oceanCaustics.ts
  ├── oceanSurface.ts
  ├── oceanEngine.ts
  ├── oceanSphere.ts
  └── Integration with sphere-scene.ts

Phase 2: Galaxy Rendering
  ├── galaxy-types.ts (9 types)
  ├── blackhole.ts (supermassive)
  └── starfield.ts (extend existing)

Phase 3: Star System Generation
  ├── star-system.ts (extend existing)
  ├── planet-gen.ts (new)
  └── moon-system.ts (new)

Phase 4: Habitable Zone
  ├── habitable-zone.ts (new)
  ├── orbital-mechanics.ts (extend)
  └── habitability.ts (new)

Phase 5: Terrain Enhancements
  ├── terrain.ts (extend existing)
  ├── biome.ts (new)
  └── terrain.ts ice caps (extend)

Phase 6: Orbital Mechanics
  ├── orbits.ts (new)
  ├── rotation.ts (new)
  └── tides.ts (new)

Phase 7: Cinematic Integration
  ├── cinematic.ts (extend existing)
  ├── camera-path.ts (new)
  └── skip support (extend)

Phase 8: Planet Exploration
  ├── atmosphere.ts (new)
  ├── daynight.ts (new)
  ├── weather.ts (new)
  └── sky.ts (new)
```

## Testing Strategy

1. **Unit tests** — seed determinism, IMF distribution, HZ calculation, Kepler's laws
2. **Browser tests** — galaxy rendering at 60 fps, ocean frame rate, cinematic smoothness
3. **Visual regression** — golden renders of each galaxy type, ocean at different zooms
4. **Performance budgets** — draw call count, frame time, memory usage
5. **Determinism** — same seed → same output every time

## Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| GPU memory for 200K stars | High | Use instanced rendering, single draw call |
| Wave sim at high resolution | Medium | Adaptive resolution based on camera distance |
| Black hole lensing cost | Medium | Post-process only when visible |
| Cinematic performance | Low | Pre-compute path; LOD based on distance |
| Determinism across browsers | Medium | Use seeded PRNG, not Math.random() |

## File List

| File | Phase | Status |
|---|---|---|
| `src/engine/planet/ocean/waveSimulation.ts` | 1 | ✅ Done |
| `src/engine/planet/ocean/oceanCaustics.ts` | 1 | ✅ Done |
| `src/engine/planet/ocean/oceanSurface.ts` | 1 | ✅ Done |
| `src/engine/planet/ocean/oceanEngine.ts` | 1 | ✅ Done |
| `src/engine/planet/ocean/oceanSphere.ts` | 1 | ✅ Done |
| `src/engine/planet/ocean/index.ts` | 1 | ✅ Done |
| `specs/cosmos/spec.md` | Plan | ✅ Done |
| `specs/cosmos/requirements.md` | Plan | ✅ Done |
