# Galaxy & Cosmos Requirements — CITY-COSMOS

## R001: Galaxy Types

Each galaxy is procedurally generated from a seed and falls into one of the defined types:

| ID | Type | Description | Seed Determinism |
|---|---|---|---|
| R001.1 | **Spiral (Sa, Sb, Sc)** | Classic spiral arms with central bulge, arms wind outward from bar or center | ✅ Same seed → same type, arm count, arm density, bar presence |
| R001.2 | **Barred Spiral (SBa, SBb, SBc)** | Spiral arms emerge from ends of a central bar structure | ✅ Seed controls bar length, arm pitch angle, arm count |
| R001.3 | **Elliptical (E0–E7)** | Smooth, featureless ellipsoidal light distribution, no spiral structure | ✅ Seed controls ellipticity (E0 round → E7 highly elongated), core concentration |
| R001.4 | **Lenticular (S0)** | Disk with central bulge but no spiral arms; transitional between spiral and elliptical | ✅ Seed controls disk thickness, bar presence, residual arm traces |
| R001.5 | **Double-Spiral (Grand Design)** | Two prominent, well-defined opposite spiral arms | ✅ Seed controls arm strength, symmetry, secondary arms |
| R001.6 | **Four-Arm** | Two primary arms + two secondary arms | ✅ Seed controls arm pitch, relative brightness, winding |
| R001.7 | **Six-Arm** | Multiple tightly-wound arms | ✅ Seed controls arm count, pitch, winding |
| R001.8 | **Eight-Arm** | Highly fragmented, multi-arm structure | ✅ Seed controls fragmentation level, arm coherence |
| R001.9 | **Irregular** | No defined structure; chaotic distribution | ✅ Seed controls density clumps, star clusters, asymmetry |

**Proof:** Render a 5000×5000 px image of each galaxy type from seed 0, 1, 2, 3, 4. Verify type classification matches metadata and visual features are distinguishable.

**GPU Budget:** Galaxy rendering ≤ 500 draw calls at 60 fps for 500K stars.

---

## R002: Supermassive Black Hole

At the center of every galaxy:

| ID | Feature | Spec |
|---|---|---|
| R002.1 | **Singularity** | Invisible event horizon sphere, Schwarzschild radius proportional to black hole mass |
| R002.2 | **Accretion disk** | Hot plasma disk orbiting at relativistic speeds; temperature gradient (inner=blue/white, outer=red/orange) |
| R002.3 | **Relativistic jets** | Bipolar jets perpendicular to disk; particle acceleration visualization |
| R002.4 | **Gravitational lensing** | Background stars distort around the black hole; photon ring visible |
| R002.5 | **Doppler beaming** | Side of disk approaching camera is brighter; receding side is dimmer |
| R002.6 | **Mass variance** | Black hole mass scales with galaxy type (elliptical: largest, irregular: smallest) |

**Proof:** Camera orbits a galaxy center; black hole visible at center with accretion disk glow, jets, and lensing distortion.

**GPU Budget:** Black hole rendering ≤ 50 draw calls including lensing post-process.

---

## R003: Stellar Population

### Spectral Type Distribution (Initial Mass Function)

Stars follow a realistic IMF (Salpeter/Kroupa):

| ID | Spectral Type | Mass Range | Color | Frequency (IMF-weighted) | Habitable Zone |
|---|---|---|---|---|---|
| R003.1 | **O** | > 16 M☉ | Blue-white (#A0A8FF) | 0.00003 | Far (> 50 AU) |
| R003.2 | **B** | 2.1–16 M☉ | Blue (#A5C8FF) | 0.0002 | 30–50 AU |
| R003.3 | **A** | 1.4–2.1 M☉ | White (#FFFFFF) | 0.0006 | 15–30 AU |
| R003.4 | **F** | 1.04–1.4 M☉ | Yellow-white (#FFFCE0) | 0.003 | 8–15 AU |
| R003.5 | **G** | 0.8–1.04 M☉ | Yellow (#FFF0A0) | 0.014 | 4–8 AU |
| R003.6 | **K** | 0.45–0.8 M☉ | Orange (#FFC882) | 0.065 | 1.5–4 AU |
| R003.7 | **M** (Dwarf) | 0.08–0.45 M☉ | Red (#FF7744) | 0.72 | 0.1–1.5 AU |
| R003.8 | **L** (Brown) | 0.013–0.08 M☉ | Deep red/IR (#883333) | 0.16 | None (too cold) |

### Star Generation

| ID | Requirement | Spec |
|---|---|---|
| R003.9 | **Total star count** | 10K–200K stars per galaxy (type-dependent: spiral=100K, elliptical=200K, irregular=50K) |
| R003.10 | **Star placement** | Density follows galaxy profile: exponential disk for spirals, Plummer sphere for ellipticals, clumpy for irregulars |
| R003.11 | **Stellar luminosity** | Proportional to M^3.5; affects habitable zone and planet rendering |
| R003.12 | **Star size** | Radius ∝ M^0.8; dwarf stars render as small sprites, O-stars as bright point sources |
| R003.13 | **Star color** | Determined by spectral class; affects planet illumination and shadow color |
| R003.14 | **Binary/multiple stars** | 10–50% of stars have companions (binary: 50%, triple: 20%, multiple: 30%) |

**Proof:** Generate 10 galaxies from different seeds; verify spectral type distribution follows IMF; total star count within budget; binary stars rendered correctly.

---

## R004: Star System Generation

| ID | Feature | Spec |
|---|---|---|
| R004.1 | **System selection** | Systems form around G, K, F, and M-type stars (habitable for life) |
| R004.2 | **Planet count** | 0–30 planets per system; more planets for larger stars |
| R004.3 | **Orbital spacing** | Titus-Bode-like spacing; minimum 0.1 AU between adjacent orbits |
| R004.4 | **Orbital eccentricity** | 0–0.6; higher for outer planets |
| R004.5 | **Orbital inclination** | ±5° for inner planets, ±15° for outer planets |
| R004.6 | **Planet types** | Rocky, ice, gas giant, ice giant, ocean, lava, desert, barren — distribution based on distance from star |
| R004.7 | **Moon systems** | Rocky planets: 0–4 moons; gas giants: 5–95 moons (procedural) |

---

## R005: Habitable Zone & Goldilocks Planets

| ID | Feature | Spec |
|---|---|---|
| R005.1 | **Habitable zone calculation** | Inner edge: Venus-like runaway greenhouse; outer edge: Mars-like minimum greenhouse |
| R005.2 | **Goldilocks classification** | Planets in HZ: classed as "habitable"; year length 100–900 days required |
| R005.3 | **Year length** | Derived from orbital radius via Kepler's third law; must fall in 100–900 day range |
| R005.4 | **Habitability score** | 0–100 based on: distance from HZ center, atmosphere thickness, water coverage, axial tilt |
| R005.5 | **Tidal locking** | Planets closer than 0.3× HZ inner edge are tidally locked |

---

## R006: Ocean Generation

### Ocean Coverage

| ID | Feature | Spec |
|---|---|---|
| R006.1 | **Ocean coverage** | 0–100% of planet surface; determined by mass, distance from star, and seed |
| R006.2 | **Coverage distribution** | 90% ocean (water world), 50% (Earth-like), 0% (Pangea/dry world) |
| R006.3 | **Ocean basin** | Procedurally generated basin shape matching continent configuration |
| R006.4 | **Shelf depth** | Coastline shelf 200m depth; ocean average 3800m; trench deep 11000m |

### Dynamic Ocean Rendering

| ID | Feature | Spec |
|---|---|---|
| R006.5 | **Wave simulation** | GPU 2D wave equation on ping-pong render targets (256×256 default, 512×512 for close-up) |
| R006.6 | **Wave spectrum** | Multi-frequency Gerstner waves: 3 directions, variable frequency/amplitude based on wind |
| R006.7 | **Wind forcing** | Continuous wave generation from 3 wind directions with variable strength |
| R006.8 | **Caustics** | Differential area method: `intensity = oldArea / newArea` (same algorithm as jeantimex/martinRenou) |
| R006.9 | **Caustics resolution** | 512×512 float render target; adaptive based on camera distance |
| R006.10 | **Fresnel reflection** | Schlick approximation: `R(θ) = R₀ + (1-R₀)(1-cos θ)^5` with `R₀ = 0.02` for water |
| R006.11 | **Refraction** | Snell's law with η = 0.7504 (air/water IOR ratio); ray tracing through surface |
| R006.12 | **Specular highlights** | Blinn-Phong sun reflection with customizable shininess |
| R006.13 | **Subsurface scattering** | Approximated green tint for light penetrating shallow water |
| R006.14 | **Foam** | Foam at wave crests and shorelines via height threshold |
| R006.15 | **Depth-based coloring** | Deep ocean: dark blue (#0a2460); shallow: turquoise (#3a8ab0); foam: white (#e8f4f8) |

**Proof:** Camera flies over ocean surface at 100m altitude; wave height, caustics, Fresnel, specular all visible and correct. Frame budget: ≤ 100 draw calls for ocean system at 60 fps.

**GPU Budget:** Ocean system ≤ 100 draw calls (wave sim: 2 ping-pong + normal pass; caustics: 1 pass; surface render: 1 pass + post-process).

---

## R007: Terrain Generation

| ID | Feature | Spec |
|---|---|---|
| R007.1 | **Continents** | Procedurally generated continent shapes using fractal noise |
| R007.2 | **Islands** | Secondary landmasses (archipelagos, isolated islands) |
| R007.3 | **Polar ice caps** | Ice coverage at latitudes > 60°; thickness varies with planet climate |
| R007.4 | **Biome zones** | Tundra, taiga, temperate, subtropical, tropical, desert — based on latitude and rainfall |
| R007.5 | **Elevation** | Multi-octave fractal noise with thermal erosion (heightmap 1024×1024) |
| R007.6 | **Coastline** | Natural shoreline with bays, peninsulas, inlets |
| R007.7 | **Mountain ranges** | Concentrated elevation in specific regions |

---

## R008: Orbital Mechanics

| ID | Feature | Spec |
|---|---|---|
| R008.1 | **Keplerian orbits** | Elliptical orbits with proper eccentricity and inclination |
| R008.2 | **Axial tilt** | 0–45° per planet; affects seasons and climate |
| R008.3 | **Day/night rotation** | Rotation period 2–1000 hours per planet |
| R008.4 | **Moon systems** | Moon orbits around planets; mutual perturbations for complex systems |
| R008.5 | **Tidal effects** | Moon gravity creates tides on ocean planets (procedural tidal waves) |
| R008.6 | **Seasons** | Axial tilt + orbital period determines season length |
| R008.7 | **Retrograde orbits** | 5% of moons orbit retrograde (captured objects) |

---

## R009: Galaxy Rendering

| ID | Feature | Spec |
|---|---|---|
| R009.1 | **Star field** | 50K–200K stars rendered as point sprites with spectral colors |
| R009.2 | **Nebula** | Procedural nebula clouds between stars (emission + reflection) |
| R009.3 | **Galaxy glow** | Central bulge glow; disk glow; halo glow |
| R009.4 | **Dust lanes** | Dark dust lanes visible in edge-on spiral galaxies |
| R009.5 | **Background stars** | Distant background galaxy field (parallax layer) |
| R009.6 | **Camera controls** | Smooth orbit, zoom, pan through galaxy scale |
| R009.7 | **Particle effects** | Star formation regions, supernova remnants, galactic winds |

**GPU Budget:** Galaxy render ≤ 500 draw calls including all effects at 60 fps.

---

## R010: Cinematic Integration

| ID | Feature | Spec |
|---|---|---|
| R010.1 | **Zoom stages** | 5-stage cinematic: galaxy → solar system → planet → atmospheric entry → surface |
| R010.2 | **Stage transitions** | Smooth crossfade between stages; duration 2–5 seconds per transition |
| R010.3 | **Camera path** | Pre-computed cinematic path with variable speed |
| R010.4 | **Star system placement** | Player spawns in different galaxy regions: core, disk (arm or inter-arm), halo |
| R010.5 | **Deterministic sequence** | Same seed → same cinematic path, same galaxy view, same starting position |
| R010.6 | **Skip support** | User can skip cinematic at any time; returns to surface view |

---

## R011: Planet Exploration

| ID | Feature | Spec |
|---|---|---|
| R011.1 | **Fully explorable 3D** | Planets are explorable 3D environments — not cinematic backdrops |
| R011.2 | **Continuous surface** | Walk/drive/fly across the entire planet surface without tiling or seams |
| R011.3 | **Atmospheric entry** | Procedural atmospheric re-entry visual effects (heat shield glow, plasma sheath) |
| R011.4 | **Day/night cycle** | Sun moves across sky; shadows rotate; cities light up at night |
| R011.5 | **Weather** | Cloud layer, rain, storms — procedural based on planet type |
| R011.6 | **Celestial bodies** | Stars, other planets, moons visible in sky |

---

## Performance Constraints

| Constraint | Value | Enforced By |
|---|---|---|
| Galaxy draw calls | ≤ 500 | R009 GPU budget |
| Galaxy frame time | ≤ 16.67 ms (60 fps) | CITY-PERF |
| Ocean draw calls | ≤ 100 | R006 GPU budget |
| Ocean frame time | ≤ 16.67 ms | CITY-PERF |
| Star sprite batch | Single batch per star cluster | R003.10 density grouping |
| Planet sphere segments | 64–96 (surface level) | R011.2 continuous surface |
| Wave sim resolution | 256×256 (default), 512×512 (close) | R006.5 |

## Assumptions

- Galaxy scale is relative to city scale — the galaxy is viewed from orbital distance, not astronomical distance.
- Star distances in the solar system are compressed for playability (not 1:1 astronomical).
- The ocean sphere shader covers water areas only (land areas remain terrain).
- All galaxy/star/planet generation is seeded and deterministic.
- The existing `src/engine/galaxy/` module provides the foundation (starfield, nebula, solar-system, cinematic).
- The ocean engine in `src/engine/planet/ocean/` is absorbed from `jeantimex/threejs-water` (MIT) and `martinRenou/threejs-caustics` (BSD).

## References

- `jeantimex/threejs-water` (MIT): wave simulation, caustics, Fresnel, refraction, reflections
- `martinRenou/threejs-caustics` (BSD): differential area caustics method
- `src/engine/galaxy/`: existing starfield, nebula, solar-system, cinematic modules
- `src/engine/planet/sphere.ts`: existing planet sphere generation
- `src/engine/planet/ocean/`: new ocean engine (absorbed from source repos)
- `src/engine/core/worldgen.ts`: existing procedural generation
- `src/engine/core/render3d/sphere-scene.ts`: existing sphere scene with ocean integration
- `src/engine/core/render3d/cinematic.ts`: existing cinematic controller
- Spectral classification: Harvard classification (OBAFGKM)
- Habitable zone: Kasting et al. 1993, Kopparapu et al. 2013
- IMF: Salpeter (1955), Kroupa (2001)
- Kepler's laws: orbital mechanics fundamentals
- Gerstner waves: Gerstner (1802), modern GPU implementation
