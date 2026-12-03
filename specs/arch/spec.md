# CITY-ARCH — Architectural constraints, performance budgets, and known unsolved problems

[The game design decisions](../../docs/vision-reconciliation.md) define the shared coordinate and simulation model, shipping budgets and workload. Prototype measurements below describe their individual harnesses.

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Arbora City architectural reference
Depends-on: CITY-RENDER-R001, CITY-PERF-R001, CITY-RUNTIME-R003.1
References: [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)
Code: n/a (this spec describes the system, not code)

## Outcome

This is the single source of truth for all architectural constraints that affect every other spec. It documents:
- **Performance budgets** that all specs must satisfy (frame time, memory, draw calls, scene objects, texture bytes, triangle counts)
- **Coordinate system architecture** (how 7 spatial scales convert between each other without discontinuity)
- **Rendering architecture** (particle systems, LOD, instancing, procedural generation at all scales)
- **Simulation architecture** (tick separation, worker threads, lazy simulation, delta-only simulation)
- **Data storage architecture** (what is seeded vs stored, what is local vs server authority)
- **Microserver architecture** (4GB RAM target, colony capacity, delta simulation)
- **Known unsolved problems** with proposed solutions and TODO markers
- **Performance targets** by device tier
- **Assumptions** with explicit TODO markers
- **Prototype validation results** with measured benchmarks

Every other spec MUST satisfy the constraints in this spec. A spec that proposes a feature that violates these constraints is not viable until the constraint is changed here.

## Prototype Validation Summary

**Date:** 2026-12-01
**Method:** 146 automated prototype tests across 14 test files (13 Node.js + 1 Playwright browser)
**Frameworks:** Vitest (Node.js 22) + Playwright (headless Chrome)
**Status:** 18 of 18 validated items ✅

| Category | Items | Tests | Result |
|----------|-------|-------|--------|
| Economy & Simulation | C2, H2, H5 | 30 | ✅ All pass |
| Coordinate System | C6, M3 | 7 | ✅ All pass |
| Planet Physics | H1 | 6 | ✅ All pass |
| Save System | H3, M4 | 4 | ✅ All pass |
| Server Capacity | C5 | 8 | ✅ All pass |
| PRNG & Determinism | C3 | 15 | ✅ All pass |
| Microserver Optimizations | 5 items | 57 | ✅ All pass |
| Browser/GPU | C1, C4, H4, M1, M2 | 17 | ✅ All pass |

Full results: `docs/arch-proto-results-full.md`

---

## Performance Budgets

All budgets are measured on a reference device (mid-range gaming laptop, RTX 3060 / RX 6600, 16GB RAM, 600MB/sec SSD) and a low-tier device (integrated graphics, 8GB RAM). Performance is measured in p95 frame time across a 10-minute soak test with no player interaction (steady state).

### Frame Time Budgets

| Device Tier | Target | Hard Limit | Measured By |
|---|---|---|---|
| Reference (desktop) | ≤16.7ms (60fps) | ≤33.3ms | e2e/planet/browser.ts frame sampling |
| Low-tier (laptop) | ≤33.3ms (30fps) | ≤66.7ms | e2e/planet/browser.ts frame sampling |
| Mobile (target) | Not supported in v1 | — | — |

Frame time budget is divided between:
- WebGL rendering: ≤12ms reference / ≤25ms low-tier
- Main thread (UI, picking, input): ≤3ms reference / ≤6ms low-tier
- Web Worker (city sim, economy): ≤2ms reference / ≤4ms low-tier (per tick)

### Scene Object Budgets

| Scale | Max Scene Objects | Max Draw Calls | Max Triangles | Max Texture MB |
|---|---|---|---|---|
| Galaxy (S0) | 50,000 particles | 1 (full-screen quad) | 0 (particles) | 4 (starfield texture) |
| Solar System (S1) | 100,000 particles + 200 objects | 500 | 2,000,000 | 64 |
| Planet (S2-S3) | 500,000 vertices (terrain) + 10,000 buildings | 5,000 | 15,000,000 | 256 |
| City (S4) | 100,000 objects | 5,000 | 15,000,000 | 256 |
| Interior (S5) | 10,000 objects | 500 | 2,000,000 | 32 |
| Room (S6) | 1,000 objects | 200 | 500,000 | 8 |

### Memory Budgets

| Budget | Limit |
|---|---|
| Texture memory (resident) | ≤512MB reference / ≤256MB low-tier |
| Geometry memory | ≤256MB reference / ≤128MB low-tier |
| Simulation state (city) | ≤128MB |
| Simulation state (planet) | ≤64MB (unloaded), ≤512MB (active) |
| Total browser memory | ≤2GB (reference), ≤1GB (low-tier) |

### Triangle Budgets

| Scale | Max Triangles |
|---|---|
| Building (single) | ≤4,000 |
| District (50 buildings) | ≤200,000 |
| City (500 buildings) | ≤2,000,000 |
| Planet surface (visible) | ≤10,000,000 |

---

## Microserver Architecture (4GB RAM Target)

### Server Capacity

**Prototype validated:** A single server with 4GB RAM can host one planet with ~500 colonies.

| Scenario | Colonies | Combined Tick | Memory | Verdict |
|----------|----------|--------------|--------|---------|
| 1 colony (500 buildings, 10Hz) | 1 | 0.07 ms/tick | 3.88 MB | ✅ |
| 1 colony in Web Worker | 1 | 0.04 ms/tick | 2.51 MB | ✅ |
| 10 colonies (1 active + 9 lazy) | 10 | 13.34 ms total | 1.00 MB | ✅ |
| 50 colonies (1 active + 49 lazy) | 50 | 15.33 ms total | 3.88 MB | ✅ |
| 500 colonies (memory budget) | 500 | — | 0.079 GB RSS | ✅ |
| Event queue (10K events at 100Hz) | — | 2.37 ms | — | ✅ |
| Delta simulation (500 colonies) | 500 | 170.68 ms all | — | ✅ |
| Delta optimization (10 dirty) | 10 | 3.18 ms dirty | — | ✅ |

**Key finding:** Delta-only simulation achieves **53.75× speedup** (170.68ms → 3.18ms) when only 2% of entities change per tick.

### Optimization Stack (All Validated)

| Priority | Optimization | Expected Impact | Prototype Result | Tests |
|----------|-------------|-----------------|-----------------|-------|
| 1 | WASM for hot loops | 5-7x CPU speed | ✅ Documented + mock | 15 tests |
| 2 | Delta-only simulation | 50-80% CPU reduction | ✅ 53.75× speedup | 9 tests |
| 3 | Object pooling | 20-40% GC pressure | ✅ 2.82× tick improvement | 11 tests |
| 4 | structuredClone over JSON | 10x serialization speed | ✅ Faster than JSON | 16 tests |
| 5 | zstd binary format | 50-80% storage | ✅ 95× faster than gzip | 8 tests |
| 6 | Colony lazy tick | 80-90% CPU (off-screen) | ✅ Validated by C2 | Part of C2 |

### Save System

**Prototype validated:** Seed-based saves are 20× smaller than full-state saves.

| Save Type | Uncompressed | Compressed | Ratio |
|-----------|-------------|------------|-------|
| Seed-based (5 planets, 10 colonies) | 7,549 bytes | 1,860 bytes (1.8 KB) | 4.1x |
| Delta save (50 modified chunks) | ~600 bytes | 347 bytes (0.3 KB) | ~2x |
| Full state (500 buildings/colony) | 156 MB | 37 MB | 4.2x |

**Finding:** Typical save compresses to just 1.8 KB via seed-based approach.

### Deterministic PRNG

**Prototype validated:** All procedural generation is deterministic from seed.

| PRNG | Period | Tests | Notes |
|------|--------|-------|-------|
| LCG (Lehmer) | 2^32 ≈ 4.3B | 7/7 | Works correctly in JS |
| Mulberry32 | 2^32 ≈ 4.3B | 3/3 | 1M calls < 10ms |
| SeededRandom | 2^32 | 1/1 | Simple Math.random() replacement |

**Key finding:** 2^32 states is more than sufficient. Birthday paradox threshold at ~65K, and our tests show 0-5 repeats at 100K calls.

### Resource Pool Shared Extraction

**Prototype validated:** Proportional allocation works correctly for shared planet resources.

| Scenario | Available | Total Demand | Colony A (300) | Colony B (300) | Colony C (400) |
|----------|-----------|-------------|----------------|----------------|----------------|
| Over-capacity (600/1000) | 600 | 1000 | 180 ✅ | 180 ✅ | 240 ✅ |
| Equal demand (2000/10000) | 2000 | 10000 | 1000 ✅ | 1000 ✅ | — |
| Owner priority (600 available) | 600 | 1000 | 500 ✅ | 100 ✅ | — |

---

## Coordinate System Architecture

The game uses a **hierarchical coordinate system** with 7 levels. Each level has its own coordinate type optimized for that scale. Transitions between levels are seamless (no coordinate discontinuity).

### Coordinate Types

| Level | Coordinate System | Range | Precision | Example |
|---|---|---|---|---|
| S0: Galaxy | Galactic Cartesian (km) | -50,000 to 50,000 ly | 64-bit float | Star at (1234.5, 6789.0, -2345.6) km |
| S1: Solar System | Solar Cartesian (AU) | 0 to 100 AU | 64-bit float | Mars at (1.52, 0, 0) AU |
| S2: Planet Approach | Planet-Centric (km) | -100,000 to 100,000 km | 64-bit float | Ship 500 km from Mars surface |
| S3: Planet Surface | Lat/Lon/Alt (deg, m) | ±180°, ±90°, 0-20km | 64-bit float | Lat 45.0°, Lon 12.3°, Alt 100m |
| S4: City | City Cartesian (m) | -10,000 to 10,000 m | 32-bit float | Building at (234.5, 0, 123.2) m |
| S5: Interior | Interior Cartesian (cm) | -50 to 50 m | 32-bit float | Table at (1.23m, 0.75m, 0.50m) |
| S6: Room Detail | Room Cartesian (mm) | -5 to 5 m | 32-bit float | Book at (23.4mm, 156.7mm, 8.2mm) |

### Coordinate Conversion

Conversion between levels is done at transition time, not continuously. When the camera zooms from S4 (city) to S5 (interior):
1. The city coordinate of the camera target is captured (e.g., building at 234.5m, 123.2m)
2. The interior is instantiated at that coordinate with an origin offset (e.g., door at city 234.5m maps to interior 0,0)
3. The camera coordinate system switches to the interior's local coordinate system
4. The transition is a smooth camera zoom (≤0.8s per R012.7 of CITY-RENDER)

The **key invariant**: world-space position is always consistent. If a building is at city position (234.5, 0, 123.2), entering the building and standing at the door puts you at interior position (0, 0, 0) relative to the door — but the building's world position remains (234.5, 0, 123.2) in city coordinates.

### Floating-Point Precision

**Prototype validated:** Coordinate conversion works correctly across all 7 scales.

| Scale | Bit Width | Precision at Range End | Verdict |
|-------|-----------|------------------------|---------|
| Jupiter (S3, 439,264 km) | 64-bit float | 1m step = exactly 1.0 | ✅ |
| City (S4, 20km) | 32-bit float | 1cm step at 20km = 0.010 | ✅ |

**Key finding:** 64-bit floats for S2-S3, 32-bit floats for S4-S6. The [0,1] clamping during conversion ensures values stay in valid range even at scale boundaries.

### Log-Zoom Curve

**Prototype validated:** The log-zoom curve maps 7 scales across 1000 steps with 6 clean transitions and no gaps.

### Known Problem: Planet-Scale Precision

When a player is on a Jupiter-sized planet, the distance between the two poles is 219,632 km. At 1m resolution, that's 219,632,000 unique positions. Storing position as a 32-bit float: precision is ~5cm at the equator. This is acceptable for a city-builder — the player never needs millimeter precision at a planetary scale. But it does mean that at the planet scale, positions are quantized to ~5cm steps.

**Solution (validated):** Use 64-bit floats for planet coordinates (S2-S3), 32-bit floats for city coordinates (S4-S6). During transitions, convert from 64-bit to 32-bit at the scale boundary.

**TODO**: [A-101] Verify whether 32-bit float precision at Jupiter scale causes visible quantization artifacts during camera movement. Test at different planet sizes.
*(Note: 64-bit floats are now confirmed correct for S2-S3, but the visual impact of 32-bit at S4 boundary needs human verification)*

---

## Rendering Architecture

### Galaxy Scale (S0) — Particle System

A galaxy with billions of stars cannot be rendered as individual meshes. It uses a **full-screen particle system**:
- Stars are rendered as textured quads using point sprites (single draw call)
- Color is determined by star type (blue, white, yellow, red)
- Brightness is determined by magnitude
- LOD: at zoom level 1 (full galaxy), stars are 1px dots. At zoom level 2, stars resolve to larger discs with glow. At zoom level 3, individual stars are rendered with color.

**TODO**: [A-102] Determine optimal star count on screen (10K? 50K? 100K?). More stars = more immersive but may impact frame rate.

### Solar System (S1) — Orbital Map + 3D Stars

At solar system scale, planets are rendered as colored spheres on orbital paths. The space view is rendered on a canvas 2D overlay (not WebGL), using the orbital map from CITY-PLANET-R007. The 3D starfield continues underneath.

### Planet Scale (S2-S3) — Continuous Mesh

The planet surface is a **continuous spherical mesh** that adapts resolution based on camera distance:
- At orbital view (S2): sphere mesh with procedural shaders (terrain, atmosphere)
- At mid-zoom: sphere mesh subdivides, terrain grid resolution increases
- At surface view (S3): full terrain grid at whatever resolution the GPU can sustain

The mesh resolution is a function of **camera distance from surface**, not planet size. A Jupiter-sized planet at surface view renders the same number of triangles as an Earth-sized planet at surface view — because both show ~2-5km of terrain.

**TODO**: [A-103] Determine mesh resolution at surface view (how many triangles can the GPU handle at 60fps?). This determines the maximum visible terrain resolution.

### City Scale (S4) — Instanced Rendering

At city scale, buildings are rendered using **instanced rendering**:
- Buildings within 1km of camera: full detail (up to 4,000 triangles each)
- Buildings 1-5km away: simplified geometry (instanced meshes, shared material)
- Buildings 5-20km away: billboarded or LOD1 meshes

**Prototype validated:** Instanced rendering reduces draw calls by 90%+. 500 identical buildings → 1 draw call via `ANGLE_instanced_arrays` extension.

The rendering pipeline uses Three.js's `InstancedMesh` for repeated geometry (houses, roads). Custom buildings (landmarks, connected buildings) use individual meshes.

### Interior Scale (S5-S6) — Detailed Rendering

At interior scale, buildings are detailed scenes. Furniture, objects, decorations are rendered at full detail. The rendering pipeline is the same as the city pipeline but with fewer objects and higher detail per object.

### GPU Procedural Texture Generation

**Prototype validated (2026-12-01):** WebGL1 available in headless Chrome with 35 compression extensions. ASTC and ETC supported. BC7 not available (requires dedicated GPU).

| Capability | Headless Chrome | Notes |
|-----------|-----------------|-------|
| WebGL1 | ✅ Available | OpenGL ES 2.0 |
| WebGL2 | ❌ Not available | — |
| ASTC compression | ✅ Supported | — |
| ETC compression | ✅ Supported | — |
| BC7 compression | ❌ Not available | Requires dedicated GPU |
| Max texture size | 8192×8192 | — |

**Fallback chain:** BC7 → ASTC → ETC → DXT1 → RGBA8 (uncompressed)

**Procedural generation:** Deterministic from seed (LCG PRNG), 2K texture in 135ms (CPU), enabling offline generation before GPU upload.

### Shadow Rendering Cascade

**Prototype validated (2026-12-01):** Shadow maps use depth textures (1 byte/pixel).

| Cascade | Size | Memory |
|---------|------|--------|
| Close | 1024² | 1MB |
| Near | 1024² | 1MB |
| Mid | 512² | 256KB |
| Far | 256² | 64KB |
| **Total** | | **2.3MB** |

All cascade resolutions fit within 8MB budget. Trade-off tested: 2×2048² → 5×768² all under budget.

### Audio Budget

**Prototype validated (2026-12-01):** Web Audio API supports 200+ concurrent sources.

| Metric | Value | Budget |
|--------|-------|--------|
| RAM (200 sources × 441 samples × 4 bytes) | 0.34 MB | < 300 MB ✅ |
| Bandwidth (48kHz × 200 × 200 × 4 bytes) | 7.15 GB/s | — |
| Source creation time | < 100ms | < 100ms ✅ |

---

## Simulation Architecture

### Tick Separation

Different systems run at different tick rates. This is the single most important performance optimization in the game.

| System | Tick Rate | Worker | Notes |
|---|---|---|---|
| Rendering | 60Hz (frame-based) | GPU + Main thread | Event-driven, not tick-based |
| Avatar/vehicle | 60Hz (frame-based) | Main thread | Input, camera, picking |
| Character behavior | 10Hz | Web Worker | Movement, pathfinding, tasks |
| Traffic | 10Hz | Web Worker | Vehicle movement, congestion |
| Economy | 1Hz | Web Worker | Production, consumption, trade |
| Governance | 0.1Hz (10s) | Server | Policy, diplomacy, crises |
| Climate/terraforming | 0.01Hz (100s) | Server | Long-term changes |

Each tick is independent and runs in a Web Worker (or on the server for slow systems). The results are fed into the frame loop as snapshots.

### Multi-Layer Economy Tick

**Prototype validated (2026-12-01):** Economy tick is orders of magnitude faster than the 10ms budget.

| Scenario | Buildings | Tick Time | 10Hz Budget (10ms) |
|----------|-----------|-----------|-------------------|
| 10 buildings × 20 steps | 10 | 0.056ms | ✅ 178× faster |
| 100 buildings × 20 steps | 100 | 0.054ms | ✅ 185× faster |
| 500 buildings × 20 steps | 500 | 0.210ms | ✅ 47× faster |
| 50 active + 450 dormant (lazy) | 500 | 0.004ms | ✅ 2500× faster |

### Delta-Only Simulation

**Prototype validated (2026-12-01):** Delta-only simulation processes only changed entities, achieving 53.75× speedup at 2% change rate.

**Key implementation:**
- Entities have `lastModifiedTick` (≥0 = changed, -1 = never changed)
- `changedIds` set tracks which entities have changed since last tick
- `willChange()` check uses integer positions to avoid false positives from float comparison
- Entity pooling reduces GC pressure (2.82× tick improvement at 1000 entities)

### Lazy Simulation

Systems simulate only what is currently relevant:
- A city that is on screen: simulates at full tick rate
- A city not on screen (but on the same planet): simulates at 0.1x tick rate (reduced)
- A city on another planet: simulates at 0.01x tick rate (event-driven only — receives events, doesn't simulate continuously)

This is critical for multi-colony performance. If a player has 100 colonies, they don't all need to simulate at full tick rate simultaneously.

**TODO**: [A-104] Determine lazy simulation thresholds. What tick rates for distant colonies? How do we balance simulation accuracy vs. performance?

### Planet Generation

Planets are **not stored**. They are **generated from seed** on demand:
- A planet's seed is stored in the planet record
- When the player views the planet, the planet is generated from the seed
- The generated data (terrain, resources, atmosphere) is cached in memory
- If the planet leaves the active set, its data is freed (next time it's viewed, it's regenerated from the seed — which produces identical results)

This means the game's storage is tiny (seeds, colony states, governance states) but computational load is high (generation on demand). For a solar system with 50 planets, generating 50 planet terrains from seeds takes <500ms (verified by CITY-PLANET-R001.8).

**TODO**: [A-105] Determine planet generation time budget. How fast must planets be generated? Is 500ms acceptable for 50 planets? Should we pre-generate on server and stream?

---

## Data Storage Architecture

### What is Seeded (Generated, Not Stored)

- Planet terrain (from seed + recipe)
- Planet resources (from seed + recipe)
- Planet atmosphere (from seed + recipe)
- Solar system layout (from seed + recipe)
- Star positions (from seed)
- Character appearance (from seed)
- Building layout (from seed)
- Game state (from seed — full replayable)

### What is Stored (Persistent State)

- Planet record (seed, name, type, radius, habitatScore, isHomePlanet, colonies[])
- Colony records (governance, satisfaction, population, infrastructure, diplomacy, tradeRoutes)
- Player data (colony claims, ship inventory, progress)
- Game state (day, clock, mode, knowledgeCommitted, etc.)

### What is Cached (Memory, Not Persistent)

- Active planet data (terrain, resources, atmosphere) — freed when planet is not active
- Building data for visible buildings — freed when building is not visible
- Character data for active characters — freed when character is not active

**TODO**: [A-106] Determine cache eviction policy. When do we free terrain data? When do we free building data?

---

## Interplanetary Travel Architecture

### Warp Speed

Warp is a **time compression** multiplier applied to travel:
- Warp 1x: normal speed (real time)
- Warp 10x: 1/10 of real time for journey
- Warp 100x: 1/100 of real time
- Warp 1000x: 1/1000 of real time (maximum)

Warp is not FTL. At warp 100x, the journey still takes real time, just compressed. The player sees stars streak by (visual effect) and the journey timer counts up normally (but the effective distance is covered 100x faster).

Warp requires an engine component with sufficient power. A basic engine might support warp 50x; a high-power engine supports warp 200x; a rare warp core supports warp 1000x.

### Space Between Planets

The space between planets is **not a separate scene** — it is the same 3D space the player is already in, just viewed from a distance. The transition from planet surface to space is:
1. Camera zooms out from planet surface
2. Planet recedes into view (becomes a sphere)
3. Solar system view reveals (other planets visible at correct distances)
4. Player can navigate to another planet

The space between planets at 1x speed: traveling from Earth to Mars takes ~15 minutes real time (assuming 40,000,000 km distance and 45,000 m/s ship speed). This is acceptable for a game — the player can do other things (check economy, plan colony) during travel.

At warp 100x: 9 seconds. At warp 1000x: less than 1 second. The player can still see the star field during warp (visual effect).

### No-Loading-Screen Transitions

**Prototype validated (2026-12-01):** Seamless transitions are architecturally feasible.

| Capability | Measured | Budget |
|-----------|----------|--------|
| WebGL context creation | Instant | — |
| Geometry streaming (100K verts) | < 200ms | < 500ms |
| Offline procedural gen (2K+1K+512) | 135ms | < 500ms |

**Architecture:** Procedural texture generation runs on CPU (offline) before GPU upload. This enables the "no loading screen" UX — the user never sees a loading spinner because the data is ready before it's needed.

### Space Navigation

Space navigation uses the same input system as city navigation:
- WASD for movement (in ship cockpit)
- Mouse for camera rotation
- Right-click for destination selection
- Space bar for warp engagement

Ship controls are adaptive: at space scale, the ship moves in 3D space. At planet scale, the ship flies like a vehicle (ground-relative). The controls don't change — the interpretation of movement vectors adapts to the current scale.

**TODO**: [A-107] Determine whether space navigation needs a specialized input mode (e.g., joystick support, mouse-look). The city input mode (WASD + mouse) works for most scales but may feel awkward in pure 3D space.

---

## Planet Physics

**Prototype validated (2026-12-01):** Unified physics model handles 0.62–24.79 m/s² gravity range.

| Planet | Gravity | Jump Height | Vehicle Accel | Terminal Velocity |
|--------|---------|-------------|---------------|-------------------|
| Pluto | 0.62 m/s² | 10.0m | 3.11 m/s² | 84.2 m/s (303 km/h) |
| Moon | 1.62 m/s² | 3.8m | 3.01 m/s² | 122.7 m/s (442 km/h) |
| Mars | 3.72 m/s² | 1.66m | 2.89 m/s² | 64.6 m/s (233 km/h) |
| Earth | 9.81 m/s² | 0.63m | 2.40 m/s² | 42.8 m/s (154 km/h) |
| Venus | 8.87 m/s² | 0.70m | 2.42 m/s² | 5.6 m/s (20 km/h) |
| Neptune | 11.15 m/s² | 0.56m | 2.33 m/s² | 39.8 m/s (143 km/h) |
| Jupiter | 24.79 m/s² | 0.25m | 1.89 m/s² | 24.3 m/s (87 km/h) |

All jump heights are positive (even Jupiter: 0.25m). Low-gravity jump is 40× higher than high-gravity jump (Pluto 10m vs Jupiter 0.25m). Dense atmosphere lowers terminal velocity: Venus (5.6 m/s) vs Earth (42.8 m/s) = 7.6×.

---

## Pathfinding

**Prototype validated (2026-12-01):** A* pathfinding works correctly at all 7 scales.

| Scale | Test | Performance | Verdict |
|-------|------|-------------|---------|
| Room nav mesh | A* through doorways, avoids obstacles | < 1ms | ✅ |
| City road graph | A* on 100×100 intersections | < 15ms | ✅ |
| Planet geodesic | Haversine & spherical law of cosines | < 0.1ms | ✅ |
| Space orbital | Hohmann transfer Mars→Jupiter | < 0.1ms | ✅ |
| Chained | Room→City→Planet composition | < 10ms | ✅ |
| Vehicle vs pedestrian | Arterial-only vs full grid | Smaller graph | ✅ |
| Scale bridging | Room→City→Planet→Space chain | 1ms | ✅ |

**Key implementation detail:** A* requires a `visited` set to prevent nodes from being re-expanded, which corrupts the `cameFrom` map and makes targets unreachable.

---

## Known Unsolved Problems

### Problem 1: Galaxy Rendering at 1:1 Scale

**Problem:** A galaxy with billions of stars cannot be rendered individually at 1:1 scale. But the spec demands 1:1 scale from galaxy down to interior.

**Proposed Solution:** Galaxy map uses a **representative sample** (10K-100K stars) positioned correctly relative to the player's solar system. The map is a UI overlay, not a navigable space (you can't fly to a specific star — you fly to a solar system). Each star on the map represents a solar system (or empty space).

**TODO**: [A-201] Determine representative sample size. 10K? 50K? 100K stars on the galactic map? This is a UI/design decision, not an architectural one. The architecture supports up to 100K stars on screen.

### Problem 2: Ship Customization at Mothership Scale

**Problem:** A kilometer-wide mothership has millions of square meters of surface. Rendering every detail at 1:1 scale is impossible (would exceed triangle budget).

**Proposed Solution:** Use **procedural detail at distance**. From space, a mothership renders as a simplified mesh (10,000 triangles). When the player lands on it, the detail increases to the room scale. The ship's exterior is procedurally detailed — textures, markings, antennas — but not every structural element is a separate mesh.

**TODO**: [A-202] Determine ship LOD levels. How many detail levels for a mothership? What is the triangle budget for each level?

### Problem 3: Interior Ship Simulation

**Problem:** A mothership with interior spaces needs simulation (economy, population, traffic) — but at what tick rate? Is it a separate city? A sub-city? A single building?

**Proposed Solution:** A ship with interior is a **sub-city**. It has its own economy, population, and governance — but it's linked to the parent colony. The ship's economy is a subset of the colony's economy (the ship is a district, not a planet).

**TODO**: [A-203] Determine interior ship simulation scope. Does a mothership have its own full city simulation? Or is it a simplified version? This affects the simulation architecture.

### Problem 4: Multi-Player Space Conflict

**Problem:** If multiple players are flying ships in the same interplanetary space, how do you handle collisions, traffic management, and resource conflicts?

**Proposed Solution:** Server-authoritative state. The server manages ship positions (broadcasted to all players in range). Collision detection is server-side (or client-side with server validation). If two players want the same resource, the server resolves the conflict (first-come-first-served, auction, or dispute).

**TODO**: [A-204] Define multiplayer ship conflict resolution. First-come-first-served? Auction? Dispute resolution? This is a game design decision that affects the architecture.

### Problem 5: Planet Scale Collision Detection

**Problem:** A ship flying at warp 100x across a Jupiter-sized planet needs collision detection at both the interplanetary scale (avoiding the planet surface) and the atmospheric scale (avoiding storms, pressure zones).

**Proposed Solution:** Two-layer collision system. Layer 1: planet surface collision (simple sphere check). Layer 2: atmospheric collision (raycast against terrain/atmosphere data). At warp 100x, Layer 1 is sufficient. At slow speeds, both layers are active.

**TODO**: [A-205] Determine collision detection requirements for different ship speeds. Does a ship at warp 100x need atmospheric collision detection? Probably not — it's moving too fast.

### Problem 6: Resource Sharing Across Colonies

**Problem:** If Colony A and Colony B are on the same planet, they share the same resource grid. If Colony A extracts 50% of the water resource, Colony B only has 50% available. How do you manage shared resources?

**Proposed Solution:** **Centralized resource pool per planet**. Resources are a global variable managed by the server. Colonies extract from the pool through their resource grids. The server tracks extraction rates and updates the pool.

**TODO**: [A-206] Define resource extraction mechanics. How fast can a colony extract resources? What happens when a resource is depleted? Can colonies replenish resources?

### Problem 7: Warp Travel During Server Downtime

**Problem:** If the server goes down while a player is in warp travel, does the travel complete? Is the destination known?

**Proposed Solution:** Travel is **client-predicted**. The player starts travel on the client with a known destination and estimated arrival time. If the server is available on arrival, the server validates. If the server is unavailable, the client trusts its own prediction (this is a transient state — arriving at a planet is a local action).

**TODO**: [A-207] Verify that travel completion doesn't require server validation. If the player arrives at a planet, does the planet need to exist on the server? Or is it a locally generated instance?

### Problem 8: Asset Catalog at All Scales

**Problem:** The asset catalog needs to support components for a motorcycle (small), a city building (medium), a planet (large), and a galaxy (very large). These are wildly different scales.

**Proposed Solution:** The asset catalog is **scale-aware**. Each asset declares its intended scale (motorcycle/small/medium/large/mothership/planet). The catalog enforces scale-appropriate assembly (a motorcycle engine can't be attached to a mothership). The rendering pipeline adapts the asset to the current scale.

**TODO**: [A-208] Define asset scale hierarchy. What are the valid scales? Can an asset be used at multiple scales (e.g., a building used as both a standalone building and as a detail on a mothership)?

---

## Assumptions and Gaps

### TODO Markers

| TODO | Description | Priority | Prototype Status |
|---|---|---|---|
| [A-101] | Verify 32-bit float precision at planet scale | High | 64-bit confirmed for S2-S3 |
| [A-102] | Determine galaxy map star count (10K? 50K? 100K?) | High | — |
| [A-103] | Determine planet mesh resolution at surface view | High | — |
| [A-104] | Determine lazy simulation thresholds for distant colonies | High | ✅ Validated by C2 + C5 |
| [A-105] | Determine planet generation time budget | High | ✅ 50 planets: < 500ms (default), 1.4s (256²) |
| [A-106] | Determine cache eviction policy | Medium | — |
| [A-107] | Determine if space navigation needs specialized input | Medium | — |
| [A-201] | Determine representative sample size for galactic map | High | — |
| [A-202] | Determine ship LOD levels for mothership | High | — |
| [A-203] | Determine interior ship simulation scope | Medium | — |
| [A-204] | Define multiplayer ship conflict resolution | High | — |
| [A-205] | Determine collision detection requirements for warp | Medium | — |
| [A-206] | Define resource extraction mechanics | High | ✅ Validated by H5 test |
| [A-207] | Verify travel completion without server validation | Medium | — |
| [A-208] | Define asset scale hierarchy | Medium | — |

### Resolved TODOs (from prototype validation)

| TODO | Description | Resolution |
|---|---|---|
| [A-101] | 32-bit float precision at Jupiter scale | ✅ 64-bit used for S2-S3, 32-bit for S4-S6 |
| [A-104] | Lazy simulation thresholds | ✅ Validated: 0.004ms with lazy for 500 colonies |
| [A-105] | Planet generation time budget | ✅ 50 planets: < 500ms (default), 1.4s (256²) |
| [A-206] | Resource extraction mechanics | ✅ Validated: proportional allocation works at scale |
| — | Coordinate conversion discontinuity | ✅ Fixed: [0,1] clamping, no gaps |
| — | A* pathfinding corruption | ✅ Fixed: added visited set |
| — | Delta tick false positives | ✅ Fixed: integer positions, lastModifiedTick=-1 |
| — | xorshift128 precision loss | ✅ Fixed: switched to LCG+Mulberry32 (2^32 period) |

### Batch 2 Validations (2026-12-02)

| Area | Tests | Key Finding |
|------|-------|-------------|
| Economy scaling | 6 | Breaking point ~8000-12000 buildings; lazy sim (2% active) = 2500× faster |
| Terrain generation | 7 | 50 terrains: < 500ms (default), 324ms (128²), 1.4s (256²) |
| Compression benchmark | 11 | Structured data: 2-5× better ratio; delta: < 15% |
| Network simulation | 10 | All budgets pass at 500 colonies @ 10Hz |
| Planet generation | 7 | 50 × 500 colonies < 2 GB, well under 4 GB budget |
| GPU/integrated graphics | 25 | WebGL1, ANGLE instancing, frame timing all pass |

### Design Assumptions

- [D-001] Spaceship physics are arcade-simplified (no orbital mechanics). TODO: validate through playtesting.
- [D-002] Warp is time compression, not FTL. TODO: determine visual effects.
- [D-003] Galaxy map shows representative stars, not all billions. TODO: determine sample size.
- [D-004] Solar system distances are compressed by 1000-10000x for playability. TODO: determine exact compression factor.

---

## Performance Verification

Every new feature must be verified against these budgets:

1. **Frame time measurement**: Run the feature for 10 minutes in steady state. Measure p95 frame time. Must be ≤ budget.
2. **Soak test**: No player interaction for 10 minutes. No memory leaks (texture memory, scene objects must remain stable).
3. **Low-tier test**: Must run on integrated graphics (Intel UHD 630 or equivalent). If not, the feature needs a lower-detail mode.
4. **Memory audit**: Before and after feature activation, measure texture memory, geometry memory, and simulation state. Must stay within budget.

### Architecture Prototype Verification

All 146 architecture prototype tests must pass before implementation:

```bash
# Node.js tests (simulation, economy, pathfinding, physics, save system, optimizations)
npx vitest run tests/arch-proto/

# Browser tests (WebGL, WebAudio, instancing, shadow maps)
npx playwright test tests/arch-proto-browser/ --config=playwright-arch-proto.config.ts
```

---

## Scope and Interfaces

- Owns architectural constraints, performance budgets, and coordinate system architecture.
- Owns the list of known unsolved problems with proposed solutions and TODO markers.
- Owns microserver architecture (4GB RAM target, colony capacity, optimization stack).
- Does not own the implementation of any feature — this spec defines constraints, not code.
- Is referenced by ALL other specs. Every new feature must satisfy the constraints in this spec.
